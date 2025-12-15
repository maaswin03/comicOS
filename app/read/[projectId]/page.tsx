'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect, useCallback } from 'react';
import Sidebar from '@/components/ui/Sidebar';
import Header from '@/components/ui/Header';
import { useSidebar } from '@/lib/sidebar-context';
import { createClient } from '@/lib/supabase/client';
import Image from 'next/image';
import Alert from '@/components/ui/Alert';

interface Panel {
  id: string;
  page_id: string;
  panel_number: number;
  image_url: string;
  prompt: any;
}

interface Page {
  id: string;
  page_number: number;
  title?: string;
  panels: Panel[];
}

interface Project {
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
}

interface Comment {
  id: string;
  user_id: string;
  comment_text: string;
  created_at: string;
  parent_comment_id?: string;
}

export default function ReadComicPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.projectId as string;
  const { isMinimized } = useSidebar();

  const [project, setProject] = useState<Project | null>(null);
  const [pages, setPages] = useState<Page[]>([]);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [alert, setAlert] = useState<{ isOpen: boolean; type: 'info' | 'warning' | 'error' | 'success'; title: string; message: string }>({ 
    isOpen: false, 
    type: 'info', 
    title: '', 
    message: '' 
  });

  const fetchProjectData = useCallback(async () => {
    const supabase = createClient();
    setLoading(true);

    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      setCurrentUser(user);

      // Fetch project
      const { data: projectData, error: projectError } = await supabase
        .from('projects')
        .select('*')
        .eq('id', projectId)
        .eq('privacy_status', 'public')
        .eq('status', 'published')
        .single();

      if (projectError) throw new Error('Comic not found or not published');
      setProject(projectData);

      // Fetch pages with panels
      const { data: pagesData, error: pagesError } = await supabase
        .from('pages')
        .select('*')
        .eq('project_id', projectId)
        .order('page_number', { ascending: true });

      if (pagesError) throw pagesError;

      // Fetch panels for each page
      if (pagesData && pagesData.length > 0) {
        const pageIds = pagesData.map(p => p.id);
        const { data: panelsData } = await supabase
          .from('panels')
          .select('*')
          .in('page_id', pageIds)
          .order('panel_number', { ascending: true });

        const pagesWithPanels: Page[] = pagesData.map(page => ({
          ...page,
          panels: panelsData?.filter(panel => panel.page_id === page.id) || []
        }));

        setPages(pagesWithPanels);
      }

      // Check if user has liked this project
      if (user) {
        const { data: likeData } = await supabase
          .from('project_likes')
          .select('id')
          .eq('project_id', projectId)
          .eq('user_id', user.id)
          .maybeSingle();

        setIsLiked(!!likeData);
      }

      // Fetch comments
      const { data: commentsData } = await supabase
        .from('project_comments')
        .select('*')
        .eq('project_id', projectId)
        .is('parent_comment_id', null)
        .order('created_at', { ascending: false });

      setComments(commentsData || []);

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

        // Increment view count
        await supabase
          .from('projects')
          .update({ views_count: (projectData.views_count || 0) + 1 })
          .eq('id', projectId);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load comic';
      setAlert({ isOpen: true, type: 'error', title: 'Error', message: errorMessage });
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    if (!projectId) {
      router.push('/public-comics');
      return;
    }
    fetchProjectData();
  }, [projectId, router, fetchProjectData]);

  const toggleLike = async () => {
    const supabase = createClient();

    if (!currentUser) {
      router.push('/login');
      return;
    }

    try {
      if (isLiked) {
        // Unlike
        await supabase
          .from('project_likes')
          .delete()
          .eq('project_id', projectId)
          .eq('user_id', currentUser.id);

        setIsLiked(false);
        setProject(prev => prev ? { ...prev, likes_count: prev.likes_count - 1 } : null);
      } else {
        // Like
        await supabase
          .from('project_likes')
          .insert({ project_id: projectId, user_id: currentUser.id });

        setIsLiked(true);
        setProject(prev => prev ? { ...prev, likes_count: prev.likes_count + 1 } : null);
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const submitComment = async () => {
    const supabase = createClient();

    if (!currentUser) {
      router.push('/login');
      return;
    }

    if (!newComment.trim()) {
      setAlert({ isOpen: true, type: 'warning', title: 'Empty Comment', message: 'Please write a comment first' });
      return;
    }

    setIsSubmittingComment(true);
    try {
      const { data, error } = await supabase
        .from('project_comments')
        .insert({
          project_id: projectId,
          user_id: currentUser.id,
          comment_text: newComment.trim()
        })
        .select()
        .single();

      if (error) throw error;

      setComments([data, ...comments]);
      setNewComment('');
      setProject(prev => prev ? { ...prev, comments_count: prev.comments_count + 1 } : null);
      setAlert({ isOpen: true, type: 'success', title: 'Comment Posted', message: 'Your comment has been added!' });
    } catch (error) {
      setAlert({ isOpen: true, type: 'error', title: 'Error', message: 'Failed to post comment' });
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const deleteComment = async (commentId: string) => {
    const supabase = createClient();

    try {
      const { error } = await supabase
        .from('project_comments')
        .delete()
        .eq('id', commentId)
        .eq('user_id', currentUser?.id);

      if (error) throw error;

      setComments(comments.filter(c => c.id !== commentId));
      setProject(prev => prev ? { ...prev, comments_count: prev.comments_count - 1 } : null);
    } catch (error) {
      setAlert({ isOpen: true, type: 'error', title: 'Error', message: 'Failed to delete comment' });
    }
  };

  const goToNextPage = () => {
    if (currentPageIndex < pages.length - 1) {
      setCurrentPageIndex(currentPageIndex + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goToPreviousPage = () => {
    if (currentPageIndex > 0) {
      setCurrentPageIndex(currentPageIndex - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-background">
        <Sidebar currentPath="/public-comics" />
        <main className={`flex-1 transition-all duration-300 ${isMinimized ? 'lg:ml-16' : 'lg:ml-64'}`}>
          <Header title="Loading..." subtitle="Please wait" />
          <div className="flex items-center justify-center h-96">
            <svg className="animate-spin h-12 w-12 text-accent-magenta" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
        </main>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex min-h-screen bg-background">
        <Sidebar currentPath="/public-comics" />
        <main className={`flex-1 transition-all duration-300 ${isMinimized ? 'lg:ml-16' : 'lg:ml-64'}`}>
          <Header title="Not Found" subtitle="Comic not found" />
          <div className="max-w-4xl mx-auto px-6 py-12 text-center">
            <p className="text-foreground/60 mb-6">This comic doesn&apos;t exist or is not publicly available.</p>
            <button
              onClick={() => router.push('/public-comics')}
              className="px-6 py-3 bg-accent-magenta text-background font-bold hover:bg-accent-magenta/90 transition-colors"
            >
              Browse Public Comics
            </button>
          </div>
        </main>
      </div>
    );
  }

  const currentPage = pages[currentPageIndex];

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar currentPath="/public-comics" />
      
      <main className={`flex-1 transition-all duration-300 ${isMinimized ? 'lg:ml-16' : 'lg:ml-64'}`}>
        <Header 
          title={project.title} 
          subtitle={`Page ${currentPageIndex + 1} of ${pages.length}`}
        />

        <div className="max-w-5xl mx-auto px-6 lg:px-8 pb-8 lg:pb-12 pt-6">
          {/* Comic Info Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6 p-4 border-2 border-foreground/10 bg-foreground/5">
            <div className="flex items-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-foreground/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <span className="font-bold">{project.views_count}</span>
                <span className="text-foreground/60">views</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-foreground/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                <span className="font-bold">{project.likes_count}</span>
                <span className="text-foreground/60">likes</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-foreground/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                <span className="font-bold">{project.comments_count}</span>
                <span className="text-foreground/60">comments</span>
              </div>
            </div>

            <button
              onClick={toggleLike}
              className={`px-6 py-2 font-bold transition-colors flex items-center gap-2 ${
                isLiked 
                  ? 'bg-red-500 text-white hover:bg-red-600' 
                  : 'border-2 border-foreground/10 text-foreground hover:bg-foreground/5'
              }`}
            >
              <svg 
                className={`w-5 h-5 ${isLiked ? 'fill-white' : 'fill-none'}`}
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              {isLiked ? 'Liked' : 'Like'}
            </button>
          </div>

          {/* Comic Panels */}
          {currentPage && (
            <div className="space-y-4 mb-8">
              <h2 className="text-2xl font-black mb-4">
                {currentPage.title || `Page ${currentPage.page_number}`}
              </h2>

              <div className="border-4 border-foreground/10 bg-white p-4 space-y-4">
                {currentPage.panels.map((panel) => (
                  <div
                    key={panel.id}
                    className="relative w-full aspect-video bg-foreground/5 border-2 border-foreground/20"
                  >
                    {panel.image_url && (
                      <Image
                        src={panel.image_url}
                        alt={`Panel ${panel.panel_number}`}
                        fill
                        className="object-contain"
                        priority
                      />
                    )}
                  </div>
                ))}

                {currentPage.panels.length === 0 && (
                  <div className="text-center py-12 text-foreground/40">
                    No panels on this page
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mb-12 p-4 border-2 border-foreground/10 bg-foreground/5">
            <button
              onClick={goToPreviousPage}
              disabled={currentPageIndex === 0}
              className="px-6 py-3 font-bold flex items-center gap-2 transition-colors disabled:opacity-30 disabled:cursor-not-allowed border-2 border-foreground/10 hover:bg-foreground/10 enabled:hover:border-accent-magenta"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Previous
            </button>

            <div className="text-center">
              <p className="text-sm text-foreground/60">Page</p>
              <p className="text-2xl font-black">{currentPageIndex + 1} / {pages.length}</p>
            </div>

            <button
              onClick={goToNextPage}
              disabled={currentPageIndex === pages.length - 1}
              className="px-6 py-3 font-bold flex items-center gap-2 transition-colors disabled:opacity-30 disabled:cursor-not-allowed border-2 border-foreground/10 hover:bg-foreground/10 enabled:hover:border-accent-magenta"
            >
              Next
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          {/* Comments Section */}
          <div className="space-y-6">
            <h3 className="text-2xl font-black">Comments ({project.comments_count})</h3>

            {/* Add Comment */}
            {currentUser ? (
              <div className="border-2 border-foreground/10 p-4 bg-foreground/5">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Write a comment..."
                  rows={3}
                  className="w-full px-4 py-3 bg-background border-2 border-foreground/10 text-foreground placeholder:text-foreground/40 focus:outline-none focus:border-accent-magenta transition-all resize-none"
                />
                <div className="flex justify-end mt-3">
                  <button
                    onClick={submitComment}
                    disabled={isSubmittingComment || !newComment.trim()}
                    className="px-6 py-2 bg-accent-magenta text-background font-bold hover:bg-accent-magenta/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmittingComment ? 'Posting...' : 'Post Comment'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="border-2 border-foreground/10 p-6 text-center bg-foreground/5">
                <p className="text-foreground/60 mb-4">Sign in to leave a comment</p>
                <button
                  onClick={() => router.push('/login')}
                  className="px-6 py-2 bg-accent-magenta text-background font-bold hover:bg-accent-magenta/90 transition-colors"
                >
                  Sign In
                </button>
              </div>
            )}

            {/* Comments List */}
            <div className="space-y-4">
              {comments.map((comment) => (
                <div key={comment.id} className="border-2 border-foreground/10 p-4 bg-background">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-accent-magenta/20 rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-accent-magenta" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                        </svg>
                      </div>
                      <div>
                        <p className="font-bold text-sm">User</p>
                        <p className="text-xs text-foreground/60">
                          {new Date(comment.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    
                    {currentUser?.id === comment.user_id && (
                      <button
                        onClick={() => deleteComment(comment.id)}
                        className="text-red-500 hover:text-red-600 text-sm font-bold"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                  <p className="text-foreground">{comment.comment_text}</p>
                </div>
              ))}

              {comments.length === 0 && (
                <div className="text-center py-12 border-2 border-dashed border-foreground/10">
                  <p className="text-foreground/60">No comments yet. Be the first to comment!</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Alert
        isOpen={alert.isOpen}
        onClose={() => setAlert({ ...alert, isOpen: false })}
        title={alert.title}
        message={alert.message}
        type={alert.type}
      />
    </div>
  );
}
