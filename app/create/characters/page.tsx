"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect, Suspense } from "react";
import Image from "next/image";
import Sidebar from "@/components/ui/Sidebar";
import Header from "@/components/ui/Header";
import { useSidebar } from "@/lib/sidebar-context";
import { createClient } from "@/lib/supabase/client";
import { ProgressStepper, ModeSelector, SimpleMode, ProMode, PreviewModal, ExistingCharacters, type Character, type CreationMode, type ViewMode, type ActiveTab, type ProFormData } from "@/components/characters";

function CharacterCreationContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const projectId = searchParams.get("projectId");
  const { isMinimized } = useSidebar();

  const [project, setProject] = useState<{ id: string; title: string; creation_progress?: { steps_data?: { characters_count?: number } } } | null>(null);
  const [loading, setLoading] = useState(true);
  const [characters, setCharacters] = useState<Character[]>([]);

  // UI State
  const [mode, setMode] = useState<CreationMode>("simple");
  const [viewMode, setViewMode] = useState<ViewMode>("create");
  const [activeTab, setActiveTab] = useState<ActiveTab>("appearance");
  // Form State - Simple Mode
  const [simpleCharacterName, setSimpleCharacterName] = useState("");
  const [simpleDescription, setSimpleDescription] = useState("");

  // Form State - Pro Mode
  const [proForm, setProForm] = useState({
    speciesAnchor: "",
    name: "",
    characterType: "Human",
    age: "",
    gender: "",
    bodyType: "",
    height: "",
    skinTone: "",
    hairStyle: "",
    hairColor: "",
    eyeColor: "",
    facialFeatures: "",
    distinctiveFeatures: "",
    personalityTrait: "",
    outfit: "",
    outfitColor: "",
    topShirt: "",
    bottomPants: "",
    outerwear: "",
    footwear: "",
    accessories: "",
    background: "",
    artStyle: "",
    colorPalette: "",
    lineWeight: "",
    lighting: "",
    atmosphere: "",
    mood: "",
    expression: "",
    pose: "",
    cameraAngle: "",
    cameraDistance: "",
    shotType: "",
    detail: "",
  });

  // Generation State
  const [generating, setGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [generatedPrompt, setGeneratedPrompt] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState("");

  // Library State
  const [isInLibrary, setIsInLibrary] = useState(false);
  const [isPublic, setIsPublic] = useState(false);

  // HDR State
  const [enableHDR, setEnableHDR] = useState(false);

  // Modal State
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  
  // Regeneration Mode State (for editing after initial generation)
  const [isRegenerationMode, setIsRegenerationMode] = useState(false);
  const [regenerationTab, setRegenerationTab] = useState<"easy" | "pro" | "json">("json");
  const [jsonEditorValue, setJsonEditorValue] = useState("");
  const [jsonEditorError, setJsonEditorError] = useState("");
  const [, setPreviousImage] = useState<string | null>(null);

  useEffect(() => {
    if (!projectId) {
      router.push("/create");
      return;
    }
    fetchProjectAndCharacters();
  }, [projectId]);

  const fetchProjectAndCharacters = async () => {
    const supabase = createClient();

    // Fetch project
    const { data: projectData, error: projectError } = await supabase
      .from("projects")
      .select("*")
      .eq("id", projectId)
      .single();

    if (projectError || !projectData) {
      router.push("/create");
      return;
    }

    // Fetch characters for this project
    const { data: charactersData } = await supabase
      .from("characters")
      .select("*")
      .eq("project_id", projectId)
      .order("created_at", { ascending: true });

    setProject(projectData);
    setCharacters(charactersData || []);
    setLoading(false);
  };

  const generateCharacter = async () => {
    setGenerating(true);
    setError("");

    try {
      let prompt = "";

      if (mode === "simple") {
        if (!simpleDescription.trim()) {
          throw new Error("Please enter a character description");
        }
        prompt = simpleDescription;
      } else {
        // Build prompt from pro form
        const parts = [];
        if (proForm.name) parts.push(proForm.name);
        if (proForm.age) parts.push(`${proForm.age} years old`);
        if (proForm.gender) parts.push(proForm.gender);
        if (proForm.bodyType) parts.push(`${proForm.bodyType} build`);
        if (proForm.skinTone) parts.push(`${proForm.skinTone} skin`);
        if (proForm.hairStyle && proForm.hairColor)
          parts.push(`${proForm.hairColor} ${proForm.hairStyle} hair`);
        if (proForm.eyeColor) parts.push(`${proForm.eyeColor} eyes`);
        if (proForm.outfit) parts.push(`wearing ${proForm.outfit}`);
        if (proForm.accessories) parts.push(proForm.accessories);
        if (proForm.expression) parts.push(`${proForm.expression} expression`);
        if (proForm.pose) parts.push(proForm.pose);
        if (proForm.artStyle) parts.push(`${proForm.artStyle} style`);
        if (proForm.lighting) parts.push(`${proForm.lighting} lighting`);

        prompt = parts.join(", ");

        if (!prompt) {
          throw new Error("Please fill in at least some character details");
        }
      }

      // Call FIBO API
      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          prompt,
          enableHDR 
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate character");
      }

      setGeneratedImage(data.url || data.image_url);
      setGeneratedPrompt(data.structured_prompt || { prompt });
      setShowPreviewModal(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to generate character");
    } finally {
      setGenerating(false);
    }
  };

  const saveCharacter = async () => {
    if (!generatedImage || !generatedPrompt) return;

    setLoading(true);
    setError("");
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) throw new Error("Please sign in");

      // Generate a character name
      let characterName = "Unnamed Character";
      let characterDescription = "";

      if (mode === "simple") {
        // Use provided name or extract from description
        if (simpleCharacterName.trim()) {
          characterName = simpleCharacterName.trim();
        } else {
          // Extract first meaningful phrase as name (up to 50 chars)
          const firstPart = simpleDescription
            .trim()
            .split(",")[0]
            .substring(0, 50);
          characterName = firstPart || "Character";
        }
        characterDescription = simpleDescription;
      } else {
        // Use the name from pro form or generate one
        if (proForm.name.trim()) {
          characterName = proForm.name.trim();
        } else {
          // Generate name from attributes
          const parts = [];
          if (proForm.age) parts.push(proForm.age);
          if (proForm.gender) parts.push(proForm.gender);
          if (proForm.bodyType) parts.push(proForm.bodyType);
          characterName = parts.slice(0, 3).join(" ") || "Character";
        }
        characterDescription = JSON.stringify(proForm);
      }

      const { error: insertError } = await supabase
        .from("characters")
        .insert({
          user_id: user.id,
          project_id: projectId,
          name: characterName,
          description: characterDescription,
          image_url: generatedImage,
          original_prompt:
            mode === "simple" ? simpleDescription : JSON.stringify(proForm),
          structured_prompt: generatedPrompt,
          is_in_library: isInLibrary,
          is_public: isPublic,
          creation_mode: mode,
          is_hdr: enableHDR,
          color_depth: enableHDR ? '16-bit' : null,
        })
        .select()
        .single();

      if (insertError) throw insertError;

      // Update character count without completing the step
      const supabaseUpdate = createClient();
      const { data: projectData } = await supabaseUpdate
        .from("projects")
        .select("creation_progress")
        .eq("id", projectId!)
        .single();

      if (projectData) {
        const updatedProgress = {
          ...projectData.creation_progress,
          steps_data: {
            ...projectData.creation_progress.steps_data,
            characters_count: characters.length + 1,
          },
        };

        await supabaseUpdate
          .from("projects")
          .update({
            creation_progress: updatedProgress,
            updated_at: new Date().toISOString(),
          })
          .eq("id", projectId!);
      }

      // Refresh characters list
      await fetchProjectAndCharacters();

      // Reset form
      setViewMode("create");
      setGeneratedImage(null);
      setGeneratedPrompt(null);
      setSimpleCharacterName("");
      setSimpleDescription("");
      setProForm({
        speciesAnchor: "",
        name: "",
        characterType: "Human",
        age: "",
        gender: "",
        bodyType: "",
        height: "",
        skinTone: "",
        hairStyle: "",
        hairColor: "",
        eyeColor: "",
        facialFeatures: "",
        distinctiveFeatures: "",
        personalityTrait: "",
        outfit: "",
        outfitColor: "",
        topShirt: "",
        bottomPants: "",
        outerwear: "",
        footwear: "",
        accessories: "",
        artStyle: "",
        colorPalette: "",
        lineWeight: "",
        lighting: "",
        atmosphere: "",
        mood: "",
        background: "",
        expression: "",
        pose: "",
        cameraAngle: "",
        cameraDistance: "",
        shotType: "",
        detail: "",
      });
      setIsInLibrary(false);
      setIsPublic(false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save character");
    } finally {
      setLoading(false);
    }
  };

  const deleteCharacter = async (id: string) => {
    if (!confirm("Delete this character? This cannot be undone.")) return;

    const supabase = createClient();
    const { error } = await supabase.from("characters").delete().eq("id", id);

    if (!error) {
      await fetchProjectAndCharacters();

      // Update character count without completing the step
      const { data: projectData } = await supabase
        .from("projects")
        .select("creation_progress")
        .eq("id", projectId!)
        .single();

      if (projectData) {
        const updatedProgress = {
          ...projectData.creation_progress,
          steps_data: {
            ...projectData.creation_progress.steps_data,
            characters_count: Math.max(0, characters.length - 1),
          },
        };

        await supabase
          .from("projects")
          .update({
            creation_progress: updatedProgress,
            updated_at: new Date().toISOString(),
          })
          .eq("id", projectId!);
      }
    }
  };

  const handleContinueToEnvironments = async () => {
    if (!projectId) return;
    
    const supabase = createClient();
    
    // Get current progress
    const { data: projectData } = await supabase
      .from("projects")
      .select("creation_progress")
      .eq("id", projectId)
      .single();

    if (projectData) {
      const currentProgress = projectData.creation_progress || {};
      const completedSteps = currentProgress.completed_steps || [];
      
      // Add 'characters' to completed steps if not already there
      const updatedCompletedSteps = completedSteps.includes('characters')
        ? completedSteps
        : [...completedSteps, 'characters'];

      await supabase
        .from("projects")
        .update({
          creation_progress: {
            ...currentProgress,
            current_step: 'environments',
            completed_steps: updatedCompletedSteps,
            steps_data: {
              ...currentProgress.steps_data,
              characters_count: characters.length,
            },
          },
          updated_at: new Date().toISOString(),
        })
        .eq("id", projectId);
    }

    router.push(`/create/environments?projectId=${projectId}`);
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
          title="Create Characters" 
          subtitle={`${project?.title}`}
          action={
            !isRegenerationMode && characters.length > 0 && !showPreviewModal ? {
              label: "Continue to Environment",
              onClick: handleContinueToEnvironments,
              icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              ),
              badge: `${characters.length} character${characters.length !== 1 ? 's' : ''}`
            } : undefined
          }
        />

        <ProgressStepper characterCount={characters.length} />

        <div className={`max-w-7xl mx-auto px-6 lg:px-8 pt-6 pb-8 lg:pb-12`}>
            {/* Character Gallery - hide in regeneration mode */}
            {!isRegenerationMode && (
              <ExistingCharacters 
                characters={characters}
                deleteCharacter={deleteCharacter}
              />
            )}

            {/* Main Creation Interface */}
            <div className="space-y-6">
              {/* Mode Selector - hide in regeneration mode (tabs are shown instead) */}
              {!isRegenerationMode && (
                <ModeSelector
                  mode={mode}
                  setMode={setMode}
                  disabled={viewMode === "edit"}
                />
              )}

                {/* Simple Mode Form */}
                {mode === "simple" && viewMode === "create" && !isRegenerationMode && (
                  <SimpleMode
                    characterName={simpleCharacterName}
                    setCharacterName={setSimpleCharacterName}
                    simpleDescription={simpleDescription}
                    setSimpleDescription={setSimpleDescription}
                  />
                )}

                {/* Pro Mode Form with Advanced 4-Tab System */}
                {mode === "pro" && viewMode === "create" && !isRegenerationMode && (
                  <ProMode
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    proFormData={proForm}
                    setProFormData={setProForm}
                  />
                )}

                {/* Regeneration Mode - Shows 3 tabs after clicking Regenerate in popup */}
                {isRegenerationMode && generatedImage && (
                  <div className="space-y-6">
                    {/* Header with Image Preview */}
                    <div className="bg-linear-to-br from-background to-foreground/5 border-2 border-foreground/10 p-6 shadow-xl">
                      <div className="flex items-center gap-6">
                        <div className="w-24 h-24 border-4 border-accent-magenta overflow-hidden shrink-0 shadow-xl relative">
                          <Image src={generatedImage} alt="Current" fill className="object-cover" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <div className="w-10 h-10 bg-linear-to-br from-accent-magenta/20 to-accent-magenta/10 flex items-center justify-center border border-accent-magenta/20">
                              <svg className="w-5 h-5 text-accent-magenta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                              </svg>
                            </div>
                            <div>
                              <h3 className="text-xl font-black text-foreground">Edit & Regenerate</h3>
                              <p className="text-xs text-foreground/60 mt-0.5">Modify using any mode, then regenerate</p>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-3">
                          <button
                            onClick={() => {
                              setIsRegenerationMode(false);
                              setShowPreviewModal(true);
                            }}
                            className="px-5 py-3 bg-accent-magenta text-background text-sm font-black hover:bg-accent-magenta/90 transition-all flex items-center gap-2"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            Save
                          </button>
                          <button
                            onClick={() => {
                              setIsRegenerationMode(false);
                              setGeneratedImage(null);
                              setGeneratedPrompt(null);
                            }}
                            className="px-5 py-3 bg-foreground/10 text-foreground text-sm font-black hover:bg-red-500 hover:text-background transition-all"
                          >
                            Discard
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* 3 Tabs: Easy, Pro, JSON Editor - Matching ModeSelector design */}
                    <div className="bg-linear-to-br from-background to-foreground/5 border-2 border-foreground/10 p-6 shadow-xl">
                      <div className="grid grid-cols-3 gap-4 p-1.5 bg-foreground/5">
                        <button
                          onClick={() => setRegenerationTab("easy")}
                          className={`group relative px-6 py-5 font-bold transition-all duration-300 overflow-hidden ${
                            regenerationTab === "easy"
                              ? "bg-accent-magenta text-background shadow-2xl"
                              : "bg-background text-foreground/70 hover:text-foreground hover:shadow-lg border-2 border-foreground/10 hover:border-accent-magenta/30"
                          }`}
                        >
                          {regenerationTab === "easy" && (
                            <div className="absolute inset-0 bg-linear-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                          )}
                          <div className="relative flex items-center gap-3 justify-center">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${regenerationTab === "easy" ? "bg-background/20" : "bg-foreground/10"}`}>
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </div>
                            <span className="text-sm font-black uppercase tracking-wider">Easy</span>
                          </div>
                          {regenerationTab === "easy" && (
                            <div className="absolute top-2 right-2 w-5 h-5 bg-green-400 rounded-full flex items-center justify-center shadow-lg">
                              <svg className="w-3 h-3 text-background" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                          )}
                        </button>

                        <button
                          onClick={() => setRegenerationTab("pro")}
                          className={`group relative px-6 py-5 font-bold transition-all duration-300 overflow-hidden ${
                            regenerationTab === "pro"
                              ? "bg-accent-magenta text-background shadow-2xl"
                              : "bg-background text-foreground/70 hover:text-foreground hover:shadow-lg border-2 border-foreground/10 hover:border-accent-magenta/30"
                          }`}
                        >
                          {regenerationTab === "pro" && (
                            <div className="absolute inset-0 bg-linear-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                          )}
                          <div className="relative flex items-center gap-3 justify-center">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${regenerationTab === "pro" ? "bg-background/20" : "bg-foreground/10"}`}>
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                              </svg>
                            </div>
                            <span className="text-sm font-black uppercase tracking-wider">Pro</span>
                          </div>
                          {regenerationTab === "pro" && (
                            <div className="absolute top-2 right-2 w-5 h-5 bg-green-400 rounded-full flex items-center justify-center shadow-lg">
                              <svg className="w-3 h-3 text-background" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                          )}
                        </button>

                        <button
                          onClick={() => {
                            setRegenerationTab("json");
                            setJsonEditorValue(JSON.stringify(generatedPrompt, null, 2));
                            setJsonEditorError("");
                          }}
                          className={`group relative px-6 py-5 font-bold transition-all duration-300 overflow-hidden ${
                            regenerationTab === "json"
                              ? "bg-accent-magenta text-background shadow-2xl"
                              : "bg-background text-foreground/70 hover:text-foreground hover:shadow-lg border-2 border-foreground/10 hover:border-accent-magenta/30"
                          }`}
                        >
                          {regenerationTab === "json" && (
                            <div className="absolute inset-0 bg-linear-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                          )}
                          <div className="relative flex items-center gap-3 justify-center">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${regenerationTab === "json" ? "bg-background/20" : "bg-foreground/10"}`}>
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                              </svg>
                            </div>
                            <span className="text-sm font-black uppercase tracking-wider">JSON</span>
                          </div>
                          {regenerationTab === "json" && (
                            <div className="absolute top-2 right-2 w-5 h-5 bg-green-400 rounded-full flex items-center justify-center shadow-lg">
                              <svg className="w-3 h-3 text-background" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Easy Mode Content */}
                    {regenerationTab === "easy" && (
                      <SimpleMode
                        characterName={simpleCharacterName}
                        setCharacterName={setSimpleCharacterName}
                        simpleDescription={simpleDescription}
                        setSimpleDescription={setSimpleDescription}
                      />
                    )}

                    {/* Pro Mode Content */}
                    {regenerationTab === "pro" && (
                      <ProMode
                        activeTab={activeTab}
                        setActiveTab={setActiveTab}
                        proFormData={proForm}
                        setProFormData={setProForm}
                      />
                    )}

                    {/* JSON Editor Content */}
                    {regenerationTab === "json" && (
                      <div className="bg-linear-to-br from-background to-foreground/5 border-2 border-foreground/10 p-6 shadow-xl space-y-4">
                        <div className="flex items-center gap-2 pb-3 border-b border-foreground/10">
                          <svg className="w-5 h-5 text-accent-magenta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                          </svg>
                          <label className="text-sm font-bold text-foreground uppercase tracking-wide">
                            Structured Prompt (JSON)
                          </label>
                        </div>
                        <textarea
                          value={jsonEditorValue}
                          onChange={(e) => {
                            setJsonEditorValue(e.target.value);
                            setJsonEditorError("");
                          }}
                          rows={16}
                          className="w-full px-5 py-4 bg-foreground/5 border-2 border-foreground/20 text-foreground font-mono text-sm focus:outline-none focus:border-accent-magenta transition-all resize-none"
                          placeholder="Edit the structured prompt JSON..."
                        />
                        {jsonEditorError && (
                          <p className="text-red-500 text-sm font-bold">{jsonEditorError}</p>
                        )}
                        <p className="text-xs text-foreground/60">
                          💡 Edit the structured prompt directly to fine-tune character attributes.
                        </p>
                      </div>
                    )}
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
                {viewMode === "create" && (
                  <div className="flex items-center justify-between p-4 bg-foreground/5 border-2 border-foreground/10">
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
                )}

                {/* Generate Button - Only show for Pro Mode (Simple Mode has built-in button) */}
                {viewMode === "create" && !isRegenerationMode && (
                  <button
                    onClick={generateCharacter}
                    disabled={generating || (mode === "simple" && !simpleDescription.trim())}
                    className="w-full group relative overflow-hidden disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    <div className="absolute inset-0 bg-linear-to-r from-accent-magenta via-accent-magenta/90 to-accent-magenta opacity-100 group-hover:opacity-90 transition-opacity"></div>
                    <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000"></div>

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
                            Generating Your Character...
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
                            Generate Character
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

                    {!generating && (
                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-background/20">
                        <div className="h-full w-1/3 bg-background/40 group-hover:w-full transition-all duration-500"></div>
                      </div>
                    )}
                  </button>
                )}

                {/* Regenerate Button - Only show in regeneration mode */}
                {isRegenerationMode && (
                  <button
                    onClick={async () => {
                      setGenerating(true);
                      setError("");
                      try {
                        // Save current image before regenerating
                        setPreviousImage(generatedImage);
                        
                        let promptToUse = generatedPrompt;
                        
                        // If in JSON mode, parse the JSON editor value
                        if (regenerationTab === "json") {
                          try {
                            promptToUse = JSON.parse(jsonEditorValue);
                          } catch {
                            setJsonEditorError("Invalid JSON format");
                            setGenerating(false);
                            return;
                          }
                        } else if (regenerationTab === "easy") {
                          // Build prompt from simple description
                          promptToUse = { ...generatedPrompt, description: simpleDescription };
                        } else if (regenerationTab === "pro") {
                          // Build prompt from pro form
                          promptToUse = { ...generatedPrompt, ...proForm };
                        }
                        
                        const response = await fetch("/api/generate-image", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ 
                            prompt: JSON.stringify(promptToUse),
                            enableHDR 
                          }),
                        });
                        const data = await response.json();
                        if (!response.ok) {
                          throw new Error(data.error || "Failed to regenerate character");
                        }
                        setGeneratedImage(data.url || data.image_url);
                        setGeneratedPrompt(data.structured_prompt || promptToUse);
                        setJsonEditorValue(JSON.stringify(data.structured_prompt || promptToUse, null, 2));
                        // Show popup with new image
                        setIsRegenerationMode(false);
                        setShowPreviewModal(true);
                      } catch (err: unknown) {
                        setError(err instanceof Error ? err.message : "Failed to regenerate character");
                      } finally {
                        setGenerating(false);
                      }
                    }}
                    disabled={generating}
                    className="w-full group relative overflow-hidden disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    <div className="absolute inset-0 bg-linear-to-r from-accent-magenta via-accent-magenta/90 to-accent-magenta opacity-100 group-hover:opacity-90 transition-opacity"></div>
                    <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000"></div>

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
                            Regenerate Character
                          </span>
                        </>
                      )}
                    </div>

                    {!generating && (
                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-background/20">
                        <div className="h-full w-1/3 bg-background/40 group-hover:w-full transition-all duration-500"></div>
                      </div>
                    )}
                  </button>
                )}
            </div>

            {/* Full-Screen Preview Modal */}
            <PreviewModal 
              showPreviewModal={showPreviewModal}
              setShowPreviewModal={setShowPreviewModal}
              generatedImage={generatedImage}
              mode={mode}
              simpleDescription={simpleDescription}
              proFormName={proForm.name}
              setProFormName={(name) => setProForm({ ...proForm, name })}
              simpleCharacterName={simpleCharacterName}
              setSimpleCharacterName={setSimpleCharacterName}
              isInLibrary={isInLibrary}
              setIsInLibrary={setIsInLibrary}
              isPublic={isPublic}
              setIsPublic={setIsPublic}
              loading={loading}
              saveCharacter={saveCharacter}
              onRegenerate={() => {
                // Close popup and switch to regeneration mode
                setShowPreviewModal(false);
                setIsRegenerationMode(true);
                setRegenerationTab("json");
                setJsonEditorValue(JSON.stringify(generatedPrompt, null, 2));
                setJsonEditorError("");
              }}
              setGeneratedImage={setGeneratedImage}
              setGeneratedPrompt={setGeneratedPrompt}
              enableHDR={enableHDR}
            />
        </div>
      </main>
    </div>
  );
}

export default function CharacterCreationPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CharacterCreationContent />
    </Suspense>
  );
}
