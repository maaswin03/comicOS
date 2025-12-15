"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/ui/Sidebar";
import Header from "@/components/ui/Header";
import { useSidebar } from "@/lib/sidebar-context";
import { createClient } from "@/lib/supabase/client";

interface AdvancedParams {
  seed: string;
  num_results: number;
  steps: number;
  guidance_scale: number;
  strength: number;
  scheduler: string;
  negative_prompt: string;
  enable_hdr: boolean;
  output_format: string;
  color_space: string;
}

interface SavedPreset {
  id: string;
  name: string;
  description: string;
  params: AdvancedParams;
  created_at: string;
}

export default function StudioPage() {
  const router = useRouter();
  const { isMinimized } = useSidebar();

  // Auth & User State
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Generation State
  const [prompt, setPrompt] = useState("");
  const [generating, setGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [error, setError] = useState("");

  // Advanced Parameters
  const [params, setParams] = useState<AdvancedParams>({
    seed: "",
    num_results: 1,
    steps: 50,
    guidance_scale: 7.5,
    strength: 0.8,
    scheduler: "DPMSolverMultistep",
    negative_prompt: "",
    enable_hdr: false,
    output_format: "png",
    color_space: "srgb",
  });

  // Presets State
  const [presets, setPresets] = useState<SavedPreset[]>([]);
  const [showPresetModal, setShowPresetModal] = useState(false);
  const [newPresetName, setNewPresetName] = useState("");
  const [newPresetDesc, setNewPresetDesc] = useState("");
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);

  // UI State
  const [activeTab, setActiveTab] = useState<"generate" | "presets">("generate");
  const [showAdvanced, setShowAdvanced] = useState(true);

  useEffect(() => {
    checkAuth();
    loadPresets();
  }, []);

  const checkAuth = async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/");
      return;
    }

    setUser(user);
    setLoading(false);
  };

  const loadPresets = async () => {
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      const { data, error } = await supabase
        .from("studio_presets")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setPresets(data || []);
    } catch (err) {
      console.error("Failed to load presets:", err);
    }
  };

  const generateImage = async () => {
    if (!prompt.trim()) {
      setError("Please enter a prompt");
      return;
    }

    setGenerating(true);
    setError("");
    setGeneratedImages([]);

    try {
      const requestBody: any = {
        prompt: prompt.trim(),
        enableHDR: params.enable_hdr,
      };

      // Add advanced parameters if set
      if (params.seed) requestBody.seed = parseInt(params.seed);
      if (params.num_results > 1) requestBody.num_results = params.num_results;
      if (params.steps !== 50) requestBody.steps = params.steps;
      if (params.guidance_scale !== 7.5) requestBody.guidance_scale = params.guidance_scale;
      if (params.strength !== 0.8) requestBody.strength = params.strength;
      if (params.scheduler !== "DPMSolverMultistep") requestBody.scheduler = params.scheduler;
      if (params.negative_prompt) requestBody.negative_prompt = params.negative_prompt;

      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate image");
      }

      // Handle single or multiple results
      const images = Array.isArray(data.urls) ? data.urls : [data.url || data.image_url];
      setGeneratedImages(images);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to generate image");
    } finally {
      setGenerating(false);
    }
  };

  const savePreset = async () => {
    if (!newPresetName.trim()) {
      setError("Please enter a preset name");
      return;
    }

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) throw new Error("Please sign in");

      const { error } = await supabase.from("studio_presets").insert({
        user_id: user.id,
        name: newPresetName.trim(),
        description: newPresetDesc.trim(),
        params: params,
      });

      if (error) throw error;

      setNewPresetName("");
      setNewPresetDesc("");
      setShowPresetModal(false);
      await loadPresets();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save preset");
    }
  };

  const loadPreset = (preset: SavedPreset) => {
    setParams(preset.params);
    setSelectedPreset(preset.id);
    setActiveTab("generate");
  };

  const deletePreset = async (id: string) => {
    try {
      const supabase = createClient();
      const { error } = await supabase.from("studio_presets").delete().eq("id", id);

      if (error) throw error;
      await loadPresets();
    } catch (err) {
      console.error("Failed to delete preset:", err);
    }
  };

  const randomizeSeed = () => {
    setParams({ ...params, seed: Math.floor(Math.random() * 1000000).toString() });
  };

  const resetParams = () => {
    setParams({
      seed: "",
      num_results: 1,
      steps: 50,
      guidance_scale: 7.5,
      strength: 0.8,
      scheduler: "DPMSolverMultistep",
      negative_prompt: "",
      enable_hdr: false,
      output_format: "png",
      color_space: "srgb",
    });
    setSelectedPreset(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-foreground text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div
        className={`transition-all duration-300 ${
          isMinimized ? "ml-20" : "ml-64"
        }`}
      >
        <Header title="FIBO Studio" subtitle="Professional parameter control" />

        <main className="p-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 bg-gradient-to-br from-accent-magenta to-accent-cyan flex items-center justify-center">
                <svg className="w-6 h-6 text-background" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <div>
                <h1 className="text-4xl font-black text-foreground uppercase tracking-wide">
                  FIBO Studio
                </h1>
                <p className="text-foreground/60">Advanced parameter control for professional results</p>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-6 border-b-2 border-foreground/10">
            <button
              onClick={() => setActiveTab("generate")}
              className={`px-6 py-3 font-bold transition-all ${
                activeTab === "generate"
                  ? "bg-accent-magenta text-background"
                  : "text-foreground/60 hover:text-foreground"
              }`}
            >
              GENERATE
            </button>
            <button
              onClick={() => setActiveTab("presets")}
              className={`px-6 py-3 font-bold transition-all ${
                activeTab === "presets"
                  ? "bg-accent-magenta text-background"
                  : "text-foreground/60 hover:text-foreground"
              }`}
            >
              PRESETS ({presets.length})
            </button>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border-2 border-red-500 text-red-500">
              {error}
            </div>
          )}

          {/* Generate Tab */}
          {activeTab === "generate" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column - Parameters */}
              <div className="space-y-6">
                {/* Prompt */}
                <div>
                  <label className="block text-sm font-bold text-foreground mb-2 uppercase tracking-wide">
                    Prompt *
                  </label>
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Describe what you want to generate..."
                    className="w-full h-32 p-4 bg-foreground/5 border-2 border-foreground/20 focus:border-accent-magenta outline-none text-foreground resize-none"
                  />
                </div>

                {/* Quick Actions */}
                <div className="flex gap-3">
                  <button
                    onClick={generateImage}
                    disabled={generating}
                    className="flex-1 py-4 bg-accent-magenta hover:bg-accent-magenta/90 disabled:bg-foreground/20 text-background font-black uppercase tracking-wide transition-all"
                  >
                    {generating ? "GENERATING..." : "GENERATE"}
                  </button>
                  <button
                    onClick={() => setShowPresetModal(true)}
                    className="px-6 py-4 border-2 border-accent-cyan text-accent-cyan hover:bg-accent-cyan hover:text-background font-bold uppercase transition-all"
                  >
                    SAVE PRESET
                  </button>
                </div>

                {/* Advanced Parameters Toggle */}
                <button
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="w-full py-3 bg-foreground/5 border-2 border-foreground/10 hover:border-accent-magenta text-foreground font-bold uppercase tracking-wide transition-all flex items-center justify-between px-4"
                >
                  <span>Advanced Parameters</span>
                  <svg
                    className={`w-5 h-5 transition-transform ${showAdvanced ? "rotate-180" : ""}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* Advanced Parameters */}
                {showAdvanced && (
                  <div className="p-6 bg-foreground/5 border-2 border-foreground/10 space-y-6">
                    {/* Seed */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-sm font-bold text-foreground uppercase tracking-wide">
                          Seed (Reproducibility)
                        </label>
                        <button
                          onClick={randomizeSeed}
                          className="px-3 py-1 bg-accent-cyan/20 text-accent-cyan text-xs font-bold uppercase hover:bg-accent-cyan hover:text-background transition-all"
                        >
                          RANDOM
                        </button>
                      </div>
                      <input
                        type="text"
                        value={params.seed}
                        onChange={(e) => setParams({ ...params, seed: e.target.value.replace(/\D/g, "") })}
                        placeholder="Leave empty for random"
                        className="w-full p-3 bg-background border-2 border-foreground/20 focus:border-accent-cyan outline-none text-foreground"
                      />
                      <p className="text-xs text-foreground/60 mt-1">Use same seed to reproduce exact results</p>
                    </div>

                    {/* Number of Results */}
                    <div>
                      <label className="block text-sm font-bold text-foreground mb-2 uppercase tracking-wide">
                        Number of Results: {params.num_results}
                      </label>
                      <input
                        type="range"
                        min="1"
                        max="4"
                        value={params.num_results}
                        onChange={(e) => setParams({ ...params, num_results: parseInt(e.target.value) })}
                        className="w-full"
                      />
                      <p className="text-xs text-foreground/60 mt-1">Generate multiple variations at once</p>
                    </div>

                    {/* Steps */}
                    <div>
                      <label className="block text-sm font-bold text-foreground mb-2 uppercase tracking-wide">
                        Steps: {params.steps}
                      </label>
                      <input
                        type="range"
                        min="20"
                        max="100"
                        value={params.steps}
                        onChange={(e) => setParams({ ...params, steps: parseInt(e.target.value) })}
                        className="w-full"
                      />
                      <p className="text-xs text-foreground/60 mt-1">Higher = better quality but slower (50 recommended)</p>
                    </div>

                    {/* Guidance Scale */}
                    <div>
                      <label className="block text-sm font-bold text-foreground mb-2 uppercase tracking-wide">
                        Guidance Scale: {params.guidance_scale}
                      </label>
                      <input
                        type="range"
                        min="1"
                        max="20"
                        step="0.5"
                        value={params.guidance_scale}
                        onChange={(e) => setParams({ ...params, guidance_scale: parseFloat(e.target.value) })}
                        className="w-full"
                      />
                      <p className="text-xs text-foreground/60 mt-1">How closely to follow prompt (7-8 recommended)</p>
                    </div>

                    {/* Strength */}
                    <div>
                      <label className="block text-sm font-bold text-foreground mb-2 uppercase tracking-wide">
                        Strength: {params.strength}
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={params.strength}
                        onChange={(e) => setParams({ ...params, strength: parseFloat(e.target.value) })}
                        className="w-full"
                      />
                      <p className="text-xs text-foreground/60 mt-1">Transformation intensity (0.7-0.9 recommended)</p>
                    </div>

                    {/* Scheduler */}
                    <div>
                      <label className="block text-sm font-bold text-foreground mb-2 uppercase tracking-wide">
                        Scheduler
                      </label>
                      <select
                        value={params.scheduler}
                        onChange={(e) => setParams({ ...params, scheduler: e.target.value })}
                        className="w-full p-3 bg-background border-2 border-foreground/20 focus:border-accent-cyan outline-none text-foreground"
                      >
                        <option value="DPMSolverMultistep">DPM Solver Multistep (Fast)</option>
                        <option value="DDIM">DDIM (Balanced)</option>
                        <option value="PNDM">PNDM (Quality)</option>
                        <option value="EulerAncestral">Euler Ancestral</option>
                        <option value="UniPC">UniPC (Fast)</option>
                      </select>
                      <p className="text-xs text-foreground/60 mt-1">Algorithm for generating images</p>
                    </div>

                    {/* Negative Prompt */}
                    <div>
                      <label className="block text-sm font-bold text-foreground mb-2 uppercase tracking-wide">
                        Negative Prompt
                      </label>
                      <textarea
                        value={params.negative_prompt}
                        onChange={(e) => setParams({ ...params, negative_prompt: e.target.value })}
                        placeholder="What to avoid in the image..."
                        className="w-full h-20 p-3 bg-background border-2 border-foreground/20 focus:border-accent-cyan outline-none text-foreground resize-none"
                      />
                      <p className="text-xs text-foreground/60 mt-1">Specify what you don't want</p>
                    </div>

                    {/* HDR Toggle */}
                    <div className="p-4 border-2 border-accent-magenta/20 bg-gradient-to-r from-accent-magenta/5 to-accent-cyan/5">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <svg className="w-5 h-5 text-accent-magenta" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1h4v1a2 2 0 11-4 0zM12 14c.015-.34.208-.646.477-.859a4 4 0 10-4.954 0c.27.213.462.519.476.859h4.002z" />
                            </svg>
                            <span className="font-bold text-foreground uppercase text-sm">HDR Rendering</span>
                          </div>
                          <p className="text-xs text-foreground/60">16-bit Rec.2020 color space</p>
                        </div>
                        <button
                          onClick={() => setParams({ ...params, enable_hdr: !params.enable_hdr })}
                          className={`relative w-14 h-8 rounded-full transition-all ${
                            params.enable_hdr ? 'bg-accent-magenta' : 'bg-foreground/20'
                          }`}
                        >
                          <div
                            className={`absolute top-1 left-1 w-6 h-6 bg-background rounded-full transition-transform ${
                              params.enable_hdr ? 'translate-x-6' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    {/* Reset Button */}
                    <button
                      onClick={resetParams}
                      className="w-full py-3 border-2 border-foreground/20 text-foreground/60 hover:border-red-500 hover:text-red-500 font-bold uppercase transition-all"
                    >
                      RESET TO DEFAULTS
                    </button>
                  </div>
                )}

                {/* Current Preset Indicator */}
                {selectedPreset && (
                  <div className="p-4 bg-accent-cyan/10 border-2 border-accent-cyan">
                    <p className="text-sm font-bold text-accent-cyan">
                      Using preset: {presets.find((p) => p.id === selectedPreset)?.name}
                    </p>
                  </div>
                )}
              </div>

              {/* Right Column - Results */}
              <div>
                <div className="sticky top-8">
                  <h3 className="text-2xl font-black text-foreground mb-4 uppercase tracking-wide">
                    Generated Images
                  </h3>

                  {generatedImages.length === 0 && !generating && (
                    <div className="aspect-square bg-foreground/5 border-2 border-dashed border-foreground/20 flex items-center justify-center">
                      <div className="text-center">
                        <svg className="w-16 h-16 text-foreground/20 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <p className="text-foreground/40 font-bold">No images generated yet</p>
                        <p className="text-foreground/30 text-sm mt-1">Configure parameters and click Generate</p>
                      </div>
                    </div>
                  )}

                  {generating && (
                    <div className="aspect-square bg-foreground/5 border-2 border-accent-magenta flex items-center justify-center">
                      <div className="text-center">
                        <div className="w-16 h-16 border-4 border-accent-magenta border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                        <p className="text-foreground font-bold">Generating...</p>
                      </div>
                    </div>
                  )}

                  <div className={`grid ${generatedImages.length > 1 ? 'grid-cols-2' : 'grid-cols-1'} gap-4`}>
                    {generatedImages.map((url, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={url}
                          alt={`Generated ${index + 1}`}
                          className="w-full aspect-square object-cover border-2 border-foreground/10"
                        />
                        {params.enable_hdr && (
                          <div className="absolute top-2 left-2">
                            <div className="px-2 py-1 bg-gradient-to-r from-accent-magenta to-accent-cyan text-background text-xs font-bold flex items-center gap-1">
                              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1h4v1a2 2 0 11-4 0zM12 14c.015-.34.208-.646.477-.859a4 4 0 10-4.954 0c.27.213.462.519.476.859h4.002z" />
                              </svg>
                              HDR 16-bit
                            </div>
                          </div>
                        )}
                        <a
                          href={url}
                          download={`studio-${Date.now()}-${index}.png`}
                          className="absolute bottom-2 right-2 p-2 bg-accent-magenta/90 text-background opacity-0 group-hover:opacity-100 transition-opacity"
                          title="Download"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                          </svg>
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Presets Tab */}
          {activeTab === "presets" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {presets.map((preset) => (
                <div
                  key={preset.id}
                  className="p-6 bg-foreground/5 border-2 border-foreground/10 hover:border-accent-magenta transition-all group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-black text-foreground mb-1">{preset.name}</h3>
                      <p className="text-sm text-foreground/60 line-clamp-2">{preset.description}</p>
                    </div>
                    <button
                      onClick={() => deletePreset(preset.id)}
                      className="p-2 text-foreground/40 hover:text-red-500 transition-colors"
                      title="Delete preset"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>

                  <div className="space-y-2 mb-4 text-sm">
                    <div className="flex justify-between text-foreground/60">
                      <span>Steps:</span>
                      <span className="font-bold text-foreground">{preset.params.steps}</span>
                    </div>
                    <div className="flex justify-between text-foreground/60">
                      <span>Guidance:</span>
                      <span className="font-bold text-foreground">{preset.params.guidance_scale}</span>
                    </div>
                    <div className="flex justify-between text-foreground/60">
                      <span>Scheduler:</span>
                      <span className="font-bold text-foreground">{preset.params.scheduler}</span>
                    </div>
                    {preset.params.enable_hdr && (
                      <div className="flex items-center gap-2 text-accent-magenta">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1h4v1a2 2 0 11-4 0zM12 14c.015-.34.208-.646.477-.859a4 4 0 10-4.954 0c.27.213.462.519.476.859h4.002z" />
                        </svg>
                        <span className="font-bold text-sm">HDR Enabled</span>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => loadPreset(preset)}
                    className="w-full py-3 bg-accent-magenta hover:bg-accent-magenta/90 text-background font-bold uppercase tracking-wide transition-all"
                  >
                    LOAD PRESET
                  </button>
                </div>
              ))}

              {presets.length === 0 && (
                <div className="col-span-full text-center py-16">
                  <svg className="w-20 h-20 text-foreground/20 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                  </svg>
                  <p className="text-foreground/40 font-bold mb-2">No saved presets yet</p>
                  <p className="text-foreground/30 text-sm">Configure parameters and save your first preset</p>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Save Preset Modal */}
      {showPresetModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-background border-2 border-accent-magenta p-6">
            <h3 className="text-2xl font-black text-foreground mb-6 uppercase tracking-wide">Save Preset</h3>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-bold text-foreground mb-2 uppercase tracking-wide">
                  Preset Name *
                </label>
                <input
                  type="text"
                  value={newPresetName}
                  onChange={(e) => setNewPresetName(e.target.value)}
                  placeholder="e.g., High Quality Comic Style"
                  className="w-full p-3 bg-foreground/5 border-2 border-foreground/20 focus:border-accent-magenta outline-none text-foreground"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-foreground mb-2 uppercase tracking-wide">
                  Description
                </label>
                <textarea
                  value={newPresetDesc}
                  onChange={(e) => setNewPresetDesc(e.target.value)}
                  placeholder="What is this preset for?"
                  className="w-full h-20 p-3 bg-foreground/5 border-2 border-foreground/20 focus:border-accent-magenta outline-none text-foreground resize-none"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={savePreset}
                className="flex-1 py-3 bg-accent-magenta hover:bg-accent-magenta/90 text-background font-bold uppercase tracking-wide transition-all"
              >
                SAVE
              </button>
              <button
                onClick={() => {
                  setShowPresetModal(false);
                  setNewPresetName("");
                  setNewPresetDesc("");
                }}
                className="flex-1 py-3 border-2 border-foreground/20 text-foreground hover:border-red-500 hover:text-red-500 font-bold uppercase tracking-wide transition-all"
              >
                CANCEL
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
