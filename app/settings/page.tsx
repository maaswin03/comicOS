'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/ui/Sidebar';
import Header from '@/components/ui/Header';
import Select from '@/components/ui/Select';
import Alert from '@/components/ui/Alert';
import { useSidebar } from '@/lib/sidebar-context';
import { createClient } from '@/lib/supabase/client';

interface Settings {
  notifications: {
    email_comments: boolean;
    email_likes: boolean;
    email_followers: boolean;
    email_newsletter: boolean;
  };
  privacy: {
    show_email: boolean;
    show_stats: boolean;
    allow_comments: boolean;
  };
  preferences: {
    default_privacy: 'public' | 'private' | 'unlisted';
    default_genre: string;
    auto_save: boolean;
    show_tutorials: boolean;
    enable_hdr_by_default: boolean;
  };
}

export default function SettingsPage() {
  const router = useRouter();
  const { isMinimized } = useSidebar();
  
  const [activeTab, setActiveTab] = useState<'account' | 'notifications' | 'privacy' | 'preferences'>('account');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: 'info' | 'warning' | 'error' | 'success' | 'confirm';
    onConfirm?: () => void;
  }>({ isOpen: false, title: '', message: '', type: 'info' });
  
  const [settings, setSettings] = useState<Settings>({
    notifications: {
      email_comments: true,
      email_likes: true,
      email_followers: true,
      email_newsletter: false,
    },
    privacy: {
      show_email: false,
      show_stats: true,
      allow_comments: true,
    },
    preferences: {
      default_privacy: 'public',
      default_genre: '',
      auto_save: true,
      show_tutorials: true,
      enable_hdr_by_default: false,
    },
  });

  const [passwordData, setPasswordData] = useState({
    current: '',
    new: '',
    confirm: '',
  });

  useEffect(() => {
    const fetchUserData = async () => {
      setLoading(true);
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        router.push('/auth/login');
        return;
      }

      // Load settings from database
      const { data: preferences } = await supabase
        .from('user_preferences')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (preferences) {
        setSettings({
          notifications: {
            email_comments: preferences.email_comments ?? true,
            email_likes: preferences.email_likes ?? true,
            email_followers: preferences.email_followers ?? true,
            email_newsletter: preferences.email_newsletter ?? false,
          },
          privacy: {
            show_email: preferences.show_email ?? false,
            show_stats: preferences.show_stats ?? true,
            allow_comments: preferences.allow_comments ?? true,
          },
          preferences: {
            default_privacy: preferences.default_privacy ?? 'public',
            default_genre: preferences.default_genre ?? '',
            auto_save: preferences.auto_save ?? true,
            show_tutorials: preferences.show_tutorials ?? true,
            enable_hdr_by_default: preferences.enable_hdr_by_default ?? false,
          },
        });
      }

      setLoading(false);
    };

    fetchUserData();
  }, [router]);

  const saveSettings = async () => {
    setSaving(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      setSaving(false);
      return;
    }

    // Upsert preferences to database
    const { error } = await supabase
      .from('user_preferences')
      .upsert({
        user_id: user.id,
        email_comments: settings.notifications.email_comments,
        email_likes: settings.notifications.email_likes,
        email_followers: settings.notifications.email_followers,
        email_newsletter: settings.notifications.email_newsletter,
        show_email: settings.privacy.show_email,
        show_stats: settings.privacy.show_stats,
        allow_comments: settings.privacy.allow_comments,
        default_privacy: settings.preferences.default_privacy,
        default_genre: settings.preferences.default_genre,
        auto_save: settings.preferences.auto_save,
        show_tutorials: settings.preferences.show_tutorials,
        enable_hdr_by_default: settings.preferences.enable_hdr_by_default,
      });

    if (error) {
      setAlert({
        isOpen: true,
        title: 'Error',
        message: 'Failed to save settings',
        type: 'error',
      });
    } else {
      setAlert({
        isOpen: true,
        title: 'Success',
        message: 'Settings saved successfully!',
        type: 'success',
      });
    }
    setSaving(false);
  };

  const changePassword = async () => {
    if (passwordData.new !== passwordData.confirm) {
      setAlert({
        isOpen: true,
        title: 'Error',
        message: 'New passwords do not match!',
        type: 'error',
      });
      return;
    }

    if (passwordData.new.length < 8) {
      setAlert({
        isOpen: true,
        title: 'Error',
        message: 'Password must be at least 8 characters long',
        type: 'error',
      });
      return;
    }

    setSaving(true);
    const supabase = createClient();
    
    const { error } = await supabase.auth.updateUser({
      password: passwordData.new
    });

    if (error) {
      setAlert({
        isOpen: true,
        title: 'Error',
        message: 'Failed to change password',
        type: 'error',
      });
    } else {
      setAlert({
        isOpen: true,
        title: 'Success',
        message: 'Password changed successfully!',
        type: 'success',
      });
      setPasswordData({ current: '', new: '', confirm: '' });
    }
    setSaving(false);
  };

  const deleteAccount = async () => {
    setAlert({
      isOpen: true,
      title: 'Delete Account',
      message: 'Are you sure you want to delete your account? This action cannot be undone and all your data will be permanently deleted.',
      type: 'confirm',
      onConfirm: async () => {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        
        if (!user) return;

        // Delete all user data
        const { error } = await supabase
          .from('projects')
          .delete()
          .eq('user_id', user.id);

        if (error) {
          setAlert({
            isOpen: true,
            title: 'Error',
            message: 'Failed to delete account',
            type: 'error',
          });
        } else {
          await supabase.auth.signOut();
          router.push('/');
        }
      },
    });
  };

  const tabs = [
    { id: 'account', label: 'Account' },
    { id: 'notifications', label: 'Notifications' },
    { id: 'privacy', label: 'Privacy' },
    { id: 'preferences', label: 'Preferences' },
  ];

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
      <Sidebar currentPath="/settings" />
      
      <main className={`flex-1 transition-all duration-300 ${isMinimized ? 'lg:ml-16' : 'lg:ml-64'}`}>
        <Header title="Settings" subtitle="Manage your account and preferences" />

        <div className="px-4 sm:px-6 lg:px-8 pb-6 lg:pb-8 pt-6">
          <div className="max-w-7xl mx-auto">
            {/* Tabs */}
            <div className="flex gap-1 sm:gap-2 border-b-2 border-foreground/10 mb-6 sm:mb-8 overflow-x-auto scrollbar-hide">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as 'account' | 'notifications' | 'privacy' | 'preferences')}
                  className={`px-3 sm:px-6 py-3 sm:py-4 font-bold uppercase text-[10px] sm:text-xs tracking-wider whitespace-nowrap transition-all ${
                    activeTab === tab.id
                      ? 'text-accent-magenta border-b-2 border-accent-magenta -mb-0.5'
                      : 'text-foreground/60 hover:text-foreground'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Account Tab */}
            {activeTab === 'account' && (
              <div className="space-y-6 sm:space-y-8">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-foreground mb-2 sm:mb-4">Account Security</h2>
                  <p className="text-sm sm:text-base text-foreground/60 mb-4 sm:mb-6">Manage your password and account security</p>
                </div>

                <div className="space-y-4">
                  <h3 className="text-base sm:text-lg font-bold text-foreground uppercase tracking-wide">Change Password</h3>
                  
                  <div>
                    <label className="block text-sm font-bold text-foreground mb-2 uppercase tracking-wide">Current Password</label>
                    <input
                      type="password"
                      value={passwordData.current}
                      onChange={(e) => setPasswordData({ ...passwordData, current: e.target.value })}
                      className="w-full max-w-md px-4 py-3 bg-foreground/5 border-2 border-foreground/10 text-foreground focus:outline-none focus:border-accent-magenta transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-foreground mb-2 uppercase tracking-wide">New Password</label>
                    <input
                      type="password"
                      value={passwordData.new}
                      onChange={(e) => setPasswordData({ ...passwordData, new: e.target.value })}
                      className="w-full max-w-md px-4 py-3 bg-foreground/5 border-2 border-foreground/10 text-foreground focus:outline-none focus:border-accent-magenta transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-foreground mb-2 uppercase tracking-wide">Confirm New Password</label>
                    <input
                      type="password"
                      value={passwordData.confirm}
                      onChange={(e) => setPasswordData({ ...passwordData, confirm: e.target.value })}
                      className="w-full max-w-md px-4 py-3 bg-foreground/5 border-2 border-foreground/10 text-foreground focus:outline-none focus:border-accent-magenta transition-all"
                    />
                  </div>

                  <button
                    onClick={changePassword}
                    disabled={saving}
                    className="w-full sm:w-auto px-6 sm:px-8 py-3 bg-accent-cyan text-background font-bold uppercase text-sm tracking-wider hover:bg-accent-cyan/90 transition-colors disabled:opacity-50 border-2 border-accent-cyan"
                  >
                    {saving ? 'Changing...' : 'Change Password'}
                  </button>
                </div>

                <div className="pt-6 sm:pt-8 border-t-2 border-foreground/10">
                  <h3 className="text-base sm:text-lg font-bold text-red-500 mb-4">Danger Zone</h3>
                  <div className="p-4 sm:p-6 border-2 border-red-500/20 bg-red-500/5">
                    <h4 className="font-bold text-foreground mb-2">Delete Account</h4>
                    <p className="text-xs sm:text-sm text-foreground/60 mb-4">
                      Once you delete your account, there is no going back. All your projects, characters, and data will be permanently deleted.
                    </p>
                    <button
                      onClick={deleteAccount}
                      className="w-full sm:w-auto px-6 py-2 bg-red-500 text-white font-bold hover:bg-red-600 transition-colors"
                    >
                      Delete Account
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-foreground mb-2 sm:mb-4">Notification Preferences</h2>
                  <p className="text-sm sm:text-base text-foreground/60 mb-4 sm:mb-6">Choose what notifications you want to receive</p>
                </div>

                <div className="space-y-3 sm:space-y-4">
                  {Object.entries(settings.notifications).map(([key, value]) => (
                    <label key={key} className="flex items-center justify-between p-3 sm:p-4 border border-foreground/10 hover:bg-foreground/5 cursor-pointer gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="text-sm sm:text-base font-bold text-foreground capitalize truncate">
                          {key.replace('email_', '').replace('_', ' ')}
                        </div>
                        <div className="text-xs sm:text-sm text-foreground/60">
                          Receive email notifications for {key.replace('email_', '').replace('_', ' ')}
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={value}
                        onChange={(e) => setSettings({
                          ...settings,
                          notifications: { ...settings.notifications, [key]: e.target.checked }
                        })}
                        className="w-5 h-5 accent-accent-magenta shrink-0"
                      />
                    </label>
                  ))}
                </div>

                <button
                  onClick={saveSettings}
                  className="w-full sm:w-auto px-6 sm:px-8 py-3 bg-accent-magenta text-background font-bold hover:bg-accent-magenta/90 transition-colors"
                >
                  Save Preferences
                </button>
              </div>
            )}

            {/* Privacy Tab */}
            {activeTab === 'privacy' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-foreground mb-2 sm:mb-4">Privacy Settings</h2>
                  <p className="text-sm sm:text-base text-foreground/60 mb-4 sm:mb-6">Control your privacy and visibility</p>
                </div>

                <div className="space-y-3 sm:space-y-4">
                  {Object.entries(settings.privacy).map(([key, value]) => (
                    <label key={key} className="flex items-center justify-between p-3 sm:p-4 border border-foreground/10 hover:bg-foreground/5 cursor-pointer gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="text-sm sm:text-base font-bold text-foreground capitalize truncate">
                          {key.replace('_', ' ')}
                        </div>
                        <div className="text-xs sm:text-sm text-foreground/60">
                          {key === 'show_email' && 'Display email on public profile'}
                          {key === 'show_stats' && 'Show view and like counts on public profile'}
                          {key === 'allow_comments' && 'Allow comments on your published comics'}
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={value}
                        onChange={(e) => setSettings({
                          ...settings,
                          privacy: { ...settings.privacy, [key]: e.target.checked }
                        })}
                        className="w-5 h-5 accent-accent-magenta shrink-0"
                      />
                    </label>
                  ))}
                </div>

                <button
                  onClick={saveSettings}
                  className="w-full sm:w-auto px-6 sm:px-8 py-3 bg-accent-magenta text-background font-bold hover:bg-accent-magenta/90 transition-colors"
                >
                  Save Settings
                </button>
              </div>
            )}

            {/* Preferences Tab */}
            {activeTab === 'preferences' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-foreground mb-2 sm:mb-4 uppercase tracking-wide">App Preferences</h2>
                  <p className="text-sm sm:text-base text-foreground/60 mb-4 sm:mb-6">Customize your experience</p>
                </div>

                <div className="space-y-6">
                  <div className="max-w-md">
                    <Select
                      label="Default Privacy"
                      value={settings.preferences.default_privacy}
                      onChange={(value) => setSettings({
                        ...settings,
                        preferences: { ...settings.preferences, default_privacy: value as 'public' | 'private' | 'unlisted' }
                      })}
                      options={[
                        { value: 'public', label: 'Public' },
                        { value: 'private', label: 'Private' },
                        { value: 'unlisted', label: 'Unlisted' }
                      ]}
                      helpText="Default privacy setting for new projects"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-foreground mb-2 uppercase tracking-wide">Default Genre</label>
                    <input
                      type="text"
                      value={settings.preferences.default_genre}
                      onChange={(e) => setSettings({
                        ...settings,
                        preferences: { ...settings.preferences, default_genre: e.target.value }
                      })}
                      placeholder="e.g., Fantasy, Sci-Fi, Action"
                      className="w-full max-w-md px-4 py-3 bg-foreground/5 border-2 border-foreground/10 text-foreground focus:outline-none focus:border-accent-magenta transition-all"
                    />
                  </div>

                  <label className="flex items-center justify-between p-3 sm:p-4 border-2 border-foreground/10 hover:bg-foreground/5 cursor-pointer transition-all gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="text-sm sm:text-base font-bold text-foreground">Auto-save</div>
                      <div className="text-xs sm:text-sm text-foreground/60">Automatically save your work while creating</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.preferences.auto_save}
                      onChange={(e) => setSettings({
                        ...settings,
                        preferences: { ...settings.preferences, auto_save: e.target.checked }
                      })}
                      className="w-5 h-5 accent-accent-magenta shrink-0"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3 sm:p-4 border border-foreground/10 hover:bg-foreground/5 cursor-pointer gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="text-sm sm:text-base font-bold text-foreground">Show Tutorials</div>
                      <div className="text-xs sm:text-sm text-foreground/60">Display helpful tips and tutorials</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.preferences.show_tutorials}
                      onChange={(e) => setSettings({
                        ...settings,
                        preferences: { ...settings.preferences, show_tutorials: e.target.checked }
                      })}
                      className="w-5 h-5 accent-accent-magenta shrink-0"
                    />
                  </label>

                  {/* HDR Toggle */}
                  <div className="border-2 border-accent-magenta/20 bg-accent-magenta/5 p-4 sm:p-5">
                    <label className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 cursor-pointer">
                      <div className="flex items-start gap-3 sm:gap-4 flex-1">
                        <svg 
                          className="w-6 h-6 sm:w-8 sm:h-8 text-accent-magenta shrink-0 mt-1 sm:mt-0" 
                          fill="none" 
                          stroke="currentColor" 
                          viewBox="0 0 24 24"
                        >
                          <path 
                            strokeLinecap="round" 
                            strokeLinejoin="round" 
                            strokeWidth={2} 
                            d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" 
                          />
                        </svg>
                        <div className="flex-1 min-w-0">
                          <div className="text-base sm:text-lg font-black text-foreground uppercase tracking-wide">Enable HDR by Default</div>
                          <div className="text-xs sm:text-sm text-foreground/70 mt-1">
                            Generate all images in HDR (16-bit, Rec.2020 color space) for professional printing quality
                          </div>
                          <div className="text-xs text-accent-magenta mt-2 font-bold">
                            ✨ Recommended for professional comic production and print
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSettings({
                          ...settings,
                          preferences: { ...settings.preferences, enable_hdr_by_default: !settings.preferences.enable_hdr_by_default }
                        })}
                        className={`relative inline-flex h-10 w-16 items-center rounded-full transition-colors shrink-0 ${
                          settings.preferences.enable_hdr_by_default ? 'bg-accent-magenta' : 'bg-foreground/20'
                        }`}
                      >
                        <span
                          className={`inline-block h-8 w-8 transform rounded-full bg-background shadow-lg transition-transform ${
                            settings.preferences.enable_hdr_by_default ? 'translate-x-7' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </label>
                  </div>
                </div>

                <button
                  onClick={saveSettings}
                  disabled={saving}
                  className="w-full sm:w-auto px-6 sm:px-8 py-3 bg-accent-magenta text-background font-bold hover:bg-accent-magenta/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? 'Saving...' : 'Save Preferences'}
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      <Alert
        isOpen={alert.isOpen}
        onClose={() => setAlert({ ...alert, isOpen: false })}
        onConfirm={alert.onConfirm}
        title={alert.title}
        message={alert.message}
        type={alert.type}
      />
    </div>
  );
}
