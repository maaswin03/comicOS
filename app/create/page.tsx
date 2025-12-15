'use client';

import Sidebar from '@/components/ui/Sidebar';
import Header from '@/components/ui/Header';
import { useSidebar } from '@/lib/sidebar-context';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { getNextStepUrl, getProgressDescription, getProgressPercentage } from '@/lib/progress-tracker';
import { CreationProgress } from '@/types/database';
import Image from 'next/image';

interface DraftProject {
  id: string;
  title: string;
  summary: string;
  cover_image_url?: string;
  creation_progress: CreationProgress;
  updated_at: string;
}

interface Template {
  id: string;
  name: string;
  description: string;
  preview_image_url?: string;
  genre?: string;
  art_style?: string;
  tone?: string;
  story_content?: string;
}

export default function CreateComicPage() {
  const router = useRouter();
  const { isMinimized } = useSidebar();
  const [draftProjects, setDraftProjects] = useState<DraftProject[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        const { data: drafts } = await supabase
          .from('projects')
          .select('id, title, summary, cover_image_url, creation_progress, updated_at')
          .eq('user_id', user.id)
          .eq('status', 'draft')
          .order('updated_at', { ascending: false })
          .limit(3);

        if (drafts) {
          setDraftProjects(drafts);
        }
      }

      const { data: templateData } = await supabase
        .from('templates')
        .select('id, name, description, preview_image_url, genre, art_style, tone, story_content')
        .eq('is_active', true)
        .order('usage_count', { ascending: false })
        .limit(3);

      if (templateData) {
        setTemplates(templateData);
      }

      setLoading(false);
    };

    fetchData();
  }, []);

  const handleMethodSelect = (mode: 'ai' | 'manual') => {
    router.push(`/create/details?mode=${mode}`);
  };

  const handleTemplateSelect = (template: Template) => {
    const params = new URLSearchParams({
      mode: 'ai',
      title: template.name,
      summary: template.description,
      story: template.story_content || '',
      genre: template.genre || '',
      artStyle: template.art_style || '',
      tone: template.tone || '',
      coverImageUrl: template.preview_image_url || ''
    });
    router.push(`/create/details?${params.toString()}`);
  };

  const resumeProject = (project: DraftProject) => {
    const nextUrl = getNextStepUrl(project.id, project.creation_progress);
    router.push(nextUrl);
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar currentPath="/create" />
      
      <main className={`flex-1 transition-all duration-300 ${isMinimized ? 'lg:ml-16' : 'lg:ml-64'}`}>
        <Header 
          title="Create Comic" 
          subtitle="Bring your story to life with AI-powered tools" 
        />

        <div className="max-w-7xl mx-auto px-6 lg:px-8 pb-8 lg:pb-12">
          <div>
            <h2 className="text-2xl font-black text-foreground mb-8">
              Choose Creation Method
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <button
                onClick={() => handleMethodSelect('ai')}
                className="border-2 border-foreground/10 p-8 text-left hover:border-accent-magenta hover:bg-accent-magenta/5 transition-all duration-300 group hover:shadow-xl hover:shadow-accent-magenta/10"
              >
                <div className="w-16 h-16 bg-accent-magenta/10 flex items-center justify-center mb-6 group-hover:bg-accent-magenta/20 transition-all duration-300 group-hover:scale-110">
                  <svg className="w-8 h-8 text-accent-magenta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-xl font-black text-foreground group-hover:text-accent-magenta transition-colors">
                    AI Generation
                  </h3>
                  <span className="px-2 py-1 bg-accent-magenta text-background text-xs font-black">
                    RECOMMENDED
                  </span>
                </div>
                <p className="text-foreground/60 mb-4">
                  Describe your comic story and let AI generate panels, characters, and artwork automatically using FIBO technology.
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-2 py-1 bg-accent-magenta/10 text-accent-magenta text-xs font-semibold">Fast</span>
                  <span className="px-2 py-1 bg-accent-magenta/10 text-accent-magenta text-xs font-semibold">4K Quality</span>
                  <span className="px-2 py-1 bg-accent-magenta/10 text-accent-magenta text-xs font-semibold">Auto Style</span>
                </div>
              </button>

              <button
                onClick={() => handleMethodSelect('manual')}
                className="border-2 border-foreground/10 p-8 text-left hover:border-accent-magenta hover:bg-accent-magenta/5 transition-all duration-300 group hover:shadow-xl hover:shadow-accent-magenta/10"
              >
                <div className="w-16 h-16 bg-foreground/10 flex items-center justify-center mb-6 group-hover:bg-accent-magenta/10 transition-all duration-300 group-hover:scale-110">
                  <svg className="w-8 h-8 text-foreground/60 group-hover:text-accent-magenta transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </div>
                <h3 className="text-xl font-black text-foreground mb-4 group-hover:text-accent-magenta transition-colors">
                  Manual Design
                </h3>
                <p className="text-foreground/60 mb-4">
                  Start with a blank canvas and create your comic from scratch with full control over every element.
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-2 py-1 bg-foreground/10 text-foreground/60 text-xs font-semibold">Full Control</span>
                  <span className="px-2 py-1 bg-foreground/10 text-foreground/60 text-xs font-semibold">Custom Layout</span>
                  <span className="px-2 py-1 bg-foreground/10 text-foreground/60 text-xs font-semibold">Advanced</span>
                </div>
              </button>
            </div>

            {!loading && draftProjects.length > 0 && (
              <div className="mt-16">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-black text-foreground">Resume Draft Projects</h2>
                  <a href="/my-comics?filter=draft" className="text-sm font-bold text-accent-magenta hover:underline hover:text-accent-magenta/80 transition-colors">
                    View All Drafts →
                  </a>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {draftProjects.map((project) => (
                    <button
                      key={project.id}
                      onClick={() => resumeProject(project)}
                      className="border-2 border-foreground/10 text-left hover:border-accent-magenta hover:bg-accent-magenta/5 transition-all duration-300 group hover:shadow-lg hover:shadow-accent-magenta/10 overflow-hidden"
                    >
                      <div className="h-48 sm:h-56 md:h-64 bg-foreground/5 overflow-hidden relative">
                        {project.cover_image_url ? (
                          <Image src={project.cover_image_url} alt={project.title} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
                        ) : (
                          <div className="w-full h-full bg-linear-to-br from-accent-magenta/20 to-accent-magenta/5 flex items-center justify-center group-hover:from-accent-magenta/30 group-hover:to-accent-magenta/10 transition-all duration-300">
                            <svg className="w-12 h-12 text-accent-magenta/40 group-hover:text-accent-magenta/60 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </div>
                        )}
                        <span className="absolute top-3 right-3 px-2 py-1 bg-accent-cyan text-background text-xs font-bold uppercase">
                          DRAFT
                        </span>
                      </div>
                      <div className="p-5">
                        <h4 className="font-bold text-lg text-foreground group-hover:text-accent-magenta transition-colors line-clamp-1 mb-2">
                          {project.title}
                        </h4>
                        <p className="text-sm text-foreground/60 mb-4 line-clamp-2">
                          {project.summary}
                        </p>
                        <div className="mb-4">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-semibold text-foreground/60">
                              {getProgressDescription(project.creation_progress)}
                            </span>
                            <span className="text-xs font-black text-accent-magenta">
                              {getProgressPercentage(project.creation_progress)}%
                            </span>
                          </div>
                          <div className="h-2 bg-foreground/10 overflow-hidden">
                            <div 
                              className="h-full bg-linear-to-r from-accent-magenta to-accent-magenta/80 transition-all duration-500 group-hover:from-accent-magenta group-hover:to-accent-magenta"
                              style={{ width: `${getProgressPercentage(project.creation_progress)}%` }}
                            />
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-foreground/40 group-hover:text-foreground/60 transition-colors">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>Updated {new Date(project.updated_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-16">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-black text-foreground">Or Start with a Template</h2>
                <a href="/templates" className="text-sm font-bold text-accent-magenta hover:underline hover:text-accent-magenta/80 transition-colors">
                  View All →
                </a>
              </div>
              
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <svg className="animate-spin h-8 w-8 text-accent-magenta" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                </div>
              ) : templates.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {templates.map((template) => (
                    <button
                      key={template.id}
                      onClick={() => handleTemplateSelect(template)}
                      className="border-2 border-foreground/10 text-left hover:border-accent-magenta hover:bg-accent-magenta/5 transition-all duration-300 group hover:shadow-lg hover:shadow-accent-magenta/10 overflow-hidden"
                    >
                      <div className="h-48 sm:h-56 md:h-64 bg-foreground/5 overflow-hidden relative">
                        {template.preview_image_url ? (
                          <Image src={template.preview_image_url} alt={template.name} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
                        ) : (
                          <div className="w-full h-full bg-linear-to-br from-accent-magenta/20 to-accent-magenta/5 flex items-center justify-center group-hover:from-accent-magenta/30 group-hover:to-accent-magenta/10 transition-all duration-300">
                            <span className="text-2xl font-black text-accent-magenta/30 group-hover:text-accent-magenta/50 transition-colors">{template.name}</span>
                          </div>
                        )}
                      </div>
                      <div className="p-5">
                        <h4 className="font-bold text-lg text-foreground group-hover:text-accent-magenta transition-colors mb-2">
                          {template.name}
                        </h4>
                        <p className="text-sm text-foreground/60 line-clamp-2 mb-3">{template.description}</p>
                        <div className="flex flex-wrap gap-2">
                          {template.genre && (
                            <span className="px-2 py-1 bg-accent-magenta/10 text-accent-magenta text-xs font-semibold">{template.genre}</span>
                          )}
                          {template.art_style && (
                            <span className="px-2 py-1 bg-accent-cyan/10 text-accent-cyan text-xs font-semibold">{template.art_style}</span>
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 border-2 border-dashed border-foreground/10">
                  <p className="text-foreground/60">No templates available yet</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
