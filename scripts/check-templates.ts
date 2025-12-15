import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

async function checkTemplates() {
  const { data, error } = await supabase
    .from('templates')
    .select('id, name, category, genre, art_style, tone, story_content')
    .order('sort_order');

  if (error) {
    console.error('Error:', error);
    process.exit(1);
  }

  console.log('\n=== TEMPLATES TABLE ===\n');
  data.forEach((t: any, i: number) => {
    console.log(`${i + 1}. ${t.name}`);
    console.log(`   Category: ${t.category}`);
    console.log(`   Genre: ${t.genre || 'NULL'}`);
    console.log(`   Art Style: ${t.art_style || 'NULL'}`);
    console.log(`   Tone: ${t.tone || 'NULL'}`);
    console.log(`   Story: ${t.story_content ? (t.story_content.substring(0, 80) + '...') : 'NULL'}`);
    console.log('');
  });
  
  console.log(`\nTotal templates: ${data.length}`);
}

checkTemplates();
