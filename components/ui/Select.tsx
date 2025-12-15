'use client';

import { useState, useRef, useEffect } from 'react';

interface SelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
  required?: boolean;
  helpText?: string;
}

export default function Select({
  label,
  value,
  onChange,
  options,
  placeholder = 'Select an option...',
  required = false,
  helpText,
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [atTop, setAtTop] = useState(true);
  const [atBottom, setAtBottom] = useState(false);
  const [isScrollable, setIsScrollable] = useState(false);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOption = options.find(opt => opt.value === value);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const update = () => {
      const maxScroll = el.scrollHeight - el.clientHeight;
      setIsScrollable(maxScroll > 0);
      setAtTop(el.scrollTop <= 0);
      setAtBottom(el.scrollTop >= maxScroll - 1);
    };
    update();
    el.addEventListener('scroll', update);
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', update);
      ro.disconnect();
    };
  }, [isOpen]);

  return (
    <div>
      <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
        {label} {required && <span className="text-accent-magenta">*</span>}
      </label>
      
      <div className="relative" ref={selectRef}>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-left focus:outline-none focus:border-accent-magenta transition-all hover:border-foreground/30 flex items-center justify-between"
        >
          <span className={`text-sm font-medium ${!value ? 'text-foreground/40' : 'text-foreground'}`}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <svg
            className={`w-5 h-5 text-foreground/60 transition-transform ${isOpen ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {isOpen && (
          <div className="absolute z-50 w-full mt-1 bg-background border-2 border-foreground/20 shadow-xl max-h-60">
            {isScrollable && !atTop && (
              <div className="pointer-events-none absolute top-0 left-0 right-0 h-6 bg-gradient-to-b from-background to-transparent z-10" />
            )}
            <div
              ref={listRef}
              className="overflow-y-auto max-h-60"
              style={{
                scrollbarWidth: 'thin',
                scrollbarColor: 'rgba(10, 10, 10, 0.3) transparent',
              }}
            >
              {options.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                  }}
                  className={`w-full px-4 py-3 text-left text-sm font-medium transition-all ${
                    value === option.value
                      ? 'bg-accent-magenta text-background'
                      : 'text-foreground hover:bg-accent-magenta/10 hover:text-accent-magenta'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
            {isScrollable && !atBottom && (
              <>
                <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-background to-transparent z-10" />
                <div className="pointer-events-none absolute bottom-1 left-0 right-0 flex justify-center z-20">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-foreground/50 bg-background px-2 py-0.5 border border-foreground/10">
                    Scroll for more
                  </span>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {helpText && (
        <p className="text-xs text-foreground/60 mt-2">{helpText}</p>
      )}
    </div>
  );
}
