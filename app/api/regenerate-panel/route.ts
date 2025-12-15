import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import Groq from 'groq-sdk';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY!,
});

export async function POST(request: NextRequest) {
  try {
    const { panelId, userFeedback } = await request.json();

    if (!panelId || !userFeedback) {
      return NextResponse.json(
        { error: 'Panel ID and user feedback are required' },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // 1. Fetch the current panel with its structured_prompt
    const { data: panel, error: panelError } = await supabase
      .from('panels')
      .select('*, prompt')
      .eq('id', panelId)
      .single();

    if (panelError || !panel) {
      return NextResponse.json(
        { error: 'Panel not found' },
        { status: 404 }
      );
    }

    // Extract current structured_prompt from prompt JSONB
    const currentStructuredPrompt = panel.prompt?.structured_prompt || {};

    // 2. Use Groq to modify the structured_prompt based on user feedback
    const groqPrompt = `You are an expert at modifying structured image generation prompts based on user feedback.

Current structured prompt:
${JSON.stringify(currentStructuredPrompt, null, 2)}

User wants to change:
"${userFeedback}"

Your task: Modify the structured prompt to incorporate the user's requested changes. Keep all existing fields that aren't being changed. Return ONLY the modified structured prompt as valid JSON with these fields:
- short_description: Brief description of the scene
- objects: Array of objects with their details (position, action, expression, etc.)
- background_setting: Environment/location details
- lighting: Object with shadows, direction, conditions
- aesthetics: Object with composition, color_scheme, mood_atmosphere
- context: Overall scene context

Return ONLY the JSON, no markdown formatting.`;

    const groqResponse = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: groqPrompt }],
      temperature: 0.7,
      max_tokens: 2000,
    });

    let modifiedStructuredPrompt;
    try {
      const groqContent = groqResponse.choices[0]?.message?.content || '{}';
      // Remove markdown code blocks if present
      const cleanedContent = groqContent.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      modifiedStructuredPrompt = JSON.parse(cleanedContent);
    } catch (parseError) {
      console.error('Failed to parse Groq response:', parseError);
      return NextResponse.json(
        { error: 'Failed to parse AI response' },
        { status: 500 }
      );
    }

    // 3. Call Bria FIBO to regenerate the image
    const generateResponse = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/generate-image`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: modifiedStructuredPrompt.short_description || panel.prompt?.scene_description || 'Comic panel',
        width: 1024,
        height: 1024,
        structured_prompt: modifiedStructuredPrompt,
        num_results: 1,
      }),
    });

    if (!generateResponse.ok) {
      const errorData = await generateResponse.json();
      return NextResponse.json(
        { error: 'Failed to regenerate image', details: errorData },
        { status: generateResponse.status }
      );
    }

    const generateData = await generateResponse.json();
    console.log('Generate API response:', JSON.stringify(generateData, null, 2));
    
    // Handle different response structures
    const newImageUrl = generateData.result?.final?.[0]?.url || 
                       generateData.result?.url || 
                       generateData.url ||
                       generateData.imageUrl;
    const newSeed = generateData.result?.final?.[0]?.seed || 
                   generateData.result?.seed || 
                   generateData.seed;
    
    // Also get the returned structured_prompt if available
    const returnedStructuredPrompt = generateData.result?.final?.[0]?.structured_prompt || 
                                    generateData.result?.structured_prompt || 
                                    generateData.structured_prompt;

    if (!newImageUrl) {
      console.error('No image URL found in response:', generateData);
      return NextResponse.json(
        { error: 'No image URL returned from generation', response: generateData },
        { status: 500 }
      );
    }

    // 4. Update the panel in the database with new image and structured_prompt
    const updatedPrompt = {
      ...panel.prompt,
      structured_prompt: returnedStructuredPrompt || modifiedStructuredPrompt,
      regeneration_feedback: userFeedback, // Store the user's feedback
    };

    const { data: updatedPanel, error: updateError } = await supabase
      .from('panels')
      .update({
        image_url: newImageUrl,
        seed: newSeed,
        prompt: updatedPrompt,
      })
      .eq('id', panelId)
      .select()
      .single();

    if (updateError) {
      console.error('Failed to update panel:', updateError);
      return NextResponse.json(
        { error: 'Failed to update panel' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      panel: updatedPanel,
      imageUrl: newImageUrl,
      seed: newSeed,
    });

  } catch (error) {
    console.error('Error regenerating panel:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
