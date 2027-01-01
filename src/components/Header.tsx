import React from 'react';
import { Keyboard, Crown, Settings, Palette, Info } from 'lucide-react';

export type ActiveView = 'test' | 'history' | 'settings' | 'about';

interface HeaderProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  onOpenThemes: () => void;
  currentThemeName: string;
  isFocusMode: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeView,
  onNavigate,
  onOpenThemes,
  currentThemeName,
  isFocusMode,
}) => {
  return (
    <header
      className={`w-full max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-6 pb-2 flex items-center justify-between gap-2 sm:gap-4 transition-opacity duration-200 ${
        isFocusMode ? 'opacity-20 hover:opacity-100 focus-within:opacity-100' : 'opacity-100'
      }`}
    >
      <div className="flex items-center gap-2 sm:gap-6 min-w-0">
        <button
          type="button"
          onClick={() => onNavigate('test')}
          className="flex items-center gap-1.5 sm:gap-2.5 text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--main-color)] rounded-md py-1 px-0.5 sm:px-1 shrink-0"
          aria-label="Monkeytype home"
        >
          <span className="text-[var(--main-color)] transition-transform duration-150 group-hover:scale-105">
            <Keyboard className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={2.2} />
          </span>
          <span className="text-lg sm:text-2xl font-bold tracking-tight text-[var(--text-color)] whitespace-nowrap">
            monkeytype
          </span>
        </button>

        <nav className="flex items-center gap-0.5 sm:gap-2" aria-label="Primary">
          <button
            type="button"
            onClick={() => onNavigate('test')}
            aria-label="Typing Test"
            title="Typing Test"
            className={`flex items-center gap-1.5 px-1.5 sm:px-2.5 py-1.5 rounded-md text-sm transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--main-color)] ${
              activeView === 'test'
                ? 'text-[var(--main-color)]'
                : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
            }`}
          >
            <Keyboard className="w-4 h-4" />
            <span className="hidden sm:inline">test</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('history')}
            aria-label="History and Personal Bests"
            title="History & Personal Bests"
            className={`flex items-center gap-1.5 px-1.5 sm:px-2.5 py-1.5 rounded-md text-sm transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--main-color)] ${
              activeView === 'history'
                ? 'text-[var(--main-color)]'
                : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
            }`}
          >
            <Crown className="w-4 h-4" />
            <span className="hidden sm:inline">history</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('settings')}
            aria-label="Settings"
            title="Settings"
            className={`flex items-center gap-1.5 px-1.5 sm:px-2.5 py-1.5 rounded-md text-sm transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--main-color)] ${
              activeView === 'settings'
                ? 'text-[var(--main-color)]'
                : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span className="hidden sm:inline">settings</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('about')}
            aria-label="About"
            title="About"
            className={`flex items-center gap-1.5 px-1.5 sm:px-2.5 py-1.5 rounded-md text-sm transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--main-color)] ${
              activeView === 'about'
                ? 'text-[var(--main-color)]'
                : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
            }`}
          >
            <Info className="w-4 h-4" />
            <span className="hidden sm:inline">about</span>
          </button>
        </nav>
      </div>

      <button
        type="button"
        onClick={onOpenThemes}
        aria-label={`Change theme (${currentThemeName})`}
        title="Change theme (Esc)"
        className="flex items-center gap-2 px-2 sm:px-3 py-1.5 rounded-md text-xs sm:text-sm text-[var(--sub-color)] hover:text-[var(--text-color)] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--main-color)]"
      >
        <Palette className="w-4 h-4 text-[var(--main-color)]" />
        <span className="hidden sm:inline">{currentThemeName}</span>
      </button>
    </header>
  );
};
