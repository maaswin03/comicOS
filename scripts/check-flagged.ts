import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

async function checkIssues() {
  const { data } = await supabase
    .from('templates')
    .select('name, category, genre, art_style, template_data, story_content')
    .in('name', ['Action Splash Page', 'Hero\'s Journey', 'Chibi Anime', 'Watercolor Indie', 'Superhero Origin Story', 'Sci-Fi Space Opera', 'Romance Drama Series', 'Mystery Investigation', 'Romance Arc']);

  data?.forEach(t => {
    console.log(`\n=== ${t.name} (${t.category}) ===`);
    console.log(`Genre: ${t.genre}`);
    console.log(`Art Style: ${t.art_style}`);
    console.log(`Pages: ${t.template_data?.pages}`);
    console.log(`Story Structure: ${t.template_data?.story_structure}`);
    console.log(`\nStory Preview:`);
    console.log(t.story_content.substring(0, 250) + '...\n');
  });
}

checkIssues();
