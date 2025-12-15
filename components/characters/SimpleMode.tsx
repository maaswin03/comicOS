interface SimpleModeProps {
  characterName: string;
  setCharacterName: (value: string) => void;
  simpleDescription: string;
  setSimpleDescription: (value: string) => void;
}

export default function SimpleMode({
  characterName,
  setCharacterName,
  simpleDescription,
  setSimpleDescription,
}: SimpleModeProps) {
  return (
    <div className="space-y-6">
      {/* Character Name Input */}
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
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
          <label className="text-sm font-bold text-foreground uppercase tracking-wide">
            Character Name
          </label>
        </div>
        <input
          type="text"
          value={characterName}
          onChange={(e) => setCharacterName(e.target.value)}
          placeholder="e.g., Detective Sarah, Captain Rex, Luna..."
          className="w-full px-5 py-4 bg-foreground/5 border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:outline-none focus:border-accent-magenta focus:bg-background transition-all font-medium text-base"
        />
      </div>

      {/* Character Description */}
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
            Character Description{" "}
            <span className="text-accent-magenta">*</span>
          </label>
        </div>

        <div className="relative">
          <textarea
            value={simpleDescription}
            onChange={(e) => setSimpleDescription(e.target.value)}
            rows={10}
            placeholder="Describe your character in detail...&#10;&#10;Example: A tough female detective in her 30s, wearing a leather jacket and jeans, short dark hair, carrying a gun, realistic comic book style, dramatic noir lighting, serious expression, standing in a confident pose"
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