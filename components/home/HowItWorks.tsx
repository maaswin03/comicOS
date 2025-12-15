export default function HowItWorks() {
  return (
    <section id="how-it-works" className="relative py-20 overflow-hidden">
      <div className="absolute left-2 top-16 hidden lg:block">
        <div className="space-y-6">
          <div className="w-28 h-36 border-4 border-accent-magenta/20 transform -rotate-6 animate-[pulse_4s_ease-in-out_infinite]">
            <div className="w-full h-full border-2 border-accent-magenta/10 m-1"></div>
          </div>
          <div className="transform -rotate-12 animate-[float_6s_ease-in-out_infinite]">
            <span className="text-5xl font-black text-accent-magenta/20 uppercase italic">
              CREATE!
            </span>
          </div>
        </div>
      </div>

      <div className="absolute left-4 bottom-20 hidden lg:block">
        <div className="space-y-4">
          <div className="flex gap-2 animate-[float_7s_ease-in-out_infinite]">
            <div className="w-4 h-4 border-2 border-accent-magenta/30 rotate-45"></div>
            <div className="w-4 h-4 border-2 border-accent-magenta/30 rotate-45"></div>
            <div className="w-4 h-4 border-2 border-accent-magenta/30 rotate-45"></div>
          </div>
          <div className="transform rotate-6 animate-[pulse_5s_ease-in-out_infinite]">
            <span className="text-3xl font-black text-accent-magenta/15 uppercase italic">
              STEP!
            </span>
          </div>
        </div>
      </div>

      <div className="absolute right-2 top-24 hidden lg:block">
        <div className="space-y-6">
          <div className="transform rotate-12 animate-[float_8s_ease-in-out_infinite]">
            <span className="text-4xl font-black text-accent-magenta/20 uppercase italic">
              DRAW!
            </span>
          </div>
          <div className="w-24 h-32 border-4 border-accent-magenta/20 transform rotate-6 animate-[pulse_5s_ease-in-out_infinite]">
            <div className="w-full h-full border-2 border-accent-magenta/10 m-1"></div>
          </div>
        </div>
      </div>

      <div className="absolute right-4 bottom-16 hidden lg:block">
        <div className="space-y-4">
          <div className="w-20 h-20 border-3 border-accent-magenta/20 rounded-full flex items-center justify-center animate-[pulse_6s_ease-in-out_infinite]">
            <div className="w-12 h-12 border-2 border-accent-magenta/15 rounded-full"></div>
          </div>
          <div className="transform -rotate-12 animate-[float_9s_ease-in-out_infinite]">
            <span className="text-2xl font-black text-accent-magenta/20 uppercase italic">
              GO!
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-accent-magenta/10 border border-accent-magenta/20 mb-6">
            <span className="text-xs font-bold text-accent-magenta uppercase tracking-wider">
              Process
            </span>
          </div>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-foreground uppercase tracking-tighter font-heading mb-4">
            How It Works
          </h2>
          <div className="h-1 w-24 bg-accent-magenta mx-auto"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
          <div className="relative group">
            <div className="bg-background border-2 border-foreground/10 p-8 hover:border-accent-magenta/50 transition-all duration-300">
              <div className="absolute -top-6 left-8">
                <div className="w-12 h-12 bg-accent-magenta text-background flex items-center justify-center">
                  <span className="text-2xl font-black">1</span>
                </div>
              </div>

              <div className="pt-8 space-y-4">
                <h3 className="text-2xl font-black text-foreground uppercase tracking-tight">
                  Write Your Story
                </h3>
                <p className="text-base text-foreground/60 leading-relaxed">
                  Paste script or create characters manually
                </p>
              </div>

              <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-accent-magenta/20"></div>
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-accent-magenta/20"></div>
            </div>
          </div>

          <div className="relative group">
            <div className="bg-background border-2 border-foreground/10 p-8 hover:border-accent-magenta/50 transition-all duration-300">
              <div className="absolute -top-6 left-8">
                <div className="w-12 h-12 bg-accent-magenta text-background flex items-center justify-center">
                  <span className="text-2xl font-black">2</span>
                </div>
              </div>

              <div className="pt-8 space-y-4">
                <h3 className="text-2xl font-black text-foreground uppercase tracking-tight">
                  AI Generates Panels
                </h3>
                <p className="text-base text-foreground/60 leading-relaxed">
                  AI-powered JSON scene control
                </p>
              </div>

              <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-accent-magenta/20"></div>
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-accent-magenta/20"></div>
            </div>
          </div>

          <div className="relative group">
            <div className="bg-background border-2 border-foreground/10 p-8 hover:border-accent-magenta/50 transition-all duration-300">
              <div className="absolute -top-6 left-8">
                <div className="w-12 h-12 bg-accent-magenta text-background flex items-center justify-center">
                  <span className="text-2xl font-black">3</span>
                </div>
              </div>

              <div className="pt-8 space-y-4">
                <h3 className="text-2xl font-black text-foreground uppercase tracking-tight">
                  Edit & Publish
                </h3>
                <p className="text-base text-foreground/60 leading-relaxed">
                  Layout, speech bubbles, export pages
                </p>
              </div>

              <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-accent-magenta/20"></div>
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-accent-magenta/20"></div>
            </div>
          </div>
        </div>

        <div className="text-center mt-16">
          <button className="px-10 py-4 bg-accent-magenta text-background font-bold uppercase tracking-wide hover:bg-[#CC0049] transition-all">
            Start Creating Now
          </button>
        </div>
      </div>
    </section>
  );
}
