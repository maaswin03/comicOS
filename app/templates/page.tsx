'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Sidebar from '@/components/ui/Sidebar';
import Header from '@/components/ui/Header';
import { useSidebar } from '@/lib/sidebar-context';
import { createClient } from '@/lib/supabase/client';

interface Template {
  id: string;
  name: string;
  description: string;
  preview_image_url?: string;
  category: 'layout' | 'story' | 'style' | 'complete';
  is_premium: boolean;
  usage_count: number;
  genre?: string;
  tags?: string[];
  art_style?: string;
  tone?: string;
  story_content?: string;
  template_data: {
    pages?: number;
    panels_per_page?: number;
    story_structure?: string;
    art_style?: string;
    genre?: string;
    tone?: string;
    panel_guides?: unknown[];
    page_layouts?: unknown[];
    style_config?: unknown;
  };
}

type CategoryFilter = 'all' | 'layout' | 'story' | 'style' | 'complete';

export default function TemplatesPage() {
  const router = useRouter();
  const { isMinimized } = useSidebar();
  
  const [templates, setTemplates] = useState<Template[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);

  const fetchTemplates = useCallback(async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      
      const { data, error } = await supabase
        .from('templates')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });
      
      if (error) throw error;
      
      if (data && data.length > 0) {
        setTemplates(data);
      } else {
        setTemplates([]);
      }
    } catch {
      setTemplates([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  const getFilteredTemplates = () => {
    let filtered = templates;

    if (categoryFilter !== 'all') {
      filtered = filtered.filter(t => t.category === categoryFilter);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(t => 
        t.name.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query) ||
        t.genre?.toLowerCase().includes(query) ||
        t.art_style?.toLowerCase().includes(query) ||
        t.tone?.toLowerCase().includes(query) ||
        t.tags?.some(tag => tag.toLowerCase().includes(query))
      );
    }

    return filtered;
  };

  const applyTemplate = async (template: Template) => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      router.push('/auth/login');
      return;
    }

    const storySummary = generateStorySummary(template);
    const storyContent = template.story_content || generateStorySummary(template);
    const genre = template.genre || template.template_data.genre;
    const artStyle = template.art_style || template.template_data.art_style;
    const tone = template.tone || template.template_data.tone;
    
    const params = new URLSearchParams({
      mode: 'ai',
      templateId: template.id,
      title: `My ${template.name}`,
      summary: storySummary,
      story: storyContent,
      ...(genre && { genre: genre.toLowerCase() }),
      ...(artStyle && { artStyle: artStyle.toLowerCase().replace(/ /g, '-') }),
      ...(tone && { tone: tone.toLowerCase() }),
      ...(template.preview_image_url && { coverImageUrl: template.preview_image_url }),
      targetAudience: 'young-adults',
      tags: generateTags(template),
    });

    router.push(`/create/details?${params.toString()}`);
  };

  const generateStorySummary = (template: Template) => {
    const artStyle = template.art_style || template.template_data.art_style;
    const genre = template.genre || template.template_data.genre;
    
    const summaries: Record<string, string> = {
      'layout': `A compelling comic using the ${template.name} format. This template provides ${template.template_data.panels_per_page} panels per page for dynamic storytelling.`,
      'story': `${template.description}${template.template_data.pages ? ` This ${template.template_data.pages}-page story follows a carefully structured narrative with key plot points and character development.` : ''}`,
      'style': `A visually stunning comic${artStyle ? ` featuring ${artStyle} artwork` : ''}. ${template.description}`,
      'complete': `${template.description}${template.template_data.pages ? ` This complete ${template.template_data.pages}-page` : ''}${genre ? ` ${genre} story` : ''}${artStyle ? ` features ${artStyle} art style` : ''}${template.template_data.story_structure ? ` and follows a ${template.template_data.story_structure.replace(/_/g, ' ')} structure` : ''}.`,
    };
    return summaries[template.category] || template.description;
  };

  const generateTags = (template: Template) => {
    if (template.tags && template.tags.length > 0) {
      return template.tags.join(', ');
    }
    
    const tags = [];
    const genre = template.genre || template.template_data.genre;
    const artStyle = template.art_style || template.template_data.art_style;
    
    if (genre) tags.push(genre.toLowerCase());
    if (artStyle) tags.push(artStyle.toLowerCase());
    if (template.template_data.story_structure) tags.push(template.template_data.story_structure.replace(/_/g, '-'));
    if (template.category === 'style') tags.push('artistic', 'visual');
    if (template.category === 'complete') tags.push('complete', 'ready-to-use');
    return tags.join(', ');
  };

  const categories = [
    { value: 'all', label: 'All Templates' },
    { value: 'layout', label: 'Layout' },
    { value: 'story', label: 'Story' },
    { value: 'style', label: 'Art Style' },
    { value: 'complete', label: 'Complete' },
  ];

  const filteredTemplates = getFilteredTemplates();

  if (loading) {
    return (
      <div className="flex min-h-screen bg-background">
        <Sidebar currentPath="/templates" />
        <main className={`flex-1 transition-all duration-300 ${isMinimized ? 'lg:ml-16' : 'lg:ml-64'}`}>
          <Header title="Templates" subtitle="Loading..." />
          <div className="flex items-center justify-center h-[calc(100vh-80px)]">
            <svg className="animate-spin h-12 w-12 text-accent-magenta" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar currentPath="/templates" />
      
      <main className={`flex-1 transition-all duration-300 ${isMinimized ? 'lg:ml-16' : 'lg:ml-64'}`}>
        <Header 
          title="Templates" 
          subtitle="Quick-start your comic with pre-made templates" 
        />

        <div className="px-4 sm:px-6 lg:px-8 pb-6 lg:pb-8 pt-4 sm:pt-6 space-y-4 sm:space-y-6">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-4 sm:mx-0 px-4 sm:px-0">
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setCategoryFilter(cat.value as CategoryFilter)}
                className={`px-4 sm:px-6 py-2 sm:py-3 font-bold uppercase text-xs tracking-wider whitespace-nowrap transition-all ${
                  categoryFilter === cat.value
                    ? 'bg-accent-magenta text-background border-2 border-accent-magenta'
                    : 'bg-foreground/5 text-foreground/60 hover:bg-foreground/10 border-2 border-transparent'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:max-w-md">
            <input
              type="text"
              placeholder="Search templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2.5 sm:py-2 pl-10 bg-foreground/5 border border-foreground/10 text-foreground placeholder:text-foreground/40 focus:outline-none focus:border-accent-magenta text-sm sm:text-base"
            />
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          {filteredTemplates.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
              {filteredTemplates.map((template) => (
                <div
                  key={template.id}
                  className="border-2 border-foreground/10 hover:border-accent-magenta/50 transition-all group cursor-pointer"
                  onClick={() => setSelectedTemplate(template)}
                >
                  {/* Thumbnail */}
                  <div className="w-full h-48 sm:h-56 md:h-64 bg-linear-to-br from-accent-magenta/10 to-accent-cyan/10 flex items-center justify-center relative overflow-hidden border-b-2 border-foreground/10">
                    {template.preview_image_url ? (
                      <Image
                        src={template.preview_image_url} 
                        alt={template.name}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      />
                    ) : (
                      <div className="text-center px-2">
                        <div className="text-xs font-bold uppercase tracking-wider text-foreground/40 mb-2">
                          {template.category}
                        </div>
                        <div className="text-xl sm:text-2xl font-black text-accent-magenta/20">
                          TEMPLATE
                        </div>
                      </div>
                    )}
                    
                    {template.is_premium && (
                      <div className="absolute top-3 right-3 px-3 py-1 bg-accent-magenta text-background text-xs font-black uppercase tracking-wide">
                        ADVANCED
                      </div>
                    )}
                  </div>

                  <div className="p-3 sm:p-4 space-y-2 sm:space-y-3">
                    <h3 className="font-bold text-sm sm:text-base text-foreground group-hover:text-accent-magenta transition-colors line-clamp-1">
                      {template.name}
                    </h3>
                    
                    <p className="text-xs sm:text-sm text-foreground/60 line-clamp-2">
                      {template.description}
                    </p>

                    <div className="flex flex-wrap gap-2 text-xs">
                      {template.template_data.pages && (
                        <span className="px-2 py-1 bg-foreground/5 text-foreground/60 font-bold uppercase tracking-wide border border-foreground/10">
                          {template.template_data.pages} pages
                        </span>
                      )}
                      {template.template_data.panels_per_page && (
                        <span className="px-2 py-1 bg-foreground/5 text-foreground/60 font-bold uppercase tracking-wide border border-foreground/10">
                          {template.template_data.panels_per_page} panels
                        </span>
                      )}
                      {(template.genre || template.template_data.genre) && (
                        <span className="px-2 py-1 bg-accent-magenta/10 text-accent-magenta font-bold uppercase tracking-wide border border-accent-magenta/20">
                          {template.genre || template.template_data.genre}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 sm:py-20 border-2 border-dashed border-foreground/10">
              <div className="w-20 h-20 bg-foreground/5 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-10 h-10 text-foreground/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">No templates found</h3>
              <p className="text-foreground/60">Try adjusting your search or filters</p>
            </div>
          )}
        </div>
      </main>

      {/* Template Detail Modal */}
      {selectedTemplate && (
        <div 
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-3 sm:p-4"
          onClick={() => setSelectedTemplate(null)}
        >
          <div 
            className="bg-background border-2 border-foreground/20 max-w-2xl w-full max-h-[90vh] overflow-y-auto m-safe"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <h2 className="text-xl sm:text-2xl font-black text-foreground mb-2 line-clamp-2">{selectedTemplate.name}</h2>
                  <div className="flex gap-2 items-center flex-wrap">
                    <span className={`px-2 sm:px-3 py-1 text-xs sm:text-sm font-semibold ${
                      selectedTemplate.category === 'layout' ? 'bg-blue-500/10 text-blue-500' :
                      selectedTemplate.category === 'story' ? 'bg-purple-500/10 text-purple-500' :
                      selectedTemplate.category === 'style' ? 'bg-pink-500/10 text-pink-500' :
                      'bg-accent-magenta/10 text-accent-magenta'
                    }`}>
                      {selectedTemplate.category.toUpperCase()}
                    </span>
                    {selectedTemplate.is_premium && (
                      <span className="px-2 sm:px-3 py-1 bg-accent-magenta/10 text-accent-magenta text-xs sm:text-sm font-semibold">
                        ⚡ ADVANCED
                      </span>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => setSelectedTemplate(null)}
                  className="p-1.5 sm:p-2 hover:bg-foreground/5 transition-colors shrink-0"
                >
                  <svg className="w-5 h-5 sm:w-6 sm:h-6 text-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <p className="text-foreground/80 text-sm sm:text-base lg:text-lg">{selectedTemplate.description}</p>

              <div className="space-y-3">
                <h3 className="font-bold text-sm sm:text-base text-foreground">Template Includes:</h3>
                <div className="grid grid-cols-2 gap-2 sm:gap-3">
                  {selectedTemplate.template_data.pages && (
                    <div className="p-2 sm:p-3 bg-foreground/5 border border-foreground/10">
                      <div className="text-xs sm:text-sm text-foreground/60 mb-1">Pages</div>
                      <div className="font-bold text-sm sm:text-base text-foreground">{selectedTemplate.template_data.pages}</div>
                    </div>
                  )}
                  {selectedTemplate.template_data.panels_per_page && (
                    <div className="p-2 sm:p-3 bg-foreground/5 border border-foreground/10">
                      <div className="text-xs sm:text-sm text-foreground/60 mb-1">Panels per Page</div>
                      <div className="font-bold text-sm sm:text-base text-foreground">{selectedTemplate.template_data.panels_per_page}</div>
                    </div>
                  )}
                  {(selectedTemplate.genre || selectedTemplate.template_data.genre) && (
                    <div className="p-2 sm:p-3 bg-foreground/5 border border-foreground/10">
                      <div className="text-xs sm:text-sm text-foreground/60 mb-1">Genre</div>
                      <div className="font-bold text-sm sm:text-base text-foreground">{selectedTemplate.genre || selectedTemplate.template_data.genre}</div>
                    </div>
                  )}
                  {(selectedTemplate.art_style || selectedTemplate.template_data.art_style) && (
                    <div className="p-2 sm:p-3 bg-foreground/5 border border-foreground/10">
                      <div className="text-xs sm:text-sm text-foreground/60 mb-1">Art Style</div>
                      <div className="font-bold text-sm sm:text-base text-foreground">{selectedTemplate.art_style || selectedTemplate.template_data.art_style}</div>
                    </div>
                  )}
                  {selectedTemplate.template_data.story_structure && (
                    <div className="p-2 sm:p-3 bg-foreground/5 border border-foreground/10 col-span-2">
                      <div className="text-xs sm:text-sm text-foreground/60 mb-1">Story Structure</div>
                      <div className="font-bold text-sm sm:text-base text-foreground capitalize">{selectedTemplate.template_data.story_structure.replace(/_/g, ' ')}</div>
                    </div>
                  )}
                </div>
              </div>
              <button
                onClick={() => applyTemplate(selectedTemplate)}
                className="w-full px-4 sm:px-6 py-3 sm:py-4 font-black uppercase text-xs sm:text-sm tracking-wider transition-colors bg-accent-magenta text-background hover:bg-accent-magenta/90 border-2 border-accent-magenta"
              >
                Use This Template
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
