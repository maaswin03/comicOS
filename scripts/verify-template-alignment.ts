import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

config({ path: '.env.local' });

interface Template {
  name: string;
  category: string;
  genre?: string;
  art_style?: string;
  tone?: string;
  story_content?: string;
  template_data?: {
    pages?: number;
    panels_per_page?: number;
    story_structure?: string;
  };
}

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

async function verifyTemplateAlignment() {
  const { data, error } = await supabase
    .from('templates')
    .select('*')
    .order('sort_order');

  if (error) {
    console.error('Error:', error);
    process.exit(1);
  }

  console.log('\n=== TEMPLATE ALIGNMENT VERIFICATION ===\n');
  
  data.forEach((t: Template, i: number) => {
    console.log(`\n${i + 1}. ${t.name}`);
    console.log(`   Category: ${t.category}`);
    console.log(`   Genre: ${t.genre || 'N/A'}`);
    console.log(`   Art Style: ${t.art_style || 'N/A'}`);
    console.log(`   Tone: ${t.tone || 'N/A'}`);
    console.log(`   Template Data:`);
    console.log(`      Pages: ${t.template_data?.pages || 'N/A'}`);
    console.log(`      Panels/Page: ${t.template_data?.panels_per_page || 'N/A'}`);
    console.log(`      Story Structure: ${t.template_data?.story_structure || 'N/A'}`);
    
    // Check alignment
    const issues = [];
    
    // Check if story_content exists
    if (!t.story_content || t.story_content.length < 100) {
      issues.push('❌ Story content is too short or missing');
    } else {
      const content = t.story_content.toLowerCase();
      
      // Category-specific checks
      if (t.category === 'layout') {
        // Check if mentions panel count
        const panelCount = t.template_data?.panels_per_page;
        if (panelCount && !content.includes(`${panelCount}-panel`) && !content.includes(`${panelCount} panel`)) {
          issues.push(`⚠️  Story doesn't mention ${panelCount}-panel layout`);
        }
        
        // Layout templates should focus on structure
        if (!content.includes('layout') && !content.includes('panel')) {
          issues.push('⚠️  Story doesn\'t discuss layout/panels');
        }
      }
      
      if (t.category === 'story') {
        // Check if mentions page count or story structure
        const pages = t.template_data?.pages;
        const structure = t.template_data?.story_structure;
        
        if (pages && pages > 10 && !content.includes('page') && !content.includes('story')) {
          issues.push(`⚠️  Story doesn't mention multi-page narrative (${pages} pages)`);
        }
        
        if (structure && !content.includes(structure.replace('_', ' '))) {
          issues.push(`⚠️  Story doesn't mention ${structure.replace('_', ' ')} structure`);
        }
        
        // Should have narrative content
        if (content.length < 300) {
          issues.push('⚠️  Story content is too short for story template');
        }
      }
      
      if (t.category === 'style') {
        // Check if mentions art style
        if (t.art_style && !content.includes(t.art_style.toLowerCase())) {
          issues.push(`⚠️  Story doesn't mention ${t.art_style} art style`);
        }
        
        // Should focus on visual aesthetics
        if (!content.includes('style') && !content.includes('aesthetic') && !content.includes('art')) {
          issues.push('⚠️  Story doesn\'t discuss visual style');
        }
      }
      
      if (t.category === 'complete') {
        // Should have full narrative
        if (content.length < 500) {
          issues.push('⚠️  Story content too short for complete template');
        }
        
        // Check genre alignment
        if (t.genre && !content.includes(t.genre.toLowerCase())) {
          issues.push(`⚠️  Story doesn't match ${t.genre} genre theme`);
        }
        
        const pages = t.template_data?.pages;
        if (pages && !content.includes('page') && pages > 20) {
          issues.push(`⚠️  Doesn't mention page count (${pages} pages)`);
        }
      }
      
      // Check genre/tone alignment
      if (t.genre) {
        const genre = t.genre.toLowerCase();
        const genreKeywords: Record<string, string[]> = {
          'adventure': ['adventure', 'journey', 'quest'],
          'mystery': ['mystery', 'detective', 'investigation', 'clue'],
          'romance': ['romance', 'love', 'relationship'],
          'horror': ['horror', 'dark', 'fear', 'terror'],
          'comedy': ['comedy', 'funny', 'humor', 'laugh'],
          'superhero': ['superhero', 'hero', 'power', 'save'],
          'science fiction': ['sci-fi', 'space', 'future', 'alien'],
          'action': ['action', 'battle', 'fight'],
        };
        
        const keywords = genreKeywords[genre] || [genre];
        if (!keywords.some(k => content.includes(k))) {
          issues.push(`⚠️  Story doesn't match ${t.genre} genre theme`);
        }
      }
    }
    
    if (issues.length > 0) {
      console.log(`\n   Issues:`);
      issues.forEach(issue => console.log(`      ${issue}`));
    } else {
      console.log(`   ✅ All checks passed - story aligns with template specs`);
    }
  });
  
  console.log('\n\n=== SUMMARY ===');
  console.log(`Total templates checked: ${data.length}`);
}

verifyTemplateAlignment();
