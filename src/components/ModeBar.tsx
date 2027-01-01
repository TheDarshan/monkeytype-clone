import React from 'react';
import {
  AtSign,
  Hash,
  Clock,
  AlignLeft,
  Quote,
  Sparkles,
  Wrench,
  SlidersHorizontal,
  Check,
} from 'lucide-react';
import {
  QuoteLengthFilter,
  TestConfig,
  TestMode,
} from '../utils/typingEngine';

interface ModeBarProps {
  config: TestConfig;
  onChangeConfig: (updater: (prev: TestConfig) => TestConfig) => void;
  onOpenCustomModal: () => void;
  onOpenDurationModal: () => void;
  onFinishZen?: () => void;
  isFocusMode: boolean;
  zenWordCount?: number;
}

const TIME_OPTIONS = [15, 30, 60, 120];
const WORD_OPTIONS = [10, 25, 50, 100];
const QUOTE_OPTIONS: QuoteLengthFilter[] = [
  'all',
  'short',
  'medium',
  'long',
  'thorough',
];

const MODES: { id: TestMode; label: string; icon: React.ReactNode }[] = [
  { id: 'time', label: 'time', icon: <Clock className="w-3.5 h-3.5" /> },
  { id: 'words', label: 'words', icon: <AlignLeft className="w-3.5 h-3.5" /> },
  { id: 'quote', label: 'quote', icon: <Quote className="w-3.5 h-3.5" /> },
  { id: 'zen', label: 'zen', icon: <Sparkles className="w-3.5 h-3.5" /> },
  { id: 'custom', label: 'custom', icon: <Wrench className="w-3.5 h-3.5" /> },
];

export const ModeBar: React.FC<ModeBarProps> = ({
  config,
  onChangeConfig,
  onOpenCustomModal,
  onOpenDurationModal,
  onFinishZen,
  isFocusMode,
  zenWordCount = 0,
}) => {
  const showModifiers = config.mode === 'time' || config.mode === 'words';

  return (
    <div
      className={`w-full flex justify-center transition-opacity duration-200 ${
        isFocusMode
          ? 'opacity-0 pointer-events-none'
          : 'opacity-100 pointer-events-auto'
      }`}
    >
      <div
        className="inline-flex flex-wrap items-center justify-center gap-1 sm:gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--sub-alt-color)] text-xs sm:text-[13px] shadow-none"
        role="toolbar"
        aria-label="Test mode configuration"
      >
        {showModifiers && (
          <>
            <button
              type="button"
              onClick={() =>
                onChangeConfig((prev) => ({
                  ...prev,
                  punctuation: !prev.punctuation,
                }))
              }
              aria-pressed={config.punctuation}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--main-color)] ${
                config.punctuation
                  ? 'text-[var(--main-color)]'
                  : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
              }`}
            >
              <AtSign className="w-3.5 h-3.5" />
              <span>punctuation</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onChangeConfig((prev) => ({
                  ...prev,
                  numbers: !prev.numbers,
                }))
              }
              aria-pressed={config.numbers}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--main-color)] ${
                config.numbers
                  ? 'text-[var(--main-color)]'
                  : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
              }`}
            >
              <Hash className="w-3.5 h-3.5" />
              <span>numbers</span>
            </button>

            <span
              className="w-0.5 h-4 bg-[var(--bg-color)] rounded-full mx-1 hidden sm:inline-block"
              aria-hidden="true"
            />
          </>
        )}

        <div className="flex items-center gap-0.5">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() =>
                onChangeConfig((prev) => ({
                  ...prev,
                  mode: m.id,
                }))
              }
              aria-pressed={config.mode === m.id}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--main-color)] ${
                config.mode === m.id
                  ? 'text-[var(--main-color)]'
                  : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
              }`}
            >
              {m.icon}
              <span>{m.label}</span>
            </button>
          ))}
        </div>

        <span
          className="w-0.5 h-4 bg-[var(--bg-color)] rounded-full mx-1 hidden sm:inline-block"
          aria-hidden="true"
        />

        {config.mode === 'time' && (
          <div className="flex items-center gap-0.5 tabular-nums">
            {TIME_OPTIONS.map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() =>
                  onChangeConfig((prev) => ({ ...prev, timeLimit: sec }))
                }
                aria-pressed={config.timeLimit === sec}
                aria-label={`${sec} seconds`}
                className={`px-2.5 py-1.5 rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--main-color)] ${
                  config.timeLimit === sec
                    ? 'text-[var(--main-color)]'
                    : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
                }`}
              >
                {sec}
              </button>
            ))}
            <button
              type="button"
              onClick={onOpenDurationModal}
              aria-label="Custom time duration"
              title="Custom time duration"
              className={`px-2 py-1.5 rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--main-color)] ${
                !TIME_OPTIONS.includes(config.timeLimit)
                  ? 'text-[var(--main-color)]'
                  : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {config.mode === 'words' && (
          <div className="flex items-center gap-0.5 tabular-nums">
            {WORD_OPTIONS.map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() =>
                  onChangeConfig((prev) => ({ ...prev, wordCount: cnt }))
                }
                aria-pressed={config.wordCount === cnt}
                aria-label={`${cnt} words`}
                className={`px-2.5 py-1.5 rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--main-color)] ${
                  config.wordCount === cnt
                    ? 'text-[var(--main-color)]'
                    : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
                }`}
              >
                {cnt}
              </button>
            ))}
            <button
              type="button"
              onClick={onOpenDurationModal}
              aria-label="Custom word count"
              title="Custom word count"
              className={`px-2 py-1.5 rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--main-color)] ${
                !WORD_OPTIONS.includes(config.wordCount)
                  ? 'text-[var(--main-color)]'
                  : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {config.mode === 'quote' && (
          <div className="flex items-center gap-0.5">
            {QUOTE_OPTIONS.map((len) => (
              <button
                key={len}
                type="button"
                onClick={() =>
                  onChangeConfig((prev) => ({ ...prev, quoteLength: len }))
                }
                aria-pressed={config.quoteLength === len}
                className={`px-2.5 py-1.5 rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--main-color)] ${
                  config.quoteLength === len
                    ? 'text-[var(--main-color)]'
                    : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
                }`}
              >
                {len}
              </button>
            ))}
          </div>
        )}

        {config.mode === 'custom' && (
          <button
            type="button"
            onClick={onOpenCustomModal}
            className="px-2.5 py-1.5 rounded-md text-[var(--sub-color)] hover:text-[var(--text-color)] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--main-color)]"
          >
            change
          </button>
        )}

        {config.mode === 'zen' && (
          <button
            type="button"
            onClick={onFinishZen}
            disabled={zenWordCount === 0}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[var(--main-color)] disabled:opacity-40 cursor-pointer disabled:cursor-default whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--main-color)]"
          >
            <Check className="w-3.5 h-3.5" />
            <span>finish</span>
          </button>
        )}
      </div>
    </div>
  );
};
