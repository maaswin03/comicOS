'use client';

import { useState, useEffect, useMemo, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Sidebar from '@/components/ui/Sidebar';
import Header from '@/components/ui/Header';
import Select from '@/components/ui/Select';
import { useSidebar } from '@/lib/sidebar-context';
import { createClient } from '@/lib/supabase/client';
import { getNextStepUrl, getProgressDescription, getProgressPercentage } from '@/lib/progress-tracker';
import { CreationProgress } from '@/types/database';

interface Project {
  id: string;
  title: string;
  summary: string;
  cover_image_url?: string;
  status: string;
  genre?: string;
  creation_progress: CreationProgress;
  views_count: number;
  likes_count: number;
  comments_count: number;
  created_at: string;
  updated_at: string;
  published_at?: string;
}

type FilterType = 'all' | 'draft' | 'published' | 'archived';
type SortType = 'recent' | 'popular' | 'oldest';

function MyComicsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isMinimized } = useSidebar();
  
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const filterFromUrl = searchParams.get('filter') as FilterType;
  const [currentFilter, setCurrentFilter] = useState<FilterType>(
    filterFromUrl && ['all', 'draft', 'published', 'archived'].includes(filterFromUrl) ? filterFromUrl : 'all'
  );
const [currentSort, setCurrentSort] = useState<SortType>('recent');
const [searchQuery, setSearchQuery] = useState('');

const filteredProjects = useMemo(() => {
    let filtered = [...projects];

    // Apply status filter
    if (currentFilter !== 'all') {
      filtered = filtered.filter(p => p.status === currentFilter);
    }

    // Apply search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(p => 
        p.title.toLowerCase().includes(query) ||
        p.summary.toLowerCase().includes(query) ||
        p.genre?.toLowerCase().includes(query)
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (currentSort) {
        case 'recent':
          return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
        case 'oldest':
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case 'popular':
          return (b.views_count + b.likes_count * 2) - (a.views_count + a.likes_count * 2);
        default:
          return 0;
      }
    });

    return filtered;
  }, [projects, currentFilter, currentSort, searchQuery]);

  useEffect(() => {
    const fetchProjects = async () => {
      setLoading(true);
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        router.push('/auth/login');
        return;
      }

      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false });

      if (error) {
        setProjects([]);
      } else {
        setProjects(data || []);
      }
      setLoading(false);
    };

    fetchProjects();
  }, [router]);

  const fetchProjects = async () => {
    setLoading(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      router.push('/auth/login');
      return;
    }

    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false });

    if (error) {
      setProjects([]);
    } else {
      setProjects(data || []);
    }
    setLoading(false);
  };

  const resumeProject = async (projectId: string, progress: CreationProgress) => {
    const nextUrl = getNextStepUrl(projectId, progress);
    router.push(nextUrl);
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

    if (error) {
      alert('Failed to delete project');
    } else {
      setProjects(projects.filter(p => p.id !== projectId));
    }
  };

  const duplicateProject = async (project: Project) => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) return;

    const { error } = await supabase
      .from('projects')
      .insert({
        user_id: user.id,
        title: `${project.title} (Copy)`,
        summary: project.summary,
        genre: project.genre,
        status: 'draft',
        creation_progress: {
          mode: project.creation_progress.mode,
          current_step: 'details',
          completed_steps: [],
          steps_data: {}
        }
      })
      .select()
      .single();

    if (error) {
      alert('Failed to duplicate project');
    } else {
      fetchProjects();
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-background">
        <Sidebar currentPath="/my-comics" />
        <main className={`flex-1 transition-all duration-300 ${isMinimized ? 'lg:ml-16' : 'lg:ml-64'}`}>
          <Header title="My Comics" subtitle="Loading..." />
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
      <Sidebar currentPath="/my-comics" />
      
      <main className={`flex-1 transition-all duration-300 ${isMinimized ? 'lg:ml-16' : 'lg:ml-64'}`}>
        <Header 
          title="My Comics" 
          subtitle={`${filteredProjects.length} ${filteredProjects.length === 1 ? 'project' : 'projects'}`} 
        />

        <div className="px-6 lg:px-8 pb-6 lg:pb-8 pt-6 space-y-6">
          {/* Filters and Search */}
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            {/* Filters */}
            <div className="flex gap-3 overflow-x-auto pb-2">
              {(['all', 'draft', 'published', 'archived'] as FilterType[]).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setCurrentFilter(filter)}
                  className={`px-6 py-3 font-bold uppercase text-xs tracking-wider whitespace-nowrap transition-all border-2 ${
                    currentFilter === filter
                      ? 'bg-accent-magenta text-background border-accent-magenta'
                      : 'bg-foreground/5 text-foreground border-foreground/10 hover:border-foreground/30'
                  }`}
                >
                  {filter.charAt(0).toUpperCase() + filter.slice(1)}
                  <span className="ml-2 text-xs opacity-75">
                    ({filter === 'all' ? projects.length : projects.filter(p => p.status === filter).length})
                  </span>
                </button>
              ))}
            </div>

            {/* Sort and Search */}
            <div className="flex gap-3 w-full md:w-auto">
              <div className="w-full md:w-48">
                <Select
                  label=""
                  value={currentSort}
                  onChange={(value) => setCurrentSort(value as SortType)}
                  options={[
                    { value: 'recent', label: 'Recently Updated' },
                    { value: 'oldest', label: 'Oldest First' },
                    { value: 'popular', label: 'Most Popular' }
                  ]}
                  placeholder="Sort by..."
                />
              </div>

              <div className="relative flex-1 md:w-64">
                <input
                  type="text"
                  placeholder="Search comics..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-3 pl-10 bg-foreground/5 border-2 border-foreground/10 text-foreground placeholder:text-foreground/40 focus:outline-none focus:border-accent-magenta transition-all"
                />
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Projects Grid */}
          {filteredProjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProjects.map((project) => (
                <div
                  key={project.id}
                  className="border-2 border-foreground/10 hover:border-accent-magenta/50 transition-all group"
                >
                  {/* Cover Image */}
                  <div 
                    className="aspect-3/4 bg-foreground/5 overflow-hidden cursor-pointer relative"
                    onClick={() => project.status === 'published' ? router.push(`/read/${project.id}`) : resumeProject(project.id, project.creation_progress)}
                  >
                    {project.cover_image_url ? (
                      <Image
                        src={project.cover_image_url}
                        alt={project.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div className="w-full h-full bg-linear-to-br from-accent-magenta/20 to-accent-magenta/5 flex items-center justify-center">
                        <svg className="w-16 h-16 text-accent-magenta/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                    <span className={`absolute top-3 right-3 px-2 py-1 text-xs font-bold uppercase tracking-wide ${
                      project.status === 'published' 
                        ? 'bg-green-500 text-white'
                        : project.status === 'archived'
                        ? 'bg-foreground/60 text-background'
                        : 'bg-accent-cyan text-background'
                    }`}>
                      {project.status}
                    </span>
                  </div>

                  {/* Project Info */}
                  <div className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-foreground group-hover:text-accent-magenta transition-colors line-clamp-2 flex-1">
                        {project.title}
                      </h3>
                    </div>

                    {project.genre && (
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-1 bg-foreground/5 text-xs font-semibold text-foreground/60">
                          {project.genre}
                        </span>
                      </div>
                    )}

                    {/* Stats */}
                    <div className="flex items-center gap-4 text-sm text-foreground/60">
                      <div className="flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        <span>{project.views_count}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                        <span>{project.likes_count}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                        <span>{project.comments_count}</span>
                      </div>
                    </div>

                    {/* Progress Bar for Drafts */}
                    {project.status === 'draft' && project.creation_progress && (
                      <div>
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

                    {/* Action Buttons */}
                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={() => project.status === 'published' ? router.push(`/read/${project.id}`) : resumeProject(project.id, project.creation_progress)}
                        className="flex-1 px-4 py-2 bg-accent-magenta text-background font-bold hover:bg-accent-magenta/90 transition-colors text-sm"
                      >
                        {project.status === 'published' ? 'View' : 'Continue'}
                      </button>
                      
                      {/* More Actions Dropdown */}
                      <div className="relative group/menu">
                        <button className="px-3 py-2 bg-foreground/5 hover:bg-foreground/10 transition-colors">
                          <svg className="w-5 h-5 text-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                          </svg>
                        </button>
                        
                        <div className="hidden group-hover/menu:block absolute right-0 mt-1 w-48 bg-background border-2 border-foreground/10 shadow-xl z-10">
                          <button
                            onClick={() => router.push(`/export/${project.id}`)}
                            className="w-full px-4 py-2 text-left text-sm font-semibold text-foreground hover:bg-accent-magenta/10 transition-colors"
                          >
                            Export as PDF
                          </button>
                          <button
                            onClick={() => duplicateProject(project)}
                            className="w-full px-4 py-2 text-left text-sm font-semibold text-foreground hover:bg-accent-cyan/10 transition-colors"
                          >
                            Duplicate
                          </button>
                          <button
                            onClick={() => deleteProject(project.id)}
                            className="w-full px-4 py-2 text-left text-sm font-semibold text-red-500 hover:bg-red-500/10 transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="text-xs text-foreground/40 pt-1">
                      Updated {new Date(project.updated_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 border-2 border-dashed border-foreground/10">
              <div className="w-20 h-20 bg-foreground/5 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-10 h-10 text-foreground/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">
                {searchQuery ? 'No comics found' : 'No comics yet'}
              </h3>
              <p className="text-foreground/60 mb-6">
                {searchQuery 
                  ? 'Try adjusting your search or filters' 
                  : 'Start creating your first comic project'}
              </p>
              {!searchQuery && (
                <button
                  onClick={() => router.push('/create')}
                  className="px-8 py-3 bg-accent-magenta text-background font-bold hover:bg-accent-magenta/90 transition-colors"
                >
                  Create New Comic
                </button>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default function MyComicsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <MyComicsContent />
    </Suspense>
  );
}
