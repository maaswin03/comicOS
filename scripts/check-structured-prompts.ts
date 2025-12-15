import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

// Load environment variables from .env.local
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkStructuredPrompts() {
  console.log('🔍 Checking structured prompts in database...\n');

  // Get a sample character
  const { data: characters, error: charError } = await supabase
    .from('characters')
    .select('id, name, description, structured_prompt, original_prompt')
    .limit(1);

  if (charError) {
    console.error('❌ Error fetching characters:', charError);
  } else if (characters && characters.length > 0) {
    const char = characters[0];
    console.log('📝 CHARACTER SAMPLE:');
    console.log('Name:', char.name);
    console.log('Description:', char.description?.substring(0, 200) + '...');
    console.log('\nOriginal Prompt:', char.original_prompt?.substring(0, 200) + '...');
    console.log('\n🔧 Structured Prompt:');
    console.log(JSON.stringify(char.structured_prompt, null, 2));
    console.log('\n' + '='.repeat(80) + '\n');
  } else {
    console.log('⚠️  No characters found\n');
  }

  // Get a sample environment
  const { data: environments, error: envError } = await supabase
    .from('environments')
    .select('id, name, description, structured_prompt, original_prompt')
    .limit(1);

  if (envError) {
    console.error('❌ Error fetching environments:', envError);
  } else if (environments && environments.length > 0) {
    const env = environments[0];
    console.log('🌍 ENVIRONMENT SAMPLE:');
    console.log('Name:', env.name);
    console.log('Description:', env.description?.substring(0, 200) + '...');
    console.log('\nOriginal Prompt:', env.original_prompt?.substring(0, 200) + '...');
    console.log('\n🔧 Structured Prompt:');
    console.log(JSON.stringify(env.structured_prompt, null, 2));
    console.log('\n' + '='.repeat(80) + '\n');
  } else {
    console.log('⚠️  No environments found\n');
  }

  // Check a panel to see what's being stored there
  const { data: panels, error: panelError } = await supabase
    .from('panels')
    .select('id, panel_number, prompt')
    .limit(1);

  if (panelError) {
    console.error('❌ Error fetching panels:', panelError);
  } else if (panels && panels.length > 0) {
    const panel = panels[0];
    console.log('🎨 PANEL SAMPLE:');
    console.log('Panel Number:', panel.panel_number);
    console.log('\n🔧 Panel Prompt Data:');
    console.log(JSON.stringify(panel.prompt, null, 2));
    console.log('\n' + '='.repeat(80) + '\n');
  } else {
    console.log('⚠️  No panels found\n');
  }

  console.log('✅ Check complete!\n');
  console.log('💡 Analysis:');
  console.log('- If structured_prompt is empty {} or has minimal data, Bria may not be returning detailed prompts');
  console.log('- If structured_prompt has detailed JSON, consistency should work better');
  console.log('- Character descriptions should be extremely detailed for best results\n');
}

checkStructuredPrompts();
