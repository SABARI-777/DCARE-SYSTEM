import React, { useState, useRef, useEffect } from 'react';
import { Palette, Check, Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export const ThemeSwitcher = ({ compact = false }) => {
  const { theme, activeTheme, themes, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="dcare-btn-secondary py-1.5 px-3 text-xs rounded-xl flex items-center gap-2"
        title="Switch Workspace Theme"
        aria-label="Switch Theme"
      >
        <Palette size={14} style={{ color: 'var(--accent-text)' }} />
        {!compact && <span className="hidden md:inline font-semibold">{activeTheme.name}</span>}
        <span className="flex items-center -space-x-1">
          {activeTheme.swatches.slice(1).map((c, i) => (
            <span
              key={i}
              className="w-2.5 h-2.5 rounded-full border border-white/30"
              style={{ backgroundColor: c }}
            />
          ))}
        </span>
      </button>

      {open && (
        <div
          className="absolute right-0 mt-2 w-64 rounded-2xl p-2 shadow-2xl z-50 border"
          style={{
            backgroundColor: 'var(--bg-card-solid)',
            borderColor: 'var(--border-strong)',
            animation: 'modalPopIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) both'
          }}
        >
          <div className="px-2.5 py-2 flex items-center justify-between border-b mb-1.5" style={{ borderColor: 'var(--border-subtle)' }}>
            <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
              Workspace Theme
            </span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}>
              {themes.length} Presets
            </span>
          </div>

          <div className="space-y-1">
            {themes.map((t) => {
              const selected = t.id === theme;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTheme(t.id);
                    setOpen(false);
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left transition-all duration-150"
                  style={{
                    backgroundColor: selected ? 'var(--accent-soft)' : 'transparent',
                    border: selected ? '1px solid var(--accent-border)' : '1px solid transparent'
                  }}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center border shrink-0"
                      style={{
                        background: `linear-gradient(135deg, ${t.swatches[1]}, ${t.swatches[2]})`,
                        borderColor: 'rgba(255,255,255,0.2)'
                      }}
                    >
                      {t.mode === 'light' ? (
                        <Sun size={13} className="text-slate-900" />
                      ) : (
                        <Moon size={13} className="text-white" />
                      )}
                    </div>
                    <div>
                      <div className="text-xs font-bold leading-tight" style={{ color: 'var(--text-primary)' }}>
                        {t.name}
                      </div>
                      <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                        {t.tagline}
                      </div>
                    </div>
                  </div>
                  {selected && <Check size={14} style={{ color: 'var(--accent-text)' }} />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
