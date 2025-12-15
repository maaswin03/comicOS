'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  signOut: async () => {},
});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const userId = localStorage.getItem('user_id');
        const authToken = localStorage.getItem('auth_token');
        const expiresAt = localStorage.getItem('session_expires');

        if (userId && authToken && expiresAt) {
          const expiryTime = parseInt(expiresAt);
          const currentTime = Math.floor(Date.now() / 1000);

          if (expiryTime > currentTime) {
            const { data: { session: currentSession } } = await supabase.auth.getSession();
            setSession(currentSession);
            setUser(currentSession?.user ?? null);
          } else {
            localStorage.removeItem('user_id');
            localStorage.removeItem('auth_token');
            localStorage.removeItem('session_expires');
          }
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, currentSession) => {
        if (event === 'SIGNED_IN' && currentSession) {
          localStorage.setItem('user_id', currentSession.user.id);
          localStorage.setItem('auth_token', currentSession.access_token);
          localStorage.setItem('session_expires', currentSession.expires_at?.toString() || '');
        }
        
        if (event === 'SIGNED_OUT') {
          localStorage.removeItem('user_id');
          localStorage.removeItem('auth_token');
          localStorage.removeItem('session_expires');
        }

        setSession(currentSession);
        setUser(currentSession?.user ?? null);
        setLoading(false);
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    try {
      try {
        await fetch('/api/auth/signout', { method: 'POST' });
      } catch {}
      await supabase.auth.signOut();
      if (typeof window !== 'undefined') {
        localStorage.removeItem('user_id');
        localStorage.removeItem('auth_token');
        localStorage.removeItem('session_expires');
      }
      setUser(null);
      setSession(null);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
