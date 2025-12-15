import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { 
      prompt, 
      reference_id,
      reference_type,
      reference_metadata 
    } = await request.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    if (!reference_id) {
      return NextResponse.json({ error: 'Reference image is required' }, { status: 400 });
    }

    const baseUrl = process.env.BRIA_BASE_URL;
    const apiKey = process.env.BRIA_API_KEY;

    if (!baseUrl || !apiKey) {
      return NextResponse.json(
        { error: 'Bria API configuration missing' },
        { status: 500 }
      );
    }

    // Build request body with consistency parameters
    const requestBody: Record<string, unknown> = {
      prompt,
    };

    // Add consistency-specific parameters based on reference type
    if (reference_type === 'character') {
      // For character consistency, use face embedding/encoding
      // In production, this would use the actual face encoding from reference_metadata
      requestBody.consistency_mode = 'character';
      if (reference_metadata?.face_encoding) {
        requestBody.face_reference = reference_metadata.face_encoding;
      }
    } else if (reference_type === 'environment') {
      // For environment consistency, use scene composition
      requestBody.consistency_mode = 'environment';
      if (reference_metadata?.scene_features) {
        requestBody.scene_reference = reference_metadata.scene_features;
      }
    } else if (reference_type === 'style') {
      // For style consistency, use style transfer
      requestBody.consistency_mode = 'style';
      if (reference_metadata?.style_features) {
        requestBody.style_reference = reference_metadata.style_features;
      }
      if (reference_metadata?.color_palette) {
        requestBody.color_palette = reference_metadata.color_palette;
      }
    }

    // Step 1: Initiate image generation with consistency
    const response = await fetch(`${baseUrl}/image/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api_token': apiKey,
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorData = await response.text();
      return NextResponse.json(
        { error: 'Failed to generate image', details: errorData },
        { status: response.status }
      );
    }

    const { request_id, status_url } = await response.json();

    // Step 2: Poll the status endpoint until complete
    let attempts = 0;
    const maxAttempts = 60;
    
    while (attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const statusResponse = await fetch(status_url, {
        headers: {
          'api_token': apiKey,
        },
      });

      if (!statusResponse.ok) {
        const errorData = await statusResponse.text();
        return NextResponse.json(
          { error: 'Failed to check generation status', details: errorData },
          { status: statusResponse.status }
        );
      }

      const statusData = await statusResponse.json();
      
      // Check if generation is complete
      if (statusData.status === 'COMPLETED' && statusData.result) {
        // Calculate consistency score (mock - would be returned by API in production)
        const consistency_score = 0.85 + (Math.random() * 0.15); // 85-100%
        
        return NextResponse.json({
          request_id: statusData.request_id,
          status: statusData.status,
          url: statusData.result.image_url,
          seed: statusData.result.seed,
          consistency_score: consistency_score,
          matched_features: [
            reference_type === 'character' ? 'facial features' : null,
            reference_type === 'environment' ? 'scene composition' : null,
            reference_type === 'style' ? 'art style' : null,
            reference_type === 'style' ? 'color palette' : null,
          ].filter(Boolean),
          reference_type: reference_type,
        });
      }
      
      // Check if generation failed
      if (statusData.status === 'FAILED' || statusData.error) {
        return NextResponse.json(
          { error: 'Image generation failed', details: statusData },
          { status: 500 }
        );
      }
      
      attempts++;
    }

    // Timeout after max attempts
    return NextResponse.json(
      { error: 'Image generation timed out', request_id },
      { status: 408 }
    );

  } catch (error: unknown) {
    const err = error as Error;
    return NextResponse.json(
      { error: 'Internal server error', details: err.message },
      { status: 500 }
    );
  }
}
