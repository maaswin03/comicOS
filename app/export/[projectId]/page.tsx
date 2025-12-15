'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect, useCallback } from 'react';
import Sidebar from '@/components/ui/Sidebar';
import Header from '@/components/ui/Header';
import { useSidebar } from '@/lib/sidebar-context';
import { createClient } from '@/lib/supabase/client';
import Image from 'next/image';
import jsPDF from 'jspdf';
import Select from '@/components/ui/Select';
import Alert from '@/components/ui/Alert';

interface Panel {
  id: string;
  page_id: string;
  panel_number: number;
  image_url: string;
  prompt: {
    scene_description?: string;
    dialogue_text?: string;
    narration_text?: string;
  };
}

interface ComicPage {
  id: string;
  panels: Panel[];
  layout: '1-panel' | '2-panel' | '3-panel' | '4-panel' | '6-panel';
}

interface Project {
  id: string;
  title: string;
  description?: string;
  art_style?: string;
  genre?: string;
  tone?: string;
  cover_image_url?: string;
  completion_status?: string;
}

export default function ExportPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.projectId as string;
  const { isMinimized } = useSidebar();

  const [project, setProject] = useState<Project | null>(null);
  const [panels, setPanels] = useState<Panel[]>([]);
  const [comicPages, setComicPages] = useState<ComicPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [isGeneratingCover, setIsGeneratingCover] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [activeTab, setActiveTab] = useState<'layout' | 'cover' | 'preview'>('layout');
  const [alert, setAlert] = useState<{ isOpen: boolean; type: 'info' | 'warning' | 'error' | 'success' | 'confirm'; title: string; message: string; onConfirm?: () => void }>({ isOpen: false, type: 'info', title: '', message: '' });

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

      // Fetch panels
      const { data: pagesData } = await supabase
        .from('pages')
        .select('id')
        .eq('project_id', projectId)
        .order('page_number', { ascending: true });

      if (pagesData && pagesData.length > 0) {
        const { data: panelsData } = await supabase
          .from('panels')
          .select('*')
          .in('page_id', pagesData.map(p => p.id))
          .order('panel_number', { ascending: true });

        if (panelsData) {
          setPanels(panelsData as Panel[]);
          // Initialize with auto-layout
          autoLayoutPanels(panelsData as Panel[]);
        }
      }
    } catch (err) {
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

  const autoLayoutPanels = (panelList: Panel[]) => {
    const pages: ComicPage[] = [];
    let currentPage: Panel[] = [];
    
    panelList.forEach((panel, index) => {
      currentPage.push(panel);
      
      // Auto-layout: 4 panels per page
      if (currentPage.length === 4 || index === panelList.length - 1) {
        pages.push({
          id: `page-${pages.length + 1}`,
          panels: [...currentPage],
          layout: currentPage.length === 1 ? '1-panel' : 
                  currentPage.length === 2 ? '2-panel' : 
                  currentPage.length === 3 ? '3-panel' : '4-panel'
        });
        currentPage = [];
      }
    });

    setComicPages(pages);
  };

  const generateCoverPage = async () => {
    if (!project) return;

    setIsGeneratingCover(true);
    try {
      const response = await fetch('/api/generate-cover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: project.id,
          title: project.title,
          description: project.description,
          artStyle: project.art_style,
          genre: project.genre,
          tone: project.tone,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate cover');
      }
      
      // Update project with cover image
      const supabase = createClient();
      const { error: updateError } = await supabase
        .from('projects')
        .update({ cover_image_url: data.coverImageUrl })
        .eq('id', project.id);

      if (updateError) {
        throw new Error('Failed to save cover image');
      }

      setProject({ ...project, cover_image_url: data.coverImageUrl });
      
      setAlert({ isOpen: true, type: 'success', title: 'Success!', message: 'Cover page generated successfully!' });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to generate cover page. Please try again.';
      setAlert({ isOpen: true, type: 'error', title: 'Error', message: errorMessage });
    } finally {
      setIsGeneratingCover(false);
    }
  };

  const exportAsPDF = async () => {
    if (!project || comicPages.length === 0) return;

    setIsExporting(true);
    try {
      // Mark project as published and update progress
      const supabase = createClient();
      
      // Get current progress
      const { data: currentProject } = await supabase
        .from('projects')
        .select('creation_progress')
        .eq('id', project.id)
        .single();

      const updatedProgress = currentProject?.creation_progress ? {
        ...currentProject.creation_progress,
        current_step: 'editor',
        completed_steps: [...new Set([...currentProject.creation_progress.completed_steps, 'editor'])]
      } : undefined;

      await supabase
        .from('projects')
        .update({ 
          completion_status: 'published',
          status: 'published',
          published_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          ...(updatedProgress && { creation_progress: updatedProgress })
        })
        .eq('id', project.id);

      // Create PDF
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      // Add cover page if exists
      if (project.cover_image_url) {
        const coverImg = await loadImage(project.cover_image_url);
        pdf.addImage(coverImg, 'JPEG', 0, 0, pageWidth, pageHeight);
        pdf.addPage();
      }

      // Add comic pages
      for (let i = 0; i < comicPages.length; i++) {
        const page = comicPages[i];
        
        // Calculate panel positions based on layout
        const positions = getLayoutPositions(page.layout, pageWidth, pageHeight);
        
        for (let j = 0; j < page.panels.length; j++) {
          const panel = page.panels[j];
          const pos = positions[j];
          
          if (panel.image_url) {
            const img = await loadImage(panel.image_url);
            pdf.addImage(img, 'JPEG', pos.x, pos.y, pos.width, pos.height);
          }
        }

        // Add page number
        pdf.setFontSize(10);
        pdf.text(`${i + 1}`, pageWidth / 2, pageHeight - 5, { align: 'center' });

        // Add new page if not last
        if (i < comicPages.length - 1) {
          pdf.addPage();
        }
      }

      // Download PDF
      pdf.save(`${project.title || 'comic'}.pdf`);
      
      setProject({ ...project, completion_status: 'published' });
      setAlert({ isOpen: true, type: 'success', title: 'Published!', message: 'Comic published and exported successfully!' });
    } catch (error) {
      setAlert({ isOpen: true, type: 'error', title: 'Export Failed', message: 'Failed to export PDF. Please try again.' });
    } finally {
      setIsExporting(false);
    }
  };

  const loadImage = (url: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      const img = document.createElement('img');
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0);
        resolve(canvas.toDataURL('image/jpeg', 0.95));
      };
      img.onerror = reject;
      img.src = url;
    });
  };

  const getLayoutPositions = (
    layout: ComicPage['layout'],
    pageWidth: number,
    pageHeight: number
  ) => {
    const margin = 15; // Increased margin for safety
    const usableWidth = pageWidth - 2 * margin;
    const usableHeight = pageHeight - 2 * margin - 10; // Extra space for page number
    const gap = 4;

    switch (layout) {
      case '1-panel':
        return [{ 
          x: margin, 
          y: margin, 
          width: usableWidth, 
          height: usableHeight 
        }];
      
      case '2-panel':
        const h2 = (usableHeight - gap) / 2;
        return [
          { x: margin, y: margin, width: usableWidth, height: h2 },
          { x: margin, y: margin + h2 + gap, width: usableWidth, height: h2 }
        ];
      
      case '3-panel':
        const h3 = (usableHeight - 2 * gap) / 3;
        return [
          { x: margin, y: margin, width: usableWidth, height: h3 },
          { x: margin, y: margin + h3 + gap, width: usableWidth, height: h3 },
          { x: margin, y: margin + 2 * (h3 + gap), width: usableWidth, height: h3 }
        ];
      
      case '4-panel':
        const w4 = (usableWidth - gap) / 2;
        const h4 = (usableHeight - gap) / 2;
        return [
          { x: margin, y: margin, width: w4, height: h4 },
          { x: margin + w4 + gap, y: margin, width: w4, height: h4 },
          { x: margin, y: margin + h4 + gap, width: w4, height: h4 },
          { x: margin + w4 + gap, y: margin + h4 + gap, width: w4, height: h4 }
        ];
      
      case '6-panel':
        const w6 = (usableWidth - gap) / 2;
        const h6 = (usableHeight - 2 * gap) / 3;
        return [
          { x: margin, y: margin, width: w6, height: h6 },
          { x: margin + w6 + gap, y: margin, width: w6, height: h6 },
          { x: margin, y: margin + h6 + gap, width: w6, height: h6 },
          { x: margin + w6 + gap, y: margin + h6 + gap, width: w6, height: h6 },
          { x: margin, y: margin + 2 * (h6 + gap), width: w6, height: h6 },
          { x: margin + w6 + gap, y: margin + 2 * (h6 + gap), width: w6, height: h6 }
        ];
      
      default:
        return [];
    }
  };

  const updatePageLayout = (pageId: string, layout: ComicPage['layout']) => {
    setComicPages(comicPages.map(page => {
      if (page.id === pageId) {
        const maxPanels = getMaxPanels(layout);
        // Trim panels if new layout has fewer slots
        const newPanels = page.panels.slice(0, maxPanels);
        return { ...page, layout, panels: newPanels };
      }
      return page;
    }));
  };

  const createNewPage = () => {
    const newPage: ComicPage = {
      id: `page-${comicPages.length + 1}`,
      panels: [],
      layout: '4-panel'
    };
    setComicPages([...comicPages, newPage]);
  };

  const addPanelToPage = (pageId: string, panel: Panel, slotIndex?: number) => {
    setComicPages(comicPages.map(page => {
      if (page.id === pageId) {
        const maxPanels = getMaxPanels(page.layout);
        
        // If slot index is specified, insert at that position
        if (slotIndex !== undefined && slotIndex < maxPanels) {
          const newPanels = [...page.panels];
          newPanels[slotIndex] = panel;
          return { ...page, panels: newPanels };
        }
        
        // Otherwise, add to the first available slot
        if (page.panels.length < maxPanels) {
          return { ...page, panels: [...page.panels, panel] };
        }
      }
      return page;
    }));
  };

  const removePanelFromPage = (pageId: string, slotIndex: number) => {
    setComicPages(comicPages.map(page => {
      if (page.id === pageId) {
        const newPanels = [...page.panels];
        newPanels.splice(slotIndex, 1);
        return { ...page, panels: newPanels };
      }
      return page;
    }));
  };

  const getMaxPanels = (layout: ComicPage['layout']): number => {
    switch (layout) {
      case '1-panel': return 1;
      case '2-panel': return 2;
      case '3-panel': return 3;
      case '4-panel': return 4;
      case '6-panel': return 6;
      default: return 3;
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-background">
        <Sidebar currentPath="/create" />
        <main className={`flex-1 transition-all duration-300 ${isMinimized ? 'lg:ml-16' : 'lg:ml-64'}`}>
          <Header title="Loading Export..." subtitle="Please wait" />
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
          title="Export Comic" 
          subtitle={project?.title || 'Untitled Project'}
        />

        <div className="max-w-7xl mx-auto px-6 lg:px-8 pb-8 lg:pb-12 pt-6">
          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('layout')}
                className={`px-6 py-2 font-bold transition-colors ${
                  activeTab === 'layout'
                    ? 'bg-accent-magenta text-background'
                    : 'border-2 border-foreground/10 text-foreground hover:bg-foreground/5'
                }`}
              >
                Page Layout
              </button>
              <button
                onClick={() => setActiveTab('cover')}
                className={`px-6 py-2 font-bold transition-colors ${
                  activeTab === 'cover'
                    ? 'bg-accent-magenta text-background'
                    : 'border-2 border-foreground/10 text-foreground hover:bg-foreground/5'
                }`}
              >
                Cover Page
              </button>
              <button
                onClick={() => setActiveTab('preview')}
                className={`px-6 py-2 font-bold transition-colors ${
                  activeTab === 'preview'
                    ? 'bg-accent-magenta text-background'
                    : 'border-2 border-foreground/10 text-foreground hover:bg-foreground/5'
                }`}
              >
                Preview & Export
              </button>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => router.push(`/editor/${projectId}`)}
                className="px-6 py-2 border-2 border-foreground/10 font-bold hover:bg-foreground/5 transition-colors"
              >
                Back to Editor
              </button>
            </div>
          </div>

          {/* Page Layout Tab */}
          {activeTab === 'layout' && (
            <div className="grid lg:grid-cols-[300px_1fr] gap-6 h-[calc(100vh-250px)]">
              {/* LEFT SIDEBAR - Available Panels (Sticky) */}
              <div className="lg:sticky lg:top-6 lg:self-start space-y-4">
                <div className="border-2 border-foreground/10 p-4 bg-background rounded-lg">
                  <h3 className="font-bold mb-3 flex items-center justify-between">
                    <span>Available Panels</span>
                    <span className="text-sm text-foreground/60 bg-foreground/5 px-2 py-1 rounded">
                      {panels.length} total
                    </span>
                  </h3>
                  
                  <div className="space-y-2 max-h-[calc(100vh-350px)] overflow-y-auto pr-2">
                    {panels.map((panel) => (
                      <div
                        key={panel.id}
                        className="relative aspect-video border-2 border-foreground/20 hover:border-accent-magenta cursor-move bg-foreground/5 transition-all hover:scale-[1.02] rounded overflow-hidden group"
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData('panelId', panel.id);
                          e.dataTransfer.effectAllowed = 'copy';
                        }}
                      >
                        {panel.image_url ? (
                          <Image
                            src={panel.image_url}
                            alt={`Panel ${panel.panel_number}`}
                            fill
                            className="object-contain"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center text-foreground/40 text-xs">
                            No Image
                          </div>
                        )}
                        <div className="absolute top-1 left-1 bg-accent-magenta text-background text-xs px-2 py-0.5 font-bold shadow rounded">
                          Panel #{panel.panel_number}
                        </div>
                        <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
                          <p className="text-white text-xs line-clamp-2">
                            {panel.prompt?.scene_description || 'Drag to add to page'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {panels.length === 0 && (
                    <div className="text-center py-8 text-foreground/40 text-sm">
                      No panels available. Generate panels first in the editor.
                    </div>
                  )}
                </div>

                {/* Instructions */}
                <div className="p-3 bg-accent-magenta/10 border-2 border-accent-magenta/30 rounded-lg">
                  <p className="text-xs text-foreground/70">
                    <strong>💡 Tips:</strong>
                    <br />• Drag panels from left into page slots
                    <br />• Drag panels within page to reorder
                    <br />• Click × to remove panels
                    <br />• Change layout to fit more/fewer panels
                  </p>
                </div>
              </div>

              {/* RIGHT - A4 Pages */}
              <div className="space-y-6 overflow-y-auto pr-2">
                <div className="flex items-center justify-between sticky top-0 bg-background z-10 pb-4">
                  <h2 className="text-xl font-black">A4 Pages ({comicPages.length})</h2>
                  <button
                    onClick={createNewPage}
                    className="px-4 py-2 bg-accent-magenta text-background font-bold hover:bg-accent-magenta/90 transition-colors rounded shadow-lg"
                  >
                    + Add New Page
                  </button>
                </div>

                {comicPages.map((page, pageIndex) => (
                  <div key={page.id} className="border-2 border-accent-magenta/50 p-6 bg-white rounded-lg shadow-xl">
                    {/* Page Controls */}
                    <div className="flex items-center justify-between mb-4 bg-background p-3 rounded gap-3">
                      <h3 className="font-black text-lg">Page {pageIndex + 1}</h3>
                      <div className="flex items-center gap-3">
                        <div className="min-w-[200px]">
                          <Select
                            label=""
                            value={page.layout}
                            onChange={(value) => updatePageLayout(page.id, value as ComicPage['layout'])}
                            options={[
                              { value: '1-panel', label: '1 Panel (Full)' },
                              { value: '4-panel', label: '4 Panels' },
                            ]}
                          />
                        </div>
                        <button
                          onClick={() => {
                            setAlert({
                              isOpen: true,
                              type: 'confirm',
                              title: 'Delete Page',
                              message: `Are you sure you want to delete Page ${pageIndex + 1}?`,
                              onConfirm: () => {
                                setComicPages(comicPages.filter(p => p.id !== page.id));
                              }
                            });
                          }}
                          className="px-3 py-2 bg-red-500 text-white font-bold hover:bg-red-600 transition-colors rounded"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    {/* A4 Page Preview (210mm × 297mm aspect ratio = 1:1.414) */}
                    <div className="mx-auto bg-white shadow-inner border-4 border-foreground/20" style={{ maxWidth: '600px', aspectRatio: '1 / 1.414' }}>
                      <div
                        className={`relative w-full h-full p-4 grid gap-3 ${
                          page.layout === '1-panel' ? 'grid-cols-1 grid-rows-1' :
                          page.layout === '2-panel' ? 'grid-cols-1 grid-rows-2' :
                          page.layout === '3-panel' ? 'grid-cols-1 grid-rows-3' :
                          page.layout === '4-panel' ? 'grid-cols-2 grid-rows-2' :
                          'grid-cols-2 grid-rows-3'
                        }`}
                      >
                        {Array.from({ length: getMaxPanels(page.layout) }).map((_, slotIndex) => {
                          const panel = page.panels[slotIndex];
                          return (
                            <div
                              key={slotIndex}
                              className={`relative border-4 ${
                                panel ? 'border-accent-magenta bg-white' : 'border-dashed border-foreground/40 bg-linear-to-br from-foreground/5 to-foreground/10'
                              } group overflow-hidden transition-all rounded-lg shadow-md hover:shadow-xl`}
                              onDragOver={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                e.currentTarget.classList.add('!border-accent-magenta', '!bg-accent-magenta/20', 'scale-[0.95]', '!border-solid');
                              }}
                              onDragLeave={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                e.currentTarget.classList.remove('!border-accent-magenta', '!bg-accent-magenta/20', 'scale-[0.95]', '!border-solid');
                              }}
                              onDrop={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                e.currentTarget.classList.remove('!border-accent-magenta', '!bg-accent-magenta/20', 'scale-[0.95]', '!border-solid');
                                
                                const panelId = e.dataTransfer.getData('panelId');
                                const foundPanel = panels.find(p => p.id === panelId);
                                
                                if (foundPanel) {
                                  const existingIndex = page.panels.findIndex(p => p.id === panelId);
                                  if (existingIndex !== -1) {
                                    // Moving within same page
                                    const newPanels = [...page.panels];
                                    if (panel) {
                                      [newPanels[existingIndex], newPanels[slotIndex]] = [newPanels[slotIndex], newPanels[existingIndex]];
                                    } else {
                                      newPanels.splice(existingIndex, 1);
                                      newPanels.splice(slotIndex, 0, foundPanel);
                                    }
                                    setComicPages(comicPages.map(p => 
                                      p.id === page.id ? { ...p, panels: newPanels } : p
                                    ));
                                  } else {
                                    addPanelToPage(page.id, foundPanel, slotIndex);
                                  }
                                }
                              }}
                            >
                              {panel ? (
                                <>
                                  <div
                                    className="absolute inset-0 cursor-move"
                                    draggable
                                    onDragStart={(e) => {
                                      e.dataTransfer.setData('panelId', panel.id);
                                      e.dataTransfer.effectAllowed = 'move';
                                    }}
                                  >
                                    {panel.image_url && (
                                      <Image
                                        src={panel.image_url}
                                        alt={`Panel ${panel.panel_number}`}
                                        fill
                                        className="object-contain pointer-events-none bg-black/5"
                                      />
                                    )}
                                  </div>
                                  <button
                                    onClick={() => removePanelFromPage(page.id, slotIndex)}
                                    className="absolute top-2 right-2 z-10 w-8 h-8 bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity font-bold text-lg shadow-lg rounded-full hover:bg-red-600"
                                    title="Remove panel"
                                  >
                                    ×
                                  </button>
                                  <div className="absolute bottom-2 left-2 z-10 bg-accent-magenta text-background text-xs px-2.5 py-1 font-bold shadow-md rounded">
                                    #{panel.panel_number}
                                  </div>
                                </>
                              ) : (
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-foreground/40 text-sm font-bold">
                                  <div className="w-16 h-16 mb-3 border-4 border-dashed border-foreground/30 rounded-lg flex items-center justify-center">
                                    <svg className="w-8 h-8 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                                    </svg>
                                  </div>
                                  <span className="text-foreground/50 mb-1">DROP PANEL HERE</span>
                                  <span className="text-xs text-foreground/30 bg-foreground/10 px-3 py-1 rounded-full">Slot {slotIndex + 1}</span>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                      {/* Page Number Preview */}
                      <div className="absolute bottom-1 left-0 right-0 text-center text-xs text-foreground/40 font-bold">
                        — {pageIndex + 1} —
                      </div>
                    </div>

                    {/* Panel Info */}
                    <div className="mt-3 text-sm text-foreground/60 bg-background p-2 rounded flex items-center justify-between">
                      <span>
                        <span className="font-bold text-accent-magenta">{page.panels.length}</span> of{' '}
                        <span className="font-bold">{getMaxPanels(page.layout)}</span> slots filled
                      </span>
                      {page.panels.length === 0 && (
                        <span className="text-xs text-foreground/40">← Drag panels from the left</span>
                      )}
                    </div>
                  </div>
                ))}

                {comicPages.length === 0 && (
                  <div className="text-center py-16 border-2 border-dashed border-foreground/20 rounded-lg bg-foreground/5">
                    <svg className="w-16 h-16 mx-auto mb-4 text-foreground/20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p className="text-foreground/60 font-bold mb-2">No pages created yet</p>
                    <p className="text-foreground/40 text-sm">Click &quot;Add New Page&quot; to start arranging your comic</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Cover Page Tab */}
          {activeTab === 'cover' && (
            <div className="space-y-6">
              <h2 className="text-xl font-black">AI-Generated Cover Page</h2>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Cover Preview */}
                <div className="space-y-4">
                  <div className="border-2 border-foreground/10 bg-foreground/5 relative" style={{ aspectRatio: '2 / 3' }}>
                    {project?.cover_image_url ? (
                      <Image
                        src={project.cover_image_url}
                        alt="Cover"
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-foreground/40">
                        <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <p>No cover generated yet</p>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={generateCoverPage}
                    disabled={isGeneratingCover}
                    className="w-full px-6 py-3 bg-accent-magenta text-background font-bold hover:bg-accent-magenta/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isGeneratingCover ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Generating Cover...
                      </span>
                    ) : (
                      project?.cover_image_url ? 'Regenerate Cover' : 'Generate Cover with AI'
                    )}
                  </button>
                </div>

                {/* Cover Details */}
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-bold mb-2 block">Comic Title</label>
                    <p className="p-3 bg-foreground/5 border border-foreground/10 font-bold text-lg">
                      {project?.title || 'Untitled Comic'}
                    </p>
                  </div>

                  <div>
                    <label className="text-sm font-bold mb-2 block">Description</label>
                    <p className="p-3 bg-foreground/5 border border-foreground/10 text-sm">
                      {project?.description || 'No description provided'}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-bold mb-2 block">Genre</label>
                      <p className="p-3 bg-foreground/5 border border-foreground/10 text-sm">
                        {project?.genre || 'Not specified'}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-bold mb-2 block">Tone</label>
                      <p className="p-3 bg-foreground/5 border border-foreground/10 text-sm">
                        {project?.tone || 'Not specified'}
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-bold mb-2 block">Art Style</label>
                    <p className="p-3 bg-foreground/5 border border-foreground/10 text-sm">
                      {project?.art_style || 'Not specified'}
                    </p>
                  </div>

                  <div className="p-4 bg-accent-magenta/10 border-2 border-accent-magenta/30">
                    <p className="text-sm text-foreground/70">
                      <strong>Note:</strong> The AI will generate a professional comic book cover based on your project details, art style, and the story content.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Preview & Export Tab */}
          {activeTab === 'preview' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black">Preview & Export</h2>
                <button
                  onClick={exportAsPDF}
                  disabled={isExporting || comicPages.length === 0}
                  className="px-6 py-3 bg-accent-magenta text-background font-bold hover:bg-accent-magenta/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isExporting ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Publishing & Exporting...
                    </span>
                  ) : (
                    '📥 Publish & Export as PDF'
                  )}
                </button>
              </div>

              {/* Export Info */}
              <div className="p-4 bg-accent-magenta/10 border-2 border-accent-magenta/30">
                <p className="text-sm">
                  <strong>Note:</strong> Exporting will mark this project as &quot;Published&quot; and generate a PDF file with your cover page and all arranged comic pages in A4 format.
                </p>
              </div>

              {/* Preview */}
              <div className="space-y-8">
                {/* Cover Preview */}
                {project?.cover_image_url && (
                  <div className="border-2 border-accent-magenta/30 p-6">
                    <h3 className="font-black text-lg mb-4">Cover Page</h3>
                    <div className="mx-auto bg-white shadow-2xl" style={{ maxWidth: '500px', aspectRatio: '1 / 1.414' }}>
                      <div className="relative w-full h-full">
                        <Image
                          src={project.cover_image_url}
                          alt="Cover"
                          fill
                          className="object-cover"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Pages Preview */}
                {comicPages.map((page, index) => (
                  <div key={page.id} className="border-2 border-foreground/10 p-6">
                    <h3 className="font-black text-lg mb-4">
                      Page {index + 1} - {page.layout.replace('-', ' ').toUpperCase()}
                    </h3>
                    
                    {/* A4 Preview */}
                    <div className="mx-auto bg-white shadow-2xl" style={{ maxWidth: '600px', aspectRatio: '1 / 1.414' }}>
                      <div className={`relative w-full h-full p-4 grid gap-2 ${
                        page.layout === '1-panel' ? 'grid-cols-1 grid-rows-1' :
                        page.layout === '2-panel' ? 'grid-cols-1 grid-rows-2' :
                        page.layout === '3-panel' ? 'grid-cols-1 grid-rows-3' :
                        page.layout === '4-panel' ? 'grid-cols-2 grid-rows-2' :
                        'grid-cols-2 grid-rows-3'
                      }`}>
                        {page.panels.map((panel) => (
                          <div key={panel.id} className="relative border-2 border-foreground/20 overflow-hidden">
                            {panel.image_url && (
                              <Image
                                src={panel.image_url}
                                alt={`Panel ${panel.panel_number}`}
                                fill
                                className="object-cover"
                              />
                            )}
                          </div>
                        ))}
                      </div>
                      <div className="absolute bottom-2 left-0 right-0 text-center text-xs text-foreground/40">
                        Page {index + 1}
                      </div>
                    </div>
                  </div>
                ))}

                {comicPages.length === 0 && (
                  <div className="text-center py-12 border-2 border-dashed border-foreground/10">
                    <p className="text-foreground/60">No pages arranged yet. Go to Page Layout to create pages.</p>
                  </div>
                )}
              </div>

              {/* Export Options */}
              <div className="border-2 border-foreground/10 p-6 space-y-4">
                <h3 className="font-black">Export Summary</h3>
                <div className="grid md:grid-cols-4 gap-4 text-sm">
                  <div className="p-4 bg-foreground/5 border border-foreground/10">
                    <p className="text-foreground/60 mb-1">Total Pages</p>
                    <p className="text-2xl font-black">{comicPages.length + (project?.cover_image_url ? 1 : 0)}</p>
                  </div>
                  <div className="p-4 bg-foreground/5 border border-foreground/10">
                    <p className="text-foreground/60 mb-1">Total Panels</p>
                    <p className="text-2xl font-black">{panels.length}</p>
                  </div>
                  <div className="p-4 bg-foreground/5 border border-foreground/10">
                    <p className="text-foreground/60 mb-1">Cover Page</p>
                    <p className="text-2xl font-black">{project?.cover_image_url ? '✓' : '✗'}</p>
                  </div>
                  <div className="p-4 bg-foreground/5 border border-foreground/10">
                    <p className="text-foreground/60 mb-1">Status</p>
                    <p className="text-2xl font-black">{project?.completion_status === 'published' ? '✓ Published' : 'Draft'}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Alert Component */}
      <Alert
        isOpen={alert.isOpen}
        onClose={() => setAlert({ ...alert, isOpen: false })}
        onConfirm={alert.onConfirm}
        title={alert.title}
        message={alert.message}
        type={alert.type}
      />
    </div>
  );
}
