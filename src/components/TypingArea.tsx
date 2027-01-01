import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Lock, MousePointerClick, RotateCcw } from 'lucide-react';
import { UserSettings } from '../utils/storage';
import {
  calculateAccuracy,
  calculateConsistency,
  calculateWpm,
  evaluateCharacterCounts,
  formatModeDetail,
  generateMoreTimeWords,
  isWordOrQuoteComplete,
  TestConfig,
  TestResult,
  TimelineSample,
  WordEntry,
} from '../utils/typingEngine';
import { playKeySound } from '../utils/sound';

interface TypingAreaProps {
  config: TestConfig;
  settings: UserSettings;
  initialWords: string[];
  quoteSource?: string;
  testSessionKey: number;
  modalOpen: boolean;
  onTypingActiveChange: (active: boolean) => void;
  onRestart: () => void;
  onComplete: (result: TestResult) => void;
  onZenWordCountChange?: (count: number) => void;
  zenFinishSignal?: number;
}

const MAX_EXTRA_CHARS = 15;

export const TypingArea: React.FC<TypingAreaProps> = ({
  config,
  settings,
  initialWords,
  quoteSource,
  testSessionKey,
  modalOpen,
  onTypingActiveChange,
  onRestart,
  onComplete,
  onZenWordCountChange,
  zenFinishSignal = 0,
}) => {
  const [words, setWords] = useState<WordEntry[]>(() =>
    initialWords.map((w) => ({ target: w, typed: '', hadError: false }))
  );
  const [activeWordIndex, setActiveWordIndex] = useState(0);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(config.timeLimit);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [liveWpm, setLiveWpm] = useState(0);
  const [liveAccuracy, setLiveAccuracy] = useState(100);
  const [isFocused, setIsFocused] = useState(true);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [scrollOffset, setScrollOffset] = useState(0);
  const [caretPos, setCaretPos] = useState<{ x: number; y: number; height: number; width: number }>({
    x: 0,
    y: 4,
    height: 32,
    width: 14,
  });

  const inputRef = useRef<HTMLInputElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const innerWordsRef = useRef<HTMLDivElement>(null);
  const startTimeRef = useRef<number | null>(null);
  const totalKeystrokesRef = useRef(0);
  const correctKeystrokesRef = useRef(0);
  const secondErrorsRef = useRef(0);
  const timelineRef = useRef<TimelineSample[]>([]);
  const prevRawCharsRef = useRef(0);
  const tabPressedRef = useRef(false);

  // Refs holding latest state for timer/completion without stale closures
  const wordsRef = useRef(words);
  wordsRef.current = words;
  const activeWordIndexRef = useRef(activeWordIndex);
  activeWordIndexRef.current = activeWordIndex;
  const startedRef = useRef(started);
  startedRef.current = started;
  const finishedRef = useRef(finished);
  finishedRef.current = finished;

  // Reset state whenever testSessionKey changes
  useEffect(() => {
    const initial =
      config.mode === 'zen'
        ? [{ target: '', typed: '', hadError: false }]
        : initialWords.map((w) => ({ target: w, typed: '', hadError: false }));
    setWords(initial);
    wordsRef.current = initial;
    setActiveWordIndex(0);
    activeWordIndexRef.current = 0;
    setStarted(false);
    startedRef.current = false;
    setFinished(false);
    finishedRef.current = false;
    setTimeLeft(config.timeLimit);
    setElapsedSeconds(0);
    setLiveWpm(0);
    setLiveAccuracy(100);
    setScrollOffset(0);
    startTimeRef.current = null;
    totalKeystrokesRef.current = 0;
    correctKeystrokesRef.current = 0;
    secondErrorsRef.current = 0;
    timelineRef.current = [];
    prevRawCharsRef.current = 0;
    onTypingActiveChange(false);
    if (onZenWordCountChange) onZenWordCountChange(0);

    // Focus hidden input on fresh test
    requestAnimationFrame(() => {
      if (!modalOpen) {
        inputRef.current?.focus({ preventScroll: true });
        setIsFocused(true);
      }
    });
  }, [testSessionKey, initialWords, config.mode, config.timeLimit]);

  const finishTest = (includeActiveAsCompleted = false) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setFinished(true);
    onTypingActiveChange(false);

    const now = performance.now();
    const elapsedMs = startTimeRef.current ? Math.max(250, now - startTimeRef.current) : 1000;
    const finalSeconds =
      config.mode === 'time' ? config.timeLimit : Math.max(0.5, elapsedMs / 1000);

    const currentWords = wordsRef.current;
    const currentIdx = activeWordIndexRef.current;

    if (config.mode === 'zen') {
      const typedWords = currentWords.filter((w) => w.typed.length > 0);
      const totalChars = typedWords.reduce((acc, w) => acc + w.typed.length, 0) + Math.max(0, typedWords.length - 1);
      const wpm = calculateWpm(totalChars, finalSeconds);
      const timeline = [...timelineRef.current];
      if (timeline.length === 0) {
        timeline.push({
          second: Math.max(1, Math.round(finalSeconds)),
          wpm,
          rawWpm: wpm,
          errors: 0,
        });
      }
      onComplete({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: Date.now(),
        mode: 'zen',
        modeDetail: 'zen',
        punctuation: false,
        numbers: false,
        wpm,
        rawWpm: wpm,
        accuracy: 100,
        consistency: calculateConsistency(timeline.map((t) => t.rawWpm)),
        characters: { correct: totalChars, incorrect: 0, extra: 0, missed: 0 },
        elapsedSeconds: Math.round(finalSeconds),
        timeline,
        missedWords: [],
      });
      return;
    }

    const evaluation = evaluateCharacterCounts(
      currentWords,
      currentIdx,
      includeActiveAsCompleted
    );

    const wpm = calculateWpm(evaluation.correctWordCharsWithSpaces, finalSeconds);
    const rawWpm = calculateWpm(evaluation.totalTypedCharsWithSpaces, finalSeconds);
    const accuracy = calculateAccuracy(
      correctKeystrokesRef.current,
      totalKeystrokesRef.current
    );

    const timeline = [...timelineRef.current];
    const lastSec = Math.max(1, Math.round(finalSeconds));
    if (timeline.length === 0 || timeline[timeline.length - 1].second < lastSec) {
      timeline.push({
        second: lastSec,
        wpm,
        rawWpm,
        errors: secondErrorsRef.current,
      });
    }
    const consistency = calculateConsistency(timeline.map((t) => t.rawWpm));

    onComplete({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
      mode: config.mode,
      modeDetail: formatModeDetail(config),
      punctuation: config.punctuation,
      numbers: config.numbers,
      quoteSource: config.mode === 'quote' ? quoteSource : undefined,
      wpm,
      rawWpm,
      accuracy,
      consistency,
      characters: evaluation.characters,
      elapsedSeconds: Number(finalSeconds.toFixed(1)),
      timeline,
      missedWords: evaluation.missedWords,
    });
  };

  // External Zen finish trigger
  useEffect(() => {
    if (zenFinishSignal > 0 && config.mode === 'zen' && startedRef.current && !finishedRef.current) {
      finishTest(true);
    }
  }, [zenFinishSignal]);

  // 1-second sampling interval for live WPM, countdown, and timeline chart
  useEffect(() => {
    if (!started || finished) return;

    const interval = window.setInterval(() => {
      if (!startTimeRef.current || finishedRef.current) return;
      const elapsedSec = Math.floor((performance.now() - startTimeRef.current) / 1000);
      setElapsedSeconds(elapsedSec);

      const evaluation = evaluateCharacterCounts(
        wordsRef.current,
        activeWordIndexRef.current,
        false
      );
      const secExact = Math.max(1, (performance.now() - startTimeRef.current) / 1000);
      const currentWpm = calculateWpm(evaluation.correctWordCharsWithSpaces, secExact);
      const currentRaw = calculateWpm(evaluation.totalTypedCharsWithSpaces, secExact);
      const intervalChars = Math.max(
        0,
        evaluation.totalTypedCharsWithSpaces - prevRawCharsRef.current
      );
      prevRawCharsRef.current = evaluation.totalTypedCharsWithSpaces;
      const burstRaw = Math.round((intervalChars / 5) * 60);

      setLiveWpm(currentWpm);
      setLiveAccuracy(
        calculateAccuracy(correctKeystrokesRef.current, totalKeystrokesRef.current)
      );

      if (elapsedSec >= 1) {
        const lastSample = timelineRef.current[timelineRef.current.length - 1];
        if (!lastSample || lastSample.second < elapsedSec) {
          timelineRef.current.push({
            second: elapsedSec,
            wpm: currentWpm,
            rawWpm: burstRaw > 0 ? Math.round((burstRaw + currentRaw) / 2) : currentRaw,
            errors: secondErrorsRef.current,
          });
          secondErrorsRef.current = 0;
        }
      }

      if (config.mode === 'time') {
        const remaining = Math.max(0, config.timeLimit - elapsedSec);
        setTimeLeft(remaining);
        if (remaining <= 0) {
          window.clearInterval(interval);
          finishTest(false);
        }
      }
    }, 250);

    return () => window.clearInterval(interval);
  }, [started, finished, config.mode, config.timeLimit]);

  // Global keyboard shortcuts (Tab + Enter restart, Esc command palette, auto-focus typing)
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (modalOpen) return;

      if (e.getModifierState) {
        setCapsLockOn(e.getModifierState('CapsLock'));
      }

      if (e.key === 'Tab') {
        if (settings.quickRestart === 'tab') {
          e.preventDefault();
          onRestart();
          return;
        }
        tabPressedRef.current = true;
        return;
      }

      if (e.key === 'Enter' && tabPressedRef.current) {
        e.preventDefault();
        tabPressedRef.current = false;
        onRestart();
        return;
      }

      if (e.key === 'Enter' && e.shiftKey && config.mode === 'zen' && startedRef.current) {
        e.preventDefault();
        finishTest(true);
        return;
      }

      tabPressedRef.current = false;

      // Auto-focus hidden input if user starts typing anywhere outside another input
      const target = e.target as HTMLElement | null;
      const isOtherInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT') &&
        target !== inputRef.current;

      if (
        !isOtherInput &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        e.key.length === 1 &&
        document.activeElement !== inputRef.current
      ) {
        inputRef.current?.focus({ preventScroll: true });
        setIsFocused(true);
      }
    };

    const handleGlobalKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        window.setTimeout(() => {
          tabPressedRef.current = false;
        }, 500);
      }
      if (e.getModifierState) {
        setCapsLockOn(e.getModifierState('CapsLock'));
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    window.addEventListener('keyup', handleGlobalKeyUp);
    return () => {
      window.removeEventListener('keydown', handleGlobalKeyDown);
      window.removeEventListener('keyup', handleGlobalKeyUp);
    };
  }, [modalOpen, settings.quickRestart, config.mode, onRestart]);

  // Measure caret position & 3-line scrolling
  useLayoutEffect(() => {
    const wrapper = wrapperRef.current;
    const inner = innerWordsRef.current;
    if (!wrapper || !inner) return;

    const wordEl = inner.querySelector<HTMLElement>(
      `[data-word-index="${activeWordIndex}"]`
    );
    if (!wordEl) return;

    const currentTyped = words[activeWordIndex]?.typed ?? '';
    const letters = wordEl.querySelectorAll<HTMLElement>('[data-letter]');
    const wrapperRect = wrapper.getBoundingClientRect();
    const innerRect = inner.getBoundingClientRect();

    let caretX = 0;
    let caretY = 0;
    let caretHeight = 30;
    let charWidth = 14;

    if (letters.length > 0) {
      const firstRect = letters[0].getBoundingClientRect();
      caretHeight = Math.max(20, firstRect.height * 0.9);
      charWidth = Math.max(10, firstRect.width);

      if (currentTyped.length < letters.length) {
        const targetEl = letters[currentTyped.length];
        const rect = targetEl.getBoundingClientRect();
        caretX = rect.left - innerRect.left;
        caretY = rect.top - innerRect.top + (rect.height - caretHeight) / 2;
      } else {
        const lastEl = letters[letters.length - 1];
        const rect = lastEl.getBoundingClientRect();
        caretX = rect.right - innerRect.left;
        caretY = rect.top - innerRect.top + (rect.height - caretHeight) / 2;
      }
    } else {
      // Empty zen word
      const wordRect = wordEl.getBoundingClientRect();
      caretX = wordRect.left - innerRect.left;
      caretY = wordRect.top - innerRect.top + 3;
      caretHeight = Math.max(24, wordRect.height * 0.85);
    }

    // 3-line scroll offset calculation
    const lineHeight = wordEl.offsetHeight || 38;
    const wordTopInInner = wordEl.offsetTop;
    const visualTop = wordTopInInner - scrollOffset;

    if (visualTop >= lineHeight * 1.9) {
      setScrollOffset(Math.max(0, wordTopInInner - lineHeight));
    } else if (visualTop < 0) {
      setScrollOffset(Math.max(0, wordTopInInner));
    }

    void wrapperRect;
    setCaretPos({ x: caretX, y: caretY, height: caretHeight, width: charWidth });
  }, [words, activeWordIndex, scrollOffset, settings.fontSize, settings.fontFamily]);

  const beginTestIfNeeded = () => {
    if (!startedRef.current) {
      startedRef.current = true;
      startTimeRef.current = performance.now();
      setStarted(true);
      onTypingActiveChange(true);
    }
  };

  const advanceWord = () => {
    const currentIdx = activeWordIndexRef.current;
    const currentWord = wordsRef.current[currentIdx];
    if (!currentWord) return;

    // Ignore leading space when nothing has been typed in current word
    if (currentWord.typed.length === 0) return;

    // Stop on error: word mode prevents advancing if word has mismatch
    if (
      config.mode !== 'zen' &&
      settings.stopOnError === 'word' &&
      currentWord.typed !== currentWord.target
    ) {
      playKeySound(settings.soundProfile, true);
      return;
    }

    beginTestIfNeeded();
    playKeySound(settings.soundProfile, false);
    totalKeystrokesRef.current += 1;

    if (config.mode === 'zen') {
      const nextWords = [...wordsRef.current, { target: '', typed: '', hadError: false }];
      const nextIdx = currentIdx + 1;
      wordsRef.current = nextWords;
      activeWordIndexRef.current = nextIdx;
      setWords(nextWords);
      setActiveWordIndex(nextIdx);
      correctKeystrokesRef.current += 1;
      if (onZenWordCountChange) onZenWordCountChange(nextIdx);
      return;
    }

    const isExact = currentWord.typed === currentWord.target;
    if (isExact) {
      correctKeystrokesRef.current += 1;
    } else {
      secondErrorsRef.current += 1;
    }

    // If on last word of words/quote/custom mode, finish test on space!
    if (
      (config.mode === 'words' || config.mode === 'quote' || config.mode === 'custom') &&
      currentIdx === wordsRef.current.length - 1
    ) {
      finishTest(true);
      return;
    }

    let nextWords = wordsRef.current;
    // In time mode, append buffer words dynamically so you never run out
    if (config.mode === 'time' && currentIdx >= nextWords.length - 25) {
      const extraWords = generateMoreTimeWords(
        40,
        config.punctuation,
        config.numbers
      ).map((w) => ({ target: w, typed: '', hadError: false }));
      nextWords = [...nextWords, ...extraWords];
    }

    const nextIdx = currentIdx + 1;
    wordsRef.current = nextWords;
    activeWordIndexRef.current = nextIdx;
    setWords(nextWords);
    setActiveWordIndex(nextIdx);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (finishedRef.current) return;
    let nextVal = e.target.value;

    // Mobile / IME space handling
    if (nextVal.endsWith(' ')) {
      const trimmed = nextVal.slice(0, -1);
      if (trimmed.length > 0) {
        const updated = [...wordsRef.current];
        const idx = activeWordIndexRef.current;
        updated[idx] = {
          ...updated[idx],
          typed: trimmed.slice(0, updated[idx].target.length + MAX_EXTRA_CHARS),
        };
        wordsRef.current = updated;
        setWords(updated);
        advanceWord();
      }
      return;
    }

    const idx = activeWordIndexRef.current;
    const currentWord = wordsRef.current[idx];
    if (!currentWord) return;

    const prevVal = currentWord.typed;

    // Backspace when confidence mode is enabled
    if (nextVal.length < prevVal.length && settings.confidenceMode) {
      return;
    }

    // Character added
    if (nextVal.length > prevVal.length) {
      beginTestIfNeeded();
      const addedChar = nextVal[nextVal.length - 1];
      const charIndex = prevVal.length;

      if (config.mode !== 'zen') {
        const expectedChar = currentWord.target[charIndex];
        const isCorrectChar = expectedChar !== undefined && addedChar === expectedChar;
        totalKeystrokesRef.current += 1;

        if (isCorrectChar) {
          correctKeystrokesRef.current += 1;
          playKeySound(settings.soundProfile, false);
        } else {
          secondErrorsRef.current += 1;
          playKeySound(
            settings.soundProfile,
            settings.soundOnError
          );
          if (settings.stopOnError === 'letter') {
            // Reject wrong letter in letter-stop mode
            return;
          }
        }

        const maxLen = currentWord.target.length + MAX_EXTRA_CHARS;
        if (nextVal.length > maxLen) {
          nextVal = nextVal.slice(0, maxLen);
        }

        const updated = [...wordsRef.current];
        updated[idx] = {
          ...currentWord,
          typed: nextVal,
          hadError: currentWord.hadError || !isCorrectChar,
        };
        wordsRef.current = updated;
        setWords(updated);

        // Update live accuracy immediately
        setLiveAccuracy(
          calculateAccuracy(correctKeystrokesRef.current, totalKeystrokesRef.current)
        );

        // Auto-complete on exact final character of final word
        if (isWordOrQuoteComplete(config.mode, updated, idx, nextVal)) {
          finishTest(true);
        }
      } else {
        // Zen mode
        totalKeystrokesRef.current += 1;
        correctKeystrokesRef.current += 1;
        playKeySound(settings.soundProfile, false);
        const updated = [...wordsRef.current];
        updated[idx] = {
          ...currentWord,
          typed: nextVal,
        };
        wordsRef.current = updated;
        setWords(updated);
      }
      return;
    }

    // Character deleted within current word
    if (nextVal.length < prevVal.length) {
      const updated = [...wordsRef.current];
      updated[idx] = {
        ...currentWord,
        typed: nextVal,
      };
      wordsRef.current = updated;
      setWords(updated);
      playKeySound(settings.soundProfile, false);
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (finishedRef.current) return;

    if (e.getModifierState) {
      setCapsLockOn(e.getModifierState('CapsLock'));
    }

    if (e.key === ' ') {
      e.preventDefault();
      advanceWord();
      return;
    }

    if (e.key === 'Backspace') {
      if (settings.confidenceMode) {
        e.preventDefault();
        return;
      }

      const idx = activeWordIndexRef.current;
      const currentWord = wordsRef.current[idx];
      if (!currentWord) return;

      // Ctrl+Backspace / Alt+Backspace deletes whole word
      if (e.ctrlKey || e.altKey) {
        e.preventDefault();
        if (currentWord.typed.length > 0) {
          const updated = [...wordsRef.current];
          updated[idx] = { ...currentWord, typed: '' };
          wordsRef.current = updated;
          setWords(updated);
          playKeySound(settings.soundProfile, false);
        } else if (idx > 0 && settings.freedomMode) {
          const prevIdx = idx - 1;
          const prevWord = wordsRef.current[prevIdx];
          if (prevWord.typed !== prevWord.target || settings.freedomMode) {
            const updated = [...wordsRef.current];
            updated[prevIdx] = { ...prevWord, typed: '' };
            wordsRef.current = updated;
            activeWordIndexRef.current = prevIdx;
            setWords(updated);
            setActiveWordIndex(prevIdx);
            playKeySound(settings.soundProfile, false);
          }
        }
        return;
      }

      // Backspace at start of current word moves back to previous word if previous word had errors (or freedom mode)
      if (currentWord.typed.length === 0 && idx > 0) {
        const prevIdx = idx - 1;
        const prevWord = wordsRef.current[prevIdx];
        const prevHadError = prevWord.typed !== prevWord.target;
        if (prevHadError || settings.freedomMode) {
          e.preventDefault();
          activeWordIndexRef.current = prevIdx;
          setActiveWordIndex(prevIdx);
          playKeySound(settings.soundProfile, false);
        }
      }
    }
  };

  const fontSizeClass =
    settings.fontSize === 'small'
      ? 'text-xl sm:text-2xl leading-[1.6]'
      : settings.fontSize === 'large'
      ? 'text-2xl sm:text-[32px] leading-[1.5]'
      : 'text-xl sm:text-[26px] leading-[1.55]';

  const containerLineUnit =
    settings.fontSize === 'small'
      ? '5.25em'
      : settings.fontSize === 'large'
      ? '4.95em'
      : '5.1em';

  const currentTyped = words[activeWordIndex]?.typed ?? '';

  return (
    <div className="w-full max-w-4xl mx-auto px-4 flex flex-col items-center">
      {/* Caps lock indicator */}
      <div className="h-8 mb-1 flex items-center justify-center">
        {capsLockOn && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[var(--main-color)] text-[var(--bg-color)] text-xs font-semibold">
            <Lock className="w-3.5 h-3.5" />
            <span>Caps Lock</span>
          </div>
        )}
      </div>

      {/* Live HUD strip above words */}
      <div className="w-full flex items-baseline justify-between mb-2 min-h-[2rem] tabular-nums">
        <div
          className={`flex items-baseline gap-5 transition-opacity duration-150 ${
            started ? 'opacity-100' : 'opacity-65'
          }`}
        >
          {settings.showTimer && (
            <span
              className="text-2xl font-medium text-[var(--main-color)]"
              data-testid="live-counter"
            >
              {config.mode === 'time'
                ? timeLeft
                : config.mode === 'zen'
                ? `${activeWordIndex}`
                : `${activeWordIndex}/${words.length}`}
            </span>
          )}
          {started && settings.showLiveWpm && (
            <span className="text-xl text-[var(--sub-color)]">
              <span className="text-[var(--main-color)] font-medium">{liveWpm}</span>{' '}
              <span className="text-xs">wpm</span>
            </span>
          )}
          {started && settings.showLiveAccuracy && (
            <span className="text-xl text-[var(--sub-color)]">
              <span className="text-[var(--main-color)] font-medium">
                {liveAccuracy}%
              </span>{' '}
              <span className="text-xs">acc</span>
            </span>
          )}
        </div>

        {config.mode === 'quote' && quoteSource && (
          <span className="text-xs text-[var(--sub-color)] truncate max-w-[260px]">
            — {quoteSource}
          </span>
        )}
      </div>

      {/* Typing Field */}
      <div
        ref={wrapperRef}
        onClick={() => {
          inputRef.current?.focus({ preventScroll: true });
          setIsFocused(true);
        }}
        style={{ height: containerLineUnit }}
        className={`relative w-full overflow-hidden select-none cursor-text ${fontSizeClass}`}
        data-testid="typing-arena"
      >
        {/* Hidden real input capturing desktop & mobile keystrokes */}
        <input
          ref={inputRef}
          type="text"
          value={currentTyped}
          onChange={handleInputChange}
          onKeyDown={handleInputKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          aria-label="Type the displayed words here"
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          className="absolute opacity-0 w-1 h-1 pointer-events-none top-0 left-0"
        />

        {/* Words inner layer */}
        <div
          ref={innerWordsRef}
          style={{
            fontFamily: `"${settings.fontFamily}", monospace`,
            transform: `translate3d(0, -${scrollOffset}px, 0)`,
          }}
          className={`relative flex flex-wrap items-start content-start transition-transform duration-150 ease-out ${fontSizeClass} ${
            !isFocused && !modalOpen ? 'blur-[3px] opacity-50' : 'opacity-100'
          }`}
        >
          {/* Smooth Caret */}
          {settings.caretStyle !== 'off' && (isFocused || !started) && (
            <span
              aria-hidden="true"
              style={{
                transform: `translate3d(${caretPos.x}px, ${caretPos.y}px, 0)`,
                height:
                  settings.caretStyle === 'underline'
                    ? '3px'
                    : `${caretPos.height}px`,
                width:
                  settings.caretStyle === 'line'
                    ? '2.5px'
                    : `${caretPos.width}px`,
                top:
                  settings.caretStyle === 'underline'
                    ? `${caretPos.height - 2}px`
                    : '0px',
              }}
              className={`absolute left-0 rounded-xs pointer-events-none z-10 ${
                settings.smoothCaret
                  ? 'transition-transform duration-75 ease-out'
                  : ''
              } ${!started ? 'caret-blink' : ''} ${
                settings.caretStyle === 'block'
                  ? 'bg-[var(--caret-color)] opacity-35'
                  : 'bg-[var(--caret-color)]'
              }`}
            />
          )}

          {words.map((word, wIdx) => {
            const isPast = wIdx < activeWordIndex;
            const isActive = wIdx === activeWordIndex;
            const hasWordError =
              isPast && !settings.blindMode && word.typed !== word.target;

            if (config.mode === 'zen') {
              return (
                <div
                  key={wIdx}
                  data-word-index={wIdx}
                  className="inline-flex mr-[0.6em] mb-[0.15em]"
                >
                  {word.typed.split('').map((ch, cIdx) => (
                    <span
                      key={cIdx}
                      data-letter
                      className="text-[var(--text-color)]"
                    >
                      {ch}
                    </span>
                  ))}
                  {word.typed.length === 0 && isActive && (
                    <span className="opacity-40 text-[var(--sub-color)]">
                      {wIdx === 0 ? 'type freely...' : '\u00a0'}
                    </span>
                  )}
                </div>
              );
            }

            const targetChars = word.target.split('');
            const extraChars =
              word.typed.length > word.target.length
                ? word.typed.slice(word.target.length).split('')
                : [];

            return (
              <div
                key={wIdx}
                data-word-index={wIdx}
                className={`inline-flex mr-[0.6em] mb-[0.15em] border-b-2 ${
                  hasWordError
                    ? 'border-[var(--error-color)]'
                    : 'border-transparent'
                }`}
              >
                {targetChars.map((char, cIdx) => {
                  const typedChar = word.typed[cIdx];
                  let colorClass = 'text-[var(--sub-color)]';
                  if (typedChar !== undefined) {
                    if (typedChar === char || settings.blindMode) {
                      colorClass = 'text-[var(--text-color)]';
                    } else {
                      colorClass = 'text-[var(--error-color)]';
                    }
                  }
                  return (
                    <span key={cIdx} data-letter className={colorClass}>
                      {char}
                    </span>
                  );
                })}
                {extraChars.map((extraChar, eIdx) => (
                  <span
                    key={`extra-${eIdx}`}
                    data-letter
                    className={
                      settings.blindMode
                        ? 'text-[var(--text-color)]'
                        : 'text-[var(--error-extra-color)]'
                    }
                  >
                    {extraChar}
                  </span>
                ))}
              </div>
            );
          })}
        </div>

        {/* Blur focus prompt */}
        {!isFocused && !modalOpen && (
          <div className="absolute inset-0 flex items-center justify-center z-20">
            <div className="flex items-center gap-2 text-sm text-[var(--text-color)] bg-[var(--sub-alt-color)] px-4 py-2 rounded-lg">
              <MousePointerClick className="w-4 h-4 text-[var(--main-color)]" />
              <span>Click here or start typing to focus</span>
            </div>
          </div>
        )}
      </div>

      {/* Restart Button */}
      <div className="mt-7 flex flex-col items-center gap-4">
        <button
          type="button"
          onClick={onRestart}
          aria-label="Restart test"
          title="Restart test (Tab + Enter)"
          className="p-2.5 rounded-lg text-[var(--sub-color)] hover:text-[var(--text-color)] hover:bg-[var(--sub-alt-color)] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--main-color)]"
        >
          <RotateCcw className="w-5 h-5" />
        </button>

        {elapsedSeconds > 0 && config.mode === 'zen' && (
          <p className="text-xs text-[var(--sub-color)]">
            Press <span className="text-[var(--text-color)]">Shift + Enter</span> or click{' '}
            <span className="text-[var(--text-color)]">finish</span> to view zen summary
          </p>
        )}
      </div>
    </div>
  );
};
