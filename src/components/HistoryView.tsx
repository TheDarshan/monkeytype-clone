import React, { useMemo, useState } from 'react';
import { Crown, Trash2, ArrowLeft } from 'lucide-react';
import { getPersonalBests } from '../utils/storage';
import { getPbKey, TestMode, TestResult } from '../utils/typingEngine';

interface HistoryViewProps {
  history: TestResult[];
  onClearHistory: () => void;
  onBackToTest: () => void;
}

const TIME_PB_SLOTS = [15, 30, 60, 120];
const WORD_PB_SLOTS = [10, 25, 50, 100];

export const HistoryView: React.FC<HistoryViewProps> = ({
  history,
  onClearHistory,
  onBackToTest,
}) => {
  const [filterMode, setFilterMode] = useState<'all' | TestMode>('all');
  const [confirmClear, setConfirmClear] = useState(false);

  const pbs = useMemo(() => getPersonalBests(history), [history]);

  const filtered = useMemo(() => {
    if (filterMode === 'all') return history;
    return history.filter((item) => item.mode === filterMode);
  }, [history, filterMode]);

  const stats = useMemo(() => {
    if (history.length === 0) {
      return {
        count: 0,
        avgWpm: 0,
        bestWpm: 0,
        avgAcc: 0,
        totalSeconds: 0,
      };
    }
    const totalWpm = history.reduce((sum, r) => sum + r.wpm, 0);
    const totalAcc = history.reduce((sum, r) => sum + r.accuracy, 0);
    const bestWpm = Math.max(...history.map((r) => r.wpm));
    const totalSeconds = Math.round(
      history.reduce((sum, r) => sum + r.elapsedSeconds, 0)
    );
    return {
      count: history.length,
      avgWpm: Math.round(totalWpm / history.length),
      bestWpm,
      avgAcc: Math.round(totalAcc / history.length),
      totalSeconds,
    };
  }, [history]);

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    if (mins === 0) return `${rem}s`;
    return `${mins}m ${rem}s`;
  };

  return (
    <div
      className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-col gap-8"
      data-testid="history-view"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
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
            History & Personal Bests
          </h1>
        </div>

        {history.length > 0 && (
          <div className="flex items-center gap-2">
            {confirmClear ? (
              <>
                <span className="text-xs text-[var(--sub-color)]">
                  Clear all local history?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                  }}
                  className="px-3 py-1.5 rounded-md text-xs font-medium bg-[var(--error-color)] text-white cursor-pointer whitespace-nowrap"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-3 py-1.5 rounded-md text-xs font-medium bg-[var(--sub-alt-color)] text-[var(--sub-color)] hover:text-[var(--text-color)] cursor-pointer whitespace-nowrap"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-[var(--sub-alt-color)] text-[var(--sub-color)] hover:text-[var(--error-color)] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear History</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Aggregate Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 bg-[var(--sub-alt-color)] rounded-xl p-5 tabular-nums">
        <div>
          <div className="text-xs text-[var(--sub-color)]">tests completed</div>
          <div className="text-2xl font-semibold text-[var(--text-color)] mt-1">
            {stats.count}
          </div>
        </div>
        <div>
          <div className="text-xs text-[var(--sub-color)]">best wpm</div>
          <div className="text-2xl font-semibold text-[var(--main-color)] mt-1">
            {stats.bestWpm}
          </div>
        </div>
        <div>
          <div className="text-xs text-[var(--sub-color)]">average wpm</div>
          <div className="text-2xl font-semibold text-[var(--text-color)] mt-1">
            {stats.avgWpm}
          </div>
        </div>
        <div>
          <div className="text-xs text-[var(--sub-color)]">average accuracy</div>
          <div className="text-2xl font-semibold text-[var(--text-color)] mt-1">
            {stats.avgAcc}%
          </div>
        </div>
        <div>
          <div className="text-xs text-[var(--sub-color)]">time typing</div>
          <div className="text-2xl font-semibold text-[var(--text-color)] mt-1">
            {formatDuration(stats.totalSeconds)}
          </div>
        </div>
      </div>

      {/* Personal Bests Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[var(--sub-alt-color)] rounded-xl p-5">
          <div className="text-xs text-[var(--sub-color)] mb-4">
            time personal bests (standard)
          </div>
          <div className="grid grid-cols-4 gap-3 tabular-nums">
            {TIME_PB_SLOTS.map((sec) => {
              const best = pbs[getPbKey('time', `time ${sec}`, false, false)];
              return (
                <div key={sec} className="text-center">
                  <div className="text-xs text-[var(--sub-color)]">{sec}s</div>
                  <div className="text-2xl font-semibold text-[var(--text-color)] mt-1">
                    {best ? best.wpm : '-'}
                  </div>
                  <div className="text-xs text-[var(--sub-color)]">
                    {best ? `${best.accuracy}%` : '-'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-[var(--sub-alt-color)] rounded-xl p-5">
          <div className="text-xs text-[var(--sub-color)] mb-4">
            words personal bests (standard)
          </div>
          <div className="grid grid-cols-4 gap-3 tabular-nums">
            {WORD_PB_SLOTS.map((cnt) => {
              const best = pbs[getPbKey('words', `words ${cnt}`, false, false)];
              return (
                <div key={cnt} className="text-center">
                  <div className="text-xs text-[var(--sub-color)]">
                    {cnt} words
                  </div>
                  <div className="text-2xl font-semibold text-[var(--text-color)] mt-1">
                    {best ? best.wpm : '-'}
                  </div>
                  <div className="text-xs text-[var(--sub-color)]">
                    {best ? `${best.accuracy}%` : '-'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Filter & Recent History Table */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-medium text-[var(--text-color)]">
            Recent Tests
          </h2>
          <div className="flex items-center gap-1 bg-[var(--sub-alt-color)] p-1 rounded-lg text-xs">
            {(['all', 'time', 'words', 'quote', 'custom', 'zen'] as const).map(
              (m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setFilterMode(m)}
                  className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    filterMode === m
                      ? 'bg-[var(--bg-color)] text-[var(--main-color)]'
                      : 'text-[var(--sub-color)] hover:text-[var(--text-color)]'
                  }`}
                >
                  {m}
                </button>
              )
            )}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-[var(--sub-alt-color)] rounded-xl p-10 text-center flex flex-col items-center gap-3">
            <p className="text-sm text-[var(--sub-color)]">
              No completed tests recorded yet for this filter.
            </p>
            <button
              type="button"
              onClick={onBackToTest}
              className="px-4 py-2 rounded-lg bg-[var(--main-color)] text-[var(--bg-color)] text-sm font-medium cursor-pointer"
            >
              Start Typing
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto bg-[var(--sub-alt-color)] rounded-xl">
            <table className="w-full text-left border-collapse text-sm tabular-nums">
              <thead>
                <tr className="border-b border-[var(--bg-color)] text-xs text-[var(--sub-color)]">
                  <th className="py-3 px-4 font-medium">wpm</th>
                  <th className="py-3 px-4 font-medium">raw</th>
                  <th className="py-3 px-4 font-medium">accuracy</th>
                  <th className="py-3 px-4 font-medium">consistency</th>
                  <th className="py-3 px-4 font-medium">chars</th>
                  <th className="py-3 px-4 font-medium">mode</th>
                  <th className="py-3 px-4 font-medium text-right">date</th>
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, 50).map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-[var(--bg-color)]/60 last:border-none hover:bg-[var(--bg-color)]/40 transition-colors"
                  >
                    <td className="py-2.5 px-4 font-semibold text-[var(--main-color)]">
                      <span className="inline-flex items-center gap-1.5">
                        {item.wpm}
                        {item.isPb && (
                          <Crown
                            className="w-3.5 h-3.5 text-[var(--main-color)]"
                            aria-label="Personal Best"
                          />
                        )}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-[var(--text-color)]">
                      {item.rawWpm}
                    </td>
                    <td className="py-2.5 px-4 text-[var(--text-color)]">
                      {item.accuracy}%
                    </td>
                    <td className="py-2.5 px-4 text-[var(--sub-color)]">
                      {item.consistency}%
                    </td>
                    <td className="py-2.5 px-4 text-xs text-[var(--sub-color)]">
                      {item.characters.correct}/{item.characters.incorrect}/
                      {item.characters.extra}/{item.characters.missed}
                    </td>
                    <td className="py-2.5 px-4 text-[var(--text-color)]">
                      <span>{item.modeDetail}</span>
                      {(item.punctuation || item.numbers) && (
                        <span className="text-xs text-[var(--sub-color)] ml-1.5">
                          {[
                            item.punctuation ? '@' : null,
                            item.numbers ? '#' : null,
                          ]
                            .filter(Boolean)
                            .join(' ')}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-xs text-[var(--sub-color)] text-right whitespace-nowrap">
                      {new Date(item.timestamp).toLocaleString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
