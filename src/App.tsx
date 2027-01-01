import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActiveView, Header } from './components/Header';
import { HistoryView } from './components/HistoryView';
import {
  AboutView,
  CustomAmountModal,
  CustomTextModal,
} from './components/Modals';
import { ModeBar } from './components/ModeBar';
import { ResultsView } from './components/ResultsView';
import { SettingsView } from './components/SettingsView';
import { ThemePaletteModal } from './components/ThemePaletteModal';
import { TypingArea } from './components/TypingArea';
import { applyThemeToDocument, getThemeById } from './data/themes';
import {
  clearHistory,
  loadConfig,
  loadHistory,
  loadSettings,
  recordTestResult,
  saveConfig,
  saveSettings,
  UserSettings,
} from './utils/storage';
import {
  generateWords,
  TestConfig,
  TestResult,
} from './utils/typingEngine';

export default function App() {
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings());
  const [config, setConfig] = useState<TestConfig>(() => loadConfig());
  const [history, setHistory] = useState<TestResult[]>(() => loadHistory());

  const [activeView, setActiveView] = useState<ActiveView>('test');
  const [isTypingActive, setIsTypingActive] = useState(false);
  const [testSessionKey, setTestSessionKey] = useState(1);
  const [generatedPayload, setGeneratedPayload] = useState(() =>
    generateWords(loadConfig())
  );
  const [lastResult, setLastResult] = useState<TestResult | null>(null);
  const [zenWordCount, setZenWordCount] = useState(0);
  const [zenFinishSignal, setZenFinishSignal] = useState(0);

  const [themeModalOpen, setThemeModalOpen] = useState(false);
  const [customTextModalOpen, setCustomTextModalOpen] = useState(false);
  const [customAmountModalOpen, setCustomAmountModalOpen] = useState(false);

  const activeTheme = useMemo(
    () => getThemeById(settings.themeId),
    [settings.themeId]
  );

  // Apply theme CSS variables whenever theme changes
  useEffect(() => {
    applyThemeToDocument(activeTheme);
  }, [activeTheme]);

  // Persist settings
  const updateSettings = useCallback(
    (updater: (prev: UserSettings) => UserSettings) => {
      setSettings((prev) => {
        const next = updater(prev);
        saveSettings(next);
        return next;
      });
    },
    []
  );

  const startFreshTest = useCallback((nextConfig: TestConfig) => {
    setGeneratedPayload(generateWords(nextConfig));
    setLastResult(null);
    setZenWordCount(0);
    setTestSessionKey((k) => k + 1);
    setActiveView('test');
  }, []);

  const updateConfig = useCallback(
    (updater: (prev: TestConfig) => TestConfig) => {
      setConfig((prev) => {
        const next = updater(prev);
        saveConfig(next);
        startFreshTest(next);
        return next;
      });
    },
    [startFreshTest]
  );

  const handleRestart = useCallback(() => {
    startFreshTest(config);
  }, [config, startFreshTest]);

  const handleRepeatSameWords = useCallback(() => {
    setLastResult(null);
    setZenWordCount(0);
    setTestSessionKey((k) => k + 1);
    setActiveView('test');
  }, []);

  const handleTestComplete = useCallback((result: TestResult) => {
    setHistory((prevHistory) => {
      const { updatedHistory, isPb } = recordTestResult(result, prevHistory);
      setLastResult({ ...result, isPb });
      return updatedHistory;
    });
    setIsTypingActive(false);
  }, []);

  const handlePracticeMissed = useCallback(
    (missedWords: string[]) => {
      const repeated =
        missedWords.length < 10
          ? [...missedWords, ...missedWords, ...missedWords].slice(0, 15)
          : missedWords;
      updateConfig((prev) => ({
        ...prev,
        mode: 'custom',
        customText: repeated.join(' '),
        customShuffle: true,
      }));
    },
    [updateConfig]
  );

  // Esc key opens theme command palette or quick-restarts if configured
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (customTextModalOpen) {
        setCustomTextModalOpen(false);
        return;
      }
      if (customAmountModalOpen) {
        setCustomAmountModalOpen(false);
        return;
      }
      if (themeModalOpen) {
        setThemeModalOpen(false);
        return;
      }
      if (settings.quickRestart === 'esc' && activeView === 'test') {
        e.preventDefault();
        handleRestart();
        return;
      }
      setThemeModalOpen(true);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    themeModalOpen,
    customTextModalOpen,
    customAmountModalOpen,
    settings.quickRestart,
    activeView,
    handleRestart,
  ]);

  const modalOpen =
    themeModalOpen || customTextModalOpen || customAmountModalOpen;

  const isFocusMode =
    activeView === 'test' && isTypingActive && lastResult === null && !modalOpen;

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[var(--bg-color)] text-[var(--text-color)]">
      <Header
        activeView={activeView}
        onNavigate={(view) => {
          setActiveView(view);
          if (view === 'test' && lastResult) {
            setLastResult(null);
            setTestSessionKey((k) => k + 1);
          }
        }}
        onOpenThemes={() => setThemeModalOpen(true)}
        currentThemeName={activeTheme.name}
        isFocusMode={isFocusMode}
      />

      <main className="flex-1 flex flex-col justify-center py-4 sm:py-8">
        {activeView === 'test' && !lastResult && (
          <div className="flex flex-col items-center gap-10 sm:gap-14 w-full">
            <ModeBar
              config={config}
              onChangeConfig={updateConfig}
              onOpenCustomModal={() => setCustomTextModalOpen(true)}
              onOpenDurationModal={() => setCustomAmountModalOpen(true)}
              onFinishZen={() => setZenFinishSignal((n) => n + 1)}
              isFocusMode={isFocusMode}
              zenWordCount={zenWordCount}
            />

            <TypingArea
              config={config}
              settings={settings}
              initialWords={generatedPayload.words}
              quoteSource={generatedPayload.quoteSource}
              testSessionKey={testSessionKey}
              modalOpen={modalOpen}
              onTypingActiveChange={setIsTypingActive}
              onRestart={handleRestart}
              onComplete={handleTestComplete}
              onZenWordCountChange={setZenWordCount}
              zenFinishSignal={zenFinishSignal}
            />
          </div>
        )}

        {activeView === 'test' && lastResult && (
          <ResultsView
            result={lastResult}
            onNextTest={handleRestart}
            onRepeatTest={handleRepeatSameWords}
            onPracticeMissed={handlePracticeMissed}
          />
        )}

        {activeView === 'history' && (
          <HistoryView
            history={history}
            onClearHistory={() => {
              clearHistory();
              setHistory([]);
            }}
            onBackToTest={() => setActiveView('test')}
          />
        )}

        {activeView === 'settings' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={updateSettings}
            onBackToTest={() => setActiveView('test')}
          />
        )}

        {activeView === 'about' && (
          <AboutView onBackToTest={() => setActiveView('test')} />
        )}
      </main>

      {/* Minimalist Shortcut Footer */}
      <footer
        className={`w-full max-w-5xl mx-auto px-4 sm:px-6 pb-6 pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--sub-color)] transition-opacity duration-200 ${
          isFocusMode ? 'opacity-15 hover:opacity-100' : 'opacity-100'
        }`}
      >
        <div className="flex flex-wrap items-center justify-center gap-4">
          <span className="flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 rounded bg-[var(--sub-alt-color)] text-[var(--text-color)] font-typing text-[11px]">
              tab
            </kbd>
            <span>+</span>
            <kbd className="px-1.5 py-0.5 rounded bg-[var(--sub-alt-color)] text-[var(--text-color)] font-typing text-[11px]">
              enter
            </kbd>
            <span>— restart test</span>
          </span>

          <span className="flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 rounded bg-[var(--sub-alt-color)] text-[var(--text-color)] font-typing text-[11px]">
              esc
            </kbd>
            <span>— themes</span>
          </span>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-label="Footer theme selector"
            onClick={() => setThemeModalOpen(true)}
            className="hover:text-[var(--text-color)] transition-colors cursor-pointer"
          >
            themes
          </button>
          <button
            type="button"
            aria-label="Footer settings link"
            onClick={() => setActiveView('settings')}
            className="hover:text-[var(--text-color)] transition-colors cursor-pointer"
          >
            settings
          </button>
          <button
            type="button"
            aria-label="Footer history link"
            onClick={() => setActiveView('history')}
            className="hover:text-[var(--text-color)] transition-colors cursor-pointer"
          >
            history
          </button>
        </div>
      </footer>

      <ThemePaletteModal
        isOpen={themeModalOpen}
        currentThemeId={settings.themeId}
        onSelectTheme={(themeId) =>
          updateSettings((prev) => ({ ...prev, themeId }))
        }
        onClose={() => setThemeModalOpen(false)}
      />

      <CustomTextModal
        isOpen={customTextModalOpen}
        initialText={config.customText}
        initialShuffle={config.customShuffle}
        onSave={(customText, customShuffle) =>
          updateConfig((prev) => ({
            ...prev,
            mode: 'custom',
            customText,
            customShuffle,
          }))
        }
        onClose={() => setCustomTextModalOpen(false)}
      />

      <CustomAmountModal
        isOpen={customAmountModalOpen}
        mode={config.mode}
        currentValue={
          config.mode === 'time' ? config.timeLimit : config.wordCount
        }
        onSave={(val) =>
          updateConfig((prev) =>
            prev.mode === 'time'
              ? { ...prev, timeLimit: val }
              : { ...prev, wordCount: val }
          )
        }
        onClose={() => setCustomAmountModalOpen(false)}
      />
    </div>
  );
}
