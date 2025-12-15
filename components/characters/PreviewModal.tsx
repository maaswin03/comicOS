"use client";

import Image from "next/image";
import { CreationMode } from "./types";
import HDRBadge from "@/components/ui/HDRBadge";

interface PreviewModalProps {
  showPreviewModal: boolean;
  setShowPreviewModal: (show: boolean) => void;
  generatedImage: string | null;
  mode: CreationMode;
  simpleDescription: string;
  proFormName: string;
  setProFormName: (name: string) => void;
  simpleCharacterName?: string;
  setSimpleCharacterName?: (name: string) => void;
  isInLibrary: boolean;
  setIsInLibrary: (value: boolean) => void;
  isPublic: boolean;
  setIsPublic: (value: boolean) => void;
  loading: boolean;
  saveCharacter: () => Promise<void>;
  onRegenerate: () => void;
  setGeneratedImage: (image: string | null) => void;
  setGeneratedPrompt: (prompt: Record<string, unknown> | null) => void;
  enableHDR?: boolean;
}

export function PreviewModal({
  showPreviewModal,
  setShowPreviewModal,
  generatedImage,
  mode,
  simpleDescription,
  proFormName,
  setProFormName,
  simpleCharacterName = "",
  setSimpleCharacterName,
  isInLibrary,
  setIsInLibrary,
  isPublic,
  setIsPublic,
  loading,
  saveCharacter,
  onRegenerate,
  setGeneratedImage,
  setGeneratedPrompt,
  enableHDR = false,
}: PreviewModalProps) {
  if (!showPreviewModal || !generatedImage) return null;

  // Get display name based on mode
  const displayName = mode === "simple" 
    ? (simpleCharacterName || simpleDescription.split(",")[0].substring(0, 50))
    : proFormName;

  const handleNameChange = (value: string) => {
    if (mode === "simple" && setSimpleCharacterName) {
      setSimpleCharacterName(value);
    } else if (mode === "pro") {
      setProFormName(value);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      {/* Modal Container */}
      <div className="relative w-full max-w-6xl max-h-[90vh] overflow-y-auto bg-background border-4 border-accent-magenta shadow-2xl">
        {/* Close Button */}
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

        {/* Modal Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
          {/* Left: Image */}
          <div className="relative bg-linear-to-br from-background to-foreground/5 p-8 flex items-center justify-center min-h-[500px] lg:min-h-[700px] border-r-2 border-foreground/10">
            <div className="relative w-full max-w-lg">
              <div className="absolute -inset-4 bg-accent-magenta/20 blur-2xl"></div>
              <div className="relative aspect-square bg-background border-4 border-accent-magenta overflow-hidden shadow-2xl">
                <Image
                  src={generatedImage}
                  alt="Generated character"
                  fill
                  className="object-cover"
                />
                <div className="absolute top-4 left-4 flex flex-col gap-2">
                  <div className="px-4 py-2 bg-accent-magenta text-background text-sm font-black shadow-2xl flex items-center gap-2">
                    <svg
                      className="w-4 h-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    GENERATED
                  </div>
                  <HDRBadge isHDR={enableHDR} colorDepth={enableHDR ? '16-bit' : undefined} size="md" />
                </div>
              </div>
            </div>
          </div>

          {/* Right: Details & Actions */}
          <div className="p-8 lg:p-12 space-y-6 bg-background">
            {/* Header */}
            <div className="pb-4 border-b-2 border-foreground/10">
              <h2 className="text-3xl font-black text-foreground">
                Your Character
              </h2>
            </div>

            {/* Character Name */}
            <div>
              <label className="text-sm font-black text-foreground uppercase mb-3 tracking-wider flex items-center gap-2">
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
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                Character Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Enter character name..."
                className="w-full px-5 py-4 bg-foreground/5 border-2 border-foreground/10 text-foreground placeholder:text-foreground/40 focus:outline-none focus:border-accent-magenta focus:shadow-lg focus:shadow-accent-magenta/20 transition-all font-bold text-xl"
              />
            </div>

            {/* Options */}
            <div className="space-y-3">
              <p className="text-sm font-black text-foreground uppercase tracking-wider flex items-center gap-2">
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
                    d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
                  />
                </svg>
                Options
              </p>
              <label className="flex items-start gap-4 cursor-pointer group p-4 bg-foreground/5 border-2 border-foreground/10 hover:border-accent-magenta hover:bg-accent-magenta/5 transition-all">
                <input
                  type="checkbox"
                  checked={isInLibrary}
                  onChange={(e) => setIsInLibrary(e.target.checked)}
                  className="w-6 h-6 mt-0.5 accent-accent-magenta cursor-pointer"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-base font-bold text-foreground group-hover:text-accent-magenta transition-colors">
                      Add to Library
                    </span>
                    <span className="px-2 py-1 bg-accent-magenta text-background text-xs font-black">
                      LIBRARY
                    </span>
                  </div>
                  <p className="text-sm text-foreground/60">
                    Save for reuse across multiple projects
                  </p>
                </div>
              </label>
              <label className="flex items-start gap-4 cursor-pointer group p-4 bg-foreground/5 border-2 border-foreground/10 hover:border-accent-magenta hover:bg-accent-magenta/5 transition-all">
                <input
                  type="checkbox"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                  className="w-6 h-6 mt-0.5 accent-accent-magenta cursor-pointer"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-base font-bold text-foreground group-hover:text-accent-magenta transition-colors">
                      Share Publicly
                    </span>
                    <span className="px-2 py-1 bg-accent-magenta text-background text-xs font-black">
                      PUBLIC
                    </span>
                  </div>
                  <p className="text-sm text-foreground/60">
                    Allow the community to use this character
                  </p>
                </div>
              </label>
            </div>

            {/* Action Buttons */}
            <div className="space-y-4 pt-2">
              {/* Save Button */}
              <button
                onClick={async () => {
                  await saveCharacter();
                  setShowPreviewModal(false);
                }}
                disabled={loading}
                className="group relative w-full overflow-hidden disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <div className="absolute inset-0 bg-linear-to-r from-accent-magenta via-accent-magenta/90 to-accent-magenta opacity-100 group-hover:opacity-90 transition-opacity"></div>
                <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000"></div>
                <div className="relative px-8 py-5 flex items-center justify-center gap-3">
                  {loading ? (
                    <>
                      <svg
                        className="animate-spin w-6 h-6 text-background"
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
                        SAVE CHARACTER
                      </span>
                    </>
                  )}
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-background/20">
                  <div className="h-full w-1/3 bg-background/40 group-hover:w-full transition-all duration-500"></div>
                </div>
              </button>

              {/* Regenerate & Discard Buttons */}
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={onRegenerate}
                  className="px-5 py-4 bg-background border-2 border-foreground/20 text-foreground font-bold hover:border-accent-magenta hover:bg-accent-magenta/5 hover:text-accent-magenta transition-all flex items-center justify-center gap-2"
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
                  className="px-5 py-4 bg-background border-2 border-red-500/30 text-red-500 font-bold hover:bg-red-500 hover:text-background hover:border-red-500 transition-all flex items-center justify-center gap-2"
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
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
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
  );
}
