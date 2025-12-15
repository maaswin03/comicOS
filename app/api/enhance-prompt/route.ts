import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const { description, type, existingStructuredPrompt } = await request.json();

    if (!description || !type) {
      return NextResponse.json(
        { error: "Description and type are required" },
        { status: 400 }
      );
    }

    // Create a prompt to update only the changed fields in structured_prompt
    const systemPrompt = `You are an expert at updating structured prompts for AI image generation. 
Your task is to take a ${type} description and merge it with an existing structured prompt, updating only the fields that have changed based on the new description.

${existingStructuredPrompt ? `Existing structured prompt: ${JSON.stringify(existingStructuredPrompt)}` : ''}

Return a JSON object with:
- enhancedPrompt: A detailed prompt for FIBO image generation that incorporates the changes
- updatedFields: An object with only the fields that were changed from the description

Keep consistency with the existing structured prompt where possible. Only update what's explicitly mentioned in the new description.`;

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: `Update this ${type} description: "${description}"`,
        },
      ],
      model: "mixtral-8x7b-32768",
      temperature: 0.7,
      max_tokens: 1024,
      response_format: { type: "json_object" },
    });

    const responseContent = completion.choices[0]?.message?.content;

    if (!responseContent) {
      throw new Error("No response from Groq API");
    }

    const result = JSON.parse(responseContent);

    return NextResponse.json({
      enhancedPrompt: result.enhancedPrompt || description,
      updatedFields: result.updatedFields || {},
    });
  } catch (error: unknown) {
    const err = error as Error;
    return NextResponse.json(
      { error: err.message || "Failed to enhance prompt" },
      { status: 500 }
    );
  }
}
