import React, { useState } from 'react';
import {
  ChevronRight,
  RotateCcw,
  Target,
  Copy,
  Check,
  Crown,
} from 'lucide-react';
import { TestResult } from '../utils/typingEngine';

interface ResultsViewProps {
  result: TestResult;
  onNextTest: () => void;
  onRepeatTest: () => void;
  onPracticeMissed: (words: string[]) => void;
}

export const ResultsView: React.FC<ResultsViewProps> = ({
  result,
  onNextTest,
  onRepeatTest,
  onPracticeMissed,
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const samples =
    result.timeline.length > 0
      ? result.timeline
      : [
          {
            second: Math.max(1, Math.round(result.elapsedSeconds)),
            wpm: result.wpm,
            rawWpm: result.rawWpm,
            errors: result.characters.incorrect,
          },
        ];

  const maxVal = Math.max(
    40,
    ...samples.map((s) => Math.max(s.wpm, s.rawWpm)),
    result.rawWpm
  );
  const yCeiling = Math.ceil(maxVal / 20) * 20;

  const svgWidth = 760;
  const svgHeight = 220;
  const padLeft = 42;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 28;
  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;

  const getX = (idx: number) => {
    if (samples.length === 1) return padLeft + plotW / 2;
    return padLeft + (idx / (samples.length - 1)) * plotW;
  };

  const getY = (val: number) => {
    const clamped = Math.max(0, Math.min(yCeiling, val));
    return padTop + plotH - (clamped / yCeiling) * plotH;
  };

  const buildSmoothPath = (points: { x: number; y: number }[]) => {
    if (points.length === 0) return '';
    if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const midX = (p0.x + p1.x) / 2;
      d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
  };

  const wpmPoints = samples.map((s, i) => ({ x: getX(i), y: getY(s.wpm) }));
  const rawPoints = samples.map((s, i) => ({ x: getX(i), y: getY(s.rawWpm) }));
  const wpmPath = buildSmoothPath(wpmPoints);
  const rawPath = buildSmoothPath(rawPoints);
  const areaPath =
    wpmPoints.length > 1
      ? `${wpmPath} L ${wpmPoints[wpmPoints.length - 1].x} ${
          padTop + plotH
        } L ${wpmPoints[0].x} ${padTop + plotH} Z`
      : '';

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(yCeiling * t));

  const xStep = Math.max(1, Math.ceil(samples.length / 10));

  const handleCopy = async () => {
    const summary = `Monkeytype | ${result.wpm} wpm | ${result.accuracy}% acc | ${result.rawWpm} raw | ${result.modeDetail}`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const hoveredSample = hoveredIndex !== null ? samples[hoveredIndex] : null;

  return (
    <div
      className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-col gap-7"
      data-testid="results-view"
    >
      {/* Top Grid: Primary WPM/ACC + WPM Chart */}
      <div className="grid grid-cols-1 md:grid-cols-[170px_1fr] gap-6 items-center">
        <div className="flex md:flex-col justify-between md:justify-center gap-4 tabular-nums">
          <div>
            <div className="flex items-center gap-2 text-lg text-[var(--sub-color)]">
              <span>wpm</span>
              {result.isPb && (
                <span
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--main-color)]"
                  title="New Personal Best"
                >
                  <Crown className="w-3.5 h-3.5" />
                  <span>pb</span>
                </span>
              )}
            </div>
            <div
              className="text-5xl sm:text-6xl font-semibold text-[var(--main-color)] leading-none mt-1"
              data-testid="result-wpm"
            >
              {result.wpm}
            </div>
          </div>

          <div>
            <div className="text-lg text-[var(--sub-color)]">acc</div>
            <div
              className="text-4xl sm:text-5xl font-semibold text-[var(--main-color)] leading-none mt-1"
              data-testid="result-acc"
            >
              {result.accuracy}%
            </div>
          </div>
        </div>

        {/* SVG Chart */}
        <div className="relative w-full bg-[var(--sub-alt-color)] rounded-xl p-3 sm:p-4">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="w-full h-48 sm:h-56 overflow-visible select-none"
            role="img"
            aria-label="WPM and Raw WPM over time chart"
          >
            <defs>
              <linearGradient id="wpmAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--main-color)" stopOpacity="0.22" />
                <stop offset="100%" stopColor="var(--main-color)" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {/* Horizontal grid lines */}
            {yTicks.map((tick) => {
              const y = getY(tick);
              return (
                <g key={tick}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={svgWidth - padRight}
                    y2={y}
                    stroke="var(--sub-color)"
                    strokeOpacity="0.22"
                    strokeWidth="1"
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 4}
                    textAnchor="end"
                    fill="var(--sub-color)"
                    fontSize="11"
                    className="tabular-nums font-typing"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {/* X-axis second ticks */}
            {samples.map((s, i) => {
              if (i % xStep !== 0 && i !== samples.length - 1) return null;
              return (
                <text
                  key={s.second}
                  x={getX(i)}
                  y={svgHeight - 6}
                  textAnchor="middle"
                  fill="var(--sub-color)"
                  fontSize="11"
                  className="tabular-nums font-typing"
                >
                  {s.second}
                </text>
              );
            })}

            {/* Area fill under WPM */}
            {areaPath && <path d={areaPath} fill="url(#wpmAreaGrad)" />}

            {/* Raw WPM dashed line */}
            {rawPath && (
              <path
                d={rawPath}
                fill="none"
                stroke="var(--sub-color)"
                strokeWidth="2"
                strokeDasharray="4 4"
                strokeLinecap="round"
              />
            )}

            {/* Main WPM line */}
            {wpmPath && (
              <path
                d={wpmPath}
                fill="none"
                stroke="var(--main-color)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            )}

            {/* Data dots & Error markers */}
            {samples.map((s, i) => {
              const cx = getX(i);
              const cy = getY(s.wpm);
              const rawY = getY(s.rawWpm);
              const isHovered = hoveredIndex === i;
              return (
                <g key={s.second}>
                  {isHovered && (
                    <line
                      x1={cx}
                      y1={padTop}
                      x2={cx}
                      y2={padTop + plotH}
                      stroke="var(--text-color)"
                      strokeOpacity="0.25"
                      strokeWidth="1"
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={rawY}
                    r={isHovered ? 4 : 2.5}
                    fill="var(--sub-color)"
                  />
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isHovered ? 5 : 3}
                    fill="var(--main-color)"
                  />
                  {s.errors > 0 && (
                    <text
                      x={cx}
                      y={Math.max(padTop + 10, cy - 8)}
                      textAnchor="middle"
                      fill="var(--error-color)"
                      fontSize="13"
                      fontWeight="bold"
                    >
                      ×
                    </text>
                  )}
                  {/* Invisible hover column */}
                  <rect
                    x={cx - Math.max(10, plotW / Math.max(2, samples.length) / 2)}
                    y={padTop}
                    width={Math.max(20, plotW / Math.max(1, samples.length))}
                    height={plotH}
                    fill="transparent"
                    onMouseEnter={() => setHoveredIndex(i)}
                    onMouseLeave={() => setHoveredIndex(null)}
                  />
                </g>
              );
            })}
          </svg>

          {/* Hover Tooltip */}
          {hoveredSample && (
            <div className="absolute top-3 right-4 bg-[var(--bg-color)] border border-[var(--sub-color)]/30 rounded-lg px-3 py-2 text-xs tabular-nums pointer-events-none">
              <div className="text-[var(--sub-color)] mb-1">
                second {hoveredSample.second}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[var(--main-color)]">
                  wpm: {hoveredSample.wpm}
                </span>
                <span className="text-[var(--text-color)]">
                  raw: {hoveredSample.rawWpm}
                </span>
                {hoveredSample.errors > 0 && (
                  <span className="text-[var(--error-color)]">
                    errors: {hoveredSample.errors}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Legend */}
          <div className="flex items-center justify-end gap-4 text-[11px] text-[var(--sub-color)] mt-1 px-2">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-[var(--main-color)] inline-block" />
              wpm
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 border-t border-dashed border-[var(--sub-color)] inline-block" />
              raw
            </span>
            <span className="flex items-center gap-1 text-[var(--error-color)]">
              <span className="font-bold">×</span>
              <span className="text-[var(--sub-color)]">errors</span>
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 sm:gap-6 pt-2 tabular-nums">
        <div>
          <div className="text-xs text-[var(--sub-color)]">test type</div>
          <div className="text-base sm:text-lg text-[var(--main-color)] mt-0.5">
            {result.modeDetail}
          </div>
          <div className="text-xs text-[var(--sub-color)] mt-0.5">
            {result.mode === 'quote'
              ? result.quoteSource || 'quote'
              : [
                  'english',
                  result.punctuation ? 'punctuation' : null,
                  result.numbers ? 'numbers' : null,
                ]
                  .filter(Boolean)
                  .join(' · ')}
          </div>
        </div>

        <div>
          <div className="text-xs text-[var(--sub-color)]">raw</div>
          <div className="text-2xl sm:text-3xl font-medium text-[var(--main-color)] mt-0.5">
            {result.rawWpm}
          </div>
        </div>

        <div title="correct / incorrect / extra / missed">
          <div className="text-xs text-[var(--sub-color)]">characters</div>
          <div className="text-xl sm:text-2xl font-medium text-[var(--main-color)] mt-0.5">
            <span>{result.characters.correct}</span>
            <span className="text-[var(--sub-color)]">/</span>
            <span className="text-[var(--error-color)]">
              {result.characters.incorrect}
            </span>
            <span className="text-[var(--sub-color)]">/</span>
            <span className="text-[var(--error-extra-color)]">
              {result.characters.extra}
            </span>
            <span className="text-[var(--sub-color)]">/</span>
            <span className="text-[var(--sub-color)]">
              {result.characters.missed}
            </span>
          </div>
        </div>

        <div>
          <div className="text-xs text-[var(--sub-color)]">consistency</div>
          <div className="text-2xl sm:text-3xl font-medium text-[var(--main-color)] mt-0.5">
            {result.consistency}%
          </div>
        </div>

        <div>
          <div className="text-xs text-[var(--sub-color)]">time</div>
          <div className="text-2xl sm:text-3xl font-medium text-[var(--main-color)] mt-0.5">
            {result.elapsedSeconds}s
          </div>
        </div>
      </div>

      {/* Action Controls */}
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={onNextTest}
          aria-label="Next test"
          title="Next test (Tab + Enter)"
          className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--sub-alt-color)] text-[var(--text-color)] hover:text-[var(--main-color)] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--main-color)]"
        >
          <ChevronRight className="w-4 h-4 text-[var(--main-color)]" />
          <span className="text-sm font-medium">Next Test</span>
        </button>

        <button
          type="button"
          onClick={onRepeatTest}
          aria-label="Repeat same test"
          title="Repeat same words"
          className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--sub-alt-color)] text-[var(--sub-color)] hover:text-[var(--text-color)] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--main-color)]"
        >
          <RotateCcw className="w-4 h-4" />
          <span className="text-sm font-medium">Repeat Test</span>
        </button>

        {result.missedWords.length > 0 && (
          <button
            type="button"
            onClick={() => onPracticeMissed(result.missedWords)}
            aria-label="Practice missed words"
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--sub-alt-color)] text-[var(--sub-color)] hover:text-[var(--text-color)] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--main-color)]"
          >
            <Target className="w-4 h-4 text-[var(--error-color)]" />
            <span className="text-sm font-medium">
              Practice Missed ({result.missedWords.length})
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy result summary"
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[var(--sub-alt-color)] text-[var(--sub-color)] hover:text-[var(--text-color)] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--main-color)]"
        >
          {copied ? (
            <Check className="w-4 h-4 text-[var(--main-color)]" />
          ) : (
            <Copy className="w-4 h-4" />
          )}
          <span className="text-sm font-medium">
            {copied ? 'Copied' : 'Copy Summary'}
          </span>
        </button>
      </div>
    </div>
  );
};
