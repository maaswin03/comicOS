type CreationMode = "simple" | "pro";

interface ModeSelectorProps {
  mode: CreationMode;
  setMode: (mode: CreationMode) => void;
  disabled?: boolean;
}

export default function ModeSelector({ mode, setMode, disabled = false }: ModeSelectorProps) {
  return (
    <div className="bg-linear-to-br from-background to-foreground/5 border-2 border-foreground/10 p-6 shadow-xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-linear-to-br from-accent-magenta/20 to-accent-magenta/10 flex items-center justify-center border border-accent-magenta/20">
          <svg
            className="w-6 h-6 text-accent-magenta"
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
        </div>
        <div>
          <h3 className="text-xl font-black text-foreground">
            Create New Environment
          </h3>
          <p className="text-xs text-foreground/60 mt-0.5">
            Choose your preferred creation mode
          </p>
        </div>
      </div>

      {/* Mode Toggle */}
      <div className="grid grid-cols-2 gap-4 p-1.5 bg-foreground/5">
        <button
          onClick={() => setMode("simple")}
          disabled={disabled}
          className={`group relative px-8 py-6 font-bold transition-all duration-300 overflow-hidden ${
            mode === "simple"
              ? "bg-accent-magenta text-background shadow-2xl"
              : "bg-background text-foreground/70 hover:text-foreground hover:shadow-lg border-2 border-foreground/10 hover:border-accent-magenta/30"
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {mode === "simple" && (
            <div className="absolute inset-0 bg-linear-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
          )}
          <div className="relative flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-background/20 flex items-center justify-center">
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
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
            </div>
            <div className="text-left">
              <div className="text-lg font-black uppercase tracking-wider mb-1">
                Simple Mode
              </div>
              <div className="text-xs opacity-90 font-medium">
                Quick natural description
              </div>
            </div>
          </div>
          {mode === "simple" && (
            <div className="absolute top-3 right-3 w-6 h-6 bg-green-400 rounded-full flex items-center justify-center shadow-lg animate-pulse">
              <svg
                className="w-3.5 h-3.5 text-background"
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
        </button>

        <button
          onClick={() => setMode("pro")}
          disabled={disabled}
          className={`group relative px-8 py-6 font-bold transition-all duration-300 overflow-hidden ${
            mode === "pro"
              ? "bg-accent-magenta text-background shadow-2xl"
              : "bg-background text-foreground/70 hover:text-foreground hover:shadow-lg border-2 border-foreground/10 hover:border-accent-magenta/30"
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {mode === "pro" && (
            <div className="absolute inset-0 bg-linear-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
          )}
          <div className="relative flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-background/20 flex items-center justify-center">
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
                  d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
                />
              </svg>
            </div>
            <div className="text-left">
              <div className="text-lg font-black uppercase tracking-wider mb-1">
                Pro Mode
              </div>
              <div className="text-xs opacity-90 font-medium">
                Detailed parameter control
              </div>
            </div>
          </div>
          {mode === "pro" && (
            <div className="absolute top-3 right-3 w-6 h-6 bg-green-400 rounded-full flex items-center justify-center shadow-lg animate-pulse">
              <svg
                className="w-3.5 h-3.5 text-background"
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
        </button>
      </div>
    </div>
  );
}