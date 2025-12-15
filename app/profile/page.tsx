"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/ui/Sidebar";
import Header from "@/components/ui/Header";
import Alert from "@/components/ui/Alert";
import { useSidebar } from "@/lib/sidebar-context";
import { createClient } from "@/lib/supabase/client";
import { User } from "@supabase/supabase-js";
import Link from "next/link";

interface ProfileData {
  email: string;
  created_at: string;
  username: string;
  bio: string;
  website: string;
  location: string;
  totalProjects: number;
  publishedProjects: number;
  draftProjects: number;
  totalCharacters: number;
  totalEnvironments: number;
  publicComics: number;
}

export default function ProfilePage() {
  const router = useRouter();
  const { isMinimized } = useSidebar();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [, setUser] = useState<User | null>(null);
  const [error, setError] = useState("");
  const [alert, setAlert] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: 'info' | 'warning' | 'error' | 'success' | 'confirm';
  }>({ isOpen: false, title: '', message: '', type: 'info' });

  const loadProfile = useCallback(async () => {
    try {
      const supabase = createClient();
      
      // Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        router.push("/login");
        return;
      }

      setUser(user);

      // Get user's projects
      const { data: projects, error: projectsError } = await supabase
        .from("projects")
        .select("id, status, privacy_status")
        .eq("user_id", user.id);

      if (projectsError) throw projectsError;

      // Get user's characters
      const { data: characters, error: charactersError } = await supabase
        .from("characters")
        .select("id")
        .eq("user_id", user.id);

      if (charactersError) throw charactersError;

      // Get user's environments
      const { data: environments, error: environmentsError } = await supabase
        .from("environments")
        .select("id")
        .eq("user_id", user.id);

      if (environmentsError) throw environmentsError;

      const publishedProjects = projects?.filter(p => p.status === "published").length || 0;
      const draftProjects = projects?.filter(p => p.status === "draft").length || 0;
      const publicComics = projects?.filter(p => p.privacy_status === "public").length || 0;

      setProfileData({
        email: user.email || "",
        created_at: user.created_at,
        username: user.user_metadata?.username || user.email?.split('@')[0] || 'User',
        bio: user.user_metadata?.bio || '',
        website: user.user_metadata?.website || '',
        location: user.user_metadata?.location || '',
        totalProjects: projects?.length || 0,
        publishedProjects,
        draftProjects,
        totalCharacters: characters?.length || 0,
        totalEnvironments: environments?.length || 0,
        publicComics,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load profile");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const saveProfile = async () => {
    setSaving(true);
    const supabase = createClient();
    
    const { error } = await supabase.auth.updateUser({
      data: {
        username: profileData?.username,
        bio: profileData?.bio,
        website: profileData?.website,
        location: profileData?.location,
      }
    });

    if (error) {
      setAlert({
        isOpen: true,
        title: 'Error',
        message: 'Failed to update profile',
        type: 'error',
      });
    } else {
      setAlert({
        isOpen: true,
        title: 'Success',
        message: 'Profile updated successfully!',
        type: 'success',
      });
    }
    setSaving(false);
  };

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-background">
        <Sidebar currentPath="/settings" />
        <main className={`flex-1 transition-all duration-300 ${isMinimized ? 'lg:ml-16' : 'lg:ml-64'}`}>
          <Header title="Settings" subtitle="Loading..." />
          <div className="flex items-center justify-center h-[calc(100vh-80px)]">
            <svg className="animate-spin h-12 w-12 text-accent-magenta" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar currentPath="/profile" />
      
      <main className={`flex-1 transition-all duration-300 ${isMinimized ? 'lg:ml-16' : 'lg:ml-64'}`}>
        <Header title="Profile" subtitle="Manage your account" />

        <div className="px-4 sm:px-6 lg:px-8 pb-6 lg:pb-8 pt-6 space-y-6">
          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border-2 border-red-500/20 text-red-500">
              {error}
            </div>
          )}

          <div className="max-w-7xl mx-auto space-y-6">
            {/* Account Information */}
            <div className="bg-background border-2 border-foreground/10 p-4 sm:p-6 md:p-8">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tighter">
                  Account Information
                </h2>
                <button
                  onClick={handleSignOut}
                  className="px-4 sm:px-6 py-2 border-2 border-foreground/20 text-foreground text-sm sm:text-base font-bold uppercase tracking-wide hover:border-accent-magenta hover:text-accent-magenta transition-all"
                >
                  Sign Out
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-foreground/60 mb-2 uppercase tracking-wide">
                    Email Address
                  </label>
                  <div className="px-4 py-3 bg-foreground/5 border-2 border-foreground/10 text-foreground">
                    {profileData?.email}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-foreground/60 mb-2 uppercase tracking-wide">
                    Member Since
                  </label>
                  <div className="px-4 py-3 bg-foreground/5 border-2 border-foreground/10 text-foreground">
                    {profileData?.created_at && formatDate(profileData.created_at)}
                  </div>
                </div>
              </div>
            </div>

            {/* Profile Information */}
            <div className="bg-background border-2 border-foreground/10 p-4 sm:p-6 md:p-8">
              <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tighter mb-6">
                Profile Information
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                <div>
                  <label className="block text-sm font-bold text-foreground/60 mb-2 uppercase tracking-wide">
                    Username
                  </label>
                  <input
                    type="text"
                    value={profileData?.username || ''}
                    onChange={(e) => setProfileData(profileData ? { ...profileData, username: e.target.value } : null)}
                    className="w-full px-4 py-3 bg-foreground/5 border-2 border-foreground/10 text-foreground focus:outline-none focus:border-accent-magenta transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-foreground/60 mb-2 uppercase tracking-wide">
                    Website
                  </label>
                  <input
                    type="url"
                    value={profileData?.website || ''}
                    onChange={(e) => setProfileData(profileData ? { ...profileData, website: e.target.value } : null)}
                    placeholder="https://yourwebsite.com"
                    className="w-full px-4 py-3 bg-foreground/5 border-2 border-foreground/10 text-foreground focus:outline-none focus:border-accent-magenta transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-foreground/60 mb-2 uppercase tracking-wide">
                    Location
                  </label>
                  <input
                    type="text"
                    value={profileData?.location || ''}
                    onChange={(e) => setProfileData(profileData ? { ...profileData, location: e.target.value } : null)}
                    placeholder="City, Country"
                    className="w-full px-4 py-3 bg-foreground/5 border-2 border-foreground/10 text-foreground focus:outline-none focus:border-accent-magenta transition-all"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-foreground/60 mb-2 uppercase tracking-wide">
                    Bio
                  </label>
                  <textarea
                    value={profileData?.bio || ''}
                    onChange={(e) => setProfileData(profileData ? { ...profileData, bio: e.target.value } : null)}
                    placeholder="Tell us about yourself..."
                    rows={4}
                    className="w-full px-4 py-3 bg-foreground/5 border-2 border-foreground/10 text-foreground focus:outline-none focus:border-accent-magenta transition-all resize-none"
                  />
                </div>
              </div>

              <button
                onClick={saveProfile}
                disabled={saving}
                className="mt-6 w-full sm:w-auto px-6 sm:px-8 py-3 bg-accent-magenta text-background font-bold uppercase text-sm tracking-wider hover:bg-accent-magenta/90 transition-colors disabled:opacity-50 border-2 border-accent-magenta"
              >
                {saving ? 'Saving...' : 'Save Profile'}
              </button>
            </div>

            {/* Statistics */}
            <div className="bg-background border-2 border-foreground/10 p-4 sm:p-6 md:p-8">
              <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tighter mb-6">
                Your Statistics
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="border-2 border-foreground/10 p-4 sm:p-6 hover:border-accent-magenta/50 transition-colors">
                  <div className="text-3xl sm:text-4xl font-black text-accent-magenta mb-2">
                    {profileData?.totalProjects}
                  </div>
                  <div className="text-xs font-bold text-foreground/60 uppercase tracking-wider">
                    Total Projects
                  </div>
                </div>

                <div className="border-2 border-foreground/10 p-4 sm:p-6 hover:border-accent-magenta/50 transition-colors">
                  <div className="text-3xl sm:text-4xl font-black text-accent-magenta mb-2">
                    {profileData?.publishedProjects}
                  </div>
                  <div className="text-xs font-bold text-foreground/60 uppercase tracking-wider">
                    Published
                  </div>
                </div>

                <div className="border-2 border-foreground/10 p-4 sm:p-6 hover:border-accent-magenta/50 transition-colors">
                  <div className="text-3xl sm:text-4xl font-black text-accent-magenta mb-2">
                    {profileData?.totalCharacters}
                  </div>
                  <div className="text-xs font-bold text-foreground/60 uppercase tracking-wider">
                    Characters
                  </div>
                </div>

                <div className="border-2 border-foreground/10 p-4 sm:p-6 hover:border-accent-magenta/50 transition-colors">
                  <div className="text-3xl sm:text-4xl font-black text-accent-magenta mb-2">
                    {profileData?.totalEnvironments}
                  </div>
                  <div className="text-xs font-bold text-foreground/60 uppercase tracking-wider">
                    Environments
                  </div>
                </div>

                <div className="border-2 border-foreground/10 p-4 sm:p-6 hover:border-accent-magenta/50 transition-colors">
                  <div className="text-3xl sm:text-4xl font-black text-accent-magenta mb-2">
                    {profileData?.publicComics}
                  </div>
                  <div className="text-xs font-bold text-foreground/60 uppercase tracking-wider">
                    Public Comics
                  </div>
                </div>

                <div className="border-2 border-foreground/10 p-4 sm:p-6 hover:border-accent-magenta/50 transition-colors">
                  <div className="text-3xl sm:text-4xl font-black text-accent-magenta mb-2">
                    {profileData?.draftProjects}
                  </div>
                  <div className="text-xs font-bold text-foreground/60 uppercase tracking-wider">
                    Drafts
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-background border-2 border-foreground/10 p-4 sm:p-6 md:p-8">
              <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tighter mb-6">
                Quick Actions
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Link
                  href="/dashboard"
                  className="p-4 sm:p-6 border-2 border-foreground/10 hover:border-accent-magenta/50 transition-all group"
                >
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-accent-magenta/10 border-2 border-accent-magenta/20 flex items-center justify-center group-hover:bg-accent-magenta/20 transition-colors shrink-0">
                      <svg className="w-5 h-5 sm:w-6 sm:h-6 text-accent-magenta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-foreground mb-1 text-sm sm:text-base">Dashboard</h3>
                      <p className="text-xs sm:text-sm text-foreground/60 truncate">View your projects</p>
                    </div>
                  </div>
                </Link>

                <Link
                  href="/create"
                  className="p-4 sm:p-6 border-2 border-foreground/10 hover:border-accent-magenta/50 transition-all group"
                >
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-accent-magenta/10 border-2 border-accent-magenta/20 flex items-center justify-center group-hover:bg-accent-magenta/20 transition-colors shrink-0">
                      <svg className="w-5 h-5 sm:w-6 sm:h-6 text-accent-magenta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-foreground mb-1 text-sm sm:text-base">Create Comic</h3>
                      <p className="text-xs sm:text-sm text-foreground/60 truncate">Start a new project</p>
                    </div>
                  </div>
                </Link>

                <Link
                  href="/settings"
                  className="p-4 sm:p-6 border-2 border-foreground/10 hover:border-accent-magenta/50 transition-all group"
                >
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-accent-magenta/10 border-2 border-accent-magenta/20 flex items-center justify-center group-hover:bg-accent-magenta/20 transition-colors shrink-0">
                      <svg className="w-5 h-5 sm:w-6 sm:h-6 text-accent-magenta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-foreground mb-1 text-sm sm:text-base">Settings</h3>
                      <p className="text-xs sm:text-sm text-foreground/60 truncate">Manage preferences</p>
                    </div>
                  </div>
                </Link>

                <Link
                  href="/gallery"
                  className="p-4 sm:p-6 border-2 border-foreground/10 hover:border-accent-magenta/50 transition-all group"
                >
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-accent-magenta/10 border-2 border-accent-magenta/20 flex items-center justify-center group-hover:bg-accent-magenta/20 transition-colors shrink-0">
                      <svg className="w-5 h-5 sm:w-6 sm:h-6 text-accent-magenta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-foreground mb-1 text-sm sm:text-base">Gallery</h3>
                      <p className="text-xs sm:text-sm text-foreground/60 truncate">Browse comics</p>
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Alert
        isOpen={alert.isOpen}
        onClose={() => setAlert({ ...alert, isOpen: false })}
        title={alert.title}
        message={alert.message}
        type={alert.type}
      />
    </div>
  );
}
