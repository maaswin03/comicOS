'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Sidebar from '@/components/ui/Sidebar';
import Header from '@/components/ui/Header';
import { useSidebar } from '@/lib/sidebar-context';
import { createClient } from '@/lib/supabase/client';
import { getNextStepUrl, getProgressDescription, getProgressPercentage } from '@/lib/progress-tracker';
import { CreationProgress } from '@/types/database';

type ProjectStatus = 'all' | 'draft' | 'published' | 'archived';

function ProjectsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const filter = (searchParams.get('filter') as ProjectStatus) || 'all';
  const { isMinimized } = useSidebar();
  
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<ProjectStatus>(filter);

  useEffect(() => {
    fetchProjects();
  }, [activeFilter]);

  const fetchProjects = async () => {
    setLoading(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      router.push('/auth/login');
      return;
    }

    let query = supabase
      .from('projects')
      .select('*')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false });

    if (activeFilter !== 'all') {
      query = query.eq('status', activeFilter);
    }

    const { data, error } = await query;

    if (!error && data) {
      setProjects(data);
    }
    setLoading(false);
  };

  const resumeProject = (project: { id: string; status: string; creation_progress: CreationProgress }) => {
    if (project.status === 'draft') {
      // Use progress tracker to determine exact resume point
      const progress = project.creation_progress as CreationProgress;
      const nextUrl = getNextStepUrl(project.id, progress);
      router.push(nextUrl);
    } else {
      router.push(`/project/${project.id}`);
    }
  };

  const deleteProject = async (projectId: string) => {
    if (!confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
      return;
    }

    const supabase = createClient();
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', projectId);

    if (!error) {
      setProjects(projects.filter(p => p.id !== projectId));
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar currentPath="/dashboard" />
      
      <main className={`flex-1 transition-all duration-300 ${isMinimized ? 'lg:ml-16' : 'lg:ml-64'}`}>
        <Header 
          title="My Projects" 
          subtitle="Manage your comic projects" 
        />

        <div className="px-6 lg:px-8 pb-6 lg:pb-8 pt-6">
          {/* Filter Tabs */}
          <div className="flex gap-2 mb-6 border-b border-foreground/10">
            {(['all', 'draft', 'published', 'archived'] as ProjectStatus[]).map((status) => (
              <button
                key={status}
                onClick={() => setActiveFilter(status)}
                className={`px-4 py-2 font-bold text-sm capitalize transition-colors relative ${
                  activeFilter === status
                    ? 'text-accent-magenta'
                    : 'text-foreground/60 hover:text-foreground'
                }`}
              >
                {status}
                {activeFilter === status && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent-magenta" />
                )}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="text-center py-20">
              <svg className="animate-spin h-12 w-12 text-accent-magenta mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p className="text-foreground/60">Loading projects...</p>
            </div>
          ) : projects.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-20 h-20 bg-foreground/5 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-10 h-10 text-foreground/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">No projects yet</h3>
              <p className="text-foreground/60 mb-6">Start creating your first comic project</p>
              <button
                onClick={() => router.push('/create')}
                className="px-6 py-3 bg-accent-magenta text-background font-bold hover:bg-accent-magenta/90 transition-colors"
              >
                Create New Project
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="border-2 border-foreground/10 hover:border-accent-magenta/50 transition-all group"
                >
                  {project.cover_image_url ? (
                    <div className="aspect-video bg-foreground/5 overflow-hidden cursor-pointer" onClick={() => resumeProject(project)}>
                      <img src={project.cover_image_url} alt={project.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                    </div>
                  ) : (
                    <div className="aspect-video bg-gradient-to-br from-accent-magenta/20 to-accent-magenta/5 flex items-center justify-center cursor-pointer" onClick={() => resumeProject(project)}>
                      <svg className="w-12 h-12 text-accent-magenta/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  )}
                  
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-bold text-foreground group-hover:text-accent-magenta transition-colors line-clamp-1 cursor-pointer" onClick={() => resumeProject(project)}>
                        {project.title}
                      </h3>
                      <span className={`px-2 py-0.5 text-xs font-semibold ml-2 flex-shrink-0 ${
                        project.status === 'published' 
                          ? 'bg-green-500/10 text-green-500'
                          : project.status === 'archived'
                          ? 'bg-foreground/10 text-foreground/40'
                          : 'bg-foreground/10 text-foreground/60'
                      }`}>
                        {project.status.toUpperCase()}
                      </span>
                    </div>
                    
                    <p className="text-sm text-foreground/60 mb-4 line-clamp-2">
                      {project.summary}
                    </p>
                    
                    {/* Progress bar for draft projects */}
                    {project.status === 'draft' && project.creation_progress && (
                      <div className="mb-4">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-semibold text-foreground/60">
                            {getProgressDescription(project.creation_progress)}
                          </span>
                          <span className="text-xs font-bold text-accent-magenta">
                            {getProgressPercentage(project.creation_progress)}%
                          </span>
                        </div>
                        <div className="h-1.5 bg-foreground/10 overflow-hidden">
                          <div 
                            className="h-full bg-accent-magenta transition-all"
                            style={{ width: `${getProgressPercentage(project.creation_progress)}%` }}
                          />
                        </div>
                      </div>
                    )}
                    
                    <div className="flex items-center gap-4 text-xs text-foreground/40 mb-4">
                      <div className="flex items-center gap-1">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        <span>{project.views_count}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                        <span>{project.likes_count}</span>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <button
                        onClick={() => resumeProject(project)}
                        className="flex-1 px-3 py-2 bg-accent-magenta text-background text-sm font-bold hover:bg-accent-magenta/90 transition-colors"
                      >
                        {project.status === 'draft' ? 'Continue' : 'View'}
                      </button>
                      <button
                        onClick={() => deleteProject(project.id)}
                        className="px-3 py-2 border border-foreground/10 hover:border-red-500 hover:bg-red-500/5 text-foreground/60 hover:text-red-500 transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default function ProjectsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ProjectsContent />
    </Suspense>
  );
}