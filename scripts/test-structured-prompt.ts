import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const briaBaseUrl = process.env.BRIA_BASE_URL!;
const briaApiKey = process.env.BRIA_API_KEY!;

if (!supabaseUrl || !supabaseAnonKey || !briaBaseUrl || !briaApiKey) {
  console.error('❌ Missing environment variables');
  process.exit(1);
}

// Use service key if available (bypasses RLS), otherwise use anon key
const supabaseKey = supabaseServiceKey || supabaseAnonKey;
const supabase = createClient(supabaseUrl, supabaseKey);

async function testStructuredPrompt() {
  console.log('🔍 Testing with Character & Environment from Database\n');

  // Fetch character
  const { data: characters, error: charError } = await supabase
    .from('characters')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(1);

  if (charError || !characters || characters.length === 0) {
    console.error('❌ No characters found:', charError?.message || 'Empty table');
    console.log('💡 Generate a comic first to populate the database.\n');
    return;
  }

  const char = characters[0];
  console.log('✅ Found Character:', char.name);
  console.log('Description:', char.description?.substring(0, 150) + '...');
  console.log('Has structured_prompt:', !!char.structured_prompt);
  if (char.structured_prompt) {
    console.log('Structured prompt keys:', Object.keys(char.structured_prompt).slice(0, 5).join(', '));
  }
  console.log('');

  // Fetch environment
  const { data: environments, error: envError } = await supabase
    .from('environments')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(1);

  if (envError || !environments || environments.length === 0) {
    console.error('❌ No environments found:', envError?.message || 'Empty table');
    console.log('💡 Generate a comic first to populate the database.\n');
    return;
  }

  const env = environments[0];
  console.log('✅ Found Environment:', env.name);
  console.log('Description:', env.description?.substring(0, 150) + '...');
  console.log('Has structured_prompt:', !!env.structured_prompt);
  if (env.structured_prompt) {
    console.log('Structured prompt keys:', Object.keys(env.structured_prompt).slice(0, 5).join(', '));
  }
  console.log('\n' + '='.repeat(80) + '\n');

  console.log('✅ Found Environment:', env.name);
  console.log('Description:', env.description?.substring(0, 150) + '...');
  console.log('Has structured_prompt:', !!env.structured_prompt);
  if (env.structured_prompt) {
    console.log('Structured prompt keys:', Object.keys(env.structured_prompt).slice(0, 5).join(', '));
  }
  console.log('\n' + '='.repeat(80) + '\n');

  // Build combined structured prompt using BOTH character and environment structured_prompts
  console.log('🔧 Building Combined Panel Structured Prompt...\n');
  
  // Extract character structured data
  const charStructured = char.structured_prompt || {};
  const envStructured = env.structured_prompt || {};
  
  console.log('📦 Character structured_prompt sample:');
  console.log(JSON.stringify(charStructured, null, 2).substring(0, 500) + '...\n');
  
  console.log('📦 Environment structured_prompt sample:');
  console.log(JSON.stringify(envStructured, null, 2).substring(0, 500) + '...\n');

  // Create panel-specific structured prompt combining both
  const panelStructuredPrompt = {
    short_description: `Comic book panel showing ${char.name} in ${env.name}. ${char.description?.substring(0, 150)}`,
    objects: [
      {
        name: char.name,
        description: char.description || 'character',
        position: 'center',
        size: 'medium',
        action: 'standing confidently',
        // Include character's structured details if available
        ...(charStructured.objects?.[0] || {})
      }
    ],
    background_setting: `${env.name}: ${env.description}`,
    lighting: envStructured.lighting || {
      type: 'natural',
      direction: 'front',
      intensity: 'bright',
      mood: 'neutral'
    },
    aesthetics: envStructured.aesthetics || {
      style: 'comic book art',
      color_scheme: 'vibrant',
      mood: 'dramatic',
      composition: 'medium shot'
    },
    context: `Professional comic book panel combining character from database (${char.name}) with environment from database (${env.name}). Maintaining visual consistency.`
  };

  console.log('🎨 FINAL COMBINED STRUCTURED PROMPT TO SEND:');
  console.log('='.repeat(80));
  console.log(JSON.stringify(panelStructuredPrompt, null, 2));
  console.log('='.repeat(80));
  console.log('\n');

  // Test with Bria API
  console.log('🚀 Testing Panel Generation with Bria API...\n');

  const testPrompt = `Comic book panel: ${char.name} in ${env.name}. ${char.description?.substring(0, 100)}. ${env.description?.substring(0, 100)}. Professional comic illustration.`;

  try {
    // Build request body with structured fields at top level
    const requestBody: any = {
      prompt: testPrompt,
      width: 1024,
      height: 768,
      // Spread structured fields at top level (Bria's required format)
      ...panelStructuredPrompt
    };

    console.log('📤 REQUEST BODY STRUCTURE:');
    console.log('Fields being sent:', Object.keys(requestBody).join(', '));
    console.log('\n📋 Full Request Body:');
    console.log(JSON.stringify(requestBody, null, 2));
    console.log('\n' + '='.repeat(80) + '\n');
    const response = await fetch(`${briaBaseUrl}/image/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api_token': briaApiKey,
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('❌ API Error:', response.status, errorData);
      return;
    }

    const { request_id, status_url } = await response.json();
    console.log('✅ Generation started:', request_id);

    // Step 2: Poll for completion
    let attempts = 0;
    const maxAttempts = 30;

    while (attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const statusResponse = await fetch(status_url, {
        headers: { 'api_token': briaApiKey },
      });

      if (!statusResponse.ok) {
        console.error('❌ Status check failed:', statusResponse.status);
        return;
      }

      const statusData = await statusResponse.json();
      console.log(`⏳ Status: ${statusData.status} (attempt ${attempts + 1}/${maxAttempts})`);

      if (statusData.status === 'COMPLETED' && statusData.result) {
        console.log('\n✅ SUCCESS!');
        console.log('Image URL:', statusData.result.image_url);
        console.log('Seed:', statusData.result.seed);
        console.log('\nReturned structured_prompt type:', typeof statusData.result.structured_prompt);
        
        if (statusData.result.structured_prompt) {
          console.log('\nReturned structured_prompt preview:');
          const returnedPrompt = typeof statusData.result.structured_prompt === 'string' 
            ? statusData.result.structured_prompt.substring(0, 200)
            : JSON.stringify(statusData.result.structured_prompt).substring(0, 200);
          console.log(returnedPrompt + '...');
        }
        return;
      }

      if (statusData.status === 'FAILED' || statusData.error) {
        console.error('❌ Generation failed:', JSON.stringify(statusData, null, 2));
        return;
      }

      attempts++;
    }

    console.log('⏰ Timeout after', maxAttempts, 'attempts');

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testStructuredPrompt();
