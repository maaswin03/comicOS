'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/ui/Sidebar';
import Header from '@/components/ui/Header';
import Select from '@/components/ui/Select';
import { useSidebar } from '@/lib/sidebar-context';
import { createClient } from '@/lib/supabase/client';

interface PublicProject {
  id: string;
  user_id: string;
  title: string;
  summary: string;
  cover_image_url?: string;
  genre?: string;
  tags?: string[];
  art_style?: string;
  views_count: number;
  likes_count: number;
  comments_count: number;
  published_at: string;
  // User profile data
  profiles?: {
    username?: string;
    avatar_url?: string;
  };
}

type SortType = 'trending' | 'recent' | 'popular' | 'most-liked';
type GenreFilter = 'all' | 'Action' | 'Fantasy' | 'Sci-Fi' | 'Romance' | 'Horror' | 'Comedy' | 'Drama';

export default function PublicComicsPage() {
  const router = useRouter();
  const { isMinimized } = useSidebar();
  
  const [projects, setProjects] = useState<PublicProject[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<PublicProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentSort, setCurrentSort] = useState<SortType>('trending');
  const [genreFilter, setGenreFilter] = useState<GenreFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [likedProjects, setLikedProjects] = useState<Set<string>>(new Set());

  const fetchPublicProjects = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();

    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('privacy_status', 'public')
      .eq('status', 'published')
      .order('published_at', { ascending: false });

    if (error) {
      console.error('Error fetching public projects:', error);
    } else {
      console.log('Fetched public projects:', data?.length || 0);
      setProjects(data || []);
    }
    setLoading(false);
  }, []);

  const fetchUserLikes = useCallback(async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) return;

    const { data } = await supabase
      .from('project_likes')
      .select('project_id')
      .eq('user_id', user.id);

    if (data) {
      setLikedProjects(new Set(data.map(like => like.project_id)));
    }
  }, []);

  const filterAndSortProjects = useCallback(() => {
    let filtered = [...projects];

    // Apply genre filter
    if (genreFilter !== 'all') {
      filtered = filtered.filter(p => p.genre === genreFilter);
    }

    // Apply search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(p => 
        p.title.toLowerCase().includes(query) ||
        p.summary.toLowerCase().includes(query) ||
        p.genre?.toLowerCase().includes(query) ||
        p.tags?.some(tag => tag.toLowerCase().includes(query))
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (currentSort) {
        case 'trending':
          // Calculate trending score based on recent views and likes
          const scoreA = a.views_count * 0.5 + a.likes_count * 2 + a.comments_count * 3;
          const scoreB = b.views_count * 0.5 + b.likes_count * 2 + b.comments_count * 3;
          return scoreB - scoreA;
        case 'recent':
          return new Date(b.published_at).getTime() - new Date(a.published_at).getTime();
        case 'popular':
          return b.views_count - a.views_count;
        case 'most-liked':
          return b.likes_count - a.likes_count;
        default:
          return 0;
      }
    });

    setFilteredProjects(filtered);
  }, [projects, currentSort, genreFilter, searchQuery]);

  const toggleLike = async (projectId: string) => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      router.push('/auth/login');
      return;
    }

    const isLiked = likedProjects.has(projectId);

    if (isLiked) {
      // Unlike
      const { error } = await supabase
        .from('project_likes')
        .delete()
        .eq('project_id', projectId)
        .eq('user_id', user.id);

      if (!error) {
        setLikedProjects(prev => {
          const newSet = new Set(prev);
          newSet.delete(projectId);
          return newSet;
        });
        
        // Update local count
        setProjects(projects.map(p => 
          p.id === projectId ? { ...p, likes_count: p.likes_count - 1 } : p
        ));
      }
    } else {
      // Like
      const { error } = await supabase
        .from('project_likes')
        .insert({ project_id: projectId, user_id: user.id });

      if (!error) {
        setLikedProjects(prev => new Set(prev).add(projectId));
        
        // Update local count
        setProjects(projects.map(p => 
          p.id === projectId ? { ...p, likes_count: p.likes_count + 1 } : p
        ));
      }
    }
  };

  const viewProject = async (projectId: string) => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // Record view
    if (user) {
      await supabase
        .from('project_views')
        .upsert({
          project_id: projectId,
          user_id: user.id,
          last_page_viewed: 1,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'project_id,user_id'
        });
    }

    // Increment view count
    await supabase.rpc('increment', {
      table_name: 'projects',
      row_id: projectId,
      column_name: 'views_count'
    });

    router.push(`/read/${projectId}`);
  };

  useEffect(() => {
    fetchPublicProjects();
    fetchUserLikes();
  }, [fetchPublicProjects, fetchUserLikes]);

  useEffect(() => {
    filterAndSortProjects();
  }, [filterAndSortProjects]);

  const genres: GenreFilter[] = ['all', 'Action', 'Fantasy', 'Sci-Fi', 'Romance', 'Horror', 'Comedy', 'Drama'];

  if (loading) {
    return (
      <div className="flex min-h-screen bg-background">
        <Sidebar currentPath="/public-comics" />
        <main className={`flex-1 transition-all duration-300 ${isMinimized ? 'lg:ml-16' : 'lg:ml-64'}`}>
          <Header title="Public Comics" subtitle="Loading..." />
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
      <Sidebar currentPath="/public-comics" />
      
      <main className={`flex-1 transition-all duration-300 ${isMinimized ? 'lg:ml-16' : 'lg:ml-64'}`}>
        <Header 
          title="Public Comics" 
          subtitle="Discover amazing comics from the community" 
        />

        <div className="px-6 lg:px-8 pb-6 lg:pb-8 pt-6 space-y-6">
          {/* Genre Filters */}
          <div className="flex gap-3 overflow-x-auto pb-2">
            {genres.map((genre) => (
              <button
                key={genre}
                onClick={() => setGenreFilter(genre)}
                className={`px-6 py-3 font-bold uppercase text-xs tracking-wider whitespace-nowrap transition-all border-2 ${
                  genreFilter === genre
                    ? 'bg-accent-magenta text-background border-accent-magenta'
                    : 'bg-foreground/5 text-foreground border-foreground/10 hover:border-foreground/30'
                }`}
              >
                {genre === 'all' ? 'All Genres' : genre}
              </button>
            ))}
          </div>

          {/* Sort and Search */}
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <div className="w-full md:w-64">
              <Select
                label=""
                value={currentSort}
                onChange={(value) => setCurrentSort(value as SortType)}
                options={[
                  { value: 'trending', label: 'Trending' },
                  { value: 'recent', label: 'Recently Published' },
                  { value: 'popular', label: 'Most Viewed' },
                  { value: 'most-liked', label: 'Most Liked' }
                ]}
                placeholder="Sort by..."
              />
            </div>

            <div className="relative w-full md:w-80">
              <input
                type="text"
                placeholder="Search comics, tags, genres..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-3 pl-10 bg-foreground/5 border-2 border-foreground/10 text-foreground placeholder:text-foreground/40 focus:outline-none focus:border-accent-magenta transition-all"
              />
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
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
                    className="aspect-[3/4] bg-foreground/5 overflow-hidden cursor-pointer relative"
                    onClick={() => viewProject(project.id)}
                  >
                    {project.cover_image_url ? (
                      <img
                        src={project.cover_image_url}
                        alt={project.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-accent-magenta/20 to-accent-magenta/5 flex items-center justify-center">
                        <svg className="w-16 h-16 text-accent-magenta/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}

                    {/* Like Button Overlay */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleLike(project.id);
                      }}
                      className="absolute top-3 right-3 p-2 bg-background/90 hover:bg-background transition-colors backdrop-blur-sm"
                    >
                      <svg 
                        className={`w-5 h-5 transition-colors ${
                          likedProjects.has(project.id) 
                            ? 'fill-red-500 stroke-red-500' 
                            : 'fill-none stroke-foreground hover:stroke-red-500'
                        }`}
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                    </button>
                  </div>

                  {/* Project Info */}
                  <div className="p-4 space-y-3">
                    <div>
                      <h3 
                        className="font-bold text-foreground group-hover:text-accent-magenta transition-colors line-clamp-2 cursor-pointer mb-1"
                        onClick={() => viewProject(project.id)}
                      >
                        {project.title}
                      </h3>
                      <p className="text-sm text-foreground/60 line-clamp-2">{project.summary}</p>
                    </div>

                    {/* Genre and Art Style */}
                    <div className="flex flex-wrap gap-2">
                      {project.genre && (
                        <span className="px-2 py-1 bg-accent-magenta/10 text-accent-magenta text-xs font-semibold">
                          {project.genre}
                        </span>
                      )}
                      {project.art_style && (
                        <span className="px-2 py-1 bg-accent-cyan/10 text-accent-cyan text-xs font-semibold">
                          {project.art_style}
                        </span>
                      )}
                    </div>

                    {/* Tags */}
                    {project.tags && project.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {project.tags.slice(0, 3).map((tag, idx) => (
                          <span key={idx} className="px-2 py-0.5 bg-foreground/5 text-foreground/60 text-xs font-medium">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Stats */}
                    <div className="flex items-center gap-4 text-sm text-foreground/60 pt-2 border-t border-foreground/10">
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

                    {/* Read Button */}
                    <button
                      onClick={() => viewProject(project.id)}
                      className="w-full px-4 py-2 bg-accent-magenta text-background font-bold hover:bg-accent-magenta/90 transition-colors"
                    >
                      Read Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 border-2 border-dashed border-foreground/10">
              <div className="w-20 h-20 bg-foreground/5 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-10 h-10 text-foreground/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">No comics found</h3>
              <p className="text-foreground/60">Try adjusting your filters or search query</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
