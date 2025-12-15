"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect, Suspense } from "react";
import Image from "next/image";
import Sidebar from "@/components/ui/Sidebar";
import Header from "@/components/ui/Header";
import { useSidebar } from "@/lib/sidebar-context";
import { createClient } from "@/lib/supabase/client";
import Select from "@/components/ui/Select";
import { buildPanelPrompt, validatePromptLength } from "@/lib/prompt-builder";

type CreationMode = "pro";
type ActiveTab = "basic" | "composition" | "style";

interface Panel {
  id: string;
  page_id: string;
  panel_number: number;
  image_url: string;
  scene_description: string;
  character_ids: string[];
  environment_id: string;
  dialogue_text?: string;
  narration_text?: string;
  original_prompt: string;
  structured_prompt: unknown;
}

interface Character {
  id: string;
  name: string;
  image_url: string;
  structured_prompt?: unknown;
}

interface Environment {
  id: string;
  name: string;
  image_url: string;
  structured_prompt?: unknown;
}

interface ProFormData {
  sceneDescription: string;
  selectedCharacters: string[];
  selectedEnvironment: string;
  characterDialogues: Record<string, string>;
  narrationText: string;
  cameraAngle: string;
  cameraDistance: string;
  lighting: string;
  mood: string;
  colorGrading: string;
  artStyle: string;
  detailLevel: string;
  panelComposition: string;
}

function PagesCreationContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const projectId = searchParams.get("projectId");
  const { isMinimized } = useSidebar();

  const [project, setProject] = useState<{ id: string; title: string } | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [panels, setPanels] = useState<Panel[]>([]);
  const [characters, setCharacters] = useState<Character[]>([]);
  const [environments, setEnvironments] = useState<Environment[]>([]);

  const [mode] = useState<CreationMode>("pro");
  const [activeTab, setActiveTab] = useState<ActiveTab>("basic");

  const [proForm, setProForm] = useState<ProFormData>({
    sceneDescription: "",
    selectedCharacters: [],
    selectedEnvironment: "",
    characterDialogues: {},
    narrationText: "",
    cameraAngle: "",
    cameraDistance: "",
    lighting: "",
    mood: "",
    colorGrading: "",
    artStyle: "",
    detailLevel: "",
    panelComposition: "",
  });

  const [generating, setGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [generatedSeed, setGeneratedSeed] = useState<number | null>(null);
  const [generatedPrompt, setGeneratedPrompt] = useState<Record<
    string,
    unknown
  > | null>(null);
  const [error, setError] = useState("");

  const [enableHDR, setEnableHDR] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  const [isRegenerationMode, setIsRegenerationMode] = useState(false);
  const [regenerationTab, setRegenerationTab] = useState<"pro" | "json">(
    "json"
  );
  const [jsonEditorValue, setJsonEditorValue] = useState("");
  const [jsonEditorError, setJsonEditorError] = useState("");

  useEffect(() => {
    if (!projectId) {
      router.push("/create");
      return;
    }
    fetchProjectData();
  }, [projectId, router]);

  const fetchProjectData = async () => {
    const supabase = createClient();

    const { data: projectData, error: projectError } = await supabase
      .from("projects")
      .select("*")
      .eq("id", projectId)
      .single();

    if (projectError || !projectData) {
      router.push("/create");
      return;
    }

    const { data: charactersData } = await supabase
      .from("characters")
      .select("id, name, image_url, structured_prompt")
      .eq("project_id", projectId)
      .order("created_at", { ascending: true });

    const { data: environmentsData } = await supabase
      .from("environments")
      .select("id, name, image_url, structured_prompt")
      .eq("project_id", projectId)
      .order("created_at", { ascending: true });

    const { data: pagesData } = await supabase
      .from("pages")
      .select("id, panels(*)")
      .eq("project_id", projectId)
      .order("page_number", { ascending: true });

    const allPanels: Panel[] = [];
    if (pagesData) {
      pagesData.forEach((page: { id: string; panels: Panel[] }) => {
        if (page.panels) {
          allPanels.push(...page.panels);
        }
      });
    }

    setProject(projectData);
    setCharacters(charactersData || []);
    setEnvironments(environmentsData || []);
    setPanels(allPanels);
    setLoading(false);
  };

  const generatePanel = async () => {
    setGenerating(true);
    setError("");

    try {
      let prompt = "";
      let structuredPrompt: Record<string, unknown> | null = null;

      if (isRegenerationMode && regenerationTab === "json") {
        try {
          structuredPrompt = JSON.parse(jsonEditorValue);
          const parts: string[] = [];
          Object.entries(structuredPrompt as Record<string, string>).forEach(
            ([key, val]) => {
              if (val && typeof val === "string" && val.trim()) {
                parts.push(val);
              }
            }
          );
          prompt = parts.join(", ");
        } catch {
          throw new Error("Invalid JSON format");
        }
      } else {
        // Validation
        if (!proForm.sceneDescription.trim())
          throw new Error("Please enter a scene description");
        if (proForm.selectedCharacters.length === 0)
          throw new Error("Please select at least one character");
        if (!proForm.selectedEnvironment)
          throw new Error("Please select an environment");

        // Get selected data
        const selectedChars = proForm.selectedCharacters
          .map((id) => characters.find((c) => c.id === id))
          .filter(Boolean) as Character[];

        const selectedEnv = environments.find(
          (e) => e.id === proForm.selectedEnvironment
        );

        if (!selectedEnv) {
          throw new Error("Selected environment not found");
        }

        // Build prompt using utility (simplified)
        prompt = buildPanelPrompt({
          sceneDescription: proForm.sceneDescription,
          characters: selectedChars,
          characterDialogues: proForm.characterDialogues,
          environment: selectedEnv,
          narration: proForm.narrationText,
          cameraAngle: proForm.cameraAngle,
          cameraDistance: proForm.cameraDistance,
          lighting: proForm.lighting,
          mood: proForm.mood,
          colorGrading: proForm.colorGrading,
          artStyle: proForm.artStyle,
          detailLevel: proForm.detailLevel,
          panelComposition: proForm.panelComposition,
        });

        // Validate
        const validation = validatePromptLength(prompt);
        console.log(`📏 Final prompt (${validation.length} chars):`, prompt);
        
        if (!validation.isValid) {
          throw new Error(validation.warning || "Prompt is too long");
        }

        if (validation.warning) {
          console.warn(`⚠️ ${validation.warning}`);
        }
      }

      console.log("🎨 Generating panel...");
      console.log("📦 Prompt:", prompt);

      // Prepare dialogue bubbles (character dialogues)
      const dialogueBubbles: Array<{ character: string; text: string }> = [];
      if (!isRegenerationMode) {
        Object.entries(proForm.characterDialogues).forEach(([charId, text]) => {
          if (text?.trim()) {
            const char = characters.find(c => c.id === charId);
            if (char) {
              dialogueBubbles.push({ character: char.name, text: text.trim() });
            }
          }
        });
      }

      // Prepare narration (bottom text)
      const narrationText = !isRegenerationMode && proForm.narrationText?.trim() 
        ? proForm.narrationText.trim() 
        : undefined;

      console.log("💬 Dialogues:", dialogueBubbles);
      console.log("📝 Narration:", narrationText);

      // Build structured prompt with text overlays for FIBO
      const structuredPromptData: Record<string, unknown> = structuredPrompt || {};
      
      // Add text overlays to structured prompt
      if (dialogueBubbles.length > 0 || narrationText) {
        structuredPromptData.text_overlays = {
          dialogues: dialogueBubbles.map(d => ({
            character: d.character,
            text: d.text,
            style: "speech_bubble",
            position: "dynamic" // Let FIBO place it intelligently
          })),
          narration: narrationText ? {
            text: narrationText,
            style: "caption_box",
            position: "bottom"
          } : undefined
        };
        
        // Also add to main prompt for emphasis
        if (dialogueBubbles.length > 0) {
          const dialogueText = dialogueBubbles.map(d => `${d.character} says: "${d.text}"`).join(". ");
          prompt += `. Speech bubbles: ${dialogueText}`;
        }
        if (narrationText) {
          prompt += `. Caption box at bottom: "${narrationText}"`;
        }
      }

      console.log("📦 Enhanced prompt with text overlays:", prompt);
      console.log("🎯 Structured prompt:", structuredPromptData);

      // Make API call with dialogue and narration as separate parameters
      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: prompt,
          type: "panel",
          enableHDR: enableHDR,
          structured_prompt: structuredPromptData,
          dialogues: dialogueBubbles.length > 0 ? dialogueBubbles : undefined,
          narration: narrationText,
        }),
      });

      console.log("📡 Response:", response.status, response.statusText);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Unknown error" }));
        console.error("❌ API Error:", errorData);
        throw new Error(errorData.error || errorData.message || `API Error ${response.status}`);
      }

      const data = await response.json();
      console.log("✅ Success:", data);

      if (!data.url && !data.image_url) {
        throw new Error("No image URL in response");
      }

      setGeneratedImage(data.url || data.image_url);
      setGeneratedSeed(data.seed || null);
      // Store the structured_prompt returned by the AI (Bria FIBO)
      setGeneratedPrompt(data.structured_prompt || structuredPrompt || { prompt });
      setShowPreviewModal(true);
      setIsRegenerationMode(false);
    } catch (err: unknown) {
      console.error("❌ Generation error:", err);
      const errorMessage =
        err instanceof Error ? err.message : "Failed to generate panel";
      setError(errorMessage);
    } finally {
      setGenerating(false);
    }
  };

  const savePanel = async () => {
    console.log('💾 Save Panel clicked', { generatedImage: !!generatedImage, generatedPrompt });
    
    if (!generatedImage) {
      setError("No generated image to save");
      console.error('❌ No generated image');
      return;
    }

    setLoading(true);
    setError("");
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      console.log('👤 User:', user?.id);

      if (!user) throw new Error("Please sign in");

      let pageId: string;
      const { data: existingPages } = await supabase
        .from("pages")
        .select("id")
        .eq("project_id", projectId)
        .order("page_number", { ascending: false })
        .limit(1);

      if (existingPages && existingPages.length > 0) {
        pageId = existingPages[0].id;
        console.log('📄 Using existing page:', pageId);
      } else {
        const { data: newPage, error: pageError } = await supabase
          .from("pages")
          .insert({
            project_id: projectId,
            page_number: 1,
            status: "draft",
          })
          .select()
          .single();

        if (pageError) {
          console.error('❌ Page creation error:', pageError);
          throw pageError;
        }
        pageId = newPage.id;
        console.log('📄 Created new page:', pageId);
      }

      let structuredPromptData = null;
      if (generatedPrompt) {
        try {
          structuredPromptData =
            typeof generatedPrompt === "string"
              ? JSON.parse(generatedPrompt)
              : generatedPrompt;
        } catch {
          structuredPromptData = { prompt: proForm.sceneDescription };
        }
      }

      // Convert dialogues and narration to speech bubbles format
      const speechBubbles = [];
      
      // Add character dialogues as speech bubbles
      Object.entries(proForm.characterDialogues).forEach(([characterId, text], index) => {
        if (text.trim()) {
          speechBubbles.push({
            text: text.trim(),
            position: { x: 50 + (index * 20), y: 20 + (index * 15) }, // Default positioning
            style: 'normal' as const,
            character_id: characterId,
          });
        }
      });
      
      // Add narration as a caption bubble (no character_id)
      if (proForm.narrationText?.trim()) {
        speechBubbles.push({
          text: proForm.narrationText.trim(),
          position: { x: 50, y: 85 }, // Bottom center
          style: 'normal' as const,
        });
      }

      const panelData = {
        page_id: pageId,
        panel_number: panels.length + 1,
        image_url: generatedImage,
        seed: generatedSeed || undefined,
        prompt: structuredPromptData || { description: proForm.sceneDescription },
        character_ids: proForm.selectedCharacters.length > 0 ? proForm.selectedCharacters : undefined,
        environment_id: proForm.selectedEnvironment || undefined,
        bubbles: speechBubbles,
        creation_mode: 'pro' as const,
      };

      console.log('🎨 Inserting panel:', panelData);

      const { error: insertError } = await supabase.from("panels").insert(panelData);

      if (insertError) {
        console.error('❌ Panel insert error:', insertError);
        throw insertError;
      }

      console.log('✅ Panel saved successfully');
      await fetchProjectData();

      setGeneratedImage(null);
      setGeneratedSeed(null);
      setGeneratedPrompt(null);
      setProForm({
        sceneDescription: "",
        selectedCharacters: [],
        selectedEnvironment: "",
        characterDialogues: {},
        narrationText: "",
        cameraAngle: "",
        cameraDistance: "",
        lighting: "",
        mood: "",
        colorGrading: "",
        artStyle: "",
        detailLevel: "",
        panelComposition: "",
      });
      setShowPreviewModal(false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save panel");
    } finally {
      setLoading(false);
    }
  };

  const deletePanel = async (id: string) => {
    if (!confirm("Delete this panel? This cannot be undone.")) return;

    const supabase = createClient();
    const { error: deleteError } = await supabase
      .from("panels")
      .delete()
      .eq("id", id);

    if (!deleteError) {
      await fetchProjectData();
    }
  };

  const handleContinueToEditor = async () => {
    if (!projectId) return;

    const supabase = createClient();

    const { data: projectData } = await supabase
      .from("projects")
      .select("creation_progress")
      .eq("id", projectId)
      .single();

    if (projectData) {
      const currentProgress = projectData.creation_progress || {};
      const completedSteps = currentProgress.completed_steps || [];

      const updatedCompletedSteps = completedSteps.includes("pages")
        ? completedSteps
        : [...completedSteps, "pages"];

      await supabase
        .from("projects")
        .update({
          creation_progress: {
            ...currentProgress,
            current_step: "complete",
            completed_steps: updatedCompletedSteps,
            steps_data: {
              ...currentProgress.steps_data,
              panels_count: panels.length,
            },
          },
          updated_at: new Date().toISOString(),
        })
        .eq("id", projectId);
    }

    router.push(`/editor/${projectId}`);
  };

  if (loading && !project) {
    return (
      <div className="flex min-h-screen bg-background items-center justify-center">
        <div className="text-center">
          <svg
            className="animate-spin h-12 w-12 text-accent-magenta mx-auto mb-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          <p className="text-foreground/60">Loading project...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar currentPath="/create" />

      <main
        className={`flex-1 transition-all duration-300 ${
          isMinimized ? "lg:ml-16" : "lg:ml-64"
        }`}
      >
        <Header
          title="Create Panels"
          subtitle={project?.title || ""}
          action={
            !isRegenerationMode && panels.length > 0 && !showPreviewModal
              ? {
                  label: "Continue to Editor",
                  onClick: handleContinueToEditor,
                  icon: (
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 7l5 5m0 0l-5 5m5-5H6"
                      />
                    </svg>
                  ),
                  badge: `${panels.length} panel${
                    panels.length !== 1 ? "s" : ""
                  }`,
                }
              : undefined
          }
        />

        {/* Progress Stepper */}
        <div className="bg-background border-b-2 border-foreground/10">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-3 flex-1">
                <div className="flex items-center gap-3 px-4 py-3 bg-accent-magenta/10 border-2 border-accent-magenta/30 flex-1">
                  <div className="w-8 h-8 bg-accent-magenta flex items-center justify-center shrink-0">
                    <svg
                      className="w-5 h-5 text-background"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={3}
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-black text-accent-magenta uppercase tracking-wider">
                      Step 1
                    </div>
                    <div className="text-sm font-bold text-foreground truncate">
                      Details
                    </div>
                  </div>
                </div>
                <svg
                  className="w-5 h-5 text-foreground/30 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                  />
                </svg>
              </div>

              <div className="flex items-center gap-3 flex-1">
                <div className="flex items-center gap-3 px-4 py-3 bg-accent-magenta/10 border-2 border-accent-magenta/30 flex-1">
                  <div className="w-8 h-8 bg-accent-magenta flex items-center justify-center shrink-0">
                    <svg
                      className="w-5 h-5 text-background"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={3}
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-black text-accent-magenta uppercase tracking-wider">
                      Step 2
                    </div>
                    <div className="text-sm font-bold text-foreground truncate">
                      Characters
                    </div>
                  </div>
                </div>
                <svg
                  className="w-5 h-5 text-foreground/30 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                  />
                </svg>
              </div>

              <div className="flex items-center gap-3 flex-1">
                <div className="flex items-center gap-3 px-4 py-3 bg-accent-magenta/10 border-2 border-accent-magenta/30 flex-1">
                  <div className="w-8 h-8 bg-accent-magenta flex items-center justify-center shrink-0">
                    <svg
                      className="w-5 h-5 text-background"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={3}
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-black text-accent-magenta uppercase tracking-wider">
                      Step 3
                    </div>
                    <div className="text-sm font-bold text-foreground truncate">
                      Environments
                    </div>
                  </div>
                </div>
                <svg
                  className="w-5 h-5 text-foreground/30 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                  />
                </svg>
              </div>

              <div className="flex items-center gap-3 flex-1">
                <div className="flex items-center gap-3 px-4 py-3 bg-accent-magenta/10 border-2 border-accent-magenta flex-1">
                  <div className="w-8 h-8 bg-accent-magenta flex items-center justify-center shrink-0">
                    <div className="w-3 h-3 bg-background rounded-full"></div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-black text-accent-magenta uppercase tracking-wider">
                      Step 4 - Active
                    </div>
                    <div className="text-sm font-bold text-foreground truncate">
                      Panels: {panels.length}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 relative">
              <div className="h-2 bg-foreground/10">
                <div
                  className="h-full bg-gradient-to-r from-accent-magenta via-accent-magenta/80 to-accent-magenta transition-all duration-500"
                  style={{ width: "100%" }}
                ></div>
              </div>
              <div className="mt-2 text-xs font-bold text-foreground/60 text-right">
                100% Complete - 4 of 4 Steps
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-6 pb-8 lg:pb-12">
          {/* Panels Gallery */}
          {!isRegenerationMode && panels.length > 0 && (
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-black text-foreground uppercase tracking-wide">
                  Created Panels ({panels.length})
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {panels.map((panel, index) => (
                  <div
                    key={panel.id}
                    className="group relative border-2 border-foreground/10 hover:border-accent-magenta/50 transition-all overflow-hidden"
                  >
                    <div className="relative aspect-square bg-foreground/10">
                      {panel.image_url && (
                        <Image
                          src={panel.image_url}
                          alt={`Panel ${index + 1}`}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      )}
                      <div className="absolute top-2 left-2 px-3 py-1 bg-accent-magenta text-background text-xs font-black uppercase tracking-wider">
                        Panel {index + 1}
                      </div>
                      <button
                        onClick={() => deletePanel(panel.id)}
                        className="absolute top-2 right-2 w-8 h-8 bg-red-500/90 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-red-600"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </div>
                    <div className="p-3">
                      <p className="text-xs text-foreground/60 line-clamp-2">
                        {panel.scene_description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Main Creation Interface */}
          <div className="space-y-6">
            {/* Regeneration Mode */}
            {isRegenerationMode && generatedImage && (
              <div className="bg-gradient-to-br from-background to-foreground/5 border-2 border-foreground/10 p-6 shadow-xl">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-accent-magenta/20 to-accent-magenta/10 flex items-center justify-center border border-accent-magenta/20">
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
                          d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                        />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-foreground">
                        Regenerate Panel
                      </h3>
                      <p className="text-xs text-foreground/60 mt-0.5">
                        Adjust settings and regenerate
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setIsRegenerationMode(false);
                      setShowPreviewModal(true);
                    }}
                    className="px-4 py-2 bg-foreground/10 hover:bg-foreground/20 text-foreground font-bold transition-all border-2 border-foreground/20"
                  >
                    ← Back to Preview
                  </button>
                </div>

                {/* Regeneration Tabs */}
                <div className="flex gap-2 mb-6 p-1 bg-foreground/5 border-2 border-foreground/10">
                  <button
                    onClick={() => setRegenerationTab("pro")}
                    className={`flex-1 px-6 py-3 font-bold transition-all ${
                      regenerationTab === "pro"
                        ? "bg-accent-magenta text-background"
                        : "bg-background text-foreground/70 hover:text-foreground border-2 border-foreground/10"
                    }`}
                  >
                    Pro Mode
                  </button>
                  <button
                    onClick={() => setRegenerationTab("json")}
                    className={`flex-1 px-6 py-3 font-bold transition-all ${
                      regenerationTab === "json"
                        ? "bg-accent-magenta text-background"
                        : "bg-background text-foreground/70 hover:text-foreground border-2 border-foreground/10"
                    }`}
                  >
                    JSON Editor
                  </button>
                </div>

                {/* Pro Mode Tab */}
                {regenerationTab === "pro" && (
                  <div className="space-y-6">
                    {/* Pro Mode content will go here - similar to main form */}
                    <p className="text-foreground/60">
                      Pro mode regeneration - adjust parameters
                    </p>
                  </div>
                )}

                {/* JSON Editor Tab */}
                {regenerationTab === "json" && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-bold text-foreground mb-2 uppercase tracking-wide">
                        Structured Prompt JSON
                      </label>
                      <textarea
                        value={jsonEditorValue}
                        onChange={(e) => {
                          setJsonEditorValue(e.target.value);
                          setJsonEditorError("");
                          try {
                            JSON.parse(e.target.value);
                          } catch {
                            setJsonEditorError("Invalid JSON format");
                          }
                        }}
                        rows={20}
                        className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground font-mono text-sm focus:outline-none focus:border-accent-magenta transition-all resize-none"
                      />
                      {jsonEditorError && (
                        <p className="text-red-500 text-sm mt-2 font-bold">
                          {jsonEditorError}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Regenerate Button */}
                <button
                  onClick={generatePanel}
                  disabled={
                    generating ||
                    (regenerationTab === "json" && !!jsonEditorError)
                  }
                  className="w-full mt-6 group relative overflow-hidden disabled:opacity-60 disabled:cursor-not-allowed border-2 border-transparent hover:border-accent-magenta/50 transition-all"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-accent-magenta via-accent-magenta/90 to-accent-magenta opacity-100 group-hover:opacity-90 transition-opacity"></div>
                  <div className="relative px-8 py-6 flex items-center justify-center gap-4">
                    {generating ? (
                      <>
                        <svg
                          className="animate-spin h-7 w-7 text-background"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                        <span className="text-background font-black text-xl">
                          Regenerating...
                        </span>
                      </>
                    ) : (
                      <>
                        <svg
                          className="w-7 h-7 text-background"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                          />
                        </svg>
                        <span className="text-background font-black text-xl">
                          Regenerate Panel
                        </span>
                      </>
                    )}
                  </div>
                </button>
              </div>
            )}

            {/* Pro Mode Form - Main Creation */}
            {!isRegenerationMode && (
              <div className="bg-gradient-to-br from-background to-foreground/5 border-2 border-foreground/10 p-6 shadow-xl">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-gradient-to-br from-accent-magenta/20 to-accent-magenta/10 flex items-center justify-center border border-accent-magenta/20">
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
                        d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-foreground">
                      Create New Panel
                    </h3>
                    <p className="text-xs text-foreground/60 mt-0.5">
                      Pro Mode - Full control over panel composition
                    </p>
                  </div>
                </div>

                {/* Tab Navigation */}
                <div className="grid grid-cols-3 gap-3 p-1.5 bg-foreground/5 border-2 border-foreground/10 mb-6">
                  <button
                    onClick={() => setActiveTab("basic")}
                    className={`px-4 py-4 font-bold transition-all ${
                      activeTab === "basic"
                        ? "bg-accent-magenta text-background shadow-xl"
                        : "bg-background text-foreground/60 hover:text-foreground"
                    }`}
                  >
                    <div className="flex flex-col items-center gap-2">
                      <svg
                        className="w-6 h-6"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                        />
                      </svg>
                      <span className="text-xs font-black uppercase tracking-wider">
                        Basic
                      </span>
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveTab("composition")}
                    className={`px-4 py-4 font-bold transition-all ${
                      activeTab === "composition"
                        ? "bg-accent-magenta text-background shadow-xl"
                        : "bg-background text-foreground/60 hover:text-foreground"
                    }`}
                  >
                    <div className="flex flex-col items-center gap-2">
                      <svg
                        className="w-6 h-6"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"
                        />
                      </svg>
                      <span className="text-xs font-black uppercase tracking-wider">
                        Composition
                      </span>
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveTab("style")}
                    className={`px-4 py-4 font-bold transition-all ${
                      activeTab === "style"
                        ? "bg-accent-magenta text-background shadow-xl"
                        : "bg-background text-foreground/60 hover:text-foreground"
                    }`}
                  >
                    <div className="flex flex-col items-center gap-2">
                      <svg
                        className="w-6 h-6"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"
                        />
                      </svg>
                      <span className="text-xs font-black uppercase tracking-wider">
                        Style
                      </span>
                    </div>
                  </button>
                </div>

                {/* Tab Content */}
                <div className="bg-background border-2 border-foreground/10 min-h-[600px]">
                  {/* BASIC TAB */}
                  {activeTab === "basic" && (
                    <div className="p-8 space-y-8 animate-fadeIn">
                      {/* Scene Description */}
                      <div>
                        <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-foreground/10">
                          <div className="w-10 h-10 bg-accent-magenta flex items-center justify-center">
                            <span className="text-background font-black text-lg">
                              1
                            </span>
                          </div>
                          <div>
                            <h4 className="text-xl font-black text-foreground">
                              Scene Description
                            </h4>
                            <p className="text-xs text-foreground/60 mt-0.5">
                              What's happening in this panel
                            </p>
                          </div>
                        </div>
                        <textarea
                          value={proForm.sceneDescription}
                          onChange={(e) =>
                            setProForm({
                              ...proForm,
                              sceneDescription: e.target.value,
                            })
                          }
                          placeholder="Describe what's happening in this panel... e.g., Hero confronts villain in rain"
                          rows={6}
                          className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:outline-none focus:border-accent-magenta transition-all resize-none font-medium"
                        />
                      </div>

                      {/* Character Selection */}
                      <div>
                        <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-foreground/10">
                          <div className="w-10 h-10 bg-accent-magenta flex items-center justify-center">
                            <span className="text-background font-black text-lg">
                              2
                            </span>
                          </div>
                          <div>
                            <h4 className="text-xl font-black text-foreground">
                              Select Characters{" "}
                              <span className="text-accent-magenta">*</span>
                            </h4>
                            <p className="text-xs text-foreground/60 mt-0.5">
                              Choose which characters appear in this panel
                            </p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                          {characters.map((char) => (
                            <div
                              key={char.id}
                              onClick={() => {
                                setProForm({
                                  ...proForm,
                                  selectedCharacters:
                                    proForm.selectedCharacters.includes(char.id)
                                      ? proForm.selectedCharacters.filter(
                                          (id) => id !== char.id
                                        )
                                      : [
                                          ...proForm.selectedCharacters,
                                          char.id,
                                        ],
                                });
                              }}
                              className={`cursor-pointer group border-2 transition-all ${
                                proForm.selectedCharacters.includes(char.id)
                                  ? "border-accent-magenta bg-accent-magenta/10"
                                  : "border-foreground/10 hover:border-accent-magenta/50"
                              }`}
                            >
                              <div className="relative aspect-square bg-foreground/5">
                                {char.image_url && (
                                  <Image
                                    src={char.image_url}
                                    alt={char.name}
                                    fill
                                    className="object-cover"
                                  />
                                )}
                                {proForm.selectedCharacters.includes(
                                  char.id
                                ) && (
                                  <div className="absolute top-2 right-2 w-6 h-6 bg-accent-magenta text-background flex items-center justify-center">
                                    <svg
                                      className="w-4 h-4"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth={3}
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M5 13l4 4L19 7"
                                      />
                                    </svg>
                                  </div>
                                )}
                              </div>
                              <div className="p-3">
                                <p className="text-sm font-bold text-foreground truncate">
                                  {char.name}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Character Dialogues */}
                      {proForm.selectedCharacters.length > 0 && (
                        <div>
                          <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-foreground/10">
                            <div className="w-10 h-10 bg-accent-magenta flex items-center justify-center">
                              <span className="text-background font-black text-lg">
                                3
                              </span>
                            </div>
                            <div>
                              <h4 className="text-xl font-black text-foreground">
                                Character Dialogues
                              </h4>
                              <p className="text-xs text-foreground/60 mt-0.5">
                                What each character says
                              </p>
                            </div>
                          </div>
                          <div className="space-y-4">
                            {proForm.selectedCharacters.map((charId) => {
                              const char = characters.find(
                                (c) => c.id === charId
                              );
                              if (!char) return null;
                              return (
                                <div key={charId}>
                                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                                    {char.name}'s Dialogue
                                  </label>
                                  <input
                                    type="text"
                                    value={
                                      proForm.characterDialogues[charId] || ""
                                    }
                                    onChange={(e) =>
                                      setProForm({
                                        ...proForm,
                                        characterDialogues: {
                                          ...proForm.characterDialogues,
                                          [charId]: e.target.value,
                                        },
                                      })
                                    }
                                    placeholder={`What does ${char.name} say?`}
                                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:outline-none focus:border-accent-magenta transition-all"
                                  />
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Environment Selection */}
                      <div>
                        <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-foreground/10">
                          <div className="w-10 h-10 bg-accent-magenta flex items-center justify-center">
                            <span className="text-background font-black text-lg">
                              4
                            </span>
                          </div>
                          <div>
                            <h4 className="text-xl font-black text-foreground">
                              Select Environment{" "}
                              <span className="text-accent-magenta">*</span>
                            </h4>
                            <p className="text-xs text-foreground/60 mt-0.5">
                              Choose the setting for this panel
                            </p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                          {environments.map((env) => (
                            <div
                              key={env.id}
                              onClick={() =>
                                setProForm({
                                  ...proForm,
                                  selectedEnvironment: env.id,
                                })
                              }
                              className={`cursor-pointer group border-2 transition-all ${
                                proForm.selectedEnvironment === env.id
                                  ? "border-accent-cyan bg-accent-cyan/10"
                                  : "border-foreground/10 hover:border-accent-cyan/50"
                              }`}
                            >
                              <div className="relative aspect-video bg-foreground/5">
                                {env.image_url && (
                                  <Image
                                    src={env.image_url}
                                    alt={env.name}
                                    fill
                                    className="object-cover"
                                  />
                                )}
                                {proForm.selectedEnvironment === env.id && (
                                  <div className="absolute top-2 right-2 w-6 h-6 bg-accent-cyan text-background flex items-center justify-center">
                                    <svg
                                      className="w-4 h-4"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth={3}
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M5 13l4 4L19 7"
                                      />
                                    </svg>
                                  </div>
                                )}
                              </div>
                              <div className="p-3">
                                <p className="text-sm font-bold text-foreground truncate">
                                  {env.name}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Narration */}
                      <div>
                        <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-foreground/10">
                          <div className="w-10 h-10 bg-accent-magenta flex items-center justify-center">
                            <span className="text-background font-black text-lg">
                              5
                            </span>
                          </div>
                          <div>
                            <h4 className="text-xl font-black text-foreground">
                              Narration / Caption
                            </h4>
                            <p className="text-xs text-foreground/60 mt-0.5">
                              Optional text box at top/bottom
                            </p>
                          </div>
                        </div>
                        <input
                          type="text"
                          value={proForm.narrationText}
                          onChange={(e) =>
                            setProForm({
                              ...proForm,
                              narrationText: e.target.value,
                            })
                          }
                          placeholder="e.g., Meanwhile, at the villain's lair..."
                          className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:outline-none focus:border-accent-magenta transition-all"
                        />
                      </div>
                    </div>
                  )}

                  {/* COMPOSITION TAB */}
                  {activeTab === "composition" && (
                    <div className="p-8 space-y-8 animate-fadeIn">
                      <div>
                        <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-foreground/10">
                          <div className="w-10 h-10 bg-accent-magenta flex items-center justify-center">
                            <span className="text-background font-black text-lg">
                              1
                            </span>
                          </div>
                          <div>
                            <h4 className="text-xl font-black text-foreground">
                              Camera Settings
                            </h4>
                            <p className="text-xs text-foreground/60 mt-0.5">
                              Frame and perspective
                            </p>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                          <Select
                            label="Camera Angle"
                            value={proForm.cameraAngle}
                            onChange={(value) =>
                              setProForm({ ...proForm, cameraAngle: value })
                            }
                            options={[
                              { value: "Eye level", label: "Eye level" },
                              { value: "Low angle", label: "Low angle" },
                              { value: "High angle", label: "High angle" },
                              { value: "Bird's eye", label: "Bird's eye" },
                              { value: "Dutch angle", label: "Dutch angle" },
                            ]}
                            placeholder="Select angle..."
                          />
                          <Select
                            label="Camera Distance"
                            value={proForm.cameraDistance}
                            onChange={(value) =>
                              setProForm({ ...proForm, cameraDistance: value })
                            }
                            options={[
                              {
                                value: "Extreme close-up",
                                label: "Extreme close-up",
                              },
                              { value: "Close-up", label: "Close-up" },
                              { value: "Medium", label: "Medium shot" },
                              { value: "Wide", label: "Wide shot" },
                              { value: "Establishing", label: "Establishing" },
                            ]}
                            placeholder="Select distance..."
                          />
                          <Select
                            label="Panel Composition"
                            value={proForm.panelComposition}
                            onChange={(value) =>
                              setProForm({
                                ...proForm,
                                panelComposition: value,
                              })
                            }
                            options={[
                              { value: "Centered", label: "Centered" },
                              {
                                value: "Rule of thirds",
                                label: "Rule of thirds",
                              },
                              {
                                value: "Dynamic diagonal",
                                label: "Dynamic diagonal",
                              },
                              { value: "Symmetrical", label: "Symmetrical" },
                              { value: "Asymmetrical", label: "Asymmetrical" },
                            ]}
                            placeholder="Select composition..."
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STYLE TAB */}
                  {activeTab === "style" && (
                    <div className="p-8 space-y-8 animate-fadeIn">
                      <div>
                        <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-foreground/10">
                          <div className="w-10 h-10 bg-accent-magenta flex items-center justify-center">
                            <span className="text-background font-black text-lg">
                              1
                            </span>
                          </div>
                          <div>
                            <h4 className="text-xl font-black text-foreground">
                              Visual Style
                            </h4>
                            <p className="text-xs text-foreground/60 mt-0.5">
                              Art style and color
                            </p>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                          <Select
                            label="Art Style"
                            value={proForm.artStyle}
                            onChange={(value) =>
                              setProForm({ ...proForm, artStyle: value })
                            }
                            options={[
                              { value: "Manga", label: "Manga" },
                              {
                                value: "American comic",
                                label: "American comic",
                              },
                              { value: "Realistic", label: "Realistic" },
                              { value: "Cel-shaded", label: "Cel-shaded" },
                              { value: "Painterly", label: "Painterly" },
                            ]}
                            placeholder="Select style..."
                          />
                          <Select
                            label="Lighting"
                            value={proForm.lighting}
                            onChange={(value) =>
                              setProForm({ ...proForm, lighting: value })
                            }
                            options={[
                              { value: "Natural", label: "Natural" },
                              { value: "Dramatic", label: "Dramatic" },
                              { value: "Soft", label: "Soft" },
                              { value: "Neon", label: "Neon" },
                              { value: "Moody", label: "Moody" },
                            ]}
                            placeholder="Select lighting..."
                          />
                          <Select
                            label="Mood"
                            value={proForm.mood}
                            onChange={(value) =>
                              setProForm({ ...proForm, mood: value })
                            }
                            options={[
                              { value: "Tense", label: "Tense" },
                              { value: "Peaceful", label: "Peaceful" },
                              { value: "Energetic", label: "Energetic" },
                              { value: "Mysterious", label: "Mysterious" },
                              { value: "Dramatic", label: "Dramatic" },
                            ]}
                            placeholder="Select mood..."
                          />
                          <Select
                            label="Color Grading"
                            value={proForm.colorGrading}
                            onChange={(value) =>
                              setProForm({ ...proForm, colorGrading: value })
                            }
                            options={[
                              { value: "Vibrant", label: "Vibrant" },
                              { value: "Muted", label: "Muted" },
                              { value: "Warm tones", label: "Warm tones" },
                              { value: "Cool tones", label: "Cool tones" },
                              {
                                value: "Black and white",
                                label: "Black and white",
                              },
                            ]}
                            placeholder="Select grading..."
                          />
                          <Select
                            label="Detail Level"
                            value={proForm.detailLevel}
                            onChange={(value) =>
                              setProForm({ ...proForm, detailLevel: value })
                            }
                            options={[
                              { value: "Minimal", label: "Minimal" },
                              { value: "Moderate", label: "Moderate" },
                              { value: "Detailed", label: "Detailed" },
                              {
                                value: "Highly detailed",
                                label: "Highly detailed",
                              },
                            ]}
                            placeholder="Select detail..."
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Error Display */}
            {error && (
              <div className="flex items-start gap-4 p-5 bg-red-500/5 border-2 border-red-500/30 text-red-500 animate-fadeIn">
                <svg
                  className="w-6 h-6 shrink-0 mt-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
                <div className="flex-1">
                  <p className="font-bold text-sm mb-1">Generation Error</p>
                  <p className="text-sm opacity-90">{error}</p>
                </div>
                <button
                  onClick={() => setError("")}
                  className="shrink-0 w-8 h-8 hover:bg-red-500/10 transition-colors flex items-center justify-center"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            )}

            {/* HDR Toggle */}
            {!isRegenerationMode && (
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
                    <p className="font-black text-sm text-foreground uppercase tracking-wide">
                      HDR Mode (16-bit)
                    </p>
                    <p className="text-xs text-foreground/60 mt-0.5">
                      Professional quality with wide color gamut
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setEnableHDR(!enableHDR)}
                  className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors border-2 ${
                    enableHDR
                      ? "bg-accent-magenta border-accent-magenta"
                      : "bg-foreground/20 border-foreground/20"
                  }`}
                >
                  <span
                    className={`inline-block h-6 w-6 transform rounded-full bg-background transition-transform border-2 border-foreground/20 ${
                      enableHDR ? "translate-x-7" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            )}

            {!isRegenerationMode && (
              <button
                onClick={generatePanel}
                disabled={
                  generating ||
                  !proForm.sceneDescription.trim() ||
                  proForm.selectedCharacters.length === 0 ||
                  !proForm.selectedEnvironment
                }
                className="w-full group relative overflow-hidden disabled:opacity-60 disabled:cursor-not-allowed border-2 border-transparent hover:border-accent-magenta/50 transition-all"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-accent-magenta via-accent-magenta/90 to-accent-magenta opacity-100 group-hover:opacity-90 transition-opacity"></div>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000"></div>
                <div className="relative px-8 py-6 flex items-center justify-center gap-4">
                  {generating ? (
                    <>
                      <svg
                        className="animate-spin h-7 w-7 text-background"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      <span className="text-background font-black text-xl">
                        Generating Panel...
                      </span>
                    </>
                  ) : (
                    <>
                      <svg
                        className="w-7 h-7 text-background group-hover:rotate-90 transition-transform duration-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 10V3L4 14h7v7l9-11h-7z"
                        />
                      </svg>
                      <span className="text-background font-black text-xl">
                        Generate Panel
                      </span>
                      <svg
                        className="w-6 h-6 text-background/80 group-hover:translate-x-2 transition-transform"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 7l5 5m0 0l-5 5m5-5H6"
                        />
                      </svg>
                    </>
                  )}
                </div>
              </button>
            )}
          </div>

          {/* Preview Modal */}
          {showPreviewModal && generatedImage && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
              <div className="relative w-full max-w-6xl max-h-[90vh] overflow-y-auto bg-background border-4 border-accent-magenta shadow-2xl">
                <button
                  onClick={() => setShowPreviewModal(false)}
                  className="absolute top-4 right-4 z-10 w-12 h-12 bg-foreground/10 hover:bg-accent-magenta text-foreground hover:text-background flex items-center justify-center transition-all group shadow-xl"
                >
                  <svg
                    className="w-6 h-6 group-hover:rotate-90 transition-transform duration-300"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
                  {/* Left: Image */}
                  <div className="relative bg-gradient-to-br from-background to-foreground/5 p-8 flex items-center justify-center min-h-[500px] lg:min-h-[700px] border-r-2 border-foreground/10">
                    <div className="relative w-full max-w-lg">
                      <div className="absolute -inset-4 bg-accent-magenta/20 blur-2xl"></div>
                      <div className="relative aspect-square bg-background border-4 border-accent-magenta overflow-hidden shadow-2xl">
                        <Image
                          src={generatedImage}
                          alt="Generated panel"
                          fill
                          className="object-cover"
                        />
                        <div className="absolute top-4 left-4 px-4 py-2 bg-accent-magenta text-background text-sm font-black shadow-2xl">
                          PANEL {panels.length + 1}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right: Details & Actions */}
                  <div className="p-8 lg:p-12 space-y-6 bg-background">
                    <div className="pb-4 border-b-2 border-foreground/10">
                      <h2 className="text-3xl font-black text-foreground">
                        Your Panel
                      </h2>
                      <p className="text-sm text-foreground/60 mt-2">
                        Panel #{panels.length + 1} - Review and save
                      </p>
                    </div>

                    {/* Panel Info */}
                    <div className="space-y-4">
                      <div className="p-4 bg-foreground/5 border-2 border-foreground/10">
                        <div className="flex items-center gap-2 mb-2">
                          <svg
                            className="w-5 h-5 text-accent-magenta"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                          <p className="text-xs font-black text-foreground uppercase tracking-wider">
                            Scene Description
                          </p>
                        </div>
                        <p className="text-sm text-foreground/80">
                          {proForm.sceneDescription}
                        </p>
                      </div>

                      {proForm.selectedCharacters.length > 0 && (
                        <div className="p-4 bg-foreground/5 border-2 border-foreground/10">
                          <div className="flex items-center gap-2 mb-2">
                            <svg
                              className="w-5 h-5 text-accent-magenta"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"
                              />
                            </svg>
                            <p className="text-xs font-black text-foreground uppercase tracking-wider">
                              Characters
                            </p>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {proForm.selectedCharacters.map((charId) => {
                              const char = characters.find(
                                (c) => c.id === charId
                              );
                              return char ? (
                                <span
                                  key={charId}
                                  className="px-3 py-1 bg-accent-magenta/10 border border-accent-magenta/30 text-sm font-bold text-foreground"
                                >
                                  {char.name}
                                </span>
                              ) : null;
                            })}
                          </div>
                        </div>
                      )}

                      {proForm.selectedEnvironment && (
                        <div className="p-4 bg-foreground/5 border-2 border-foreground/10">
                          <div className="flex items-center gap-2 mb-2">
                            <svg
                              className="w-5 h-5 text-accent-cyan"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                            <p className="text-xs font-black text-foreground uppercase tracking-wider">
                              Environment
                            </p>
                          </div>
                          <span className="px-3 py-1 bg-accent-cyan/10 border border-accent-cyan/30 text-sm font-bold text-foreground inline-block">
                            {
                              environments.find(
                                (e) => e.id === proForm.selectedEnvironment
                              )?.name
                            }
                          </span>
                        </div>
                      )}

                      {(proForm.narrationText ||
                        Object.values(proForm.characterDialogues).some(
                          (d) => d
                        )) && (
                        <div className="p-4 bg-foreground/5 border-2 border-foreground/10">
                          <div className="flex items-center gap-2 mb-2">
                            <svg
                              className="w-5 h-5 text-accent-magenta"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                              />
                            </svg>
                            <p className="text-xs font-black text-foreground uppercase tracking-wider">
                              Text Content
                            </p>
                          </div>
                          <div className="space-y-2 text-sm">
                            {proForm.narrationText && (
                              <p className="text-foreground/80">
                                <span className="font-bold">Narration:</span>{" "}
                                {proForm.narrationText}
                              </p>
                            )}
                            {Object.entries(proForm.characterDialogues).map(
                              ([charId, dialogue]) => {
                                if (!dialogue) return null;
                                const char = characters.find(
                                  (c) => c.id === charId
                                );
                                return char ? (
                                  <p
                                    key={charId}
                                    className="text-foreground/80"
                                  >
                                    <span className="font-bold">
                                      {char.name}:
                                    </span>{" "}
                                    "{dialogue}"
                                  </p>
                                ) : null;
                              }
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="space-y-4 pt-2">
                      <button
                        onClick={savePanel}
                        disabled={loading}
                        className="group relative w-full overflow-hidden disabled:opacity-60 disabled:cursor-not-allowed border-2 border-accent-magenta"
                      >
                        <div className="absolute inset-0 bg-accent-magenta"></div>
                        <div className="relative px-8 py-5 flex items-center justify-center gap-3">
                          {loading ? (
                            <>
                              <svg
                                className="animate-spin h-6 w-6 text-background"
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                              >
                                <circle
                                  className="opacity-25"
                                  cx="12"
                                  cy="12"
                                  r="10"
                                  stroke="currentColor"
                                  strokeWidth="4"
                                ></circle>
                                <path
                                  className="opacity-75"
                                  fill="currentColor"
                                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                ></path>
                              </svg>
                              <span className="text-background font-black text-lg">
                                SAVING...
                              </span>
                            </>
                          ) : (
                            <>
                              <svg
                                className="w-6 h-6 text-background"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={2}
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M5 13l4 4L19 7"
                                />
                              </svg>
                              <span className="text-background font-black text-lg">
                                SAVE PANEL
                              </span>
                            </>
                          )}
                        </div>
                      </button>

                      <div className="grid grid-cols-2 gap-4">
                        <button
                          onClick={() => {
                            console.log('🔄 Opening regeneration mode', { generatedPrompt });
                            const jsonValue = generatedPrompt 
                              ? JSON.stringify(generatedPrompt, null, 2)
                              : JSON.stringify({ prompt: proForm.sceneDescription }, null, 2);
                            setJsonEditorValue(jsonValue);
                            setJsonEditorError("");
                            setRegenerationTab("json");
                            setIsRegenerationMode(true);
                            setShowPreviewModal(false);
                          }}
                          className="px-5 py-4 bg-background border-2 border-foreground/20 text-foreground font-bold hover:border-accent-magenta transition-all flex items-center justify-center gap-2"
                        >
                          <svg
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                            />
                          </svg>
                          <span className="text-sm font-black">REGENERATE</span>
                        </button>
                        <button
                          onClick={() => {
                            setShowPreviewModal(false);
                            setGeneratedImage(null);
                            setGeneratedPrompt(null);
                          }}
                          className="px-5 py-4 bg-background border-2 border-red-500/30 text-red-500 font-bold hover:bg-red-500 hover:text-background transition-all flex items-center justify-center gap-2"
                        >
                          <svg
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M6 18L18 6M6 6l12 12"
                            />
                          </svg>
                          <span className="text-sm font-black">DISCARD</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}

export default function PagesCreationPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <PagesCreationContent />
    </Suspense>
  );
}
