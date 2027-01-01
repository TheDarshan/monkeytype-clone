import React from 'react';
import { ArrowLeft, Volume2 } from 'lucide-react';
import { THEMES } from '../data/themes';
import { playKeySound, SoundProfile } from '../utils/sound';
import {
  CaretStyle,
  DEFAULT_SETTINGS,
  FontFamilyOption,
  FontSizeOption,
  QuickRestartKey,
  StopOnErrorMode,
  UserSettings,
} from '../utils/storage';

interface SettingsViewProps {
  settings: UserSettings;
  onUpdateSettings: (updater: (prev: UserSettings) => UserSettings) => void;
  onBackToTest: () => void;
}

const SOUND_OPTIONS: { id: SoundProfile; label: string }[] = [
  { id: 'off', label: 'off' },
  { id: 'cherry_mx', label: 'cherry mx' },
  { id: 'pop', label: 'pop' },
  { id: 'typewriter', label: 'typewriter' },
  { id: 'soft', label: 'soft' },
];

const CARET_STYLES: CaretStyle[] = ['line', 'block', 'underline', 'off'];
const FONT_SIZES: FontSizeOption[] = ['small', 'medium', 'large'];
const FONT_FAMILIES: FontFamilyOption[] = [
  'JetBrains Mono',
  'IBM Plex Mono',
  'Roboto Mono',
  'Fira Code',
];
const STOP_ERROR_MODES: StopOnErrorMode[] = ['off', 'word', 'letter'];
const QUICK_RESTART_KEYS: QuickRestartKey[] = ['off', 'tab', 'esc'];

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onBackToTest,
}) => {
  return (
    <div
      className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-4 flex flex-col gap-8"
      data-testid="settings-view"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToTest}
            aria-label="Back to typing test"
            className="p-2 rounded-lg bg-[var(--sub-alt-color)] text-[var(--sub-color)] hover:text-[var(--text-color)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--main-color)]"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="text-2xl font-semibold text-[var(--text-color)]">
            Settings
          </h1>
        </div>

        <button
          type="button"
          onClick={() => onUpdateSettings(() => DEFAULT_SETTINGS)}
          className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[var(--sub-alt-color)] text-[var(--sub-color)] hover:text-[var(--text-color)] transition-colors cursor-pointer"
        >
          Reset Defaults
        </button>
      </div>

      {/* Sound */}
      <section className="flex flex-col gap-4 border-b border-[var(--sub-alt-color)] pb-6">
        <h2 className="text-sm font-medium text-[var(--main-color)]">Sound</h2>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-sm font-medium text-[var(--text-color)] flex items-center gap-1.5">
              <Volume2 className="w-4 h-4 text-[var(--sub-color)]" />
              <span>Play sound on keystroke</span>
            </div>
            <p className="text-xs text-[var(--sub-color)] mt-0.5">
              Synthesizes tactile mechanical switch audio directly in browser.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SOUND_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  onUpdateSettings((prev) => ({
                    ...prev,
                    soundProfile: opt.id,
                  }));
                  if (opt.id !== 'off') {
                    playKeySound(opt.id, false);
                  }
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  settings.soundProfile === opt.id
                    ? 'bg-[var(--main-color)] text-[var(--bg-color)]'
                    : 'bg-[var(--sub-alt-color)] text-[var(--text-color)] hover:opacity-85'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-sm font-medium text-[var(--text-color)]">
              Error sound alert
            </div>
            <p className="text-xs text-[var(--sub-color)] mt-0.5">
              Play a subtle low tone when typing an incorrect character.
            </p>
          </div>
          <div className="flex gap-1.5">
            {[false, true].map((val) => (
              <button
                key={String(val)}
                type="button"
                onClick={() =>
                  onUpdateSettings((prev) => ({ ...prev, soundOnError: val }))
                }
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  settings.soundOnError === val
                    ? 'bg-[var(--main-color)] text-[var(--bg-color)]'
                    : 'bg-[var(--sub-alt-color)] text-[var(--text-color)]'
                }`}
              >
                {val ? 'on' : 'off'}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Caret & Typography */}
      <section className="flex flex-col gap-4 border-b border-[var(--sub-alt-color)] pb-6">
        <h2 className="text-sm font-medium text-[var(--main-color)]">
          Caret & Typography
        </h2>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-sm font-medium text-[var(--text-color)]">
              Caret style
            </div>
            <p className="text-xs text-[var(--sub-color)] mt-0.5">
              Visual indicator for your active typing position.
            </p>
          </div>
          <div className="flex gap-1.5">
            {CARET_STYLES.map((style) => (
              <button
                key={style}
                type="button"
                onClick={() =>
                  onUpdateSettings((prev) => ({ ...prev, caretStyle: style }))
                }
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  settings.caretStyle === style
                    ? 'bg-[var(--main-color)] text-[var(--bg-color)]'
                    : 'bg-[var(--sub-alt-color)] text-[var(--text-color)]'
                }`}
              >
                {style}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-sm font-medium text-[var(--text-color)]">
              Smooth caret
            </div>
            <p className="text-xs text-[var(--sub-color)] mt-0.5">
              Glide smoothly between characters as you type.
            </p>
          </div>
          <div className="flex gap-1.5">
            {[false, true].map((val) => (
              <button
                key={String(val)}
                type="button"
                onClick={() =>
                  onUpdateSettings((prev) => ({ ...prev, smoothCaret: val }))
                }
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  settings.smoothCaret === val
                    ? 'bg-[var(--main-color)] text-[var(--bg-color)]'
                    : 'bg-[var(--sub-alt-color)] text-[var(--text-color)]'
                }`}
              >
                {val ? 'on' : 'off'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-sm font-medium text-[var(--text-color)]">
              Font size
            </div>
          </div>
          <div className="flex gap-1.5">
            {FONT_SIZES.map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() =>
                  onUpdateSettings((prev) => ({ ...prev, fontSize: sz }))
                }
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  settings.fontSize === sz
                    ? 'bg-[var(--main-color)] text-[var(--bg-color)]'
                    : 'bg-[var(--sub-alt-color)] text-[var(--text-color)]'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-sm font-medium text-[var(--text-color)]">
              Font family
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {FONT_FAMILIES.map((ff) => (
              <button
                key={ff}
                type="button"
                style={{ fontFamily: `"${ff}", monospace` }}
                onClick={() =>
                  onUpdateSettings((prev) => ({ ...prev, fontFamily: ff }))
                }
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  settings.fontFamily === ff
                    ? 'bg-[var(--main-color)] text-[var(--bg-color)]'
                    : 'bg-[var(--sub-alt-color)] text-[var(--text-color)]'
                }`}
              >
                {ff}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Behavior */}
      <section className="flex flex-col gap-4 border-b border-[var(--sub-alt-color)] pb-6">
        <h2 className="text-sm font-medium text-[var(--main-color)]">
          Behavior & Live Metrics
        </h2>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-sm font-medium text-[var(--text-color)]">
              Stop on error
            </div>
            <p className="text-xs text-[var(--sub-color)] mt-0.5">
              Prevent advancing past incorrect words or block wrong keystrokes.
            </p>
          </div>
          <div className="flex gap-1.5">
            {STOP_ERROR_MODES.map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() =>
                  onUpdateSettings((prev) => ({ ...prev, stopOnError: mode }))
                }
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  settings.stopOnError === mode
                    ? 'bg-[var(--main-color)] text-[var(--bg-color)]'
                    : 'bg-[var(--sub-alt-color)] text-[var(--text-color)]'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-sm font-medium text-[var(--text-color)]">
              Quick restart key
            </div>
            <p className="text-xs text-[var(--sub-color)] mt-0.5">
              Press a single key to restart immediately (Tab + Enter always works).
            </p>
          </div>
          <div className="flex gap-1.5">
            {QUICK_RESTART_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() =>
                  onUpdateSettings((prev) => ({ ...prev, quickRestart: key }))
                }
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  settings.quickRestart === key
                    ? 'bg-[var(--main-color)] text-[var(--bg-color)]'
                    : 'bg-[var(--sub-alt-color)] text-[var(--text-color)]'
                }`}
              >
                {key}
              </button>
            ))}
          </div>
        </div>

        {(
          [
            {
              key: 'showLiveWpm',
              label: 'Live WPM display',
              desc: 'Show real-time WPM above the words while typing.',
            },
            {
              key: 'showLiveAccuracy',
              label: 'Live accuracy display',
              desc: 'Show real-time accuracy percentage while typing.',
            },
            {
              key: 'blindMode',
              label: 'Blind mode',
              desc: 'Hide red error highlights during typing; review accuracy at the end.',
            },
            {
              key: 'confidenceMode',
              label: 'Confidence mode',
              desc: 'Disable Backspace completely to train forward flow.',
            },
          ] as const
        ).map((item) => (
          <div
            key={item.key}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div>
              <div className="text-sm font-medium text-[var(--text-color)]">
                {item.label}
              </div>
              <p className="text-xs text-[var(--sub-color)] mt-0.5">
                {item.desc}
              </p>
            </div>
            <div className="flex gap-1.5">
              {[false, true].map((val) => (
                <button
                  key={String(val)}
                  type="button"
                  onClick={() =>
                    onUpdateSettings((prev) => ({ ...prev, [item.key]: val }))
                  }
                  className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    settings[item.key] === val
                      ? 'bg-[var(--main-color)] text-[var(--bg-color)]'
                      : 'bg-[var(--sub-alt-color)] text-[var(--text-color)]'
                  }`}
                >
                  {val ? 'on' : 'off'}
                </button>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* Theme Swatches Grid */}
      <section className="flex flex-col gap-4 pb-6">
        <h2 className="text-sm font-medium text-[var(--main-color)]">Theme</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
          {THEMES.map((theme) => {
            const active = settings.themeId === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() =>
                  onUpdateSettings((prev) => ({ ...prev, themeId: theme.id }))
                }
                style={{
                  backgroundColor: theme.bg,
                  color: theme.text,
                  borderColor: active ? theme.main : 'transparent',
                }}
                className="flex items-center justify-between px-3 py-2.5 rounded-lg border-2 text-xs font-medium transition-transform duration-150 hover:scale-[1.02] cursor-pointer"
              >
                <span className="truncate">{theme.name}</span>
                <span className="flex items-center gap-1 shrink-0 ml-2">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: theme.main }}
                  />
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: theme.sub }}
                  />
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: theme.text }}
                  />
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
