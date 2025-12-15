'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useState, useEffect, Suspense } from 'react';
import Sidebar from '@/components/ui/Sidebar';
import Header from '@/components/ui/Header';
import Select from '@/components/ui/Select';
import { useSidebar } from '@/lib/sidebar-context';
import { createClient } from '@/lib/supabase/client';

interface Project {
  id: string;
  title: string;
  art_style?: string;
  tone?: string;
  genre?: string;
  creation_progress?: {
    mode?: string;
    current_step?: string;
    completed_steps?: string[];
    steps_data?: {
      characters_count: number;
      environments_count: number;
      pages_count: number;
      panels_count: number;
    };
    template_story?: string;
  };
}

function StoryCreationContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const projectId = searchParams.get('projectId');
  const { isMinimized } = useSidebar();
  
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [story, setStory] = useState('');
  const [panelCount, setPanelCount] = useState('auto');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!projectId) {
      router.push('/create');
      return;
    }

    const fetchProject = async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('id', projectId)
        .single();

      if (error || !data) {
        router.push('/create');
        return;
      }

      setProject(data);
      
      // Pre-fill story from template if available
      const templateStory = data.creation_progress?.template_story;
      if (templateStory) {
        setStory(templateStory);
      }
      
      setLoading(false);
    };

    fetchProject();
  }, [projectId, router]);

  const handleGenerateComic = async () => {
    if (!story.trim()) {
      setError('Please enter your story');
      return;
    }

    if (!project) {
      setError('Project not found');
      return;
    }

    setGenerating(true);
    setError('');

    try {
      const supabase = createClient();

      // Update project with story data and progress
      const currentProgress = project.creation_progress || {};
      const completedSteps = currentProgress.completed_steps || [];
      
      // Only add 'story' if not already in completed steps
      const updatedCompletedSteps = completedSteps.includes('story') 
        ? completedSteps 
        : [...completedSteps, 'story'];

      const { error: updateError } = await supabase
        .from('projects')
        .update({
          creation_progress: {
            mode: currentProgress.mode || 'ai',
            current_step: 'generate',
            completed_steps: updatedCompletedSteps,
            steps_data: currentProgress.steps_data || {
              characters_count: 0,
              environments_count: 0,
              pages_count: 0,
              panels_count: 0
            },
            story_input: story,
            panel_count_preference: panelCount
          }
        })
        .eq('id', projectId);

      if (updateError) throw updateError;

      // Navigate to generation page
      router.push(`/create/generate?projectId=${projectId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate comic');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-background items-center justify-center">
        <div className="text-center">
          <svg className="animate-spin h-12 w-12 text-accent-magenta mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p className="text-foreground/60">Loading project...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar currentPath="/create" />
      
      <main className={`flex-1 transition-all duration-300 ${isMinimized ? 'lg:ml-16' : 'lg:ml-64'}`}>
        <Header 
          title="AI Story Creation" 
          subtitle={`Project: ${project?.title}`}
        />

        <div className="max-w-7xl mx-auto px-6 lg:px-8 pb-8 lg:pb-12 pt-6">
          <div>
            {/* Mode Badge */}
            <div className="mb-8 flex items-center gap-4">
              <div className="w-14 h-14 bg-accent-magenta/10 flex items-center justify-center group-hover:bg-accent-magenta/20 transition-colors">
                <svg className="w-7 h-7 text-accent-magenta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-foreground/60 font-semibold uppercase tracking-wider">Creation Mode</p>
                <p className="text-xl font-black text-accent-magenta">AI Story Generation</p>
              </div>
            </div>

            {/* Info Banner */}
            <div className="mb-10 p-6 bg-accent-magenta/5 border-2 border-accent-magenta/20 hover:border-accent-magenta/30 transition-colors">
              <div className="flex items-start gap-5">
                <div className="w-12 h-12 bg-accent-magenta flex items-center justify-center shrink-0">
                  <svg className="w-6 h-6 text-background" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-black text-foreground mb-3">How AI Story Generation Works</h3>
                  <ul className="space-y-2 text-sm text-foreground/70">
                    <li className="flex items-start gap-2">
                      <span className="text-accent-magenta mt-1">•</span>
                      <span>Write or paste your story - as detailed or simple as you like</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-accent-magenta mt-1">•</span>
                      <span>AI analyzes your story and automatically generates characters, environments, and panels</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-accent-magenta mt-1">•</span>
                      <span>Review and edit individual panels or regenerate specific elements</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-accent-magenta mt-1">•</span>
                      <span>Export your finished comic in high quality</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="space-y-10">
              {/* Main Story Input */}
              <div>
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-10 h-10 bg-accent-magenta flex items-center justify-center text-background font-black text-base">1</div>
                  <h2 className="text-2xl font-black text-foreground">Your Story</h2>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-foreground mb-3">
                      Story Content <span className="text-accent-magenta">*</span>
                    </label>
                    <textarea
                      value={story}
                      onChange={(e) => setStory(e.target.value)}
                      rows={14}
                      placeholder="Tell your story here...&#10;&#10;Example:&#10;In a dystopian future, a young hacker named Maya discovers a conspiracy that threatens to enslave humanity. With her AI companion, she must infiltrate the mega-corporation's headquarters before midnight. Along the way, she encounters unexpected allies and learns that the truth is far more dangerous than she imagined..."
                      className="w-full px-6 py-5 bg-background border-2 border-foreground/10 text-foreground placeholder:text-foreground/40 focus:outline-none focus:border-accent-magenta focus:shadow-xl focus:shadow-accent-magenta/10 transition-all duration-300 resize-none font-mono text-sm leading-relaxed hover:border-foreground/20"
                    />
                    <div className="flex items-center justify-between mt-3">
                      <p className="text-xs text-foreground/60">
                        {story.length > 0 ? `${story.length} characters` : 'Write as much or as little as you want - AI adapts to your story'}
                      </p>
                      {story.length > 0 && (
                        <button
                          onClick={() => setStory('')}
                          className="text-xs text-foreground/60 hover:text-accent-magenta font-semibold transition-colors"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Quick Tips */}
                  <div className="p-5 bg-foreground/5 border-2 border-foreground/10">
                    <p className="text-sm font-black text-foreground uppercase tracking-wider mb-4">💡 Writing Tips</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-foreground/70">
                      <div className="flex items-start gap-2">
                        <span className="text-accent-magenta shrink-0">✓</span>
                        <span>Include character descriptions for better AI generation</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="text-accent-magenta shrink-0">✓</span>
                        <span>Describe settings and environments in detail</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="text-accent-magenta shrink-0">✓</span>
                        <span>Use action words for dynamic panels</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="text-accent-magenta shrink-0">✓</span>
                        <span>Break story into clear scenes or moments</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Generation Settings */}
              <div className="pt-8 border-t-2 border-foreground/10">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-10 h-10 bg-accent-magenta flex items-center justify-center text-background font-black text-base">2</div>
                  <h2 className="text-2xl font-black text-foreground">Generation Settings</h2>
                </div>

                <div className="space-y-6">
                  <Select
                    label="Panel Count"
                    required
                    value={panelCount}
                    onChange={(value) => setPanelCount(value)}
                    options={[
                      { value: 'auto', label: 'Auto (AI Decides)' },
                      { value: '6', label: '~6 Panels (Short)' },
                      { value: '12', label: '~12 Panels (Medium)' },
                      { value: '18', label: '~18 Panels (Long)' },
                      { value: '24', label: '~24 Panels (Extended)' },
                    ]}
                    placeholder="Select panel count..."
                    helpText="AI will determine the optimal number of panels based on your story and this preference"
                  />

                  <div className="p-5 bg-foreground/5 border-2 border-foreground/10">
                    <div className="flex items-start gap-4">
                      <svg className="w-6 h-6 text-foreground/60 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <div className="text-sm text-foreground/70">
                        <p className="font-semibold text-foreground mb-2">AI will use your project settings:</p>
                        <ul className="space-y-1 ml-4">
                          <li>• Art Style: <span className="text-accent-magenta font-semibold">{project?.art_style || 'Not set'}</span></li>
                          <li>• Tone: <span className="text-accent-magenta font-semibold">{project?.tone || 'Not set'}</span></li>
                          <li>• Genre: <span className="text-accent-magenta font-semibold">{project?.genre || 'Not set'}</span></li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Error Display */}
              {error && (
                <div className="flex items-start gap-4 p-6 bg-red-500/5 border-2 border-red-500/30 text-red-500 animate-in fade-in slide-in-from-top-2 duration-300">
                  <svg className="w-6 h-6 shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div className="flex-1">
                    <p className="font-bold text-sm mb-1">Generation Error</p>
                    <p className="text-sm opacity-90">{error}</p>
                  </div>
                  <button
                    onClick={() => setError('')}
                    className="shrink-0 w-8 h-8 hover:bg-red-500/10 transition-colors flex items-center justify-center"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-6 pt-8">
                <button
                  onClick={() => router.push(`/create/details?mode=ai`)}
                  disabled={generating}
                  className="px-10 py-4 border-2 border-foreground/10 text-foreground font-bold hover:bg-foreground/5 hover:border-foreground/20 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Back
                </button>
                <button
                  onClick={handleGenerateComic}
                  disabled={!story.trim() || generating}
                  className="flex-1 group relative overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-accent-magenta/20 hover:shadow-xl hover:shadow-accent-magenta/30 transition-shadow duration-300"
                >
                  <div className="absolute inset-0 bg-linear-to-r from-accent-magenta via-accent-magenta/90 to-accent-magenta opacity-100 group-hover:opacity-90 transition-opacity"></div>
                  <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000"></div>

                  <div className="relative px-8 py-4 flex items-center justify-center gap-3">
                    {generating ? (
                      <>
                        <svg className="animate-spin h-6 w-6 text-background" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span className="text-background font-black text-lg">Generating Your Comic...</span>
                      </>
                    ) : (
                      <>
                        <svg className="w-6 h-6 text-background group-hover:rotate-90 transition-transform duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        <span className="text-background font-black text-lg">Generate My Comic</span>
                        <svg className="w-5 h-5 text-background/80 group-hover:translate-x-2 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                        </svg>
                      </>
                    )}
                  </div>

                  {!generating && (
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-background/20">
                      <div className="h-full w-1/3 bg-background/40 group-hover:w-full transition-all duration-500"></div>
                    </div>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function StoryCreationPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <StoryCreationContent />
    </Suspense>
  );
}