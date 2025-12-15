'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect, useCallback } from 'react';
import Sidebar from '@/components/ui/Sidebar';
import Header from '@/components/ui/Header';
import { useSidebar } from '@/lib/sidebar-context';
import { createClient } from '@/lib/supabase/client';
import Image from 'next/image';
import Toast from '@/components/ui/Toast';

interface Panel {
  id: string;
  page_id: string;
  panel_number: number;
  image_url: string;
  seed?: number;
  prompt: {
    scene_description?: string;
    dialogue_text?: string;
    narration_text?: string;
    camera_angle?: string;
    characters_present?: Array<{
      name: string;
      position: string;
      expression: string;
      action: string;
    }>;
    environment?: string;
    full_prompt?: string;
  };
  bubbles?: Array<{
    text: string;
    position: { x: number; y: number };
    style: string;
    character_id?: string;
  }>;
  creation_mode?: string;
}

interface Character {
  id: string;
  name: string;
  description: string;
  image_url: string;
  character_type?: string;
}

interface Environment {
  id: string;
  name: string;
  description: string;
  image_url: string;
  mood: string;
}

export default function EditorPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.projectId as string;
  const { isMinimized } = useSidebar();

  const [project, setProject] = useState<{
    id: string;
    title: string;
    user_id: string;
    art_style?: string;
    genre?: string;
    tone?: string;
  } | null>(null);
  const [panels, setPanels] = useState<Panel[]>([]);
  const [characters, setCharacters] = useState<Character[]>([]);
  const [environments, setEnvironments] = useState<Environment[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'panels' | 'characters' | 'environments'>('panels');
  const [selectedPanel, setSelectedPanel] = useState<Panel | null>(null);
  const [regeneratingPanelId, setRegeneratingPanelId] = useState<string | null>(null);
  const [showRegenerateModal, setShowRegenerateModal] = useState(false);
  const [regenerateFeedback, setRegenerateFeedback] = useState('');
  const [panelToRegenerate, setPanelToRegenerate] = useState<Panel | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const fetchProjectData = useCallback(async () => {
    const supabase = createClient();
    setLoading(true);

    try {
      // Fetch project
      const { data: projectData, error: projectError } = await supabase
        .from('projects')
        .select('*')
        .eq('id', projectId)
        .single();

      if (projectError) throw projectError;
      setProject(projectData);

      // Fetch panels through pages
      const { data: pagesData } = await supabase
        .from('pages')
        .select('id')
        .eq('project_id', projectId)
        .order('page_number', { ascending: true });

      let panelsData: Panel[] = [];
      if (pagesData && pagesData.length > 0) {
        const { data, error: panelsError } = await supabase
          .from('panels')
          .select('*')
          .in('page_id', pagesData.map(p => p.id))
          .order('panel_number', { ascending: true });
        
        if (!panelsError && data) {
          panelsData = data as Panel[];
        }
      }

      setPanels(panelsData);

      // Fetch characters
      const { data: charactersData, error: charactersError } = await supabase
        .from('characters')
        .select('*')
        .eq('project_id', projectId);

      if (!charactersError && charactersData) {
        setCharacters(charactersData);
      }

      // Fetch environments
      const { data: environmentsData, error: environmentsError } = await supabase
        .from('environments')
        .select('*')
        .eq('project_id', projectId);

      if (!environmentsError && environmentsData) {
        setEnvironments(environmentsData);
      }
    } catch{
      // Error fetching project data
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    if (!projectId) {
      router.push('/create');
      return;
    }

    fetchProjectData();
  }, [projectId, router, fetchProjectData]);

  const openRegenerateModal = (panel: Panel) => {
    setPanelToRegenerate(panel);
    setRegenerateFeedback('');
    setSelectedPanel(null); // Close detail modal first
    setShowRegenerateModal(true);
  };

  const regeneratePanel = async () => {
    if (!panelToRegenerate || !regenerateFeedback.trim()) {
      setToast({ message: 'Please describe what you want to change.', type: 'error' });
      return;
    }

    setRegeneratingPanelId(panelToRegenerate.id);
    setShowRegenerateModal(false);

    try {
      const response = await fetch('/api/regenerate-panel', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          panelId: panelToRegenerate.id,
          userFeedback: regenerateFeedback,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to regenerate panel');
      }

      const data = await response.json();

      // Update the panel in the local state
      setPanels(prevPanels =>
        prevPanels.map(p =>
          p.id === panelToRegenerate.id
            ? { ...p, image_url: data.imageUrl, seed: data.seed, prompt: data.panel.prompt }
            : p
        )
      );

      // Update selected panel if it's the one being regenerated
      if (selectedPanel?.id === panelToRegenerate.id) {
        setSelectedPanel({
          ...selectedPanel,
          image_url: data.imageUrl,
          seed: data.seed,
          prompt: data.panel.prompt,
        });
      }

      setToast({ message: 'Panel regenerated successfully!', type: 'success' });
    } catch (error) {
      console.error('Error regenerating panel:', error);
      setToast({ 
        message: error instanceof Error ? error.message : 'Failed to regenerate panel', 
        type: 'error' 
      });
    } finally {
      setRegeneratingPanelId(null);
      setPanelToRegenerate(null);
      setRegenerateFeedback('');
    }
  };

  const exportComic = async () => {
    router.push(`/export/${projectId}`);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-background">
        <Sidebar currentPath="/create" />
        <main className={`flex-1 transition-all duration-300 ${isMinimized ? 'lg:ml-16' : 'lg:ml-64'}`}>
          <Header title="Loading Editor..." subtitle="Please wait" />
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

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar currentPath="/create" />
      
      <main className={`flex-1 transition-all duration-300 ${isMinimized ? 'lg:ml-16' : 'lg:ml-64'}`}>
        <Header 
          title="Comic Editor" 
          subtitle={project?.title || 'Untitled Project'}
        />

        <div className="max-w-7xl mx-auto px-6 lg:px-8 pb-8 lg:pb-12 pt-6">
          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('panels')}
                className={`px-6 py-2 font-bold transition-colors ${
                  activeTab === 'panels'
                    ? 'bg-accent-magenta text-background'
                    : 'border-2 border-foreground/10 text-foreground hover:bg-foreground/5'
                }`}
              >
                Panels ({panels.length})
              </button>
              <button
                onClick={() => setActiveTab('characters')}
                className={`px-6 py-2 font-bold transition-colors ${
                  activeTab === 'characters'
                    ? 'bg-accent-magenta text-background'
                    : 'border-2 border-foreground/10 text-foreground hover:bg-foreground/5'
                }`}
              >
                Characters ({characters.length})
              </button>
              <button
                onClick={() => setActiveTab('environments')}
                className={`px-6 py-2 font-bold transition-colors ${
                  activeTab === 'environments'
                    ? 'bg-accent-magenta text-background'
                    : 'border-2 border-foreground/10 text-foreground hover:bg-foreground/5'
                }`}
              >
                Environments ({environments.length})
              </button>
            </div>

            <button
              onClick={exportComic}
              className="px-6 py-2 bg-accent-magenta text-background font-bold hover:bg-accent-magenta/90 transition-colors"
            >
              Export Comic
            </button>
          </div>

          {/* Panels View */}
          {activeTab === 'panels' && (
            <div className="space-y-6">
              {panels.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-foreground/10">
                  <p className="text-foreground/60">No panels generated yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {panels.map((panel) => (
                    <div
                      key={panel.id}
                      className="border-2 border-foreground/10 bg-foreground/5 hover:border-accent-magenta/50 transition-all cursor-pointer group"
                      onClick={() => setSelectedPanel(panel)}
                    >
                      {/* Panel Number */}
                      <div className="p-3 bg-foreground/10 border-b-2 border-foreground/10">
                        <span className="font-black text-accent-magenta">Panel {panel.panel_number}</span>
                      </div>

                      {/* Panel Image */}
                      <div className="relative aspect-4/3 bg-foreground/10">
                        {regeneratingPanelId === panel.id ? (
                          <div className="absolute inset-0 flex flex-col items-center justify-center bg-foreground/10">
                            <svg className="animate-spin h-12 w-12 text-accent-magenta mb-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            <span className="text-sm text-foreground/60">Regenerating...</span>
                          </div>
                        ) : panel.image_url ? (
                          <Image
                            src={panel.image_url}
                            alt={`Panel ${panel.panel_number}`}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-foreground/40">No image</span>
                          </div>
                        )}
                      </div>

                      {/* Panel Info */}
                      <div className="p-4 space-y-2">
                        <div>
                          <p className="text-xs text-foreground/60 mb-1">Scene</p>
                          <p className="text-sm font-medium line-clamp-2">{panel.prompt?.scene_description || 'No description'}</p>
                        </div>

                        {panel.prompt?.dialogue_text && (
                          <div>
                            <p className="text-xs text-foreground/60 mb-1">Dialogue</p>
                            <p className="text-sm italic line-clamp-2">{panel.prompt.dialogue_text}</p>
                          </div>
                        )}

                        {panel.prompt?.narration_text && (
                          <div>
                            <p className="text-xs text-foreground/60 mb-1">Narration</p>
                            <p className="text-sm line-clamp-2">{panel.prompt.narration_text}</p>
                          </div>
                        )}

                        <div className="flex items-center gap-2">
                          <span className="text-xs px-2 py-1 bg-foreground/10 text-foreground/70">
                            {panel.prompt?.camera_angle || 'standard'}
                          </span>
                        </div>

                        {/* Regenerate Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openRegenerateModal(panel);
                          }}
                          disabled={regeneratingPanelId === panel.id}
                          className="w-full mt-2 px-4 py-2 border-2 border-accent-magenta/30 text-accent-magenta font-bold hover:bg-accent-magenta/10 transition-colors opacity-0 group-hover:opacity-100 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {regeneratingPanelId === panel.id ? 'Regenerating...' : 'Regenerate'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Characters View */}
          {activeTab === 'characters' && (
            <div className="space-y-6">
              {characters.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-foreground/10">
                  <p className="text-foreground/60">No characters generated yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {characters.map((character) => (
                    <div
                      key={character.id}
                      className="border-2 border-foreground/10 bg-foreground/5 hover:border-accent-magenta/50 transition-all group"
                    >
                      <div className="relative aspect-square bg-foreground/10">
                        <Image
                          src={character.image_url}
                          alt={character.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="p-3">
                        <h3 className="font-bold text-sm mb-1 truncate">{character.name}</h3>
                        <p className="text-xs text-foreground/60 line-clamp-2 mb-2">{character.description}</p>
                        {character.character_type && (
                          <span className="text-xs px-2 py-1 bg-accent-magenta/20 text-accent-magenta">
                            {character.character_type}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Environments View */}
          {activeTab === 'environments' && (
            <div className="space-y-6">
              {environments.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-foreground/10">
                  <p className="text-foreground/60">No environments generated yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {environments.map((env) => (
                    <div
                      key={env.id}
                      className="border-2 border-foreground/10 bg-foreground/5 hover:border-accent-magenta/50 transition-all group"
                    >
                      <div className="relative aspect-video bg-foreground/10">
                        <Image
                          src={env.image_url}
                          alt={env.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="p-4">
                        <h3 className="font-bold mb-2">{env.name}</h3>
                        <p className="text-sm text-foreground/70 mb-3 line-clamp-2">{env.description}</p>
                        {env.mood && (
                          <span className="text-xs px-2 py-1 bg-foreground/10 text-foreground/70">
                            Mood: {env.mood}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Regenerate Modal */}
      {showRegenerateModal && panelToRegenerate && (
        <div
          className="fixed inset-0 bg-background/95 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          onClick={() => setShowRegenerateModal(false)}
        >
          <div
            className="max-w-2xl w-full bg-background border-2 border-accent-magenta max-h-[90vh] overflow-y-auto my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-6 border-b-2 border-foreground/10">
              <h2 className="text-2xl font-black text-accent-magenta">Regenerate Panel {panelToRegenerate.panel_number}</h2>
              <p className="text-sm text-foreground/60 mt-2">Describe what you want to change in this panel</p>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              {/* Current Panel Preview */}
              <div className="relative aspect-video bg-foreground/10 border-2 border-foreground/10">
                {panelToRegenerate.image_url && (
                  <Image
                    src={panelToRegenerate.image_url}
                    alt={`Panel ${panelToRegenerate.panel_number}`}
                    fill
                    className="object-contain"
                  />
                )}
              </div>

              {/* Current Description */}
              <div>
                <label className="text-xs text-foreground/60 mb-2 block">Current Scene</label>
                <p className="text-sm p-3 bg-foreground/5 border border-foreground/10">
                  {panelToRegenerate.prompt?.scene_description || 'No description'}
                </p>
              </div>

              {/* Feedback Textarea */}
              <div>
                <label className="text-sm font-bold mb-2 block">
                  What would you like to change? <span className="text-accent-magenta">*</span>
                </label>
                <textarea
                  value={regenerateFeedback}
                  onChange={(e) => setRegenerateFeedback(e.target.value)}
                  placeholder="Example: Make the character look more angry, add rain in the background, change lighting to sunset..."
                  rows={4}
                  className="w-full px-4 py-3 border-2 border-foreground/10 bg-background text-foreground focus:border-accent-magenta focus:outline-none resize-none"
                />
                <p className="text-xs text-foreground/50 mt-2">
                  💡 Tip: Be specific! The AI will intelligently modify the image based on your description.
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="p-6 border-t-2 border-foreground/10 flex gap-3">
              <button
                onClick={() => setShowRegenerateModal(false)}
                className="flex-1 px-6 py-3 bg-foreground/10 font-bold hover:bg-foreground/20 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={regeneratePanel}
                disabled={!regenerateFeedback.trim()}
                className="flex-1 px-6 py-3 bg-accent-magenta text-background font-bold hover:bg-accent-magenta/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Regenerate Panel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Panel Detail Modal */}
      {selectedPanel && (
        <div
          className="fixed inset-0 bg-background/95 z-50 flex items-center justify-center p-6"
          onClick={() => setSelectedPanel(null)}
        >
          <div
            className="max-w-4xl w-full bg-background border-2 border-accent-magenta max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-6 border-b-2 border-foreground/10 flex items-center justify-between">
              <h2 className="text-2xl font-black">Panel {selectedPanel.panel_number}</h2>
              <button
                onClick={() => setSelectedPanel(null)}
                className="w-10 h-10 flex items-center justify-center hover:bg-foreground/10 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Image */}
              <div className="relative aspect-video bg-foreground/10 border-2 border-foreground/10">
                {selectedPanel.image_url ? (
                  <Image
                    src={selectedPanel.image_url}
                    alt={`Panel ${selectedPanel.panel_number}`}
                    fill
                    className="object-contain"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-foreground/40">No image</span>
                  </div>
                )}
              </div>

              {/* Details */}
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-foreground/60 mb-2 block">Scene Description</label>
                  <p className="text-sm p-3 bg-foreground/5 border border-foreground/10">
                    {selectedPanel.prompt?.scene_description || 'No description'}
                  </p>
                </div>

                {selectedPanel.prompt?.dialogue_text && (
                  <div>
                    <label className="text-xs text-foreground/60 mb-2 block">Dialogue</label>
                    <p className="text-sm p-3 bg-foreground/5 border border-foreground/10">
                      {selectedPanel.prompt.dialogue_text}
                    </p>
                  </div>
                )}

                {selectedPanel.prompt?.narration_text && (
                  <div>
                    <label className="text-xs text-foreground/60 mb-2 block">Narration</label>
                    <p className="text-sm p-3 bg-foreground/5 border border-foreground/10">
                      {selectedPanel.prompt.narration_text}
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-foreground/60 mb-2 block">Camera Angle</label>
                    <p className="text-sm p-3 bg-foreground/5 border border-foreground/10">
                      {selectedPanel.prompt?.camera_angle || 'standard'}
                    </p>
                  </div>
                  <div>
                    <label className="text-xs text-foreground/60 mb-2 block">Creation Mode</label>
                    <p className="text-sm p-3 bg-foreground/5 border border-foreground/10">
                      {selectedPanel.creation_mode || 'simple'}
                    </p>
                  </div>
                </div>

                {selectedPanel.prompt?.full_prompt && (
                  <div>
                    <label className="text-xs text-foreground/60 mb-2 block">AI Prompt Used</label>
                    <p className="text-xs p-3 bg-foreground/5 border border-foreground/10 font-mono">
                      {selectedPanel.prompt.full_prompt}
                    </p>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <button
                  onClick={() => openRegenerateModal(selectedPanel)}
                  disabled={regeneratingPanelId === selectedPanel.id}
                  className="flex-1 px-6 py-3 border-2 border-accent-magenta text-accent-magenta font-bold hover:bg-accent-magenta/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {regeneratingPanelId === selectedPanel.id ? 'Regenerating...' : 'Regenerate Panel'}
                </button>
                <button
                  onClick={() => setSelectedPanel(null)}
                  className="px-6 py-3 bg-foreground/10 font-bold hover:bg-foreground/20 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
