"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect, Suspense } from "react";
import Image from "next/image";
import Sidebar from "@/components/ui/Sidebar";
import Header from "@/components/ui/Header";
import { useSidebar } from "@/lib/sidebar-context";
import { createClient } from "@/lib/supabase/client";
import ProMode from "@/components/environments/ProMode";

type CreationMode = "simple" | "pro";
type ViewMode = "create" | "edit";
type ActiveTab = "setting" | "atmosphere" | "style" | "composition";

interface Environment {
  id: string;
  name: string;
  description: string;
  image_url: string;
  structured_prompt: unknown;
  is_in_library: boolean;
  is_public: boolean;
  creation_mode: CreationMode;
  is_hdr?: boolean;
  color_depth?: string;
  mood?: string;
}

interface ProFormData {
  name: string;
  locationType: string;
  setting: string;
  era: string;
  scale: string;
  architectureStyle: string;
  materials: string;
  timeOfDay: string;
  weather: string;
  season: string;
  temperature: string;
  mood: string;
  ambiance: string;
  artStyle: string;
  colorPalette: string;
  lighting: string;
  lightDirection: string;
  lightIntensity: string;
  shadows: string;
  contrast: string;
  saturation: string;
  cameraAngle: string;
  cameraDistance: string;
  focalPoint: string;
  depth: string;
  perspective: string;
  foregroundElements: string;
  backgroundElements: string;
  environmentType: string;
  environmentalWear: string;
  narrativeState: string;
  activityLevel: string;
  geographicContext: string;
}

function EnvironmentCreationContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const projectId = searchParams.get("projectId");
  const { isMinimized } = useSidebar();

  const [project, setProject] = useState<{ id: string; title: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [environments, setEnvironments] = useState<Environment[]>([]);

  const [mode, setMode] = useState<CreationMode>("simple");
  const [viewMode, setViewMode] = useState<ViewMode>("create");
  const [activeTab, setActiveTab] = useState<ActiveTab>("setting");

  const [simpleEnvironmentName, setSimpleEnvironmentName] = useState("");
  const [simpleDescription, setSimpleDescription] = useState("");

  const [proForm, setProForm] = useState<ProFormData>({
    name: "",
    locationType: "",
    setting: "",
    era: "",
    scale: "",
    architectureStyle: "",
    materials: "",
    timeOfDay: "",
    weather: "",
    season: "",
    temperature: "",
    mood: "",
    ambiance: "",
    artStyle: "",
    colorPalette: "",
    lighting: "",
    lightDirection: "",
    lightIntensity: "",
    shadows: "",
    contrast: "",
    saturation: "",
    cameraAngle: "",
    cameraDistance: "",
    focalPoint: "",
    depth: "",
    perspective: "",
    foregroundElements: "",
    backgroundElements: "",
    environmentType: "",
    environmentalWear: "",
    narrativeState: "",
    activityLevel: "",
    geographicContext: "",
  });

  const [generating, setGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [generatedPrompt, setGeneratedPrompt] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState("");

  const [isInLibrary, setIsInLibrary] = useState(false);
  const [isPublic, setIsPublic] = useState(false);
  const [enableHDR, setEnableHDR] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  const [isRegenerationMode, setIsRegenerationMode] = useState(false);
  const [regenerationTab, setRegenerationTab] = useState<"easy" | "pro" | "json">("json");
  const [jsonEditorValue, setJsonEditorValue] = useState("");
  const [jsonEditorError, setJsonEditorError] = useState("");

  useEffect(() => {
    if (!projectId) {
      router.push("/create");
      return;
    }
    fetchProjectAndEnvironments();
  }, [projectId, router]);

  const fetchProjectAndEnvironments = async () => {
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

    const { data: environmentsData } = await supabase
      .from("environments")
      .select("*")
      .eq("project_id", projectId)
      .order("created_at", { ascending: true });

    setProject(projectData);
    setEnvironments(environmentsData || []);
    setLoading(false);
  };

  const handleContinueToPages = async () => {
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
      
      // Add 'environments' to completed steps if not already there
      const updatedCompletedSteps = completedSteps.includes('environments')
        ? completedSteps
        : [...completedSteps, 'environments'];

      await supabase
        .from("projects")
        .update({
          creation_progress: {
            ...currentProgress,
            current_step: 'panels',
            completed_steps: updatedCompletedSteps,
            steps_data: {
              ...currentProgress.steps_data,
              environments_count: environments.length,
            },
          },
          updated_at: new Date().toISOString(),
        })
        .eq("id", projectId);
    }

    router.push(`/create/panels?projectId=${projectId}`);
  };

  const generateEnvironment = async () => {
    setGenerating(true);
    setError("");

    try {
      let prompt = "";
      let structuredPrompt: Record<string, unknown> | null = null;

      // Handle JSON editor regeneration
      if (isRegenerationMode && regenerationTab === "json") {
        try {
          structuredPrompt = JSON.parse(jsonEditorValue);
          // Build prompt from JSON
          const jsonData = structuredPrompt as Record<string, string>;
          const parts: string[] = [];
          Object.entries(jsonData).forEach(([key, val]) => {
            if (val && typeof val === 'string' && val.trim()) {
              parts.push(val);
            }
          });
          prompt = parts.join(", ");
        } catch {
          throw new Error("Invalid JSON format");
        }
      } else if (mode === "simple" || (isRegenerationMode && regenerationTab === "easy")) {
        if (!simpleDescription.trim()) {
          throw new Error("Please enter an environment description");
        }
        prompt = simpleDescription;
      } else {
        // Pro mode or pro regeneration
        const parts = [];
        if (proForm.name) parts.push(proForm.name);
        if (proForm.setting) parts.push(proForm.setting);
        if (proForm.locationType) parts.push(`${proForm.locationType} location`);
        if (proForm.environmentType) parts.push(proForm.environmentType);
        if (proForm.era) parts.push(`${proForm.era} era`);
        if (proForm.scale) parts.push(`${proForm.scale} scale`);
        if (proForm.environmentalWear) parts.push(`${proForm.environmentalWear} condition`);
        if (proForm.narrativeState) parts.push(proForm.narrativeState);
        if (proForm.architectureStyle) parts.push(`${proForm.architectureStyle} architecture`);
        if (proForm.materials) parts.push(`${proForm.materials} materials`);
        if (proForm.timeOfDay) parts.push(`${proForm.timeOfDay}`);
        if (proForm.weather) parts.push(`${proForm.weather} weather`);
        if (proForm.season) parts.push(`${proForm.season}`);
        if (proForm.temperature) parts.push(`${proForm.temperature}`);
        if (proForm.mood) parts.push(`${proForm.mood} mood`);
        if (proForm.ambiance) parts.push(`${proForm.ambiance} ambiance`);
        if (proForm.lighting) parts.push(`${proForm.lighting}`);
        if (proForm.lightDirection) parts.push(`${proForm.lightDirection} light`);
        if (proForm.lightIntensity) parts.push(`${proForm.lightIntensity} intensity`);
        if (proForm.shadows) parts.push(`${proForm.shadows} shadows`);
        if (proForm.contrast) parts.push(`${proForm.contrast} contrast`);
        if (proForm.saturation) parts.push(`${proForm.saturation} saturation`);
        if (proForm.colorPalette) parts.push(`${proForm.colorPalette} colors`);
        if (proForm.artStyle) parts.push(`${proForm.artStyle} style`);
        if (proForm.cameraAngle) parts.push(`${proForm.cameraAngle} angle`);
        if (proForm.cameraDistance) parts.push(`${proForm.cameraDistance} shot`);
        if (proForm.perspective) parts.push(`${proForm.perspective} perspective`);
        if (proForm.depth) parts.push(`${proForm.depth} depth of field`);
        if (proForm.focalPoint) parts.push(`focus on ${proForm.focalPoint}`);
        if (proForm.foregroundElements) parts.push(`foreground: ${proForm.foregroundElements}`);
        if (proForm.backgroundElements) parts.push(`background: ${proForm.backgroundElements}`);
        if (proForm.activityLevel) parts.push(`${proForm.activityLevel} activity`);
        if (proForm.geographicContext) parts.push(`${proForm.geographicContext} geography`);

        prompt = parts.join(", ");

        if (!prompt) {
          throw new Error("Please fill in at least some environment details");
        }
      }

      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          enableHDR,
          type: "environment",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate environment");
      }

      setGeneratedImage(data.url || data.image_url);
      setGeneratedPrompt(structuredPrompt || data.structured_prompt || { prompt });
      setShowPreviewModal(true);
      setIsRegenerationMode(false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to generate environment");
    } finally {
      setGenerating(false);
    }
  };

  const saveEnvironment = async () => {
    if (!generatedImage) {
      setError("No generated image to save");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) throw new Error("Please sign in");

      let environmentName = "Unnamed Environment";
      let environmentDescription = "";

      if (mode === "simple") {
        if (simpleEnvironmentName.trim()) {
          environmentName = simpleEnvironmentName.trim();
        } else {
          const firstPart = simpleDescription.trim().split(",")[0].substring(0, 50);
          environmentName = firstPart || "Environment";
        }
        environmentDescription = simpleDescription;
      } else {
        if (proForm.name.trim()) {
          environmentName = proForm.name.trim();
        } else {
          const parts = [];
          if (proForm.setting) parts.push(proForm.setting);
          if (proForm.timeOfDay) parts.push(proForm.timeOfDay);
          if (proForm.mood) parts.push(proForm.mood);
          environmentName = parts.slice(0, 3).join(" ") || "Environment";
        }
        environmentDescription = JSON.stringify(proForm);
      }

      // Ensure structured_prompt is valid JSON or null
      let structuredPromptData = null;
      if (generatedPrompt) {
        try {
          structuredPromptData = typeof generatedPrompt === 'string' 
            ? JSON.parse(generatedPrompt) 
            : generatedPrompt;
        } catch {
          structuredPromptData = { prompt: mode === "simple" ? simpleDescription : JSON.stringify(proForm) };
        }
      }

      const insertData = {
        user_id: user.id,
        project_id: projectId,
        name: environmentName,
        description: environmentDescription,
        image_url: generatedImage,
        original_prompt: mode === "simple" ? simpleDescription : JSON.stringify(proForm),
        structured_prompt: structuredPromptData,
        is_in_library: isInLibrary,
        is_public: isPublic,
        creation_mode: mode,
        is_hdr: enableHDR || false,
        color_depth: enableHDR ? "16-bit" : null,
      };

      console.log('Saving environment:', insertData);

      const { data: savedData, error: insertError } = await supabase
        .from("environments")
        .insert(insertData)
        .select()
        .single();

      if (insertError) {
        console.error('Insert error:', insertError);
        throw new Error(insertError.message || "Failed to save environment");
      }

      console.log('Saved successfully:', savedData);

      await fetchProjectAndEnvironments();

      setViewMode("create");
      setGeneratedImage(null);
      setGeneratedPrompt(null);
      setSimpleEnvironmentName("");
      setSimpleDescription("");
      setProForm({
        name: "",
        locationType: "",
        setting: "",
        era: "",
        scale: "",
        architectureStyle: "",
        materials: "",
        timeOfDay: "",
        weather: "",
        season: "",
        temperature: "",
        mood: "",
        ambiance: "",
        artStyle: "",
        colorPalette: "",
        lighting: "",
        lightDirection: "",
        lightIntensity: "",
        shadows: "",
        contrast: "",
        saturation: "",
        cameraAngle: "",
        cameraDistance: "",
        focalPoint: "",
        depth: "",
        perspective: "",
        foregroundElements: "",
        backgroundElements: "",
        environmentType: "",
        environmentalWear: "",
        narrativeState: "",
        activityLevel: "",
        geographicContext: "",
      });
      setIsInLibrary(false);
      setIsPublic(false);
      setShowPreviewModal(false);
    } catch (err: unknown) {
      console.error('Save error:', err);
      setError(err instanceof Error ? err.message : "Failed to save environment");
    } finally {
      setLoading(false);
    }
  };

  const deleteEnvironment = async (id: string) => {
    if (!confirm("Delete this environment? This cannot be undone.")) return;

    const supabase = createClient();
    const { error: deleteError } = await supabase.from("environments").delete().eq("id", id);

    if (!deleteError) {
      await fetchProjectAndEnvironments();
    }
  };

  if (loading && !project) {
    return (
      <div className="flex min-h-screen bg-background items-center justify-center">
        <div className="text-center">
          <svg className="animate-spin h-12 w-12 text-accent-magenta mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p className="text-foreground/60">Loading project...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar currentPath="/create" />

      <main className={`flex-1 transition-all duration-300 ${isMinimized ? "lg:ml-16" : "lg:ml-64"}`}>
        <Header
          title="Create Environments"
          subtitle={project?.title || ""}
          action={
            !isRegenerationMode && environments.length > 0 && !showPreviewModal
              ? {
                  label: "Continue to Pages",
                  onClick: handleContinueToPages,
                  icon: (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  ),
                  badge: `${environments.length} environment${environments.length !== 1 ? "s" : ""}`,
                }
              : undefined
          }
        />

        {/* Progress Stepper */}
        <div className="bg-background border-b-2 border-foreground/10">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4">
            <div className="flex items-center gap-3">
              {/* Step 1: Details - Completed */}
              <div className="flex items-center gap-3 flex-1">
                <div className="flex items-center gap-3 px-4 py-3 bg-accent-magenta/10 border-2 border-accent-magenta/30 flex-1">
                  <div className="w-8 h-8 bg-accent-magenta flex items-center justify-center shrink-0">
                    <svg className="w-5 h-5 text-background" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-black text-accent-magenta uppercase tracking-wider">Step 1</div>
                    <div className="text-sm font-bold text-foreground truncate">Details</div>
                  </div>
                </div>
                <svg className="w-5 h-5 text-foreground/30 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </div>

              {/* Step 2: Characters - Completed */}
              <div className="flex items-center gap-3 flex-1">
                <div className="flex items-center gap-3 px-4 py-3 bg-accent-magenta/10 border-2 border-accent-magenta/30 flex-1">
                  <div className="w-8 h-8 bg-accent-magenta flex items-center justify-center shrink-0">
                    <svg className="w-5 h-5 text-background" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-black text-accent-magenta uppercase tracking-wider">Step 2</div>
                    <div className="text-sm font-bold text-foreground truncate">Characters</div>
                  </div>
                </div>
                <svg className="w-5 h-5 text-foreground/30 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </div>

              {/* Step 3: Environments - Active */}
              <div className="flex items-center gap-3 flex-1">
                <div className="flex items-center gap-3 px-4 py-3 bg-accent-magenta/10 border-2 border-accent-magenta flex-1">
                  <div className="w-8 h-8 bg-accent-magenta flex items-center justify-center shrink-0">
                    <div className="w-3 h-3 bg-background rounded-full"></div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-black text-accent-magenta uppercase tracking-wider">Step 3 - Active</div>
                    <div className="text-sm font-bold text-foreground truncate">Environments: {environments.length}</div>
                  </div>
                </div>
                <svg className="w-5 h-5 text-foreground/30 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </div>

              {/* Step 4: Pages - Pending */}
              <div className="flex items-center gap-3 flex-1">
                <div className="flex items-center gap-3 px-4 py-3 bg-foreground/5 border-2 border-foreground/10 opacity-60 flex-1">
                  <div className="w-8 h-8 border-2 border-foreground/30 border-dashed flex items-center justify-center shrink-0">
                    <div className="w-2 h-2 bg-foreground/30 rounded-full"></div>
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-black text-foreground/50 uppercase tracking-wider">Step 4</div>
                    <div className="text-sm font-bold text-foreground/60 truncate">Pages</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-4 relative">
              <div className="h-2 bg-foreground/10">
                <div className="h-full bg-gradient-to-r from-accent-magenta via-accent-magenta/80 to-accent-magenta transition-all duration-500" style={{ width: "75%" }}></div>
              </div>
              <div className="mt-2 text-xs font-bold text-foreground/60 text-right">75% Complete - 3 of 4 Steps</div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-6 pb-8 lg:pb-12">
          {/* Environment Gallery */}
          {!isRegenerationMode && environments.length > 0 && (
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-black text-foreground uppercase tracking-wide">
                  Created Environments ({environments.length})
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {environments.map((env) => (
                  <div key={env.id} className="group relative border-2 border-foreground/10 hover:border-accent-magenta/50 transition-all overflow-hidden">
                    <div className="relative aspect-video bg-foreground/10">
                      {env.image_url && (
                        <Image src={env.image_url} alt={env.name} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
                      )}
                      <button
                        onClick={() => deleteEnvironment(env.id)}
                        className="absolute top-2 right-2 w-8 h-8 bg-red-500/90 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-red-600"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                    <div className="p-3">
                      <h4 className="font-bold text-sm text-foreground truncate mb-1">{env.name}</h4>
                      <p className="text-xs text-foreground/60 line-clamp-2">{env.description}</p>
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
                      <svg className="w-6 h-6 text-accent-magenta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-foreground">Regenerate Environment</h3>
                      <p className="text-xs text-foreground/60 mt-0.5">Adjust settings and regenerate</p>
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
                    onClick={() => setRegenerationTab("easy")}
                    className={`flex-1 px-6 py-3 font-bold transition-all ${
                      regenerationTab === "easy"
                        ? "bg-accent-magenta text-background"
                        : "bg-background text-foreground/70 hover:text-foreground border-2 border-foreground/10"
                    }`}
                  >
                    Easy Edit
                  </button>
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

                {/* Easy Edit Tab */}
                {regenerationTab === "easy" && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-bold text-foreground mb-2 uppercase tracking-wide">
                        Quick Description Edit
                      </label>
                      <textarea
                        value={simpleDescription}
                        onChange={(e) => setSimpleDescription(e.target.value)}
                        rows={8}
                        placeholder="Edit your environment description..."
                        className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:outline-none focus:border-accent-magenta transition-all resize-none font-medium"
                      />
                    </div>
                  </div>
                )}

                {/* Pro Mode Tab */}
                {regenerationTab === "pro" && (
                  <ProMode
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    proFormData={proForm}
                    setProFormData={setProForm}
                  />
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
                        <p className="text-red-500 text-sm mt-2 font-bold">{jsonEditorError}</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Regenerate Button */}
                <button
                  onClick={generateEnvironment}
                  disabled={generating || (regenerationTab === "json" && !!jsonEditorError)}
                  className="w-full mt-6 group relative overflow-hidden disabled:opacity-60 disabled:cursor-not-allowed border-2 border-transparent hover:border-accent-magenta/50 transition-all"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-accent-magenta via-accent-magenta/90 to-accent-magenta opacity-100 group-hover:opacity-90 transition-opacity"></div>
                  <div className="relative px-8 py-6 flex items-center justify-center gap-4">
                    {generating ? (
                      <>
                        <svg className="animate-spin h-7 w-7 text-background" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span className="text-background font-black text-xl">Regenerating...</span>
                      </>
                    ) : (
                      <>
                        <svg className="w-7 h-7 text-background" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        <span className="text-background font-black text-xl">Regenerate Environment</span>
                      </>
                    )}
                  </div>
                </button>
              </div>
            )}

            {/* Mode Selector */}
            {!isRegenerationMode && (
              <div className="bg-gradient-to-br from-background to-foreground/5 border-2 border-foreground/10 p-6 shadow-xl">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-gradient-to-br from-accent-magenta/20 to-accent-magenta/10 flex items-center justify-center border border-accent-magenta/20">
                    <svg className="w-6 h-6 text-accent-magenta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-foreground">Create New Environment</h3>
                    <p className="text-xs text-foreground/60 mt-0.5">Choose your preferred creation mode</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 p-1.5 bg-foreground/5">
                  <button
                    onClick={() => setMode("simple")}
                    disabled={viewMode === "edit"}
                    className={`group relative px-8 py-6 font-bold transition-all duration-300 overflow-hidden ${
                      mode === "simple"
                        ? "bg-accent-magenta text-background shadow-2xl"
                        : "bg-background text-foreground/70 hover:text-foreground hover:shadow-lg border-2 border-foreground/10 hover:border-accent-magenta/30"
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    <div className="relative flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-background/20 flex items-center justify-center">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </div>
                      <div className="text-left">
                        <div className="text-lg font-black uppercase tracking-wider mb-1">Simple Mode</div>
                        <div className="text-xs opacity-90 font-medium">Quick natural description</div>
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => setMode("pro")}
                    disabled={viewMode === "edit"}
                    className={`group relative px-8 py-6 font-bold transition-all duration-300 overflow-hidden ${
                      mode === "pro"
                        ? "bg-accent-magenta text-background shadow-2xl"
                        : "bg-background text-foreground/70 hover:text-foreground hover:shadow-lg border-2 border-foreground/10 hover:border-accent-magenta/30"
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    <div className="relative flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-background/20 flex items-center justify-center">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                        </svg>
                      </div>
                      <div className="text-left">
                        <div className="text-lg font-black uppercase tracking-wider mb-1">Pro Mode</div>
                        <div className="text-xs opacity-90 font-medium">Detailed parameter control</div>
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            )}

            {/* Simple Mode Form */}
            {mode === "simple" && viewMode === "create" && !isRegenerationMode && (
              <div className="space-y-6">
                <div className="bg-gradient-to-br from-background to-foreground/5 border-2 border-foreground/10 p-6 shadow-xl">
                  <div className="flex items-center gap-2 pb-3 border-b border-foreground/10 mb-4">
                    <svg className="w-5 h-5 text-accent-magenta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <label className="text-sm font-bold text-foreground uppercase tracking-wide">Environment Name</label>
                  </div>
                  <input
                    type="text"
                    value={simpleEnvironmentName}
                    onChange={(e) => setSimpleEnvironmentName(e.target.value)}
                    placeholder="e.g., Dark Alley, Sunny Beach, Futuristic City..."
                    className="w-full px-5 py-4 bg-foreground/5 border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:outline-none focus:border-accent-magenta focus:bg-background transition-all font-medium text-base"
                  />
                </div>

                <div className="bg-gradient-to-br from-background to-foreground/5 border-2 border-foreground/10 p-6 shadow-xl">
                  <div className="flex items-center gap-2 pb-3 border-b border-foreground/10 mb-4">
                    <svg className="w-5 h-5 text-accent-magenta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    <label className="text-sm font-bold text-foreground uppercase tracking-wide">
                      Environment Description <span className="text-accent-magenta">*</span>
                    </label>
                  </div>

                  <div className="relative">
                    <textarea
                      value={simpleDescription}
                      onChange={(e) => setSimpleDescription(e.target.value)}
                      rows={10}
                      placeholder={"Describe your environment in detail...\n\nExample: A dark cyberpunk alley at night, neon signs reflecting on wet pavement, steam rising from vents, towering skyscrapers in the background, rain falling, moody atmosphere with pink and blue neon lighting"}
                      className="w-full px-5 py-4 bg-foreground/5 border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:outline-none focus:border-accent-magenta focus:bg-background transition-all resize-none font-medium text-base leading-relaxed"
                    />
                    <div className="absolute bottom-3 right-3 text-xs text-foreground/40 font-mono bg-background px-2 py-1 border border-foreground/10">
                      {simpleDescription.length}/1000
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Pro Mode Form */}
            {mode === "pro" && viewMode === "create" && !isRegenerationMode && (
              <div className="bg-gradient-to-br from-background to-foreground/5 border-2 border-foreground/10 p-6 shadow-xl">
                <ProMode
                  activeTab={activeTab}
                  setActiveTab={setActiveTab}
                  proFormData={proForm}
                  setProFormData={setProForm}
                />
              </div>
            )}

            {/* Error Display */}
            {error && (
              <div className="flex items-start gap-4 p-5 bg-red-500/5 border-2 border-red-500/30 text-red-500 animate-fadeIn">
                <svg className="w-6 h-6 shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <div className="flex-1">
                  <p className="font-bold text-sm mb-1">Generation Error</p>
                  <p className="text-sm opacity-90">{error}</p>
                </div>
                <button onClick={() => setError("")} className="shrink-0 w-8 h-8 hover:bg-red-500/10 transition-colors flex items-center justify-center">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            )}

            {/* HDR Toggle */}
            {viewMode === "create" && !isRegenerationMode && (
              <div className="flex items-center justify-between p-4 bg-foreground/5 border-2 border-foreground/10 hover:border-accent-magenta/30 transition-all">
                <div className="flex items-center gap-3">
                  <svg className="w-6 h-6 text-accent-magenta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  <div>
                    <p className="font-black text-sm text-foreground uppercase tracking-wide">HDR Mode (16-bit)</p>
                    <p className="text-xs text-foreground/60 mt-0.5">Professional quality with wide color gamut</p>
                  </div>
                </div>
                <button
                  onClick={() => setEnableHDR(!enableHDR)}
                  className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors border-2 ${
                    enableHDR ? "bg-accent-magenta border-accent-magenta" : "bg-foreground/20 border-foreground/20"
                  }`}
                >
                  <span className={`inline-block h-6 w-6 transform rounded-full bg-background transition-transform border-2 border-foreground/20 ${
                    enableHDR ? "translate-x-7" : "translate-x-1"
                  }`} />
                </button>
              </div>
            )}

            {/* Generate Button */}
            {viewMode === "create" && !isRegenerationMode && (
              <button
                onClick={generateEnvironment}
                disabled={generating || (mode === "simple" && !simpleDescription.trim())}
                className="w-full group relative overflow-hidden disabled:opacity-60 disabled:cursor-not-allowed border-2 border-transparent hover:border-accent-magenta/50 transition-all"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-accent-magenta via-accent-magenta/90 to-accent-magenta opacity-100 group-hover:opacity-90 transition-opacity"></div>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000"></div>
                <div className="relative px-8 py-6 flex items-center justify-center gap-4">
                  {generating ? (
                    <>
                      <svg className="animate-spin h-7 w-7 text-background" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span className="text-background font-black text-xl">Generating Environment...</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-7 h-7 text-background group-hover:rotate-90 transition-transform duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      <span className="text-background font-black text-xl">Generate Environment</span>
                      <svg className="w-6 h-6 text-background/80 group-hover:translate-x-2 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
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
                  <svg className="w-6 h-6 group-hover:rotate-90 transition-transform duration-300" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
                  {/* Left: Image */}
                  <div className="relative bg-gradient-to-br from-background to-foreground/5 p-8 flex items-center justify-center min-h-[500px] lg:min-h-[700px] border-r-2 border-foreground/10">
                    <div className="relative w-full max-w-lg">
                      <div className="absolute -inset-4 bg-accent-magenta/20 blur-2xl"></div>
                      <div className="relative aspect-video bg-background border-4 border-accent-magenta overflow-hidden shadow-2xl">
                        <Image src={generatedImage} alt="Generated environment" fill className="object-cover" />
                        <div className="absolute top-4 left-4 px-4 py-2 bg-accent-magenta text-background text-sm font-black shadow-2xl">GENERATED</div>
                      </div>
                    </div>
                  </div>

                  {/* Right: Details & Actions */}
                  <div className="p-8 lg:p-12 space-y-6 bg-background">
                    <div className="pb-4 border-b-2 border-foreground/10">
                      <h2 className="text-3xl font-black text-foreground">Your Environment</h2>
                    </div>

                    {/* Environment Name */}
                    <div>
                      <label className="text-sm font-black text-foreground uppercase mb-3 tracking-wider flex items-center gap-2">
                        <svg className="w-5 h-5 text-accent-magenta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Environment Name
                      </label>
                      <input
                        type="text"
                        value={mode === "simple" ? simpleEnvironmentName : proForm.name}
                        onChange={(e) => {
                          if (mode === "simple") {
                            setSimpleEnvironmentName(e.target.value);
                          } else {
                            setProForm({ ...proForm, name: e.target.value });
                          }
                        }}
                        placeholder="Enter environment name..."
                        className="w-full px-5 py-4 bg-foreground/5 border-2 border-foreground/10 text-foreground placeholder:text-foreground/40 focus:outline-none focus:border-accent-magenta transition-all font-bold text-xl"
                      />
                    </div>

                    {/* Options */}
                    <div className="space-y-3">
                      <label className="flex items-start gap-4 cursor-pointer group p-4 bg-foreground/5 border-2 border-foreground/10 hover:border-accent-magenta transition-all">
                        <input type="checkbox" checked={isInLibrary} onChange={(e) => setIsInLibrary(e.target.checked)} className="w-6 h-6 mt-0.5 accent-accent-magenta cursor-pointer" />
                        <div className="flex-1">
                          <span className="text-base font-bold text-foreground">Add to Library</span>
                          <p className="text-sm text-foreground/60">Save for reuse across projects</p>
                        </div>
                      </label>
                      <label className="flex items-start gap-4 cursor-pointer group p-4 bg-foreground/5 border-2 border-foreground/10 hover:border-accent-magenta transition-all">
                        <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} className="w-6 h-6 mt-0.5 accent-accent-magenta cursor-pointer" />
                        <div className="flex-1">
                          <span className="text-base font-bold text-foreground">Share Publicly</span>
                          <p className="text-sm text-foreground/60">Allow community to use this environment</p>
                        </div>
                      </label>
                    </div>

                    {/* Action Buttons */}
                    <div className="space-y-4 pt-2">
                      <button onClick={saveEnvironment} disabled={loading} className="group relative w-full overflow-hidden disabled:opacity-60 disabled:cursor-not-allowed">
                        <div className="absolute inset-0 bg-accent-magenta"></div>
                        <div className="relative px-8 py-5 flex items-center justify-center gap-3">
                          {loading ? (
                            <span className="text-background font-black text-lg">SAVING...</span>
                          ) : (
                            <>
                              <svg className="w-6 h-6 text-background" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                              <span className="text-background font-black text-lg">SAVE ENVIRONMENT</span>
                            </>
                          )}
                        </div>
                      </button>

                      <div className="grid grid-cols-2 gap-4">
                        <button
                          onClick={() => {
                            setShowPreviewModal(false);
                            setIsRegenerationMode(true);
                            setRegenerationTab("json");
                            setJsonEditorValue(JSON.stringify(generatedPrompt, null, 2));
                          }}
                          className="px-5 py-4 bg-background border-2 border-foreground/20 text-foreground font-bold hover:border-accent-magenta transition-all flex items-center justify-center gap-2"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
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
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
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

export default function EnvironmentCreationPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <EnvironmentCreationContent />
    </Suspense>
  );
}
