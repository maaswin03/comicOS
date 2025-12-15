import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const storyContent = {
  layout: {
    '6-Panel Classic Layout': `This versatile 6-panel layout has been the backbone of comic storytelling for decades. Each panel flows naturally from one to the next, creating a rhythm that readers instinctively follow. Whether you're crafting an action-packed adventure or an intimate character moment, this classic grid provides the perfect canvas.

The top row draws readers in with establishing shots and initial conflict. The middle panels develop tension and showcase key actions or dialogue exchanges. The bottom row delivers impact - whether it's a punchline, a revelation, or a cliffhanger that leaves them wanting more.

Professional comic artists rely on this layout because it works. It gives you room to breathe while maintaining narrative momentum. You can play with panel sizes within the grid, emphasizing important moments with larger frames or quickening the pace with rapid-fire smaller panels.

Perfect for: Action sequences, dialogue-heavy scenes, balanced storytelling, and traditional comic book narratives. This layout adapts to any genre while keeping your story clear and engaging.`,

    'Manga 4-Panel Strip': `The iconic 4-koma format has captured hearts across Japan and beyond, and for good reason. This vertical reading format creates an almost musical rhythm - setup, development, twist, punchline. It's storytelling distilled to its purest form.

Each panel serves a specific purpose in this carefully orchestrated dance. Panel one establishes the scene or introduces a concept. Panel two develops or escalates the situation. Panel three delivers the unexpected turn or reaction. Panel four provides the payoff - whether it's laughter, emotion, or a perfect ending beat.

This format excels at character-focused storytelling and slice-of-life moments. It forces you to be concise, to choose each word and image with purpose. There's a zen-like quality to crafting a perfect 4-panel strip - nothing wasted, everything necessary.

Ideal for: Web comics, daily strips, comedy, character moments, and stories that value rhythm over complexity. Master this format, and you'll understand the heart of sequential storytelling.`,

    'Action Splash Page': `Sometimes, a story needs to stop time. A splash page commands attention, demands that readers pause and truly see what's happening. It's cinema on paper - the wide shot that establishes scale, the hero shot that defines character, the money shot that delivers spectacle.

This single-panel format gives you unlimited creative freedom. No borders dividing attention, no competing elements - just pure visual storytelling. Whether it's a hero striking their iconic pose, a massive battle spanning a city, or a quiet character moment that needs to resonate, the splash page delivers.

Use it strategically. A splash page is a promise to your reader that something important is happening. It's the moment the hero arrives, the villain reveals their plan, the truth comes to light, or the impossible becomes real. Make it count.

Perfect for: Character introductions, dramatic reveals, epic battles, emotional peaks, scene transitions, and moments that define your story. One page, infinite impact.`
  },
  
  style: {
    'Dark Fantasy': `Shadows deepen and mysteries lurk in every corner. This dark fantasy aesthetic transforms your comic into something atmospheric and haunting, where gothic architecture meets supernatural dread and moral ambiguity reigns supreme.

The art style embraces deep blacks and dramatic lighting. Every shadow tells a story, every silhouette suggests danger. Colors, when present, are muted and moody - deep crimsons, midnight blues, sickly greens. This isn't a world of bright heroes and clear choices; it's a realm where darkness has depth and texture.

Characters in this style carry weight and history. Their costumes incorporate leather, metal, and flowing fabrics that catch the wind. Architecture looms imposingly - crumbling castles, twisted forests, fog-shrouded streets. Even ordinary objects seem touched by dark magic.

Best suited for: Horror comics, gothic romance, supernatural mysteries, anti-hero stories, and tales where the line between monster and hero blurs. Let the darkness tell your story.`,

    'Chibi Anime': `Welcome to a world where everything is adorable and emotions run big! The chibi style takes your characters and reimagines them with oversized heads, sparkling eyes, and exaggerated expressions that make every feeling crystal clear.

This isn't just about making things cute - it's about distilling personality down to its purest essence. A chibi character's joy is explosive, their sadness is comically overdramatic, their anger is puffed-up and endearing. The simplified proportions create instant visual comedy while making characters immediately endearing.

The chibi aesthetic works magic with serious stories too. By presenting dramatic or intense moments through a chibi lens, you create delightful contrast. Epic battles become playful, tense confrontations become hilarious, and everyday moments radiate warmth and charm.

Perfect for: Comedy series, lighthearted adventures, parody comics, character-focused stories, and any tale that benefits from infectious joy. Embrace the cute, maximize the charm.`,

    'Watercolor Indie': `Soft edges blur into dreamy washes of color, creating a visual poetry that speaks directly to the heart. This watercolor aesthetic brings an artistic, contemplative quality to sequential storytelling, where every panel feels like a small painting.

The technique embraces imperfection - colors bleed into each other naturally, creating organic gradients and happy accidents that add authenticity. Textures layer subtly, building depth through transparency rather than hard lines. Light seems to glow from within the page, gentle and inviting.

This style excels at conveying emotion and atmosphere. Sadness becomes a wash of blue, hope bleeds into warm yellows, memory fades at the edges like old photographs. Characters feel vulnerable and real, their expressions rendered with delicate sensitivity.

Ideal for: Introspective stories, emotional journeys, coming-of-age tales, memoir comics, poetry adaptations, and narratives where feeling matters more than action. Let the colors breathe, let the story flow.`
  }
};

async function updateTemplates() {
  console.log('Updating template story_content...\n');
  
  const updates = [];
  
  updates.push(
    supabase.from('templates').update({ 
      story_content: storyContent.layout['6-Panel Classic Layout'] 
    }).eq('name', '6-Panel Classic Layout')
  );
  
  updates.push(
    supabase.from('templates').update({ 
      story_content: storyContent.layout['Manga 4-Panel Strip'] 
    }).eq('name', 'Manga 4-Panel Strip')
  );
  
  updates.push(
    supabase.from('templates').update({ 
      story_content: storyContent.layout['Action Splash Page'] 
    }).eq('name', 'Action Splash Page')
  );
  
  updates.push(
    supabase.from('templates').update({ 
      story_content: storyContent.style['Dark Fantasy'] 
    }).eq('name', 'Dark Fantasy')
  );
  
  updates.push(
    supabase.from('templates').update({ 
      story_content: storyContent.style['Chibi Anime'] 
    }).eq('name', 'Chibi Anime')
  );
  
  updates.push(
    supabase.from('templates').update({ 
      story_content: storyContent.style['Watercolor Indie'] 
    }).eq('name', 'Watercolor Indie')
  );
  
  const results = await Promise.all(updates);
  
  let successCount = 0;
  let errorCount = 0;
  
  results.forEach((result, i) => {
    if (result.error) {
      console.error(`❌ Update ${i + 1} failed:`, result.error.message);
      errorCount++;
    } else {
      console.log(`✅ Update ${i + 1} successful`);
      successCount++;
    }
  });
  
  console.log(`\n✨ Completed: ${successCount} successful, ${errorCount} failed`);
  
  console.log('\n Verifying updates...\n');
  
  const { data, error } = await supabase
    .from('templates')
    .select('name, story_content')
    .in('category', ['layout', 'style'])
    .order('sort_order');
  
  if (error) {
    console.error('Error verifying:', error);
  } else {
    data.forEach(t => {
      const hasStory = t.story_content && t.story_content.length > 0;
      console.log(`${hasStory ? '✅' : '❌'} ${t.name}: ${hasStory ? 'HAS STORY' : 'MISSING STORY'}`);
    });
  }
}

updateTemplates();
