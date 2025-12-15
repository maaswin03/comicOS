"use client";

import Image from "next/image";
import { Environment } from "./types";

interface PreviewModalProps {
  environment: Environment;
  onClose: () => void;
  onRegenerate?: () => void;
  onSaveToLibrary?: () => void;
  isRegenerating?: boolean;
}

export default function PreviewModal({
  environment,
  onClose,
  onRegenerate,
  onSaveToLibrary,
  isRegenerating = false,
}: PreviewModalProps) {
  return (
    <div
      className="fixed inset-0 bg-background/95 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="max-w-4xl w-full bg-background border-2 border-accent-magenta max-h-[90vh] overflow-y-auto my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b-2 border-foreground/10 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black text-foreground">
              {environment.name}
            </h2>
            <p className="text-sm text-foreground/60 mt-1">
              Environment Preview
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center hover:bg-foreground/10 transition-colors"
          >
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
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Image */}
          <div className="relative aspect-video bg-foreground/10 border-2 border-foreground/10 overflow-hidden">
            {isRegenerating ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <svg
                  className="animate-spin h-12 w-12 text-accent-magenta mb-3"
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
                <span className="text-sm text-foreground/60">
                  Regenerating...
                </span>
              </div>
            ) : environment.image_url ? (
              <Image
                src={environment.image_url}
                alt={environment.name}
                fill
                className="object-cover"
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
              <label className="text-xs text-foreground/60 mb-2 block uppercase tracking-wide font-bold">
                Description
              </label>
              <p className="text-sm p-3 bg-foreground/5 border border-foreground/10">
                {environment.description || "No description"}
              </p>
            </div>

            {environment.mood && (
              <div>
                <label className="text-xs text-foreground/60 mb-2 block uppercase tracking-wide font-bold">
                  Mood
                </label>
                <span className="inline-block px-3 py-1 bg-accent-magenta/10 text-accent-magenta text-sm font-bold">
                  {environment.mood}
                </span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-foreground/60 mb-2 block uppercase tracking-wide font-bold">
                  Creation Mode
                </label>
                <p className="text-sm p-3 bg-foreground/5 border border-foreground/10">
                  {environment.creation_mode || "simple"}
                </p>
              </div>
              <div>
                <label className="text-xs text-foreground/60 mb-2 block uppercase tracking-wide font-bold">
                  Status
                </label>
                <div className="flex gap-2">
                  {environment.is_in_library && (
                    <span className="px-2 py-1 bg-green-500/10 text-green-500 text-xs font-bold">
                      In Library
                    </span>
                  )}
                  {environment.is_public && (
                    <span className="px-2 py-1 bg-blue-500/10 text-blue-500 text-xs font-bold">
                      Public
                    </span>
                  )}
                  {environment.is_hdr && (
                    <span className="px-2 py-1 bg-yellow-500/10 text-yellow-500 text-xs font-bold">
                      HDR
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            {onRegenerate && (
              <button
                onClick={onRegenerate}
                disabled={isRegenerating}
                className="flex-1 px-6 py-3 border-2 border-accent-magenta text-accent-magenta font-bold hover:bg-accent-magenta/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isRegenerating ? "Regenerating..." : "Regenerate"}
              </button>
            )}
            {onSaveToLibrary && !environment.is_in_library && (
              <button
                onClick={onSaveToLibrary}
                className="flex-1 px-6 py-3 bg-accent-magenta text-background font-bold hover:bg-accent-magenta/90 transition-colors"
              >
                Save to Library
              </button>
            )}
            <button
              onClick={onClose}
              className="px-6 py-3 bg-foreground/10 font-bold hover:bg-foreground/20 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
