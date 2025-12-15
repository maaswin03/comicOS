interface ProgressStepperProps {
  characterCount: number;
}

export default function ProgressStepper({ characterCount }: ProgressStepperProps) {
  return (
    <div className="bg-background border-b-2 border-foreground/10">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4">
          <div className="flex items-center gap-3">
            {/* Step 1: Details */}
            <div className="flex items-center gap-3 flex-1">
              <div className="flex items-center gap-3 px-4 py-3 bg-accent-magenta/10 border-2 border-accent-magenta/30 flex-1">
                <div className="w-8 h-8 bg-accent-magenta flex items-center justify-center shrink-0">
                  <svg
                    className="w-5 h-5 text-background"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={3}
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-black text-accent-magenta uppercase tracking-wider">
                    Step 1
                  </div>
                  <div className="text-sm font-bold text-foreground truncate">
                    Details
                  </div>
                </div>
              </div>
              <svg
                className="w-5 h-5 text-foreground/30 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13 7l5 5m0 0l-5 5m5-5H6"
                />
              </svg>
            </div>

            {/* Step 2: Characters */}
            <div className="flex items-center gap-3 flex-1">
              <div className="flex items-center gap-3 px-4 py-3 bg-accent-magenta/10 border-2 border-accent-magenta flex-1">
                <div className="w-8 h-8 bg-accent-magenta flex items-center justify-center shrink-0">
                  <div className="w-3 h-3 bg-background rounded-full"></div>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-black text-accent-magenta uppercase tracking-wider">
                    Step 2 - Active
                  </div>
                  <div className="text-sm font-bold text-foreground truncate">
                    Characters: {characterCount}
                  </div>
                </div>
              </div>
              <svg
                className="w-5 h-5 text-foreground/30 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13 7l5 5m0 0l-5 5m5-5H6"
                />
              </svg>
            </div>

            {/* Step 3: Environments */}
            <div className="flex items-center gap-3 flex-1">
              <div className="flex items-center gap-3 px-4 py-3 bg-foreground/5 border-2 border-foreground/10 opacity-60 flex-1">
                <div className="w-8 h-8 border-2 border-foreground/30 border-dashed flex items-center justify-center shrink-0">
                  <div className="w-2 h-2 bg-foreground/30 rounded-full"></div>
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-black text-foreground/50 uppercase tracking-wider">
                    Step 3
                  </div>
                  <div className="text-sm font-bold text-foreground/60 truncate">
                    Environments
                  </div>
                </div>
              </div>
              <svg
                className="w-5 h-5 text-foreground/30 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13 7l5 5m0 0l-5 5m5-5H6"
                />
              </svg>
            </div>

            {/* Step 4: Pages */}
            <div className="flex items-center gap-3 flex-1">
              <div className="flex items-center gap-3 px-4 py-3 bg-foreground/5 border-2 border-foreground/10 opacity-60 flex-1">
                <div className="w-8 h-8 border-2 border-foreground/30 border-dashed flex items-center justify-center shrink-0">
                  <div className="w-2 h-2 bg-foreground/30 rounded-full"></div>
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-black text-foreground/50 uppercase tracking-wider">
                    Step 4
                  </div>
                  <div className="text-sm font-bold text-foreground/60 truncate">
                    Pages
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4 relative">
            <div className="h-2 bg-foreground/10">
              <div
                className="h-full bg-linear-to-r from-accent-magenta via-accent-magenta/80 to-accent-magenta transition-all duration-500"
                style={{ width: "50%" }}
              ></div>
            </div>
            <div className="mt-2 text-xs font-bold text-foreground/60 text-right">
              50% Complete - 2 of 4 Steps
            </div>
          </div>
      </div>
    </div>
  );
}
