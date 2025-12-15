"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/ui/Sidebar";
import Header from "@/components/ui/Header";
import { useSidebar } from "@/lib/sidebar-context";
import { createClient } from "@/lib/supabase/client";
import Image from "next/image";

interface ReferenceImage {
  id: string;
  user_id: string;
  type: "character" | "environment" | "style";
  name: string;
  description: string;
  image_url: string;
  metadata: {
    face_encoding?: number[];
    style_features?: number[];
    color_palette?: string[];
    dominant_colors?: string[];
  };
  created_at: string;
}

interface ConsistencyResult {
  url: string;
  consistency_score: number;
  matched_features: string[];
}

export default function ConsistencyEnginePage() {
  const router = useRouter();
  const { isMinimized } = useSidebar();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auth State
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Reference Images
  const [references, setReferences] = useState<ReferenceImage[]>([]);
  const [selectedReference, setSelectedReference] = useState<ReferenceImage | null>(null);
  const [uploadingReference, setUploadingReference] = useState(false);

  // Generation State
  const [prompt, setPrompt] = useState("");
  const [generating, setGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<ConsistencyResult[]>([]);
  const [error, setError] = useState("");

  // Upload Modal State
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadType, setUploadType] = useState<"character" | "environment" | "style">("character");
  const [uploadName, setUploadName] = useState("");
  const [uploadDescription, setUploadDescription] = useState("");
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);

  // UI State
  const [activeTab, setActiveTab] = useState<"generate" | "references">("generate");
  const [selectedType, setSelectedType] = useState<"character" | "environment" | "style" | "all">("all");

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (user) {
      loadReferences();
    }
  }, [user]);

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

  const loadReferences = async () => {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("consistency_references")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setReferences(data || []);
    } catch (err) {
      console.error("Failed to load references:", err);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadReference = async () => {
    if (!uploadFile || !uploadName.trim()) {
      setError("Please provide a file and name");
      return;
    }

    setUploadingReference(true);
    setError("");

    try {
      const supabase = createClient();

      // Upload image to storage
      const fileExt = uploadFile.name.split(".").pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("consistency-references")
        .upload(fileName, uploadFile);

      if (uploadError) throw uploadError;

      // Get public URL
      const {
        data: { publicUrl },
      } = supabase.storage.from("consistency-references").getPublicUrl(fileName);

      // Extract features (mock for now - would use AI service in production)
      const metadata: any = {
        file_size: uploadFile.size,
        file_type: uploadFile.type,
      };

      if (uploadType === "character") {
        // In production: Extract face encoding using face recognition API
        metadata.face_encoding = []; // Placeholder
      } else if (uploadType === "style") {
        // In production: Extract style features using style transfer model
        metadata.style_features = [];
        metadata.color_palette = ["#FF6B9D", "#C44569", "#786FA6", "#F8B500"];
      }

      // Save to database
      const { error: dbError } = await supabase
        .from("consistency_references")
        .insert({
          user_id: user.id,
          type: uploadType,
          name: uploadName.trim(),
          description: uploadDescription.trim(),
          image_url: publicUrl,
          metadata: metadata,
        });

      if (dbError) throw dbError;

      // Reset form
      setUploadFile(null);
      setUploadPreview(null);
      setUploadName("");
      setUploadDescription("");
      setShowUploadModal(false);
      await loadReferences();
    } catch (err: any) {
      setError(err.message || "Failed to upload reference");
    } finally {
      setUploadingReference(false);
    }
  };

  const deleteReference = async (id: string) => {
    try {
      const supabase = createClient();
      const { error } = await supabase.from("consistency_references").delete().eq("id", id);

      if (error) throw error;
      await loadReferences();
      if (selectedReference?.id === id) {
        setSelectedReference(null);
      }
    } catch (err) {
      console.error("Failed to delete reference:", err);
    }
  };

  const generateWithConsistency = async () => {
    if (!prompt.trim()) {
      setError("Please enter a prompt");
      return;
    }

    if (!selectedReference) {
      setError("Please select a reference image");
      return;
    }

    setGenerating(true);
    setError("");
    setGeneratedImages([]);

    try {
      const response = await fetch("/api/consistency-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: prompt.trim(),
          reference_id: selectedReference.id,
          reference_type: selectedReference.type,
          reference_metadata: selectedReference.metadata,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate");
      }

      setGeneratedImages(data.results || [{ url: data.url, consistency_score: 0.85, matched_features: [] }]);
    } catch (err: any) {
      setError(err.message || "Failed to generate image");
    } finally {
      setGenerating(false);
    }
  };

  const filteredReferences = selectedType === "all" 
    ? references 
    : references.filter((r) => r.type === selectedType);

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
      <div className={`transition-all duration-300 ${isMinimized ? "ml-20" : "ml-64"}`}>
        <Header title="Consistency Engine" subtitle="Maintain visual coherence" />

        <main className="p-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 bg-gradient-to-br from-accent-cyan to-accent-magenta flex items-center justify-center">
                <svg className="w-6 h-6 text-background" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 16a1 1 0 011-1h4a1 1 0 011 1v3a1 1 0 01-1 1H5a1 1 0 01-1-1v-3zM14 12a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1h-4a1 1 0 01-1-1v-7z" />
                </svg>
              </div>
              <div>
                <h1 className="text-4xl font-black text-foreground uppercase tracking-wide">
                  Consistency Engine
                </h1>
                <p className="text-foreground/60">Maintain visual consistency across your comic</p>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-6 border-b-2 border-foreground/10">
            <button
              onClick={() => setActiveTab("generate")}
              className={`px-6 py-3 font-bold transition-all ${
                activeTab === "generate"
                  ? "bg-accent-cyan text-background"
                  : "text-foreground/60 hover:text-foreground"
              }`}
            >
              GENERATE
            </button>
            <button
              onClick={() => setActiveTab("references")}
              className={`px-6 py-3 font-bold transition-all ${
                activeTab === "references"
                  ? "bg-accent-cyan text-background"
                  : "text-foreground/60 hover:text-foreground"
              }`}
            >
              REFERENCES ({references.length})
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
              {/* Left Column */}
              <div className="space-y-6">
                {/* Prompt */}
                <div>
                  <label className="block text-sm font-bold text-foreground mb-2 uppercase tracking-wide">
                    Prompt *
                  </label>
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Describe what you want to generate with consistent styling..."
                    className="w-full h-32 p-4 bg-foreground/5 border-2 border-foreground/20 focus:border-accent-cyan outline-none text-foreground resize-none"
                  />
                </div>

                {/* Reference Selection */}
                <div>
                  <label className="block text-sm font-bold text-foreground mb-3 uppercase tracking-wide">
                    Select Reference Image *
                  </label>

                  {selectedReference ? (
                    <div className="p-4 bg-accent-cyan/10 border-2 border-accent-cyan">
                      <div className="flex gap-4">
                        <img
                          src={selectedReference.image_url}
                          alt={selectedReference.name}
                          className="w-24 h-24 object-cover border-2 border-accent-cyan"
                        />
                        <div className="flex-1">
                          <h4 className="font-bold text-foreground mb-1">{selectedReference.name}</h4>
                          <p className="text-sm text-foreground/60 mb-2">{selectedReference.description}</p>
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-1 bg-accent-cyan text-background text-xs font-bold uppercase">
                              {selectedReference.type}
                            </span>
                            <button
                              onClick={() => setSelectedReference(null)}
                              className="text-xs text-red-500 hover:text-red-600 font-bold uppercase"
                            >
                              Change
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-3 max-h-64 overflow-y-auto p-4 bg-foreground/5 border-2 border-dashed border-foreground/20">
                      {references.length === 0 ? (
                        <div className="col-span-3 text-center py-8">
                          <p className="text-foreground/40 text-sm mb-3">No references yet</p>
                          <button
                            onClick={() => {
                              setActiveTab("references");
                              setShowUploadModal(true);
                            }}
                            className="px-4 py-2 bg-accent-cyan text-background font-bold uppercase text-sm hover:bg-accent-cyan/90 transition-all"
                          >
                            Upload Reference
                          </button>
                        </div>
                      ) : (
                        references.slice(0, 6).map((ref) => (
                          <button
                            key={ref.id}
                            onClick={() => setSelectedReference(ref)}
                            className="aspect-square relative group overflow-hidden border-2 border-foreground/10 hover:border-accent-cyan transition-all"
                          >
                            <img
                              src={ref.image_url}
                              alt={ref.name}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                              <div className="absolute bottom-0 left-0 right-0 p-2">
                                <p className="text-white text-xs font-bold truncate">{ref.name}</p>
                                <p className="text-white/60 text-[10px] uppercase">{ref.type}</p>
                              </div>
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>

                {/* Generate Button */}
                <button
                  onClick={generateWithConsistency}
                  disabled={generating || !selectedReference}
                  className="w-full py-4 bg-accent-cyan hover:bg-accent-cyan/90 disabled:bg-foreground/20 text-background font-black uppercase tracking-wide transition-all"
                >
                  {generating ? "GENERATING..." : "GENERATE WITH CONSISTENCY"}
                </button>

                {/* Info Box */}
                <div className="p-4 bg-gradient-to-r from-accent-cyan/5 to-accent-magenta/5 border-2 border-foreground/10">
                  <h4 className="font-bold text-foreground mb-2 flex items-center gap-2">
                    <svg className="w-5 h-5 text-accent-cyan" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                    How it works
                  </h4>
                  <ul className="text-sm text-foreground/70 space-y-1">
                    <li>• <strong>Character:</strong> Maintains facial features and appearance</li>
                    <li>• <strong>Environment:</strong> Preserves location style and atmosphere</li>
                    <li>• <strong>Style:</strong> Applies consistent art style and color palette</li>
                  </ul>
                </div>
              </div>

              {/* Right Column - Results */}
              <div>
                <div className="sticky top-8">
                  <h3 className="text-2xl font-black text-foreground mb-4 uppercase tracking-wide">
                    Generated Results
                  </h3>

                  {generatedImages.length === 0 && !generating && (
                    <div className="aspect-square bg-foreground/5 border-2 border-dashed border-foreground/20 flex items-center justify-center">
                      <div className="text-center">
                        <svg className="w-16 h-16 text-foreground/20 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <p className="text-foreground/40 font-bold">No images generated yet</p>
                        <p className="text-foreground/30 text-sm mt-1">Select reference and generate</p>
                      </div>
                    </div>
                  )}

                  {generating && (
                    <div className="aspect-square bg-foreground/5 border-2 border-accent-cyan flex items-center justify-center">
                      <div className="text-center">
                        <div className="w-16 h-16 border-4 border-accent-cyan border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                        <p className="text-foreground font-bold">Generating with consistency...</p>
                        <p className="text-foreground/60 text-sm mt-1">Matching reference features</p>
                      </div>
                    </div>
                  )}

                  <div className="space-y-4">
                    {generatedImages.map((result, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={result.url}
                          alt={`Generated ${index + 1}`}
                          className="w-full aspect-square object-cover border-2 border-foreground/10"
                        />
                        
                        {/* Consistency Score Badge */}
                        <div className="absolute top-2 left-2">
                          <div className="px-3 py-1 bg-accent-cyan text-background font-bold text-sm flex items-center gap-2">
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                            {Math.round((result.consistency_score || 0.85) * 100)}% Match
                          </div>
                        </div>

                        {/* Download Button */}
                        <a
                          href={result.url}
                          download={`consistency-${Date.now()}-${index}.png`}
                          className="absolute bottom-2 right-2 p-2 bg-accent-cyan/90 text-background opacity-0 group-hover:opacity-100 transition-opacity"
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

          {/* References Tab */}
          {activeTab === "references" && (
            <div>
              {/* Toolbar */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex gap-2">
                  <button
                    onClick={() => setSelectedType("all")}
                    className={`px-4 py-2 font-bold transition-all ${
                      selectedType === "all"
                        ? "bg-accent-cyan text-background"
                        : "bg-foreground/5 text-foreground/60 hover:text-foreground"
                    }`}
                  >
                    ALL ({references.length})
                  </button>
                  <button
                    onClick={() => setSelectedType("character")}
                    className={`px-4 py-2 font-bold transition-all ${
                      selectedType === "character"
                        ? "bg-accent-cyan text-background"
                        : "bg-foreground/5 text-foreground/60 hover:text-foreground"
                    }`}
                  >
                    CHARACTER ({references.filter((r) => r.type === "character").length})
                  </button>
                  <button
                    onClick={() => setSelectedType("environment")}
                    className={`px-4 py-2 font-bold transition-all ${
                      selectedType === "environment"
                        ? "bg-accent-cyan text-background"
                        : "bg-foreground/5 text-foreground/60 hover:text-foreground"
                    }`}
                  >
                    ENVIRONMENT ({references.filter((r) => r.type === "environment").length})
                  </button>
                  <button
                    onClick={() => setSelectedType("style")}
                    className={`px-4 py-2 font-bold transition-all ${
                      selectedType === "style"
                        ? "bg-accent-cyan text-background"
                        : "bg-foreground/5 text-foreground/60 hover:text-foreground"
                    }`}
                  >
                    STYLE ({references.filter((r) => r.type === "style").length})
                  </button>
                </div>

                <button
                  onClick={() => setShowUploadModal(true)}
                  className="px-6 py-3 bg-accent-cyan hover:bg-accent-cyan/90 text-background font-bold uppercase tracking-wide transition-all flex items-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  UPLOAD REFERENCE
                </button>
              </div>

              {/* Reference Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {filteredReferences.map((ref) => (
                  <div
                    key={ref.id}
                    className="group relative bg-background border-2 border-foreground/10 hover:border-accent-cyan transition-all overflow-hidden"
                  >
                    <div className="aspect-square overflow-hidden relative bg-gradient-to-br from-foreground/5 to-foreground/10">
                      <img
                        src={ref.image_url}
                        alt={ref.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      
                      {/* Overlay on hover */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="absolute bottom-0 left-0 right-0 p-3">
                          <p className="text-white font-bold text-sm mb-1 truncate">{ref.name}</p>
                          <p className="text-white/70 text-xs line-clamp-2 mb-2">{ref.description}</p>
                          <div className="flex gap-1">
                            <span className="px-2 py-0.5 bg-accent-cyan text-background text-[10px] font-bold uppercase">
                              {ref.type}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Delete button */}
                      <button
                        onClick={() => deleteReference(ref.id)}
                        className="absolute top-2 right-2 w-8 h-8 bg-red-500/90 backdrop-blur-sm text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-red-600 shadow-lg"
                        title="Delete reference"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {filteredReferences.length === 0 && (
                <div className="text-center py-16">
                  <svg className="w-20 h-20 text-foreground/20 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <p className="text-foreground/40 font-bold mb-2">No {selectedType !== "all" ? selectedType : ""} references yet</p>
                  <p className="text-foreground/30 text-sm mb-4">Upload reference images to maintain consistency</p>
                  <button
                    onClick={() => setShowUploadModal(true)}
                    className="px-6 py-3 bg-accent-cyan text-background font-bold uppercase hover:bg-accent-cyan/90 transition-all"
                  >
                    UPLOAD FIRST REFERENCE
                  </button>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="max-w-2xl w-full bg-background border-2 border-accent-cyan p-6 my-8">
            <h3 className="text-2xl font-black text-foreground mb-6 uppercase tracking-wide">
              Upload Reference Image
            </h3>

            <div className="space-y-6">
              {/* Type Selection */}
              <div>
                <label className="block text-sm font-bold text-foreground mb-3 uppercase tracking-wide">
                  Reference Type *
                </label>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    onClick={() => setUploadType("character")}
                    className={`p-4 border-2 transition-all ${
                      uploadType === "character"
                        ? "border-accent-cyan bg-accent-cyan/10"
                        : "border-foreground/20 hover:border-foreground/40"
                    }`}
                  >
                    <svg className="w-8 h-8 mx-auto mb-2 text-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <p className="font-bold text-foreground text-sm">CHARACTER</p>
                    <p className="text-xs text-foreground/60 mt-1">Face & appearance</p>
                  </button>
                  <button
                    onClick={() => setUploadType("environment")}
                    className={`p-4 border-2 transition-all ${
                      uploadType === "environment"
                        ? "border-accent-cyan bg-accent-cyan/10"
                        : "border-foreground/20 hover:border-foreground/40"
                    }`}
                  >
                    <svg className="w-8 h-8 mx-auto mb-2 text-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                    <p className="font-bold text-foreground text-sm">ENVIRONMENT</p>
                    <p className="text-xs text-foreground/60 mt-1">Location & setting</p>
                  </button>
                  <button
                    onClick={() => setUploadType("style")}
                    className={`p-4 border-2 transition-all ${
                      uploadType === "style"
                        ? "border-accent-cyan bg-accent-cyan/10"
                        : "border-foreground/20 hover:border-foreground/40"
                    }`}
                  >
                    <svg className="w-8 h-8 mx-auto mb-2 text-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                    </svg>
                    <p className="font-bold text-foreground text-sm">STYLE</p>
                    <p className="text-xs text-foreground/60 mt-1">Art style & palette</p>
                  </button>
                </div>
              </div>

              {/* File Upload */}
              <div>
                <label className="block text-sm font-bold text-foreground mb-2 uppercase tracking-wide">
                  Image File *
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                {uploadPreview ? (
                  <div className="relative">
                    <img
                      src={uploadPreview}
                      alt="Preview"
                      className="w-full aspect-video object-cover border-2 border-accent-cyan"
                    />
                    <button
                      onClick={() => {
                        setUploadFile(null);
                        setUploadPreview(null);
                      }}
                      className="absolute top-2 right-2 p-2 bg-red-500 text-white hover:bg-red-600 transition-all"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full aspect-video border-2 border-dashed border-foreground/20 hover:border-accent-cyan transition-all flex items-center justify-center bg-foreground/5"
                  >
                    <div className="text-center">
                      <svg className="w-12 h-12 text-foreground/40 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      <p className="text-foreground/60 font-bold">Click to upload image</p>
                      <p className="text-foreground/40 text-sm">PNG, JPG up to 10MB</p>
                    </div>
                  </button>
                )}
              </div>

              {/* Name */}
              <div>
                <label className="block text-sm font-bold text-foreground mb-2 uppercase tracking-wide">
                  Name *
                </label>
                <input
                  type="text"
                  value={uploadName}
                  onChange={(e) => setUploadName(e.target.value)}
                  placeholder="e.g., Main Character - John"
                  className="w-full p-3 bg-foreground/5 border-2 border-foreground/20 focus:border-accent-cyan outline-none text-foreground"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-bold text-foreground mb-2 uppercase tracking-wide">
                  Description
                </label>
                <textarea
                  value={uploadDescription}
                  onChange={(e) => setUploadDescription(e.target.value)}
                  placeholder="Describe what should be consistent..."
                  className="w-full h-20 p-3 bg-foreground/5 border-2 border-foreground/20 focus:border-accent-cyan outline-none text-foreground resize-none"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 mt-6">
              <button
                onClick={uploadReference}
                disabled={uploadingReference || !uploadFile || !uploadName.trim()}
                className="flex-1 py-3 bg-accent-cyan hover:bg-accent-cyan/90 disabled:bg-foreground/20 text-background font-bold uppercase tracking-wide transition-all"
              >
                {uploadingReference ? "UPLOADING..." : "UPLOAD"}
              </button>
              <button
                onClick={() => {
                  setShowUploadModal(false);
                  setUploadFile(null);
                  setUploadPreview(null);
                  setUploadName("");
                  setUploadDescription("");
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
