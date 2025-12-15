"use client";

import Image from "next/image";
import { Environment } from "./types";

interface ExistingEnvironmentsProps {
  environments: Environment[];
  onSelect?: (environment: Environment) => void;
  onDelete?: (id: string) => void;
  selectedId?: string;
}

export default function ExistingEnvironments({
  environments,
  onSelect,
  onDelete,
  selectedId,
}: ExistingEnvironmentsProps) {
  if (environments.length === 0) {
    return (
      <div className="text-center py-12 border-2 border-dashed border-foreground/10">
        <svg
          className="w-16 h-16 text-foreground/20 mx-auto mb-4"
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
        <p className="text-foreground/60 font-bold mb-2">No environments yet</p>
        <p className="text-foreground/40 text-sm">
          Create your first environment above
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-black text-foreground uppercase tracking-wide">
          Created Environments ({environments.length})
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {environments.map((environment) => (
          <div
            key={environment.id}
            onClick={() => onSelect?.(environment)}
            className={`group relative border-2 transition-all cursor-pointer overflow-hidden ${
              selectedId === environment.id
                ? "border-accent-magenta bg-accent-magenta/5"
                : "border-foreground/10 hover:border-accent-magenta/50"
            }`}
          >
            {/* Image */}
            <div className="relative aspect-video bg-foreground/10">
              {environment.image_url ? (
                <Image
                  src={environment.image_url}
                  alt={environment.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <svg
                    className="w-12 h-12 text-foreground/20"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
              )}

              {/* Overlay on hover */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              {/* Delete button */}
              {onDelete && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(environment.id);
                  }}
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
              )}

              {/* Badges */}
              <div className="absolute bottom-2 left-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                {environment.is_hdr && (
                  <span className="px-2 py-0.5 bg-yellow-500 text-background text-[10px] font-bold uppercase">
                    HDR
                  </span>
                )}
                {environment.is_in_library && (
                  <span className="px-2 py-0.5 bg-green-500 text-background text-[10px] font-bold uppercase">
                    Library
                  </span>
                )}
              </div>
            </div>

            {/* Info */}
            <div className="p-3">
              <h4 className="font-bold text-foreground truncate mb-1">
                {environment.name}
              </h4>
              <p className="text-xs text-foreground/60 line-clamp-2">
                {environment.description}
              </p>
              {environment.mood && (
                <span className="inline-block mt-2 px-2 py-0.5 bg-accent-magenta/10 text-accent-magenta text-xs font-bold">
                  {environment.mood}
                </span>
              )}
            </div>

            {/* Selected indicator */}
            {selectedId === environment.id && (
              <div className="absolute top-2 left-2 w-6 h-6 bg-accent-magenta rounded-full flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-background"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={3}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
