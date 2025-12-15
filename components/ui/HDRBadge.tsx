interface HDRBadgeProps {
  isHDR?: boolean;
  colorDepth?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function HDRBadge({ isHDR, colorDepth, className = '', size = 'md' }: HDRBadgeProps) {
  if (!isHDR) return null;

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-[10px]',
    md: 'px-2.5 py-1 text-xs',
    lg: 'px-3 py-1.5 text-sm',
  };

  return (
    <div 
      className={`inline-flex items-center gap-1.5 bg-gradient-to-r from-accent-magenta to-accent-cyan text-background font-black uppercase tracking-wider shadow-lg ${sizeClasses[size]} ${className}`}
      title={`HDR Mode Enabled${colorDepth ? ` (${colorDepth})` : ''}`}
    >
      <svg 
        className={`${size === 'sm' ? 'w-3 h-3' : size === 'md' ? 'w-3.5 h-3.5' : 'w-4 h-4'}`}
        fill="none" 
        stroke="currentColor" 
        viewBox="0 0 24 24"
      >
        <path 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          strokeWidth={2.5} 
          d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" 
        />
      </svg>
      <span>HDR</span>
      {colorDepth && <span className="opacity-90">{colorDepth}</span>}
    </div>
  );
}
