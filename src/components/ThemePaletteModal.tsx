import React, { useEffect, useRef, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import {
  applyThemeToDocument,
  getThemeById,
  THEMES,
  ThemePalette,
} from '../data/themes';

interface ThemePaletteModalProps {
  isOpen: boolean;
  currentThemeId: string;
  onSelectTheme: (themeId: string) => void;
  onClose: () => void;
}

export const ThemePaletteModal: React.FC<ThemePaletteModalProps> = ({
  isOpen,
  currentThemeId,
  onSelectTheme,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filtered = THEMES.filter((t) =>
    t.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  const handleClose = () => {
    applyThemeToDocument(getThemeById(currentThemeId));
    onClose();
  };

  const handlePreview = (theme: ThemePalette) => {
    applyThemeToDocument(theme);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 flex items-start justify-center pt-20 px-4"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="Theme selector"
    >
      <div
        className="w-full max-w-lg rounded-xl bg-[var(--bg-color)] border border-[var(--sub-alt-color)] shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[var(--sub-alt-color)]">
          <Search className="w-4 h-4 text-[var(--sub-color)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') handleClose();
            }}
            placeholder="Search themes..."
            aria-label="Search themes"
            className="w-full bg-transparent text-sm text-[var(--text-color)] placeholder:text-[var(--sub-color)] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close theme selector"
            className="p-1 rounded text-[var(--sub-color)] hover:text-[var(--text-color)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div
          className="max-h-80 overflow-y-auto py-1.5"
          onMouseLeave={() => applyThemeToDocument(getThemeById(currentThemeId))}
        >
          {filtered.length === 0 ? (
            <div className="px-4 py-6 text-center text-sm text-[var(--sub-color)]">
              No themes matching &ldquo;{query}&rdquo;
            </div>
          ) : (
            filtered.map((theme) => {
              const isSelected = theme.id === currentThemeId;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onMouseEnter={() => handlePreview(theme)}
                  onClick={() => {
                    onSelectTheme(theme.id);
                    onClose();
                  }}
                  className={`w-full px-4 py-2.5 flex items-center justify-between text-sm transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--sub-alt-color)] text-[var(--main-color)]'
                      : 'text-[var(--text-color)] hover:bg-[var(--sub-alt-color)]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {isSelected ? (
                      <Check className="w-3.5 h-3.5 text-[var(--main-color)]" />
                    ) : (
                      <span className="w-3.5 h-3.5" />
                    )}
                    <span>{theme.name}</span>
                  </span>

                  <span
                    className="flex items-center gap-1.5 px-2 py-1 rounded-md"
                    style={{ backgroundColor: theme.bg }}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: theme.main }}
                    />
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: theme.sub }}
                    />
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: theme.text }}
                    />
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
