import { ENGLISH_WORDS, QUOTES, QuoteEntry } from '../data/wordLists';

export type TestMode = 'time' | 'words' | 'quote' | 'zen' | 'custom';
export type QuoteLengthFilter = 'all' | 'short' | 'medium' | 'long' | 'thorough';

export interface TestConfig {
  mode: TestMode;
  timeLimit: number; // seconds: 15, 30, 60, 120, or custom
  wordCount: number; // words: 10, 25, 50, 100, or custom
  quoteLength: QuoteLengthFilter;
  punctuation: boolean;
  numbers: boolean;
  customText: string;
  customShuffle: boolean;
}

export interface WordEntry {
  target: string;
  typed: string;
  hadError: boolean;
}

export interface CharacterCounts {
  correct: number;
  incorrect: number;
  extra: number;
  missed: number;
}

export interface TimelineSample {
  second: number;
  wpm: number;
  rawWpm: number;
  errors: number;
}

export interface TestMetrics {
  wpm: number;
  rawWpm: number;
  accuracy: number;
  consistency: number;
  characters: CharacterCounts;
}

export interface TestResult {
  id: string;
  timestamp: number;
  mode: TestMode;
  modeDetail: string;
  punctuation: boolean;
  numbers: boolean;
  quoteSource?: string;
  wpm: number;
  rawWpm: number;
  accuracy: number;
  consistency: number;
  characters: CharacterCounts;
  elapsedSeconds: number;
  timeline: TimelineSample[];
  missedWords: string[];
  isPb?: boolean;
}

const PUNCTUATION_ENDINGS = ['.', '.', '.', ',', ',', '!', '?', ';', ':'];

export function createRng(seed?: number): () => number {
  if (seed === undefined) {
    return () => Math.random();
  }
  let state = seed >>> 0 || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function pickRandom<T>(arr: T[], rand: () => number): T {
  return arr[Math.floor(rand() * arr.length)];
}

export function applyPunctuationAndNumbers(
  baseWords: string[],
  punctuation: boolean,
  numbers: boolean,
  rand: () => number
): string[] {
  if (!punctuation && !numbers) return baseWords;

  const result: string[] = [];
  let capitalizeNext = punctuation;

  for (let i = 0; i < baseWords.length; i++) {
    let word = baseWords[i];

    // ~10% chance to inject a number token when numbers are enabled
    if (numbers && i > 0 && rand() < 0.1) {
      const digits = 1 + Math.floor(rand() * 4);
      let numStr = '';
      for (let d = 0; d < digits; d++) {
        numStr += String(d === 0 ? 1 + Math.floor(rand() * 9) : Math.floor(rand() * 10));
      }
      word = numStr;
      capitalizeNext = false;
    }

    if (punctuation) {
      if (capitalizeNext && word.length > 0 && /^[a-z]/.test(word)) {
        word = word[0].toUpperCase() + word.slice(1);
        capitalizeNext = false;
      }

      const roll = rand();
      if (roll < 0.08 && !/^\d+$/.test(word)) {
        word = `"${word}"`;
      } else if (roll >= 0.08 && roll < 0.13 && !/^\d+$/.test(word)) {
        word = `(${word})`;
      } else if (roll >= 0.13 && roll < 0.27 && i < baseWords.length - 1) {
        const mark = pickRandom(PUNCTUATION_ENDINGS, rand);
        word = `${word}${mark}`;
        if (mark === '.' || mark === '!' || mark === '?') {
          capitalizeNext = true;
        }
      } else if (i === baseWords.length - 1 && !/[.!?]$/.test(word)) {
        word = `${word}.`;
      }
    }

    result.push(word);
  }

  return result;
}

export interface GeneratedTestPayload {
  words: string[];
  quoteSource?: string;
}

export function generateWords(
  config: TestConfig,
  seed?: number
): GeneratedTestPayload {
  const rand = createRng(seed);

  if (config.mode === 'zen') {
    return { words: [] };
  }

  if (config.mode === 'quote') {
    const pool =
      config.quoteLength === 'all'
        ? QUOTES
        : QUOTES.filter((q) => q.length === config.quoteLength);
    const selected: QuoteEntry = pickRandom(pool.length > 0 ? pool : QUOTES, rand);
    return {
      words: selected.text.trim().split(/\s+/),
      quoteSource: selected.source,
    };
  }

  if (config.mode === 'custom') {
    const tokens = config.customText
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    const fallback = tokens.length > 0 ? tokens : ENGLISH_WORDS.slice(0, 25);
    const list = [...fallback];
    if (config.customShuffle) {
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
    }
    return { words: list };
  }

  // time or words mode
  const targetCount =
    config.mode === 'words'
      ? Math.max(1, config.wordCount)
      : Math.max(60, Math.min(240, config.timeLimit * 3));

  const rawWords: string[] = [];
  let prev = '';
  for (let i = 0; i < targetCount; i++) {
    let candidate = pickRandom(ENGLISH_WORDS, rand);
    if (candidate === prev && ENGLISH_WORDS.length > 1) {
      candidate = pickRandom(ENGLISH_WORDS, rand);
    }
    prev = candidate;
    rawWords.push(candidate);
  }

  return {
    words: applyPunctuationAndNumbers(
      rawWords,
      config.punctuation,
      config.numbers,
      rand
    ),
  };
}

export function generateMoreTimeWords(
  count: number,
  punctuation: boolean,
  numbers: boolean,
  seed?: number
): string[] {
  const rand = createRng(seed);
  const rawWords: string[] = [];
  for (let i = 0; i < count; i++) {
    rawWords.push(pickRandom(ENGLISH_WORDS, rand));
  }
  return applyPunctuationAndNumbers(rawWords, punctuation, numbers, rand);
}

export function evaluateCharacterCounts(
  words: WordEntry[],
  activeWordIndex: number,
  includeActiveAsCompleted = false
): {
  characters: CharacterCounts;
  correctWordCharsWithSpaces: number;
  totalTypedCharsWithSpaces: number;
  missedWords: string[];
} {
  let correct = 0;
  let incorrect = 0;
  let extra = 0;
  let missed = 0;
  let correctWordCharsWithSpaces = 0;
  let totalTypedCharsWithSpaces = 0;
  const missedWordsSet = new Set<string>();

  const lastEvaluatedIndex = includeActiveAsCompleted
    ? Math.min(words.length - 1, activeWordIndex)
    : Math.min(words.length - 1, activeWordIndex);

  for (let wIdx = 0; wIdx <= lastEvaluatedIndex; wIdx++) {
    const word = words[wIdx];
    if (!word) continue;

    const isCompletedWord =
      wIdx < activeWordIndex || (includeActiveAsCompleted && wIdx === activeWordIndex);

    // If we are on the active word and haven't typed anything yet and test isn't treating it as completed, skip
    if (!isCompletedWord && word.typed.length === 0) {
      continue;
    }

    const target = word.target;
    const typed = word.typed;
    const overlapLen = Math.min(target.length, typed.length);

    let wordCorrect = 0;
    let wordHasError = false;

    for (let i = 0; i < overlapLen; i++) {
      if (typed[i] === target[i]) {
        correct++;
        wordCorrect++;
      } else {
        incorrect++;
        wordHasError = true;
      }
    }

    if (typed.length > target.length) {
      const extraCount = typed.length - target.length;
      extra += extraCount;
      wordHasError = true;
    } else if (isCompletedWord && typed.length < target.length) {
      const missedCount = target.length - typed.length;
      missed += missedCount;
      wordHasError = true;
    }

    totalTypedCharsWithSpaces += typed.length;
    if (wIdx < activeWordIndex) {
      // Space pressed after this word
      totalTypedCharsWithSpaces += 1;
    }

    const isExactMatch = typed === target;
    if (isCompletedWord) {
      if (isExactMatch) {
        correctWordCharsWithSpaces += target.length + (wIdx < activeWordIndex ? 1 : 0);
      }
    } else {
      // Partial active word: count contiguous or matched prefix characters if no errors so far
      if (!wordHasError) {
        correctWordCharsWithSpaces += wordCorrect;
      }
    }

    if ((wordHasError || word.hadError) && isCompletedWord) {
      missedWordsSet.add(target);
    }
  }

  return {
    characters: { correct, incorrect, extra, missed },
    correctWordCharsWithSpaces,
    totalTypedCharsWithSpaces,
    missedWords: Array.from(missedWordsSet),
  };
}

export function calculateWpm(chars: number, elapsedSeconds: number): number {
  if (elapsedSeconds <= 0 || chars <= 0) return 0;
  return Math.round((chars / 5) / (elapsedSeconds / 60));
}

export function calculateAccuracy(
  correctKeystrokes: number,
  totalKeystrokes: number
): number {
  if (totalKeystrokes <= 0) return 100;
  const pct = (correctKeystrokes / totalKeystrokes) * 100;
  return Math.max(0, Math.min(100, Math.round(pct)));
}

export function calculateConsistency(rawSamples: number[]): number {
  if (rawSamples.length <= 1) return 100;
  const nonZero = rawSamples.filter((s) => s >= 0);
  if (nonZero.length <= 1) return 100;
  const mean = nonZero.reduce((sum, v) => sum + v, 0) / nonZero.length;
  if (mean <= 0) return 0;
  const variance =
    nonZero.reduce((sum, v) => sum + (v - mean) ** 2, 0) / nonZero.length;
  const sd = Math.sqrt(variance);
  const cov = sd / mean;
  const consistency = 100 * (1 - Math.min(1, cov));
  return Math.max(0, Math.min(100, Math.round(consistency)));
}

export function isWordOrQuoteComplete(
  mode: TestMode,
  words: WordEntry[],
  activeWordIndex: number,
  currentTyped: string
): boolean {
  if (mode !== 'words' && mode !== 'quote' && mode !== 'custom') {
    return false;
  }
  if (words.length === 0) return false;
  if (activeWordIndex >= words.length) return true;
  if (activeWordIndex === words.length - 1) {
    const lastTarget = words[activeWordIndex].target;
    if (currentTyped === lastTarget) {
      return true;
    }
  }
  return false;
}

export function formatModeDetail(config: TestConfig): string {
  switch (config.mode) {
    case 'time':
      return `time ${config.timeLimit}`;
    case 'words':
      return `words ${config.wordCount}`;
    case 'quote':
      return `quote ${config.quoteLength}`;
    case 'zen':
      return 'zen';
    case 'custom':
      return 'custom';
  }
}

export function getPbKey(
  mode: TestMode,
  modeDetail: string,
  punctuation: boolean,
  numbers: boolean
): string {
  return `${mode}:${modeDetail}:${punctuation ? 'p1' : 'p0'}:${numbers ? 'n1' : 'n0'}`;
}
