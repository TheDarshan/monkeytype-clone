import { SoundProfile } from './sound';
import { getPbKey, TestConfig, TestResult } from './typingEngine';

export type CaretStyle = 'line' | 'block' | 'underline' | 'off';
export type FontSizeOption = 'small' | 'medium' | 'large';
export type FontFamilyOption =
  | 'JetBrains Mono'
  | 'IBM Plex Mono'
  | 'Roboto Mono'
  | 'Fira Code';
export type StopOnErrorMode = 'off' | 'word' | 'letter';
export type QuickRestartKey = 'off' | 'tab' | 'esc';

export interface UserSettings {
  themeId: string;
  soundProfile: SoundProfile;
  soundOnError: boolean;
  caretStyle: CaretStyle;
  smoothCaret: boolean;
  fontSize: FontSizeOption;
  fontFamily: FontFamilyOption;
  showLiveWpm: boolean;
  showLiveAccuracy: boolean;
  showTimer: boolean;
  blindMode: boolean;
  stopOnError: StopOnErrorMode;
  confidenceMode: boolean;
  quickRestart: QuickRestartKey;
  freedomMode: boolean;
}

export const DEFAULT_SETTINGS: UserSettings = {
  themeId: 'serika_dark',
  soundProfile: 'off',
  soundOnError: true,
  caretStyle: 'line',
  smoothCaret: true,
  fontSize: 'medium',
  fontFamily: 'JetBrains Mono',
  showLiveWpm: true,
  showLiveAccuracy: false,
  showTimer: true,
  blindMode: false,
  stopOnError: 'off',
  confidenceMode: false,
  quickRestart: 'off',
  freedomMode: true,
};

export const DEFAULT_CONFIG: TestConfig = {
  mode: 'time',
  timeLimit: 30,
  wordCount: 25,
  quoteLength: 'all',
  punctuation: false,
  numbers: false,
  customText:
    'the quick brown fox jumps over the lazy dog while practicing smooth typing rhythm and steady accuracy',
  customShuffle: false,
};

const SETTINGS_KEY = 'monkeytype_settings_v1';
const CONFIG_KEY = 'monkeytype_config_v1';
const HISTORY_KEY = 'monkeytype_history_v1';

export function loadSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage quota errors
  }
}

export function loadConfig(): TestConfig {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) return DEFAULT_CONFIG;
    return { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function saveConfig(config: TestConfig): void {
  try {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  } catch {
    // ignore
  }
}

export function loadHistory(): TestResult[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistory(results: TestResult[]): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(results.slice(0, 200)));
  } catch {
    // ignore
  }
}

export function clearHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    // ignore
  }
}

export function getPersonalBests(
  history: TestResult[]
): Record<string, TestResult> {
  const map: Record<string, TestResult> = {};
  for (const r of history) {
    const key = getPbKey(r.mode, r.modeDetail, r.punctuation, r.numbers);
    const existing = map[key];
    if (!existing || r.wpm > existing.wpm) {
      map[key] = r;
    }
  }
  return map;
}

export function recordTestResult(
  result: TestResult,
  existingHistory: TestResult[]
): { updatedHistory: TestResult[]; isPb: boolean } {
  const pbs = getPersonalBests(existingHistory);
  const key = getPbKey(
    result.mode,
    result.modeDetail,
    result.punctuation,
    result.numbers
  );
  const prevBest = pbs[key];
  const isPb =
    result.mode !== 'zen' &&
    result.wpm > 0 &&
    (!prevBest || result.wpm > prevBest.wpm);
  const annotated: TestResult = { ...result, isPb };
  const updatedHistory = [annotated, ...existingHistory].slice(0, 200);
  saveHistory(updatedHistory);
  return { updatedHistory, isPb };
}
