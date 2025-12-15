import { NextRequest, NextResponse } from 'next/server';
import Groq from 'groq-sdk';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || '',
});

interface CoverRequest {
  projectId: string;
  title: string;
  description?: string;
  artStyle?: string;
  genre?: string;
  tone?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: CoverRequest = await request.json();
    const { projectId, title, description, artStyle, genre, tone } = body;

    if (!projectId || !title) {
      return NextResponse.json(
        { error: 'Project ID and title are required' },
        { status: 400 }
      );
    }

    // Validate API keys
    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json(
        { error: 'Server configuration error: GROQ API key not set' },
        { status: 500 }
      );
    }

    // Step 1: Use Groq to analyze project and create cover concept
    
    const coverPrompt = `You are an expert comic book cover designer. Create a professional cover concept for this comic:

Title: "${title}"
Description: ${description || 'Not provided'}
Genre: ${genre || 'Not specified'}
Tone: ${tone || 'Not specified'}
Art Style: ${artStyle || 'Classic comic book'}

Generate a detailed visual description for a stunning comic book cover that includes:
1. Main focal point (hero character, dramatic scene, or key visual)
2. Color scheme and mood
3. Composition and layout
4. Typography style for the title
5. Background elements and atmosphere

Return ONLY a detailed visual description (no more than 150 words) that will be used to generate the cover image. Focus on visual elements, composition, and artistic details.`;

    const groqResponse = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are an expert comic book cover designer. Provide detailed visual descriptions for cover art.',
        },
        {
          role: 'user',
          content: coverPrompt,
        },
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.7,
      max_tokens: 500,
    });

    const coverConcept = groqResponse.choices[0]?.message?.content?.trim();
    
    if (!coverConcept) {
      throw new Error('Failed to generate cover concept');
    }

    // Step 2: Generate cover image using existing generate-image endpoint

    const imagePrompt = `Professional comic book cover: ${coverConcept}. Large bold title text "${title}" prominently displayed. Publisher logo area at top. Barcode and issue number at bottom corner. Premium quality comic book cover design. Art style: ${artStyle || 'classic comic book'}. High detail, 4K quality, professional comic book cover layout.`;

    const baseUrl = new URL(request.url).origin;
    const imageResponse = await fetch(`${baseUrl}/api/generate-image`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: imagePrompt,
        width: 1024,
        height: 1536,
      }),
    });

    if (!imageResponse.ok) {
      const errorData = await imageResponse.json();
      throw new Error(errorData.error || 'Failed to generate cover image');
    }

    const imageData = await imageResponse.json();
    const coverImageUrl = imageData.image_url;

    if (!coverImageUrl) {
      throw new Error('No cover image URL in response');
    }

    return NextResponse.json({
      success: true,
      coverImageUrl,
      concept: coverConcept,
    });

  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to generate cover page' },
      { status: 500 }
    );
  }
}
