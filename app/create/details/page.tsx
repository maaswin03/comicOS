'use client';

import Sidebar from '@/components/ui/Sidebar';
import Header from '@/components/ui/Header';
import Select from '@/components/ui/Select';
import { useSidebar } from '@/lib/sidebar-context';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, Suspense } from 'react';
import { createClient } from '@/lib/supabase/client';
import Image from 'next/image';

function ProjectDetailsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mode = searchParams.get('mode') as 'ai' | 'manual' | null;
  const templateTitle = searchParams.get('title');
  const templateSummary = searchParams.get('summary');
  const templateStory = searchParams.get('story');
  const templateGenre = searchParams.get('genre');
  const templateArtStyle = searchParams.get('artStyle');
  const templateTone = searchParams.get('tone');
  const templateTags = searchParams.get('tags');
  const templateTargetAudience = searchParams.get('targetAudience');
  const templateCoverImageUrl = searchParams.get('coverImageUrl');
  const { isMinimized } = useSidebar();

  const [projectDetails, setProjectDetails] = useState({
    title: templateTitle || '',
    summary: templateSummary || '',
    privacyStatus: 'private',
    genre: templateGenre || '',
    tags: templateTags || '',
    targetAudience: templateTargetAudience || '',
    artStyle: templateArtStyle || '',
    coverImage: null as File | null,
    tone: templateTone || '',
  });
  const [coverImagePreview, setCoverImagePreview] = useState<string | null>(templateCoverImageUrl || null);
  const [generatedCoverUrl, setGeneratedCoverUrl] = useState<string | null>(null);
  const [enableHDR, setEnableHDR] = useState(false);
  const [loading, setLoading] = useState(false);
  const [generatingCover, setGeneratingCover] = useState(false);
  const [error, setError] = useState('');

  const handleContinue = async () => {
    setLoading(true);
    setError('');

    try {
      const supabase = createClient();
      
      // Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        throw new Error('Please sign in to create a project');
      }

      // Upload cover image if provided, or use generated/template cover image URL
      let coverImageUrl = generatedCoverUrl || templateCoverImageUrl || null;
      if (projectDetails.coverImage) {
        const fileName = `${user.id}/${Date.now()}_${projectDetails.coverImage.name}`;
        const { error: uploadError } = await supabase.storage
          .from('covers')
          .upload(fileName, projectDetails.coverImage);

        if (uploadError) {
          // Continue with template cover if upload fails
        } else {
          const { data: { publicUrl } } = supabase.storage
            .from('covers')
            .getPublicUrl(fileName);
          coverImageUrl = publicUrl;
        }
      }

      // Create project in database
      const { data: project, error: projectError } = await supabase
        .from('projects')
        .insert({
          user_id: user.id,
          title: projectDetails.title,
          summary: projectDetails.summary,
          cover_image_url: coverImageUrl,
          genre: projectDetails.genre || null,
          tags: projectDetails.tags ? projectDetails.tags.split(',').map(t => t.trim()) : [],
          target_audience: projectDetails.targetAudience || null,
          art_style: projectDetails.artStyle || null,
          tone: projectDetails.tone || null,
          privacy_status: projectDetails.privacyStatus,
          status: 'draft',
          completion_status: 'draft',
          creation_progress: {
            mode: mode as 'manual' | 'ai',
            current_step: mode === 'manual' ? 'characters' : 'story',
            completed_steps: ['details'],
            steps_data: {
              characters_count: 0,
              environments_count: 0,
              pages_count: 0,
              panels_count: 0
            },
            enable_hdr: enableHDR,
            template_story: templateStory || null
          }
        })
        .select()
        .single();

      if (projectError) throw projectError;

      // Navigate based on mode
      if (mode === 'manual') {
        router.push(`/create/characters?projectId=${project.id}`);
      } else {
        router.push(`/create/story?projectId=${project.id}`);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create project');
    } finally {
      setLoading(false);
    }
  };

  const handleCoverImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setProjectDetails({ ...projectDetails, coverImage: file });
      setCoverImagePreview(URL.createObjectURL(file));
    }
  };

  const handleGenerateCover = async () => {
    if (!projectDetails.title.trim()) {
      setError('Please enter a title first');
      return;
    }

    setGeneratingCover(true);
    setError('');

    try {
      const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `Professional comic book cover for "${projectDetails.title}". ${projectDetails.summary || ''}. Genre: ${projectDetails.genre || 'comic'}. Art style: ${projectDetails.artStyle || 'comic book'}. Tone: ${projectDetails.tone || 'dramatic'}. High quality cover art, bold composition, cinematic lighting, professional comic book cover design.`,
          width: 1024,
          height: 1536,
          enableHDR: enableHDR,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate cover');
      }

      const data = await response.json();
      setCoverImagePreview(data.url);
      setGeneratedCoverUrl(data.url);
      setProjectDetails({ ...projectDetails, coverImage: null });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate cover');
    } finally {
      setGeneratingCover(false);
    }
  };

  if (!mode) {
    router.push('/create');
    return null;
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar currentPath="/create" />
      
      <main className={`flex-1 transition-all duration-300 ${isMinimized ? 'lg:ml-16' : 'lg:ml-64'}`}>
        <Header 
          title="Project Details" 
          subtitle="Set up your comic project information" 
        />

        <div className="max-w-7xl mx-auto px-6 lg:px-8 pb-8 lg:pb-12 pt-6">
          <div className="mb-8 flex items-center gap-4">
              <div className="w-14 h-14 bg-accent-magenta/10 flex items-center justify-center group-hover:bg-accent-magenta/20 transition-colors">
                <svg className="w-7 h-7 text-accent-magenta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {mode === 'ai' ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  )}
                </svg>
              </div>
              <div>
                <p className="text-xs text-foreground/60 font-semibold uppercase tracking-wider">Creation Mode</p>
                <p className="text-xl font-black text-accent-magenta">
                  {mode === 'ai' ? 'AI Generation' : 'Manual Design'}
                </p>
              </div>
            </div>

            <div className="space-y-10">
              <div className="space-y-6">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-10 h-10 bg-accent-magenta flex items-center justify-center text-background font-black text-base">1</div>
                  <h2 className="text-2xl font-black text-foreground">Basic Information</h2>
                </div>

                <div>
                  <label className="block text-sm font-bold text-foreground mb-2">
                    Comic Title <span className="text-accent-magenta">*</span>
                  </label>
                  <input
                    type="text"
                    value={projectDetails.title}
                    onChange={(e) => setProjectDetails({ ...projectDetails, title: e.target.value })}
                    placeholder="e.g., The Last Guardian, Neon Dreams..."
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/10 text-foreground placeholder:text-foreground/40 focus:outline-none focus:border-accent-magenta transition-colors"
                  />
                  <p className="text-xs text-foreground/60 mt-2">Give your comic a memorable and compelling title</p>
                </div>

                <div>
                  <label className="block text-sm font-bold text-foreground mb-2">
                    Story Summary <span className="text-accent-magenta">*</span>
                  </label>
                  <textarea
                    value={projectDetails.summary}
                    onChange={(e) => setProjectDetails({ ...projectDetails, summary: e.target.value })}
                    rows={5}
                    placeholder="Describe your comic's story, main characters, and what makes it unique..."
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/10 text-foreground placeholder:text-foreground/40 focus:outline-none focus:border-accent-magenta transition-colors resize-none"
                  />
                  <p className="text-xs text-foreground/60 mt-2">Write a compelling summary that captures the essence of your story</p>
                </div>

                <div>
                  <label className="block text-sm font-bold text-foreground mb-2">
                    Privacy Status <span className="text-accent-magenta">*</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      onClick={() => setProjectDetails({ ...projectDetails, privacyStatus: 'public' })}
                      className={`p-4 border-2 text-left transition-all ${
                        projectDetails.privacyStatus === 'public'
                          ? 'border-accent-magenta bg-accent-magenta/5'
                          : 'border-foreground/10 hover:border-foreground/20'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 ${
                          projectDetails.privacyStatus === 'public'
                            ? 'border-accent-magenta bg-accent-magenta'
                            : 'border-foreground/20'
                        }`}>
                          {projectDetails.privacyStatus === 'public' && (
                            <div className="w-2 h-2 bg-background rounded-full"></div>
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-foreground mb-1">Public</p>
                          <p className="text-xs text-foreground/60">Anyone can discover and read your comic</p>
                        </div>
                      </div>
                    </button>

                    <button
                      onClick={() => setProjectDetails({ ...projectDetails, privacyStatus: 'private' })}
                      className={`p-4 border-2 text-left transition-all ${
                        projectDetails.privacyStatus === 'private'
                          ? 'border-accent-magenta bg-accent-magenta/5'
                          : 'border-foreground/10 hover:border-foreground/20'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 ${
                          projectDetails.privacyStatus === 'private'
                            ? 'border-accent-magenta bg-accent-magenta'
                            : 'border-foreground/20'
                        }`}>
                          {projectDetails.privacyStatus === 'private' && (
                            <div className="w-2 h-2 bg-background rounded-full"></div>
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-foreground mb-1">Private</p>
                          <p className="text-xs text-foreground/60">Only you can access this comic</p>
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-6 pt-10 border-t-2 border-foreground/10">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-10 h-10 bg-accent-magenta flex items-center justify-center text-background font-black text-base">2</div>
                  <h2 className="text-2xl font-black text-foreground">Categories & Tags</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Select
                    label="Genre"
                    required
                    value={projectDetails.genre}
                    onChange={(value) => setProjectDetails({ ...projectDetails, genre: value })}
                    options={[
                      { value: 'action', label: 'Action' },
                      { value: 'adventure', label: 'Adventure' },
                      { value: 'comedy', label: 'Comedy' },
                      { value: 'drama', label: 'Drama' },
                      { value: 'fantasy', label: 'Fantasy' },
                      { value: 'horror', label: 'Horror' },
                      { value: 'mystery', label: 'Mystery' },
                      { value: 'romance', label: 'Romance' },
                      { value: 'scifi', label: 'Sci-Fi' },
                      { value: 'superhero', label: 'Superhero' },
                      { value: 'thriller', label: 'Thriller' },
                      { value: 'slice-of-life', label: 'Slice of Life' },
                    ]}
                    placeholder="Select primary genre..."
                    helpText="Choose the main genre that defines your comic"
                  />

                  <Select
                    label="Target Audience"
                    required
                    value={projectDetails.targetAudience}
                    onChange={(value) => setProjectDetails({ ...projectDetails, targetAudience: value })}
                    options={[
                      { value: 'kids', label: 'Kids (6-12)' },
                      { value: 'teens', label: 'Teens (13-17)' },
                      { value: 'young-adults', label: 'Young Adults (18-24)' },
                      { value: 'adults', label: 'Adults (25+)' },
                      { value: 'all-ages', label: 'All Ages' },
                      { value: 'mature', label: 'Mature (18+)' },
                    ]}
                    placeholder="Select target audience..."
                    helpText="Who is your primary audience?"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-foreground mb-2">
                    Tags <span className="text-accent-magenta">*</span>
                  </label>
                  <input
                    type="text"
                    value={projectDetails.tags}
                    onChange={(e) => setProjectDetails({ ...projectDetails, tags: e.target.value })}
                    placeholder="e.g., cyberpunk, detective, noir, futuristic..."
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/10 text-foreground placeholder:text-foreground/40 focus:outline-none focus:border-accent-magenta transition-colors"
                  />
                  <p className="text-xs text-foreground/60 mt-2">Add tags separated by commas to help readers discover your comic</p>
                </div>
              </div>

              <div className="space-y-6 pt-10 border-t-2 border-foreground/10">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-10 h-10 bg-accent-magenta flex items-center justify-center text-background font-black text-base">3</div>
                  <h2 className="text-2xl font-black text-foreground">Visual Style</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Select
                    label="Art Style"
                    required
                    value={projectDetails.artStyle}
                    onChange={(value) => setProjectDetails({ ...projectDetails, artStyle: value })}
                    options={[
                      { value: 'realistic', label: 'Realistic' },
                      { value: 'anime', label: 'Anime/Manga' },
                      { value: 'comic-book', label: 'Comic Book' },
                      { value: 'cartoon', label: 'Cartoon' },
                      { value: 'watercolor', label: 'Watercolor' },
                      { value: 'pixel-art', label: 'Pixel Art' },
                      { value: 'minimalist', label: 'Minimalist' },
                      { value: 'noir', label: 'Noir/Black & White' },
                      { value: 'sketch', label: 'Sketch/Hand-drawn' },
                    ]}
                    placeholder="Select art style..."
                    helpText="Choose the visual style for your comic"
                  />

                  <Select
                    label="Tone / Mood"
                    required
                    value={projectDetails.tone}
                    onChange={(value) => setProjectDetails({ ...projectDetails, tone: value })}
                    options={[
                      { value: 'lighthearted', label: 'Lighthearted' },
                      { value: 'serious', label: 'Serious' },
                      { value: 'dark', label: 'Dark' },
                      { value: 'humorous', label: 'Humorous' },
                      { value: 'mysterious', label: 'Mysterious' },
                      { value: 'epic', label: 'Epic' },
                      { value: 'emotional', label: 'Emotional' },
                      { value: 'suspenseful', label: 'Suspenseful' },
                      { value: 'whimsical', label: 'Whimsical' },
                    ]}
                    placeholder="Select tone/mood..."
                    helpText="Set the overall atmosphere of your comic"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-foreground mb-2">
                    Cover Image
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="border-2 border-dashed border-foreground/10 p-6 text-center hover:border-accent-magenta/50 transition-colors">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleCoverImageChange}
                        className="hidden"
                        id="cover-upload"
                      />
                      <label htmlFor="cover-upload" className="cursor-pointer block">
                        <svg className="w-10 h-10 text-foreground/40 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <p className="text-sm font-bold text-foreground mb-1">Upload Image</p>
                        <p className="text-xs text-foreground/60">PNG, JPG or WEBP</p>
                      </label>
                    </div>

                    <button
                      type="button"
                      onClick={handleGenerateCover}
                      disabled={generatingCover || !projectDetails.title.trim()}
                      className="border-2 border-accent-magenta/30 bg-accent-magenta/5 p-6 text-center hover:border-accent-magenta hover:bg-accent-magenta/10 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {generatingCover ? (
                        <>
                          <svg className="animate-spin w-10 h-10 text-accent-magenta mx-auto mb-3" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          <p className="text-sm font-bold text-accent-magenta mb-1">Generating...</p>
                          <p className="text-xs text-foreground/60">This may take a moment</p>
                        </>
                      ) : (
                        <>
                          <svg className="w-10 h-10 text-accent-magenta mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                          </svg>
                          <p className="text-sm font-bold text-accent-magenta mb-1">Generate with AI</p>
                          <p className="text-xs text-foreground/60">Create from details above</p>
                        </>
                      )}
                    </button>
                  </div>

                  {coverImagePreview && (
                    <div className="mt-4 p-4 border-2 border-foreground/10 bg-foreground/5">
                      <div className="flex items-start gap-4">
                        <img
                          src={coverImagePreview}
                          alt="Cover preview"
                          className="w-24 h-36 object-cover border-2 border-foreground/20"
                        />
                        <div className="flex-1">
                          <p className="text-sm font-bold text-foreground mb-1">Cover Preview</p>
                          <p className="text-xs text-foreground/60 mb-3">
                            {projectDetails.coverImage ? projectDetails.coverImage.name : 'AI Generated Cover'}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setCoverImagePreview(null);
                              setGeneratedCoverUrl(null);
                              setProjectDetails({ ...projectDetails, coverImage: null });
                            }}
                            className="text-xs text-red-500 hover:text-red-400 font-bold"
                          >
                            Remove Cover
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                  <p className="text-xs text-foreground/60 mt-2">Upload your own image or generate one based on your project details</p>
                </div>

                {/* HDR Toggle */}
                <div>
                  <label className="block text-sm font-bold text-foreground mb-2">
                    Generation Quality
                  </label>
                  <div className="flex items-center justify-between p-4 bg-foreground/5 border-2 border-foreground/10 hover:border-accent-magenta/30 transition-all">
                    <div className="flex items-center gap-3">
                      <svg 
                        className="w-6 h-6 text-accent-magenta" 
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                      >
                        <path 
                          strokeLinecap="round" 
                          strokeLinejoin="round" 
                          strokeWidth={2} 
                          d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" 
                        />
                      </svg>
                      <div>
                        <p className="font-black text-sm text-foreground uppercase tracking-wide">HDR Mode (16-bit)</p>
                        <p className="text-xs text-foreground/60 mt-0.5">Professional quality with wide color gamut</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEnableHDR(!enableHDR)}
                      className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${
                        enableHDR ? 'bg-accent-magenta' : 'bg-foreground/20'
                      }`}
                    >
                      <span
                        className={`inline-block h-6 w-6 transform rounded-full bg-background transition-transform ${
                          enableHDR ? 'translate-x-7' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                  <p className="text-xs text-foreground/60 mt-2">
                    {enableHDR 
                      ? '✨ All images will be generated in HDR (16-bit, Rec.2020 color space) for professional printing'
                      : 'Images will use standard quality (8-bit sRGB)'
                    }
                  </p>
                </div>
              </div>

              {error && (
                <div className="px-4 py-3 bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
                  <p className="font-bold mb-1">Error</p>
                  <p>{error}</p>
                </div>
              )}

              <div className="flex gap-6 pt-8">
                <button
                  onClick={() => router.push('/create')}
                  disabled={loading}
                  className="px-10 py-4 border-2 border-foreground/10 text-foreground font-bold hover:bg-foreground/5 hover:border-foreground/20 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Back
                </button>
                <button
                  onClick={handleContinue}
                  disabled={!projectDetails.title.trim() || !projectDetails.summary.trim() || !projectDetails.genre || !projectDetails.tags.trim() || !projectDetails.targetAudience || !projectDetails.artStyle || !projectDetails.tone || loading}
                  className="flex-1 px-10 py-4 bg-accent-magenta text-background font-bold hover:bg-accent-magenta/90 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-lg shadow-accent-magenta/20 hover:shadow-xl hover:shadow-accent-magenta/30"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span>Creating Project...</span>
                    </>
                  ) : (
                    <>
                      Continue to {mode === 'ai' ? 'Story Creation' : 'Character Creation'}
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </>
                  )}
                </button>
              </div>
            </div>
        </div>
      </main>
    </div>
  );
}

export default function ProjectDetailsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ProjectDetailsContent />
    </Suspense>
  );
}
