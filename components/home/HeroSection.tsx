"use client";

import { useAuth } from "@/lib/auth-context";
import Link from "next/link";

export default function HeroSection() {
  const { user } = useAuth();
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-size-[64px_64px] animate-[grid_20s_linear_infinite]"></div>
        <div className="absolute inset-0 bg-linear-to-b from-background via-transparent to-background"></div>
        
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent-magenta/10 rounded-full blur-3xl animate-[float_8s_ease-in-out_infinite]"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-magenta/10 rounded-full blur-3xl animate-[float_12s_ease-in-out_infinite_reverse]"></div>
        
        <div className="absolute top-20 left-1/3 w-2 h-2 bg-accent-magenta/30 rounded-full animate-[particle_6s_ease-in-out_infinite]"></div>
        <div className="absolute top-40 right-1/3 w-1.5 h-1.5 bg-accent-magenta/40 rounded-full animate-[particle_8s_ease-in-out_infinite_1s]"></div>
        <div className="absolute bottom-32 left-1/4 w-1 h-1 bg-accent-magenta/20 rounded-full animate-[particle_10s_ease-in-out_infinite_2s]"></div>
        <div className="absolute top-1/2 right-1/4 w-2 h-2 bg-accent-magenta/30 rounded-full animate-[particle_7s_ease-in-out_infinite_3s]"></div>
      </div>

      <div className="absolute left-4 top-24 hidden lg:block">
        <div className="space-y-6">
          <div className="transform -rotate-12 animate-[float_5s_ease-in-out_infinite]">
            <span className="text-3xl font-black text-accent-magenta/20 uppercase italic">WHAM!</span>
          </div>
          <div className="w-24 h-24 border-3 border-accent-magenta/20 rounded-full flex items-center justify-center animate-[pulse_6s_ease-in-out_infinite]">
            <div className="w-16 h-16 border-2 border-accent-magenta/15 rounded-full"></div>
          </div>
        </div>
      </div>

      <div className="absolute right-4 top-24 hidden lg:block">
        <div className="space-y-6">
          <div className="w-20 h-28 border-4 border-accent-magenta/20 transform rotate-12 animate-[pulse_7s_ease-in-out_infinite]">
            <div className="w-full h-full border-2 border-accent-magenta/10 m-0.5"></div>
          </div>
          <div className="transform rotate-6 animate-[float_9s_ease-in-out_infinite]">
            <span className="text-2xl font-black text-accent-magenta/20 uppercase italic">BANG!</span>
          </div>
        </div>
      </div>

      <div className="absolute left-0 top-1/4 hidden lg:block">
        <div className="space-y-8">
          <div className="w-32 h-40 border-4 border-accent-magenta/20 transform -rotate-6 animate-[pulse_4s_ease-in-out_infinite]">
            <div className="w-full h-full border-2 border-accent-magenta/10 m-1"></div>
          </div>
          <div className="transform -rotate-12 animate-[float_6s_ease-in-out_infinite]">
            <span className="text-6xl font-black text-accent-magenta/20 uppercase italic">POW!</span>
          </div>
        </div>
      </div>

      <div className="absolute right-0 top-1/3 hidden lg:block">
        <div className="space-y-8">
          <div className="transform rotate-12 animate-[float_8s_ease-in-out_infinite]">
            <span className="text-5xl font-black text-accent-magenta/20 uppercase italic">BOOM!</span>
          </div>
          <div className="w-28 h-36 border-4 border-accent-magenta/20 transform rotate-6 animate-[pulse_5s_ease-in-out_infinite]">
            <div className="w-full h-full border-2 border-accent-magenta/10 m-1"></div>
          </div>
          <div className="transform -rotate-6 animate-[float_7s_ease-in-out_infinite]">
            <span className="text-4xl font-black text-accent-magenta/20 uppercase italic">ZAP!</span>
          </div>
        </div>
      </div>

      <div className="absolute left-4 bottom-24 hidden lg:block">
        <div className="space-y-6">
          <div className="transform rotate-6 animate-[float_8s_ease-in-out_infinite]">
            <span className="text-4xl font-black text-accent-magenta/20 uppercase italic">KAPOW!</span>
          </div>
          <div className="flex gap-2">
            <div className="w-8 h-8 border-3 border-accent-magenta/20 transform -rotate-12 animate-[pulse_4s_ease-in-out_infinite]"></div>
            <div className="w-8 h-8 border-3 border-accent-magenta/20 transform rotate-12 animate-[pulse_5s_ease-in-out_infinite]"></div>
            <div className="w-8 h-8 border-3 border-accent-magenta/20 animate-[pulse_6s_ease-in-out_infinite]"></div>
          </div>
        </div>
      </div>

      <div className="absolute right-4 bottom-24 hidden lg:block">
        <div className="space-y-6">
          <div className="w-28 h-32 border-4 border-accent-magenta/20 transform -rotate-6 animate-[pulse_8s_ease-in-out_infinite]">
            <div className="w-full h-full border-2 border-accent-magenta/10 m-1"></div>
          </div>
          <div className="transform -rotate-12 animate-[float_10s_ease-in-out_infinite]">
            <span className="text-3xl font-black text-accent-magenta/20 uppercase italic">SMASH!</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-32 relative z-10">
        <div className="text-center space-y-10">
          <div className="space-y-4">
            <h1 className="text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-black text-foreground uppercase tracking-tighter font-heading">
              comicOS
            </h1>
            <div className="h-1 w-32 bg-accent-magenta mx-auto"></div>
          </div>

          <p className="text-xl md:text-2xl lg:text-3xl font-bold text-foreground/70 uppercase tracking-wide max-w-4xl mx-auto">
            AI COMIC CREATION PLATFORM
          </p>

          <p className="text-base md:text-lg text-foreground/60 max-w-2xl mx-auto leading-relaxed">
            Advanced AI-powered comic generation with dual-mode operation. Optimize creativity, predict outcomes, and dominate storytelling.
          </p>

          <div className="flex flex-wrap gap-4 justify-center pt-4">
            <div className="px-5 py-2 bg-foreground/5 border border-foreground/10 text-sm font-semibold text-foreground/80 uppercase tracking-wide">
              Auto AI Mode
            </div>
            <div className="px-5 py-2 bg-foreground/5 border border-foreground/10 text-sm font-semibold text-foreground/80 uppercase tracking-wide">
              Manual Mode
            </div>
            <div className="px-5 py-2 bg-foreground/5 border border-foreground/10 text-sm font-semibold text-foreground/80 uppercase tracking-wide">
              Live Generation
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-6">
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  className="px-10 py-4 bg-accent-magenta text-background font-bold uppercase tracking-wide hover:bg-[#CC0049] transition-all"
                >
                  Go to Dashboard
                </Link>
                <Link
                  href="/create"
                  className="px-10 py-4 border-2 border-foreground/20 text-foreground font-bold uppercase tracking-wide hover:border-accent-magenta hover:text-accent-magenta transition-all"
                >
                  Create Comics
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-10 py-4 bg-accent-magenta text-background font-bold uppercase tracking-wide hover:bg-[#CC0049] transition-all"
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  className="px-10 py-4 border-2 border-foreground/20 text-foreground font-bold uppercase tracking-wide hover:border-accent-magenta hover:text-accent-magenta transition-all"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          <div className="grid grid-cols-3 gap-6 max-w-3xl mx-auto pt-12">
            <div className="text-center space-y-2">
              <div className="text-3xl md:text-4xl font-black text-accent-magenta">2</div>
              <div className="text-xs md:text-sm font-semibold text-foreground/60 uppercase tracking-wider">AI Modes</div>
            </div>
            <div className="text-center space-y-2">
              <div className="text-3xl md:text-4xl font-black text-accent-magenta">9+</div>
              <div className="text-xs md:text-sm font-semibold text-foreground/60 uppercase tracking-wider">Art Styles</div>
            </div>
            <div className="text-center space-y-2">
              <div className="text-3xl md:text-4xl font-black text-accent-magenta">∞</div>
              <div className="text-xs md:text-sm font-semibold text-foreground/60 uppercase tracking-wider">Comics</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
