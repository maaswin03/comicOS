import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY; // Try service key if available

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase credentials');
  process.exit(1);
}

// Use service key if available (bypasses RLS), otherwise use anon key
const supabaseKey = supabaseServiceKey || supabaseAnonKey;
const usingServiceKey = !!supabaseServiceKey;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkDatabase() {
  console.log('📊 Database Status Check\n');
  console.log('Using URL:', supabaseUrl);
  console.log('Auth Mode:', usingServiceKey ? '🔓 Service Role (bypasses RLS)' : '🔒 Anon Key (RLS enabled)');
  console.log('');

  // Check projects with error handling
  const { count: projectCount, error: projectError } = await supabase
    .from('projects')
    .select('*', { count: 'exact', head: true });
  
  if (projectError) {
    console.log('❌ Projects Error:', projectError.message);
    console.log('   Code:', projectError.code);
    console.log('   Details:', projectError.details);
  }
  console.log('Projects:', projectCount || 0);

  // Check characters with error handling
  const { count: charCount, error: charError } = await supabase
    .from('characters')
    .select('*', { count: 'exact', head: true });
  
  if (charError) {
    console.log('❌ Characters Error:', charError.message);
    console.log('   Hint:', charError.hint);
  }
  console.log('Characters:', charCount || 0);

  // Check environments
  const { count: envCount } = await supabase
    .from('environments')
    .select('*', { count: 'exact', head: true });
  console.log('Environments:', envCount || 0);

  // Check panels
  const { count: panelCount } = await supabase
    .from('panels')
    .select('*', { count: 'exact', head: true });
  console.log('Panels:', panelCount || 0);

  console.log('\n');

  // Show recent project
  if (projectCount && projectCount > 0) {
    const { data: projects } = await supabase
      .from('projects')
      .select('id, title, art_style, genre, created_at')
      .order('created_at', { ascending: false })
      .limit(1);
    
    if (projects && projects.length > 0) {
      console.log('📁 Most Recent Project:');
      console.log('  ID:', projects[0].id);
      console.log('  Title:', projects[0].title);
      console.log('  Style:', projects[0].art_style);
      console.log('  Genre:', projects[0].genre);
      console.log('  Created:', new Date(projects[0].created_at).toLocaleString());
    }
  }

  if ((charCount || 0) === 0 && (envCount || 0) === 0) {
    console.log('\n💡 No characters or environments found.');
    console.log('   Start by creating a new comic in the app!');
  } else {
    // Show sample data if exists
    if ((charCount || 0) > 0) {
      const { data: chars } = await supabase
        .from('characters')
        .select('id, name, description, structured_prompt')
        .order('created_at', { ascending: false })
        .limit(3);
      
      if (chars && chars.length > 0) {
        console.log('\n👥 Sample Characters:');
        chars.forEach((char, i) => {
          console.log(`  ${i + 1}. ${char.name}`);
          console.log(`     Desc: ${char.description?.substring(0, 80)}...`);
          console.log(`     Has structured_prompt: ${!!char.structured_prompt}`);
        });
      }
    }

    if ((envCount || 0) > 0) {
      const { data: envs } = await supabase
        .from('environments')
        .select('id, name, description, structured_prompt')
        .order('created_at', { ascending: false })
        .limit(3);
      
      if (envs && envs.length > 0) {
        console.log('\n🏙️ Sample Environments:');
        envs.forEach((env, i) => {
          console.log(`  ${i + 1}. ${env.name}`);
          console.log(`     Desc: ${env.description?.substring(0, 80)}...`);
          console.log(`     Has structured_prompt: ${!!env.structured_prompt}`);
        });
      }
    }
  }
}

checkDatabase();

