import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { 
      prompt, 
      width = 1024, 
      height = 1024, 
      enableHDR = false,
      seed,
      num_results,
      steps,
      guidance_scale,
      strength,
      scheduler,
      negative_prompt,
      structured_prompt = null
    } = await request.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const baseUrl = process.env.BRIA_BASE_URL;
    const apiKey = process.env.BRIA_API_KEY;

    if (!baseUrl || !apiKey) {
      return NextResponse.json(
        { error: 'Bria API configuration missing', details: 'BRIA_BASE_URL or BRIA_API_KEY not set' },
        { status: 500 }
      );
    }

    // Step 1: Initiate image generation
    const requestBody: Record<string, unknown> = {
      prompt,
    };

    // Add HDR/16-bit parameters if enabled
    if (enableHDR) {
      requestBody.output_format = 'png16'; // 16-bit PNG for HDR
      requestBody.color_space = 'rec2020'; // Wide color gamut (HDR standard)
      requestBody.hdr_mode = true;
    }

    // Add structured prompt fields at TOP LEVEL - Bria expects them as direct fields, not nested
    // These fields (short_description, objects, background_setting, lighting, aesthetics, context)
    // provide detailed structured information for consistent generation
    if (structured_prompt && typeof structured_prompt === 'object') {
      Object.assign(requestBody, structured_prompt);
    }

    // Add advanced parameters if provided
    if (seed !== undefined && seed !== null && seed !== '') requestBody.seed = seed;
    if (num_results) requestBody.num_results = num_results;
    if (steps) requestBody.steps = steps;
    if (guidance_scale) requestBody.guidance_scale = guidance_scale;
    if (strength) requestBody.strength = strength;
    if (scheduler) requestBody.scheduler = scheduler;
    if (negative_prompt) requestBody.negative_prompt = negative_prompt;

    console.log('🔧 Bria API Request:', {
      url: `${baseUrl}/image/generate`,
      hasApiKey: !!apiKey,
      apiKeyPrefix: apiKey?.substring(0, 8) + '...',
      requestBody: { 
        ...requestBody, 
        prompt: typeof requestBody.prompt === 'string' 
          ? requestBody.prompt.substring(0, 50) + '...' 
          : requestBody.prompt 
      }
    });

    const response = await fetch(`${baseUrl}/image/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api_token': apiKey,
        'Authorization': `Bearer ${apiKey}`, // Try both authentication methods
      },
      body: JSON.stringify(requestBody),
    });

    console.log('📡 Bria API Response Status:', response.status, response.statusText);

    if (!response.ok) {
      const errorData = await response.text();
      console.error('❌ Bria API Error:', {
        status: response.status,
        statusText: response.statusText,
        errorData,
        headers: Object.fromEntries(response.headers.entries())
      });

      // Parse error details
      let parsedError;
      let userMessage = 'Failed to generate image';
      try {
        parsedError = JSON.parse(errorData);
        const errorMsg = parsedError?.error?.message || parsedError?.message;
        
        // Check for quota exceeded
        if (response.status === 403 && errorMsg?.includes('1000 requests')) {
          userMessage = '🚫 Bria API Quota Exceeded: You\'ve used all 1000 free requests. Please upgrade your Bria plan or use a new API key.';
        } else if (response.status === 403) {
          userMessage = '🔒 Authentication Failed: Invalid API key or insufficient permissions.';
        } else if (response.status === 429) {
          userMessage = '⏳ Rate Limit: Too many requests. Please wait and try again.';
        } else if (errorMsg) {
          userMessage = errorMsg;
        }
      } catch (e) {
        // Use raw error data if parsing fails
      }

      return NextResponse.json(
        { 
          error: userMessage,
          details: parsedError || errorData,
          status: response.status,
          statusText: response.statusText,
        },
        { status: response.status }
      );
    }

    const { request_id, status_url } = await response.json();

    // Step 2: Poll the status endpoint until complete
    let attempts = 0;
    const maxAttempts = 60; // 60 attempts with 1s intervals = 60s max wait
    
    while (attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second
      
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
        // Parse structured_prompt if it's a string to avoid char-by-char encoding
        let parsedStructuredPrompt = statusData.result.structured_prompt;
        if (typeof parsedStructuredPrompt === 'string') {
          try {
            parsedStructuredPrompt = JSON.parse(parsedStructuredPrompt);
          } catch (e) {
            console.error('Failed to parse structured_prompt:', e);
            parsedStructuredPrompt = {};
          }
        }

        return NextResponse.json({
          request_id: statusData.request_id,
          status: statusData.status,
          url: statusData.result.image_url,
          seed: statusData.result.seed,
          structured_prompt: parsedStructuredPrompt,
          is_hdr: enableHDR,
          color_depth: enableHDR ? '16-bit' : '8-bit'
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
      { error: 'Image generation timeout', request_id, status_url },
      { status: 408 }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
