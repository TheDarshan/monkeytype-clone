import React, { useState } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import { TestMode } from '../utils/typingEngine';

interface CustomTextModalProps {
  isOpen: boolean;
  initialText: string;
  initialShuffle: boolean;
  onSave: (text: string, shuffle: boolean) => void;
  onClose: () => void;
}

const PRESETS = [
  {
    label: 'Pangram',
    text: 'the quick brown fox jumps over the lazy dog while five boxing wizards jump quickly',
  },
  {
    label: 'Code Syntax',
    text: 'const mapResult = items.filter((item) => item.active).map((x) => x.value ?? 0);',
  },
  {
    label: 'Home Row',
    text: 'sad lad fall ask flask glad dad half dash ash salad flash glass',
  },
];

export const CustomTextModal: React.FC<CustomTextModalProps> = ({
  isOpen,
  initialText,
  initialShuffle,
  onSave,
  onClose,
}) => {
  const [text, setText] = useState(initialText);
  const [shuffle, setShuffle] = useState(initialShuffle);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = text.trim();
    if (!cleaned) {
      setError('Please enter at least one word.');
      return;
    }
    setError('');
    onSave(cleaned, shuffle);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Custom test text"
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-xl bg-[var(--bg-color)] border border-[var(--sub-alt-color)] p-6 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[var(--text-color)]">
            Custom Text
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close custom text modal"
            className="p-1 rounded text-[var(--sub-color)] hover:text-[var(--text-color)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setText(p.text);
                setError('');
              }}
              className="px-2.5 py-1 rounded-md text-xs bg-[var(--sub-alt-color)] text-[var(--sub-color)] hover:text-[var(--text-color)] cursor-pointer"
            >
              {p.label}
            </button>
          ))}
        </div>

        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError('');
          }}
          rows={5}
          placeholder="Paste or type your custom words here..."
          aria-label="Custom words input"
          className="w-full rounded-lg bg-[var(--sub-alt-color)] text-sm text-[var(--text-color)] p-3 font-typing focus:outline-none focus:ring-2 focus:ring-[var(--main-color)]"
        />

        {error && (
          <p className="text-xs text-[var(--error-color)]">{error}</p>
        )}

        <label className="flex items-center gap-2 text-sm text-[var(--text-color)] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={shuffle}
            onChange={(e) => setShuffle(e.target.checked)}
            className="accent-[var(--main-color)]"
          />
          <span>Shuffle words before starting</span>
        </label>

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm bg-[var(--sub-alt-color)] text-[var(--sub-color)] hover:text-[var(--text-color)] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg text-sm font-medium bg-[var(--main-color)] text-[var(--bg-color)] cursor-pointer"
          >
            Apply Text
          </button>
        </div>
      </form>
    </div>
  );
};

interface CustomAmountModalProps {
  isOpen: boolean;
  mode: TestMode;
  currentValue: number;
  onSave: (val: number) => void;
  onClose: () => void;
}

export const CustomAmountModal: React.FC<CustomAmountModalProps> = ({
  isOpen,
  mode,
  currentValue,
  onSave,
  onClose,
}) => {
  const [value, setValue] = useState(String(currentValue));
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const isTime = mode === 'time';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(value);
    if (!Number.isFinite(num) || num < 1 || num > 3600) {
      setError(
        isTime
          ? 'Enter a duration between 1 and 3600 seconds.'
          : 'Enter a word count between 1 and 3600.'
      );
      return;
    }
    onSave(Math.round(num));
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={isTime ? 'Custom test duration' : 'Custom word count'}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-xl bg-[var(--bg-color)] border border-[var(--sub-alt-color)] p-6 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[var(--text-color)]">
            {isTime ? 'Test Duration (seconds)' : 'Word Count'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1 rounded text-[var(--sub-color)] hover:text-[var(--text-color)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <input
          type="number"
          min={1}
          max={3600}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (error) setError('');
          }}
          aria-label={isTime ? 'Seconds' : 'Words'}
          className="w-full rounded-lg bg-[var(--sub-alt-color)] text-base text-[var(--text-color)] px-3 py-2 font-typing tabular-nums focus:outline-none focus:ring-2 focus:ring-[var(--main-color)]"
        />

        {error && (
          <p className="text-xs text-[var(--error-color)]">{error}</p>
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm bg-[var(--sub-alt-color)] text-[var(--sub-color)] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg text-sm font-medium bg-[var(--main-color)] text-[var(--bg-color)] cursor-pointer"
          >
            Save
          </button>
        </div>
      </form>
    </div>
  );
};

export const AboutView: React.FC<{ onBackToTest: () => void }> = ({
  onBackToTest,
}) => {
  return (
    <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 py-4 flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBackToTest}
          aria-label="Back to typing test"
          className="p-2 rounded-lg bg-[var(--sub-alt-color)] text-[var(--sub-color)] hover:text-[var(--text-color)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="text-2xl font-semibold text-[var(--text-color)]">
          About Monkeytype
        </h1>
      </div>

      <p className="text-sm leading-relaxed text-[var(--sub-color)]">
        A minimalist, customizable typing speed test designed to keep you
        focused directly on the words. Test yourself across timed sprints,
        fixed word counts, curated quotes, distraction-free zen mode, or custom
        text passages.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-[var(--sub-alt-color)] rounded-xl p-5 flex flex-col gap-2">
          <h2 className="text-sm font-semibold text-[var(--main-color)]">
            Scoring Formulas
          </h2>
          <p className="text-xs leading-relaxed text-[var(--sub-color)]">
            <strong className="text-[var(--text-color)]">WPM</strong> counts
            characters in correctly typed words (including spaces) divided by 5
            and normalized per minute.{' '}
            <strong className="text-[var(--text-color)]">Raw WPM</strong>{' '}
            includes all typed characters.{' '}
            <strong className="text-[var(--text-color)]">Accuracy</strong>{' '}
            tracks exact keystroke precision across the run, and{' '}
            <strong className="text-[var(--text-color)]">Consistency</strong>{' '}
            measures pacing variance per second.
          </p>
        </div>

        <div className="bg-[var(--sub-alt-color)] rounded-xl p-5 flex flex-col gap-2">
          <h2 className="text-sm font-semibold text-[var(--main-color)]">
            Keyboard Shortcuts
          </h2>
          <ul className="text-xs leading-relaxed text-[var(--sub-color)] flex flex-col gap-1.5">
            <li>
              <span className="text-[var(--text-color)] font-typing">
                Tab + Enter
              </span>{' '}
              — Restart test instantly
            </li>
            <li>
              <span className="text-[var(--text-color)] font-typing">Esc</span>{' '}
              — Open theme palette
            </li>
            <li>
              <span className="text-[var(--text-color)] font-typing">
                Ctrl + Backspace
              </span>{' '}
              — Delete entire word
            </li>
            <li>
              <span className="text-[var(--text-color)] font-typing">
                Shift + Enter
              </span>{' '}
              — Finish Zen session
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
