export default function Features() {
  return (
    <section id="features" className="relative py-20 overflow-hidden">
      <div className="absolute left-2 top-20 hidden lg:block">
        <div className="space-y-6">
          <div className="w-28 h-36 border-4 border-accent-magenta/20 transform -rotate-6 animate-[pulse_4s_ease-in-out_infinite]">
            <div className="w-full h-full border-2 border-accent-magenta/10 m-1"></div>
          </div>
          <div className="transform -rotate-12 animate-[float_6s_ease-in-out_infinite]">
            <span className="text-5xl font-black text-accent-magenta/20 uppercase italic">FEATURES!</span>
          </div>
        </div>
      </div>

      <div className="absolute left-4 bottom-24 hidden lg:block">
        <div className="space-y-4">
          <div className="transform -rotate-6 animate-[float_8s_ease-in-out_infinite]">
            <span className="text-4xl font-black text-accent-magenta/15 uppercase italic">COOL!</span>
          </div>
          <div className="w-16 h-24 border-3 border-accent-magenta/25 transform rotate-12 animate-[pulse_6s_ease-in-out_infinite]">
            <div className="w-full h-full border-2 border-accent-magenta/10 m-0.5"></div>
          </div>
        </div>
      </div>

      <div className="absolute right-2 top-16 hidden lg:block">
        <div className="space-y-6">
          <div className="transform rotate-12 animate-[float_8s_ease-in-out_infinite]">
            <span className="text-4xl font-black text-accent-magenta/20 uppercase italic">AWESOME!</span>
          </div>
          <div className="w-24 h-32 border-4 border-accent-magenta/20 transform rotate-6 animate-[pulse_5s_ease-in-out_infinite]">
            <div className="w-full h-full border-2 border-accent-magenta/10 m-1"></div>
          </div>
        </div>
      </div>

      <div className="absolute right-4 bottom-20 hidden lg:block">
        <div className="space-y-4">
          <div className="flex gap-3 transform rotate-6 animate-[float_10s_ease-in-out_infinite]">
            <div className="w-6 h-6 border-3 border-accent-magenta/25 transform -rotate-45"></div>
            <div className="w-6 h-6 border-3 border-accent-magenta/25 transform -rotate-45"></div>
          </div>
          <div className="transform rotate-12 animate-[pulse_7s_ease-in-out_infinite]">
            <span className="text-3xl font-black text-accent-magenta/20 uppercase italic">WOW!</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-accent-magenta/10 border border-accent-magenta/20 mb-6">
            <span className="text-xs font-bold text-accent-magenta uppercase tracking-wider">Capabilities</span>
          </div>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-foreground uppercase tracking-tighter font-heading mb-4">
            Features
          </h2>
          <div className="h-1 w-24 bg-accent-magenta mx-auto mb-6"></div>
          <p className="text-lg text-foreground/60 max-w-2xl mx-auto">
            Everything you need to create professional comics with AI
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="relative group">
            <div className="bg-background border-2 border-foreground/10 p-8 hover:border-accent-magenta/50 transition-all duration-300 h-full">
              <div className="w-16 h-16 bg-accent-magenta/10 border-2 border-accent-magenta/20 flex items-center justify-center mb-6">
                <svg className="w-8 h-8 text-accent-magenta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              
              <h3 className="text-xl font-black text-foreground uppercase tracking-tight mb-3">
                Auto AI Mode
              </h3>
              <p className="text-sm text-foreground/60 leading-relaxed">
                Let AI generate complete comic pages instantly from your script with intelligent scene understanding
              </p>
            </div>
          </div>

          <div className="relative group">
            <div className="bg-background border-2 border-foreground/10 p-8 hover:border-accent-magenta/50 transition-all duration-300 h-full">
              <div className="w-16 h-16 bg-accent-magenta/10 border-2 border-accent-magenta/20 flex items-center justify-center mb-6">
                <svg className="w-8 h-8 text-accent-magenta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                </svg>
              </div>
              
              <h3 className="text-xl font-black text-foreground uppercase tracking-tight mb-3">
                Manual Control
              </h3>
              <p className="text-sm text-foreground/60 leading-relaxed">
                Fine-tune every detail with manual mode for precise character placement and scene composition
              </p>
            </div>
          </div>

          <div className="relative group">
            <div className="bg-background border-2 border-foreground/10 p-8 hover:border-accent-magenta/50 transition-all duration-300 h-full">
              <div className="w-16 h-16 bg-accent-magenta/10 border-2 border-accent-magenta/20 flex items-center justify-center mb-6">
                <svg className="w-8 h-8 text-accent-magenta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              
              <h3 className="text-xl font-black text-foreground uppercase tracking-tight mb-3">
                FIBO AI Engine
              </h3>
              <p className="text-sm text-foreground/60 leading-relaxed">
                Powered by Bria.ai&apos;s FIBO model for professional-grade image generation
              </p>
            </div>
          </div>

          <div className="relative group">
            <div className="bg-background border-2 border-foreground/10 p-8 hover:border-accent-magenta/50 transition-all duration-300 h-full">
              <div className="w-16 h-16 bg-accent-magenta/10 border-2 border-accent-magenta/20 flex items-center justify-center mb-6">
                <svg className="w-8 h-8 text-accent-magenta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                </svg>
              </div>
              
              <h3 className="text-xl font-black text-foreground uppercase tracking-tight mb-3">
                Speech Bubbles
              </h3>
              <p className="text-sm text-foreground/60 leading-relaxed">
                Add dynamic speech bubbles with customizable styles and automatic positioning
              </p>
            </div>
          </div>

          <div className="relative group">
            <div className="bg-background border-2 border-foreground/10 p-8 hover:border-accent-magenta/50 transition-all duration-300 h-full">
              <div className="w-16 h-16 bg-accent-magenta/10 border-2 border-accent-magenta/20 flex items-center justify-center mb-6">
                <svg className="w-8 h-8 text-accent-magenta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
                </svg>
              </div>
              
              <h3 className="text-xl font-black text-foreground uppercase tracking-tight mb-3">
                Panel Layouts
              </h3>
              <p className="text-sm text-foreground/60 leading-relaxed">
                Choose from multiple panel layouts or create custom arrangements for your story
              </p>
            </div>
          </div>

          <div className="relative group">
            <div className="bg-background border-2 border-foreground/10 p-8 hover:border-accent-magenta/50 transition-all duration-300 h-full">
              <div className="w-16 h-16 bg-accent-magenta/10 border-2 border-accent-magenta/20 flex items-center justify-center mb-6">
                <svg className="w-8 h-8 text-accent-magenta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              </div>
              
              <h3 className="text-xl font-black text-foreground uppercase tracking-tight mb-3">
                Export & Share
              </h3>
              <p className="text-sm text-foreground/60 leading-relaxed">
                Export your comics as high-resolution images or PDFs ready for publishing
              </p>
            </div>
          </div>
        </div>

        <div className="text-center mt-16">
          <div className="inline-flex items-center gap-3 px-6 py-3 bg-foreground/5 border border-foreground/10">
            <span className="text-sm font-semibold text-foreground/60 uppercase tracking-wider">And much more...</span>
          </div>
        </div>
      </div>
    </section>
  );
}
