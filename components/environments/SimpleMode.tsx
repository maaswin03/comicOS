interface SimpleModeProps {
  environmentName: string;
  setEnvironmentName: (value: string) => void;
  simpleDescription: string;
  setSimpleDescription: (value: string) => void;
}

export default function SimpleMode({
  environmentName,
  setEnvironmentName,
  simpleDescription,
  setSimpleDescription,
}: SimpleModeProps) {
  return (
    <div className="space-y-6">
      {/* Environment Name Input */}
      <div>
        <div className="flex items-center gap-2 pb-3 border-b border-foreground/10 mb-4">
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
              d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <label className="text-sm font-bold text-foreground uppercase tracking-wide">
            Environment Name
          </label>
        </div>
        <input
          type="text"
          value={environmentName}
          onChange={(e) => setEnvironmentName(e.target.value)}
          placeholder="e.g., Dark Alley, Sunny Beach, Futuristic City..."
          className="w-full px-5 py-4 bg-foreground/5 border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:outline-none focus:border-accent-magenta focus:bg-background transition-all font-medium text-base"
        />
      </div>

      {/* Environment Description */}
      <div>
        <div className="flex items-center gap-2 pb-3 border-b border-foreground/10 mb-4">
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
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
            />
          </svg>
          <label className="text-sm font-bold text-foreground uppercase tracking-wide">
            Environment Description{" "}
            <span className="text-accent-magenta">*</span>
          </label>
        </div>

        <div className="relative">
          <textarea
            value={simpleDescription}
            onChange={(e) => setSimpleDescription(e.target.value)}
            rows={10}
            placeholder="Describe your environment in detail...&#10;&#10;Example: A dark cyberpunk alley at night, neon signs reflecting on wet pavement, steam rising from vents, towering skyscrapers in the background, rain falling, moody atmosphere with pink and blue neon lighting"
            className="w-full px-5 py-4 bg-foreground/5 border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:outline-none focus:border-accent-magenta focus:bg-background transition-all resize-none font-medium text-base leading-relaxed"
          />
          <div className="absolute bottom-3 right-3 text-xs text-foreground/40 font-mono">
            {simpleDescription.length}/1000
          </div>
        </div>
      </div>
    </div>
  );
}