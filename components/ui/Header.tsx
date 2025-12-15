'use client';

import { useSidebar } from '@/lib/sidebar-context';

interface HeaderProps {
  title: string;
  subtitle: string;
  action?: {
    label: string;
    onClick: () => void;
    icon?: React.ReactNode;
    badge?: string;
  };
}

export default function Header({ title, subtitle, action }: HeaderProps) {
  const { isMinimized, setIsMinimized } = useSidebar();

  return (
    <div className="sticky top-0 z-30 bg-background border-b border-foreground/5">
      <div className="h-16 flex items-center justify-between px-5 bg-accent-magenta/[0.02]">
        <div className="flex items-center">
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            className="hidden lg:flex w-10 h-10 items-center justify-center transition-colors group flex-shrink-0 mr-4 border-r border-foreground/5 pr-4 active:bg-accent-magenta/5"
            aria-label={isMinimized ? 'Expand sidebar' : 'Minimize sidebar'}
            title={isMinimized ? 'Expand sidebar' : 'Minimize sidebar'}
          >
            <svg className="w-5 h-5 text-foreground/40 group-hover:text-accent-magenta transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isMinimized ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7" />
              )}
            </svg>
          </button>
          
          <div>
            <h1 className="text-lg font-black text-foreground uppercase tracking-tight font-heading leading-none">
              {title}
            </h1>
            <p className="text-[10px] text-accent-magenta font-bold tracking-wide mt-0.5">
              {subtitle}
            </p>
          </div>
        </div>

        {action && (
          <div className="flex items-center gap-3">
            {action.badge && (
              <span className="hidden sm:inline-flex items-center px-2.5 py-1 bg-accent-magenta/10 text-accent-magenta text-xs font-bold">
                {action.badge}
              </span>
            )}
            <button
              onClick={action.onClick}
              className="group flex items-center gap-2 px-4 py-2 bg-accent-magenta text-background font-black text-xs uppercase tracking-wide hover:bg-accent-magenta/90 transition-all"
            >
              <span>{action.label}</span>
              {action.icon && (
                <span className="group-hover:translate-x-0.5 transition-transform">
                  {action.icon}
                </span>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
