# Monkeytype

A minimalist, customizable typing speed test built with React, TypeScript, Vite, and Tailwind CSS.

## Features

- **Multiple Test Modes**
  - **Time**: `15`, `30`, `60`, `120` seconds, or a custom duration (`1`–`3600`s)
  - **Words**: `10`, `25`, `50`, `100` words, or a custom word count (`1`–`3600`)
  - **Quote**: Curated quotes filterable by `all`, `short`, `medium`, `long`, or `thorough`, with author attribution
  - **Zen**: Distraction-free freeform typing mode
  - **Custom**: Paste or type custom passages with optional word shuffling and built-in presets (Pangram, Code Syntax, Home Row)
- **Modifiers**: Toggle **punctuation** and **numbers** in Time and Words modes
- **Typing Experience**
  - Smooth animated caret (`line`, `block`, `underline`, or `off`)
  - Three-line auto-scrolling word field with real-time error highlighting
  - Focus mode fades chrome while actively typing
  - Caps Lock indicator and live WPM / accuracy / timer HUD
  - Synthesized mechanical keyboard sounds via the Web Audio API (`off`, `cherry mx`, `pop`, `typewriter`, `soft`) plus optional error tone
  - Behavior options: Stop on error (`off`, `word`, `letter`), Blind mode, Confidence mode (disables Backspace), and Quick restart key (`off`, `tab`, `esc`)
- **Detailed Results & Chart**
  - WPM, raw WPM, accuracy, consistency, elapsed time, and character breakdown (`correct / incorrect / extra / missed`)
  - Interactive SVG chart plotting WPM, raw WPM, and per-second error markers with hover tooltips
  - One-click **Next Test**, **Repeat Test**, **Practice Missed** words, and **Copy Summary**
- **Themes & Typography**
  - 12 built-in themes with live hover preview in the theme palette (`serika dark`, `serika light`, `dracula`, `nord`, `catppuccin mocha`, `botanical`, `8008`, `dolch`, `carbon`, `solarized dark`, `olivia`, `matrix`)
  - Font sizes (`small`, `medium`, `large`) and monospace font families (`JetBrains Mono`, `IBM Plex Mono`, `Roboto Mono`, `Fira Code`)
- **Local History & Personal Bests**
  - Stores settings, test configuration, up to 200 recent test results, and personal bests in `localStorage`
  - Filterable history table and aggregate stats (tests completed, best WPM, average WPM, average accuracy, time typing)

## Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `Tab` + `Enter` | Restart test immediately |
| `Esc` | Open theme palette (or restart if quick restart is set to `esc`) |
| `Ctrl` / `Alt` + `Backspace` | Delete the current word |
| `Shift` + `Enter` | Finish a Zen mode session |

## Scoring Formulas

- **WPM**: `(characters in exact-matched words including spaces / 5) / (elapsed seconds / 60)`
- **Raw WPM**: `(all typed characters including spaces / 5) / (elapsed seconds / 60)`
- **Accuracy**: `correct keystrokes / total keystrokes` (percentage, clamped to `0`–`100`)
- **Consistency**: `100 × (1 - min(1, stdDev / mean))` across per-second raw WPM samples

## Getting Started

```bash
npm install
npm run dev
```

The dev server starts on `http://localhost:3000`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server on port 3000 |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run TypeScript type-checking (`tsc --noEmit`) |
| `npx tsx --test src/utils/typingEngine.test.ts` | Run unit tests for the typing engine |

## Project Structure

```text
src/
├── App.tsx                       # App shell, navigation, shortcuts, and modals
├── index.css                     # Tailwind CSS v4 entry, theme CSS variables, caret animation
├── main.tsx                      # React entry point
├── components/
│   ├── Header.tsx                # Top navigation bar and theme trigger
│   ├── ModeBar.tsx               # Mode, modifier, and length/duration toolbar
│   ├── TypingArea.tsx            # Typing arena, smooth caret, scroll logic, live HUD
│   ├── ResultsView.tsx           # Post-test summary and interactive SVG WPM chart
│   ├── HistoryView.tsx           # Personal bests, aggregate stats, and recent tests table
│   ├── SettingsView.tsx          # Sound, caret, typography, behavior, and theme settings
│   ├── ThemePaletteModal.tsx     # Searchable theme selector with hover preview
│   └── Modals.tsx                # Custom text modal, custom amount modal, and About view
├── data/
│   ├── themes.ts                 # 12 theme palettes and CSS variable applier
│   └── wordLists.ts              # English word list and categorized quotes
└── utils/
    ├── typingEngine.ts           # Pure word generation and WPM/accuracy/consistency math
    ├── typingEngine.test.ts      # Node unit tests for the typing engine
    ├── sound.ts                  # Web Audio API keystroke sound synthesizer
    └── storage.ts                # localStorage persistence for settings, config, and history
```

## Tech Stack

- **React 19** & **TypeScript**
- **Vite 8**
- **Tailwind CSS v4**
- **Lucide React** icons
- **Web Audio API** for synthesized sound effects
