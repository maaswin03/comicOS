"use client";

import Image from "next/image";
import { Character } from "./types";
import HDRBadge from "@/components/ui/HDRBadge";

interface ExistingCharactersProps {
  characters: Character[];
  deleteCharacter: (id: string) => void;
}

export function ExistingCharacters({
  characters,
  deleteCharacter,
}: ExistingCharactersProps) {
  if (characters.length === 0) return null;

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-2xl font-black text-foreground mb-1">
            Your Character Roster
          </h3>
          <p className="text-sm text-foreground/60">
            Manage and organize your created characters
          </p>
        </div>
        <div className="px-4 py-2 bg-accent-magenta/10 border border-accent-magenta/20">
          <span className="text-sm font-bold text-accent-magenta">
            {characters.length} Total
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-4">
        {characters.map((char) => (
          <div
            key={char.id}
            className="group relative bg-background border-2 border-foreground/10 hover:border-accent-magenta transition-all duration-300 overflow-hidden hover:shadow-2xl hover:-translate-y-1"
          >
            <div className="aspect-square overflow-hidden relative bg-linear-to-br from-foreground/5 to-foreground/10">
              <Image
                src={char.image_url}
                alt={char.name}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, (max-width: 1280px) 20vw, (max-width: 1536px) 16vw, 14vw"
                className="object-cover group-hover:scale-110 transition-transform duration-500"
              />
              {char.is_hdr && (
                <div className="absolute top-2 left-2 z-10">
                  <HDRBadge 
                    isHDR={true} 
                    colorDepth={char.color_depth} 
                    size="sm"
                  />
                </div>
              )}
              <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="absolute bottom-0 left-0 right-0 p-3">
                  <p className="text-white font-bold text-sm mb-1">
                    {char.name}
                  </p>
                  <div className="flex gap-1 flex-wrap">
                    {char.is_in_library && (
                      <span className="px-1.5 py-0.5 bg-accent-magenta text-background text-[9px] font-bold">
                        LIB
                      </span>
                    )}
                    {char.is_public && (
                      <span className="px-1.5 py-0.5 bg-green-500 text-background text-[9px] font-bold">
                        PUB
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <button
                onClick={() => deleteCharacter(char.id)}
                className="absolute top-2 right-2 w-9 h-9 bg-red-500/90 backdrop-blur-sm text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-red-600 shadow-lg"
                title="Delete character"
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
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <div className="absolute top-2 left-2">
              <div className="px-2 py-1 bg-background/90 backdrop-blur-sm border border-foreground/20 text-[10px] font-bold text-foreground/80 uppercase shadow-lg">
                {char.creation_mode}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
