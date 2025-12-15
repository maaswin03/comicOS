"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import Link from "next/link";

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-xl border-b border-foreground/10">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-1 h-8 bg-accent-magenta"></div>
            <span className="text-xl font-black text-foreground uppercase tracking-tight font-heading">
              comicOS
            </span>
          </div>

          <div className="hidden md:flex items-center gap-8">
            <a
              href="dashboard"
              className="text-xs font-semibold text-foreground/60 hover:text-accent-magenta transition-colors uppercase tracking-wider"
            >
              Dashboard
            </a>
            <a
              href="create"
              className="text-xs font-semibold text-foreground/60 hover:text-accent-magenta transition-colors uppercase tracking-wider"
            >
              Create
            </a>
            <a
              href="templates"
              className="text-xs font-semibold text-foreground/60 hover:text-accent-magenta transition-colors uppercase tracking-wider"
            >
              Templates
            </a>
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  className="px-6 py-2 bg-accent-magenta text-background text-xs font-bold uppercase tracking-wide hover:bg-[#CC0049] transition-all"
                >
                  Dashboard
                </Link>
                <Link
                  href="/create"
                  className="px-6 py-2 border border-foreground/20 text-foreground text-xs font-bold uppercase tracking-wide hover:border-accent-magenta hover:text-accent-magenta transition-all"
                >
                  Create Comics
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-6 py-2 bg-accent-magenta text-background text-xs font-bold uppercase tracking-wide hover:bg-[#CC0049] transition-all"
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  className="px-6 py-2 border border-foreground/20 text-foreground text-xs font-bold uppercase tracking-wide hover:border-accent-magenta hover:text-accent-magenta transition-all"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          <button onClick={() => setIsOpen(!isOpen)} className="md:hidden p-2">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {isOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>

        {isOpen && (
          <div className="md:hidden pb-4 border-t border-foreground/10 pt-4">
            <div className="flex flex-col gap-3">
              <a
                href="#dashboard"
                className="text-xs font-semibold text-foreground/60 uppercase tracking-wider"
              >
                Dashboard
              </a>
              <a
                href="#create"
                className="text-xs font-semibold text-foreground/60 uppercase tracking-wider"
              >
                Create
              </a>
              <a
                href="#about"
                className="text-xs font-semibold text-foreground/60 uppercase tracking-wider"
              >
                About
              </a>
              {user ? (
                <>
                  <Link
                    href="/dashboard"
                    className="mt-2 px-6 py-2 bg-accent-magenta text-background text-xs font-bold uppercase tracking-wide"
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/create"
                    className="px-6 py-2 border border-foreground/20 text-foreground text-xs font-bold uppercase tracking-wide hover:border-accent-magenta hover:text-accent-magenta transition-all"
                  >
                    Create Comics
                  </Link>
                </>
              ) : (
                <Link
                  href="/login"
                  className="mt-2 px-6 py-2 bg-accent-magenta text-background text-xs font-bold uppercase tracking-wide"
                >
                  Login
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
