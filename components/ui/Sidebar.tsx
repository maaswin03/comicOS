'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useSidebar } from '@/lib/sidebar-context';
import { useRouter } from 'next/navigation';

interface SidebarProps {
  currentPath?: string;
}

export default function Sidebar({ currentPath = '/' }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { isMinimized, setIsMinimized } = useSidebar();
  const { user, signOut } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await signOut();
    router.push('/login');
  };

  const menuItems = [
    {
      name: 'Dashboard',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
      path: '/dashboard',
      badge: null,
    },
    {
      name: 'Create Comic',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      ),
      path: '/create',
      badge: 'AI',
    },
    {
      name: 'My Comics',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      ),
      path: '/my-comics',
      badge: null,
    },
    {
      name: 'Gallery',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
      path: '/gallery',
      badge: null,
    },
    {
      name: 'FIBO Studio',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
      path: '/studio',
      badge: 'PRO',
    },
    {
      name: 'Consistency',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 16a1 1 0 011-1h4a1 1 0 011 1v3a1 1 0 01-1 1H5a1 1 0 01-1-1v-3zM14 12a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1h-4a1 1 0 01-1-1v-7z" />
        </svg>
      ),
      path: '/consistency',
      badge: 'NEW',
    },
    {
      name: 'Analytics',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      path: '/analytics',
      badge: null,
    },
    {
      name: 'Public Comics',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
        </svg>
      ),
      path: '/public-comics',
      badge: null,
    },
    {
      name: 'Templates',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 16a1 1 0 011-1h4a1 1 0 011 1v3a1 1 0 01-1 1H5a1 1 0 01-1-1v-3zM14 12a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1h-4a1 1 0 01-1-1v-7z" />
        </svg>
      ),
      path: '/templates',
      badge: null,
    },
    {
      name: 'Settings',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
      path: '/settings',
      badge: null,
    },
  ];

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-6 left-6 z-50 p-3 bg-accent-magenta text-background hover:bg-accent-magenta/90 transition-all shadow-lg"
        aria-label="Toggle menu"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          {isOpen ? (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          ) : (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          )}
        </svg>
      </button>

      <aside
        className={`fixed left-0 top-0 h-screen bg-background border-r border-foreground/5 z-40 transition-all duration-300 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 ${isMinimized ? 'w-16' : 'w-64'} flex flex-col`}
      >
        {/* Header */}
        <div className={`h-16 border-b border-foreground/5 flex items-center justify-center ${isMinimized ? 'px-3' : 'px-5'} bg-accent-magenta/[0.02]`}>
          {isMinimized ? (
            <Link href="/" className="w-10 h-10 bg-accent-magenta flex items-center justify-center">
              <span className="text-background font-black text-lg">C</span>
            </Link>
          ) : (
            <Link href="/" className="flex items-center gap-2.5 w-full">
              <div className="w-10 h-10 bg-accent-magenta flex items-center justify-center flex-shrink-0">
                <span className="text-background font-black text-lg">C</span>
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-lg font-black text-foreground uppercase tracking-tight font-heading leading-none truncate">
                  comicOS
                </h1>
                <p className="text-[10px] text-accent-magenta font-bold tracking-wide">AI STUDIO</p>
              </div>
            </Link>
          )}
        </div>

        {/* Navigation */}
        <nav className={`flex-1 overflow-y-auto ${isMinimized ? 'py-3' : 'py-4 px-3'}`}>
          {!isMinimized && (
            <p className="px-3 pb-2 text-[10px] font-bold text-foreground/30 uppercase tracking-wider">
              Workspace
            </p>
          )}
          <div className="space-y-0.5">
            {menuItems.map((item) => {
              const isActive = currentPath === item.path;
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`relative flex items-center gap-3 ${isMinimized ? 'justify-center h-12 mx-1' : 'h-10 px-3 mx-0'} transition-all group ${
                    isActive
                      ? 'bg-accent-magenta text-background'
                      : 'text-foreground/60 hover:text-foreground hover:bg-foreground/[0.03]'
                  }`}
                  title={isMinimized ? item.name : undefined}
                >
                  <span className={`flex-shrink-0 ${isActive ? 'text-background' : 'text-foreground/40 group-hover:text-accent-magenta'} transition-colors`}>
                    {item.icon}
                  </span>
                  {!isMinimized && (
                    <>
                      <span className="text-sm font-semibold truncate flex-1">{item.name}</span>
                      {item.badge && (
                        <span className={`px-1.5 py-0.5 text-[10px] font-black rounded-sm ${
                          isActive 
                            ? 'bg-background/20 text-background' 
                            : 'bg-accent-magenta/10 text-accent-magenta'
                        }`}>
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                  {isActive && !isMinimized && (
                    <div className="absolute right-0 top-0 bottom-0 w-0.5 bg-background"></div>
                  )}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Footer */}
        <div className={`border-t border-foreground/5 ${isMinimized ? 'py-3' : 'p-3'} bg-accent-magenta/[0.02]`}>
          {!isMinimized ? (
            <>
              <Link
                href="/profile"
                className="flex items-center gap-2.5 px-3 py-2.5 hover:bg-accent-magenta/5 transition-colors group mb-1"
              >
                <div className="w-9 h-9 bg-linear-to-br from-accent-magenta to-accent-magenta/80 flex items-center justify-center font-black text-background text-xs flex-shrink-0">
                  {user?.user_metadata?.name?.substring(0, 2).toUpperCase() || user?.email?.substring(0, 2).toUpperCase() || 'U'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-foreground truncate group-hover:text-accent-magenta transition-colors">
                    {user?.user_metadata?.name || 'User'}
                  </p>
                  <p className="text-[11px] text-foreground/70 truncate font-medium">{user?.email || ''}</p>
                </div>
              </Link>
              
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 text-left hover:bg-red-500/5 transition-colors group"
              >
                <svg className="w-4 h-4 text-foreground/40 group-hover:text-red-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span className="text-xs font-semibold text-foreground/60 group-hover:text-red-500 transition-colors">Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/profile"
                className="flex items-center justify-center py-3 mb-1 hover:bg-accent-magenta/5 transition-colors group"
                title={user?.user_metadata?.name || user?.email || 'Profile'}
              >
                <div className="w-9 h-9 bg-linear-to-br from-accent-magenta to-accent-magenta/80 flex items-center justify-center font-black text-background text-xs">
                  {user?.user_metadata?.name?.substring(0, 2).toUpperCase() || user?.email?.substring(0, 2).toUpperCase() || 'U'}
                </div>
              </Link>
              
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center py-3 hover:bg-red-500/5 transition-colors group"
                title="Logout"
              >
                <svg className="w-4 h-4 text-foreground/40 group-hover:text-red-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </>
          )}
        </div>
      </aside>

      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-background/90 backdrop-blur-sm z-30"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
