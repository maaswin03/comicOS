'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/ui/Sidebar';
import Header from '@/components/ui/Header';
import { useSidebar } from '@/lib/sidebar-context';
import { createClient } from '@/lib/supabase/client';
import { getProgressDescription, getProgressPercentage } from '@/lib/progress-tracker';
import { CreationProgress } from '@/types/database';

interface DashboardStats {
  totalProjects: number;
  draftProjects: number;
  publishedProjects: number;
  totalViews: number;
  totalLikes: number;
  totalComments: number;
  totalCharacters: number;
  totalEnvironments: number;
  totalPanels: number;
}

interface RecentProject {
  id: string;
  title: string;
  cover_image_url?: string;
  status: string;
  creation_progress: CreationProgress;
  updated_at: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const { isMinimized } = useSidebar();
  
  const [stats, setStats] = useState<DashboardStats>({
    totalProjects: 0,
    draftProjects: 0,
    publishedProjects: 0,
    totalViews: 0,
    totalLikes: 0,
    totalComments: 0,
    totalCharacters: 0,
    totalEnvironments: 0,
    totalPanels: 0,
  });
  
  const [recentProjects, setRecentProjects] = useState<RecentProject[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      router.push('/auth/login');
      return;
    }

    try {
      // Fetch all projects
      const { data: projects } = await supabase
        .from('projects')
        .select('*, creation_progress')
        .eq('user_id', user.id);

      // Fetch characters count
      const { count: charactersCount } = await supabase
        .from('characters')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

      // Fetch environments count
      const { count: environmentsCount } = await supabase
        .from('environments')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

      // Fetch panels count
      const { data: pages } = await supabase
        .from('pages')
        .select('id')
        .in('project_id', projects?.map(p => p.id) || []);

      const { count: panelsCount } = await supabase
        .from('panels')
        .select('*', { count: 'exact', head: true })
        .in('page_id', pages?.map(p => p.id) || []);

      if (projects) {
        const totalViews = projects.reduce((sum, p) => sum + (p.views_count || 0), 0);
        const totalLikes = projects.reduce((sum, p) => sum + (p.likes_count || 0), 0);
        const totalComments = projects.reduce((sum, p) => sum + (p.comments_count || 0), 0);
        const draftCount = projects.filter(p => p.status === 'draft').length;
        const publishedCount = projects.filter(p => p.status === 'published').length;

        setStats({
          totalProjects: projects.length,
          draftProjects: draftCount,
          publishedProjects: publishedCount,
          totalViews,
          totalLikes,
          totalComments,
          totalCharacters: charactersCount || 0,
          totalEnvironments: environmentsCount || 0,
          totalPanels: panelsCount || 0,
        });

        // Get recent projects
        const recent = projects
          .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
          .slice(0, 3) as RecentProject[];
        
        setRecentProjects(recent);
      }
    } catch (error) {
      // Error fetching dashboard data
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-background">
        <Sidebar currentPath="/dashboard" />
        <main className={`flex-1 transition-all duration-300 ${isMinimized ? 'lg:ml-16' : 'lg:ml-64'}`}>
          <Header title="Dashboard" subtitle="Loading..." />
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
      <Sidebar currentPath="/dashboard" />
      
      <main className={`flex-1 transition-all duration-300 ${isMinimized ? 'lg:ml-16' : 'lg:ml-64'}`}>
        <Header 
          title={`${getGreeting()}!`}
          subtitle="Here's your creative overview" 
        />

        <div className="px-6 lg:px-8 pb-6 lg:pb-8 pt-6 space-y-8">
          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <button
              onClick={() => router.push('/create')}
              className="p-6 border-2 border-dashed border-accent-magenta/30 hover:border-accent-magenta hover:bg-accent-magenta/5 transition-all group text-left"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-accent-magenta/10 group-hover:bg-accent-magenta/20 rounded-lg flex items-center justify-center transition-colors">
                  <svg className="w-6 h-6 text-accent-magenta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-bold text-foreground mb-1">Create New Comic</h3>
                  <p className="text-sm text-foreground/60">Start a new project</p>
                </div>
              </div>
            </button>

            <button
              onClick={() => router.push('/dashboard/projects?filter=draft')}
              className="p-6 border-2 border-foreground/10 hover:border-accent-cyan hover:bg-accent-cyan/5 transition-all group text-left"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-accent-cyan/10 group-hover:bg-accent-cyan/20 rounded-lg flex items-center justify-center transition-colors">
                  <svg className="w-6 h-6 text-accent-cyan" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-bold text-foreground mb-1">Continue Drafts</h3>
                  <p className="text-sm text-foreground/60">{stats.draftProjects} in progress</p>
                </div>
              </div>
            </button>

            <button
              onClick={() => router.push('/dashboard/projects?filter=published')}
              className="p-6 border-2 border-foreground/10 hover:border-green-500 hover:bg-green-500/5 transition-all group text-left"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-green-500/10 group-hover:bg-green-500/20 rounded-lg flex items-center justify-center transition-colors">
                  <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-bold text-foreground mb-1">Published Comics</h3>
                  <p className="text-sm text-foreground/60">{stats.publishedProjects} published</p>
                </div>
              </div>
            </button>
          </div>

          {/* Statistics Overview */}
          <div>
            <h2 className="text-2xl font-black text-foreground mb-4 uppercase tracking-wide">Overview</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {/* Projects */}
              <div className="p-6 bg-foreground/5 border border-foreground/10">
                <div className="flex items-center gap-2 mb-2">
                  <svg className="w-5 h-5 text-accent-magenta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                  <p className="text-sm font-semibold text-foreground/60">Projects</p>
                </div>
                <p className="text-3xl font-black text-foreground">{stats.totalProjects}</p>
              </div>

              {/* Views */}
              <div className="p-6 bg-foreground/5 border border-foreground/10">
                <div className="flex items-center gap-2 mb-2">
                  <svg className="w-5 h-5 text-accent-cyan" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  <p className="text-sm font-semibold text-foreground/60">Total Views</p>
                </div>
                <p className="text-3xl font-black text-foreground">{stats.totalViews}</p>
              </div>

              {/* Likes */}
              <div className="p-6 bg-foreground/5 border border-foreground/10">
                <div className="flex items-center gap-2 mb-2">
                  <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                  <p className="text-sm font-semibold text-foreground/60">Total Likes</p>
                </div>
                <p className="text-3xl font-black text-foreground">{stats.totalLikes}</p>
              </div>

              {/* Comments */}
              <div className="p-6 bg-foreground/5 border border-foreground/10">
                <div className="flex items-center gap-2 mb-2">
                  <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  <p className="text-sm font-semibold text-foreground/60">Comments</p>
                </div>
                <p className="text-3xl font-black text-foreground">{stats.totalComments}</p>
              </div>

              {/* Panels */}
              <div className="p-6 bg-foreground/5 border border-foreground/10">
                <div className="flex items-center gap-2 mb-2">
                  <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 16a1 1 0 011-1h4a1 1 0 011 1v3a1 1 0 01-1 1H5a1 1 0 01-1-1v-3zM14 16a1 1 0 011-1h4a1 1 0 011 1v3a1 1 0 01-1 1h-4a1 1 0 01-1-1v-3z" />
                  </svg>
                  <p className="text-sm font-semibold text-foreground/60">Total Panels</p>
                </div>
                <p className="text-3xl font-black text-foreground">{stats.totalPanels}</p>
              </div>
            </div>
          </div>

          {/* Assets Overview */}
          <div>
            <h2 className="text-2xl font-black text-foreground mb-4">Your Assets</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-6 border-2 border-foreground/10 hover:border-accent-magenta/50 transition-colors">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-accent-magenta/10 rounded-lg flex items-center justify-center">
                      <svg className="w-5 h-5 text-accent-magenta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-bold text-foreground">Characters</h3>
                      <p className="text-sm text-foreground/60">Created characters</p>
                    </div>
                  </div>
                  <p className="text-3xl font-black text-accent-magenta">{stats.totalCharacters}</p>
                </div>
              </div>

              <div className="p-6 border-2 border-foreground/10 hover:border-accent-cyan/50 transition-colors">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-accent-cyan/10 rounded-lg flex items-center justify-center">
                      <svg className="w-5 h-5 text-accent-cyan" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-bold text-foreground">Environments</h3>
                      <p className="text-sm text-foreground/60">Created backgrounds</p>
                    </div>
                  </div>
                  <p className="text-3xl font-black text-accent-cyan">{stats.totalEnvironments}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Projects */}
          {recentProjects.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-black text-foreground uppercase tracking-wide">Recent Projects</h2>
                <button
                  onClick={() => router.push('/dashboard/projects')}
                  className="text-sm font-bold text-accent-magenta hover:text-accent-magenta/80 transition-colors uppercase tracking-wider"
                >
                  View All →
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {recentProjects.map((project) => (
                  <div
                    key={project.id}
                    onClick={() => router.push(`/dashboard/projects`)}
                    className="border-2 border-foreground/10 hover:border-accent-magenta/50 transition-all cursor-pointer group"
                  >
                    {project.cover_image_url ? (
                      <div className="aspect-video bg-foreground/5 overflow-hidden">
                        <img
                          src={project.cover_image_url}
                          alt={project.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                    ) : (
                      <div className="aspect-video bg-gradient-to-br from-accent-magenta/20 to-accent-magenta/5 flex items-center justify-center">
                        <svg className="w-12 h-12 text-accent-magenta/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}

                    <div className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-bold text-foreground group-hover:text-accent-magenta transition-colors line-clamp-1">
                          {project.title}
                        </h3>
                        <span className={`px-2 py-0.5 text-xs font-semibold ml-2 flex-shrink-0 ${
                          project.status === 'published' 
                            ? 'bg-green-500/10 text-green-500'
                            : 'bg-foreground/10 text-foreground/60'
                        }`}>
                          {project.status.toUpperCase()}
                        </span>
                      </div>

                      {project.status === 'draft' && project.creation_progress && (
                        <div className="mt-3">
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

                      <div className="mt-3 text-xs text-foreground/40">
                        Updated {new Date(project.updated_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Empty State */}
          {stats.totalProjects === 0 && (
            <div className="text-center py-20 border-2 border-dashed border-foreground/10">
              <div className="w-20 h-20 bg-accent-magenta/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-10 h-10 text-accent-magenta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-2">Start Your Comic Journey</h3>
              <p className="text-foreground/60 mb-6 max-w-md mx-auto">
                Create your first comic project and bring your stories to life with AI-powered tools
              </p>
              <button
                onClick={() => router.push('/create')}
                className="px-8 py-3 bg-accent-magenta text-background font-bold hover:bg-accent-magenta/90 transition-colors"
              >
                Create Your First Comic
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
