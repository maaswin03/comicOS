"use client";

import { useState } from "react";

interface JsonModeProps {
  jsonData: string;
  setJsonData: (data: string) => void;
}

export default function JsonMode({ jsonData, setJsonData }: JsonModeProps) {
  const [error, setError] = useState<string | null>(null);

  const validateJson = (value: string) => {
    try {
      JSON.parse(value);
      setError(null);
    } catch {
      setError("Invalid JSON format");
    }
  };

  const handleChange = (value: string) => {
    setJsonData(value);
    validateJson(value);
  };

  const formatJson = () => {
    try {
      const parsed = JSON.parse(jsonData);
      setJsonData(JSON.stringify(parsed, null, 2));
      setError(null);
    } catch {
      setError("Cannot format: Invalid JSON");
    }
  };

  const defaultTemplate = {
    short_description: "A detailed environment description",
    background_setting: "Urban cityscape at sunset",
    lighting: {
      type: "golden hour",
      direction: "side",
      intensity: "warm",
      mood: "dramatic"
    },
    aesthetics: {
      style: "comic book",
      color_scheme: "warm tones with orange and purple",
      mood: "cinematic",
      composition: "wide establishing shot"
    },
    weather: {
      condition: "clear",
      effects: "none"
    },
    context: "Background environment for comic panels"
  };

  const loadTemplate = () => {
    setJsonData(JSON.stringify(defaultTemplate, null, 2));
    setError(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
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
              d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
            />
          </svg>
          <span className="text-sm font-bold text-foreground uppercase tracking-wide">
            JSON Editor
          </span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={loadTemplate}
            className="px-3 py-1.5 text-xs font-bold text-foreground/60 hover:text-accent-magenta border border-foreground/20 hover:border-accent-magenta transition-all"
          >
            Load Template
          </button>
          <button
            onClick={formatJson}
            className="px-3 py-1.5 text-xs font-bold text-foreground/60 hover:text-accent-magenta border border-foreground/20 hover:border-accent-magenta transition-all"
          >
            Format
          </button>
        </div>
      </div>

      <div className="relative">
        <textarea
          value={jsonData}
          onChange={(e) => handleChange(e.target.value)}
          rows={20}
          spellCheck={false}
          className={`w-full px-4 py-3 bg-background border-2 font-mono text-sm text-foreground placeholder:text-foreground/40 focus:outline-none transition-colors resize-none ${
            error
              ? "border-red-500 focus:border-red-500"
              : "border-foreground/20 focus:border-accent-magenta"
          }`}
          placeholder='{"short_description": "Your environment description..."}'
        />
        {error && (
          <div className="absolute bottom-3 right-3 px-2 py-1 bg-red-500/10 border border-red-500/30 text-red-500 text-xs font-bold">
            {error}
          </div>
        )}
      </div>

      <div className="p-4 bg-foreground/5 border border-foreground/10">
        <p className="text-xs text-foreground/60">
          <span className="font-bold text-accent-magenta">Tip:</span> Use FIBO's JSON-native format for precise control over environment generation. Include lighting, aesthetics, weather, and composition details.
        </p>
      </div>
    </div>
  );
}
