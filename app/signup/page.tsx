'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      setLoading(false);
      return;
    }

    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
          },
        },
      });

      if (signUpError) throw signUpError;

      if (data.user && data.session) {
        try {
          await fetch('/api/auth/set', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              access_token: data.session.access_token,
              refresh_token: data.session.refresh_token,
            }),
          });
        } catch {}
        router.replace('/dashboard');
      } else {
        // Email confirmation flow
        router.replace('/login?message=confirm_email');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create account');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    try {
      const { error: signUpError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (signUpError) throw signUpError;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to sign up with Google');
    }
  };
  return (
    <div className="h-screen flex overflow-hidden">
      <div className="hidden lg:flex lg:w-1/2 relative">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-size-[64px_64px] animate-[grid_20s_linear_infinite]"></div>
        </div>

        <div className="absolute top-20 left-12 animate-[fadeIn_0.6s_ease-out_0.2s_both]">
          <div className="transform -rotate-12 animate-[float_5s_ease-in-out_infinite]">
            <span className="text-6xl font-black text-accent-magenta/30 uppercase italic">NEW!</span>
          </div>
        </div>
        
        <div className="absolute bottom-32 right-16 animate-[fadeIn_0.6s_ease-out_0.4s_both]">
          <div className="transform rotate-12 animate-[float_7s_ease-in-out_infinite]">
            <span className="text-5xl font-black text-accent-magenta/25 uppercase italic">START!</span>
          </div>
        </div>

        <div className="absolute top-1/3 right-20 animate-[fadeIn_0.6s_ease-out_0.6s_both]">
          <div className="transform rotate-6 animate-[float_6s_ease-in-out_infinite]">
            <span className="text-4xl font-black text-accent-magenta/20 uppercase italic">CREATE!</span>
          </div>
        </div>

        <div className="absolute bottom-1/4 left-16 animate-[fadeIn_0.6s_ease-out_0.8s_both]">
          <div className="w-24 h-28 border-4 border-accent-magenta/20 transform -rotate-12 animate-[pulse_5s_ease-in-out_infinite]">
            <div className="w-full h-full border-2 border-accent-magenta/10 m-1"></div>
          </div>
        </div>

        <div className="absolute top-1/2 right-12 transform -translate-y-1/2 animate-[fadeIn_0.6s_ease-out_1s_both]">
          <div className="flex gap-2">
            <div className="w-5 h-5 bg-accent-magenta/15 border-2 border-accent-magenta/30 animate-[pulse_3s_ease-in-out_infinite]"></div>
            <div className="w-5 h-5 bg-accent-magenta/15 border-2 border-accent-magenta/30 animate-[pulse_3s_ease-in-out_infinite_0.5s]"></div>
            <div className="w-5 h-5 bg-accent-magenta/15 border-2 border-accent-magenta/30 animate-[pulse_3s_ease-in-out_infinite_1s]"></div>
          </div>
        </div>

        <div className="absolute top-40 right-1/4 animate-[fadeIn_0.6s_ease-out_1.2s_both]">
          <div className="transform -rotate-6 animate-[float_8s_ease-in-out_infinite]">
            <span className="text-3xl font-black text-accent-magenta/15 uppercase italic">JOIN!</span>
          </div>
        </div>

        <div className="absolute bottom-1/3 left-1/4 animate-[fadeIn_0.6s_ease-out_1.4s_both]">
          <div className="w-20 h-20 border-4 border-accent-magenta/15 rounded-full transform rotate-45 animate-[pulse_6s_ease-in-out_infinite]">
            <div className="w-full h-full border-2 border-accent-magenta/10 rounded-full m-0.5"></div>
          </div>
        </div>

        <div className="absolute top-2/3 left-20 animate-[fadeIn_0.6s_ease-out_1.6s_both]">
          <div className="transform rotate-12 animate-[float_9s_ease-in-out_infinite]">
            <span className="text-4xl font-black text-accent-magenta/20 uppercase italic">BUILD!</span>
          </div>
        </div>

        <div className="absolute top-1/4 left-1/3 animate-[fadeIn_0.6s_ease-out_1.8s_both]">
          <div className="w-16 h-20 border-4 border-accent-magenta/15 transform rotate-6 animate-[pulse_7s_ease-in-out_infinite]">
            <div className="w-full h-full border-2 border-accent-magenta/10 m-0.5"></div>
          </div>
        </div>

        <div className="absolute bottom-40 right-1/3 animate-[fadeIn_0.6s_ease-out_2s_both]">
          <div className="transform -rotate-12 animate-[float_7s_ease-in-out_infinite]">
            <span className="text-3xl font-black text-accent-magenta/18 uppercase italic">GO!</span>
          </div>
        </div>

        <div className="relative z-10 flex flex-col justify-center px-16">
          <h1 className="text-6xl font-black text-foreground uppercase tracking-tighter font-heading mb-6 animate-[slideUp_0.8s_ease-out]">
            comicOS
          </h1>
          <div className="h-2 w-32 bg-accent-magenta mb-8 animate-[slideRight_0.8s_ease-out_0.2s_both]"></div>
          <p className="text-2xl text-foreground/70 leading-relaxed max-w-md animate-[fadeIn_1s_ease-out_0.4s_both]">
            Join the AI Comic Revolution
          </p>
          <p className="text-lg text-foreground/50 mt-6 max-w-md animate-[fadeIn_1s_ease-out_0.6s_both]">
            Start creating professional comics with AI in minutes. No experience needed.
          </p>
        </div>
      </div>

      <div className="w-full lg:w-1/2 overflow-y-auto">
        <div className="min-h-full flex items-center justify-center p-8 py-12">
          <div className="w-full max-w-md">
            <div className="mb-10">
              <Link href="/" className="inline-flex items-center gap-2 text-foreground/60 hover:text-accent-magenta transition-colors mb-8">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                <span className="text-sm font-medium">Back to Home</span>
              </Link>
              
              <h2 className="text-4xl font-black text-foreground uppercase tracking-tighter font-heading mb-2">
                Create Account
              </h2>
              <p className="text-foreground/60">Start your creative journey today</p>
            </div>

            <form className="space-y-6" onSubmit={handleSignup}>
              {error && (
                <div className="px-4 py-3 bg-red-500/10 border-2 border-red-500/20 text-red-500 text-sm">
                  {error}
                </div>
              )}

              <button
                type="button"
                onClick={handleGoogleSignUp}
                disabled={loading}
                className="w-full px-6 py-3.5 bg-background border-2 border-foreground/10 hover:border-accent-magenta/50 text-foreground font-semibold transition-all flex items-center justify-center gap-3 group disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                <span>Sign up with Google</span>
              </button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-foreground/10"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-background text-foreground/50">Or sign up with email</span>
                </div>
              </div>

              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-foreground mb-2">
                  Full Name <span className="text-accent-magenta">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  disabled={loading}
                  className="w-full px-4 py-3 bg-background border-2 border-foreground/10 focus:border-accent-magenta outline-none transition-colors text-foreground placeholder:text-foreground/30 disabled:opacity-50 disabled:cursor-not-allowed"
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-foreground mb-2">
                  Email Address <span className="text-accent-magenta">*</span>
                </label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={loading}
                  className="w-full px-4 py-3 bg-background border-2 border-foreground/10 focus:border-accent-magenta outline-none transition-colors text-foreground placeholder:text-foreground/30 disabled:opacity-50 disabled:cursor-not-allowed"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-foreground mb-2">
                  Password <span className="text-accent-magenta">*</span>
                </label>
                <input
                  type="password"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                  className="w-full px-4 py-3 bg-background border-2 border-foreground/10 focus:border-accent-magenta outline-none transition-colors text-foreground placeholder:text-foreground/30 disabled:opacity-50 disabled:cursor-not-allowed"
                  placeholder="Create a strong password"
                />
                <p className="text-xs text-foreground/50 mt-1">Must be at least 8 characters</p>
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-semibold text-foreground mb-2">
                  Confirm Password <span className="text-accent-magenta">*</span>
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  disabled={loading}
                  className="w-full px-4 py-3 bg-background border-2 border-foreground/10 focus:border-accent-magenta outline-none transition-colors text-foreground placeholder:text-foreground/30 disabled:opacity-50 disabled:cursor-not-allowed"
                  placeholder="Re-enter your password"
                />
              </div>

              <div className="flex items-start gap-2">
                <input
                  type="checkbox"
                  id="terms"
                  required
                  className="w-4 h-4 mt-1 border-2 border-foreground/20 rounded bg-background checked:bg-accent-magenta checked:border-accent-magenta focus:ring-0"
                />
                <label htmlFor="terms" className="text-sm text-foreground/70">
                  I agree to the{' '}
                  <Link href="/terms" className="text-accent-magenta hover:text-accent-magenta/80 font-medium transition-colors">
                    Terms of Service
                  </Link>
                  {' '}and{' '}
                  <Link href="/privacy" className="text-accent-magenta hover:text-accent-magenta/80 font-medium transition-colors">
                    Privacy Policy
                  </Link>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full px-6 py-3.5 bg-accent-magenta hover:bg-accent-magenta/90 text-background font-bold uppercase tracking-wide transition-all transform hover:scale-[1.01] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Creating Account...</span>
                  </>
                ) : (
                  <span>Create Account</span>
                )}
              </button>
            </form>

            <p className="mt-8 text-center text-sm text-foreground/60">
              Already have an account?{' '}
              <Link href="/login" className="text-accent-magenta hover:text-accent-magenta/80 font-semibold transition-colors">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes slideRight {
          from {
            opacity: 0;
            width: 0;
          }
          to {
            opacity: 1;
            width: 8rem;
          }
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>

      <style jsx global>{`
        .overflow-y-auto::-webkit-scrollbar {
          width: 8px;
        }
        .overflow-y-auto::-webkit-scrollbar-track {
          background: transparent;
        }
        .overflow-y-auto::-webkit-scrollbar-thumb {
          background: #FF005C;
          border-radius: 4px;
        }
        .overflow-y-auto::-webkit-scrollbar-thumb:hover {
          background: #E6004F;
        }
      `}</style>
    </div>
  );
}
