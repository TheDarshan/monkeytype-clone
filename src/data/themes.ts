export interface ThemePalette {
  id: string;
  name: string;
  isLight: boolean;
  bg: string;
  subAlt: string;
  main: string;
  caret: string;
  sub: string;
  text: string;
  error: string;
  errorExtra: string;
}

export const THEMES: ThemePalette[] = [
  {
    id: 'serika_dark',
    name: 'serika dark',
    isLight: false,
    bg: '#323437',
    subAlt: '#2c2e31',
    main: '#e2b714',
    caret: '#e2b714',
    sub: '#646669',
    text: '#d1d0c5',
    error: '#ca4754',
    errorExtra: '#7e2a33',
  },
  {
    id: 'serika_light',
    name: 'serika light',
    isLight: true,
    bg: '#e1e1e3',
    subAlt: '#d1d3d8',
    main: '#e2b714',
    caret: '#e2b714',
    sub: '#9e9ea6',
    text: '#323437',
    error: '#da3333',
    errorExtra: '#791717',
  },
  {
    id: 'dracula',
    name: 'dracula',
    isLight: false,
    bg: '#282a36',
    subAlt: '#21222c',
    main: '#bd93f9',
    caret: '#bd93f9',
    sub: '#6272a4',
    text: '#f8f8f2',
    error: '#ff5555',
    errorExtra: '#a43838',
  },
  {
    id: 'nord',
    name: 'nord',
    isLight: false,
    bg: '#242933',
    subAlt: '#1e222a',
    main: '#88c0d0',
    caret: '#88c0d0',
    sub: '#616e88',
    text: '#eceff4',
    error: '#bf616a',
    errorExtra: '#793e44',
  },
  {
    id: 'catppuccin',
    name: 'catppuccin mocha',
    isLight: false,
    bg: '#1e1e2e',
    subAlt: '#181825',
    main: '#cba6f7',
    caret: '#f5e0dc',
    sub: '#6c7086',
    text: '#cdd6f4',
    error: '#f38ba8',
    errorExtra: '#994f64',
  },
  {
    id: 'botanical',
    name: 'botanical',
    isLight: false,
    bg: '#7b9c98',
    subAlt: '#6c8b87',
    main: '#eaf1f3',
    caret: '#eaf1f3',
    sub: '#495755',
    text: '#1f2927',
    error: '#f6c9b4',
    errorExtra: '#9f4e45',
  },
  {
    id: '8008',
    name: '8008',
    isLight: false,
    bg: '#333a45',
    subAlt: '#2c323b',
    main: '#f44c7f',
    caret: '#f44c7f',
    sub: '#939eae',
    text: '#e9ecf0',
    error: '#da3333',
    errorExtra: '#791717',
  },
  {
    id: 'dolch',
    name: 'dolch',
    isLight: false,
    bg: '#323437',
    subAlt: '#282a2c',
    main: '#ff9300',
    caret: '#ff9300',
    sub: '#727579',
    text: '#d6d4d0',
    error: '#e04f5e',
    errorExtra: '#822832',
  },
  {
    id: 'carbon',
    name: 'carbon',
    isLight: false,
    bg: '#313131',
    subAlt: '#262626',
    main: '#f66e0d',
    caret: '#f66e0d',
    sub: '#737373',
    text: '#f5e6c8',
    error: '#e72d2d',
    errorExtra: '#7e2a33',
  },
  {
    id: 'solarized_dark',
    name: 'solarized dark',
    isLight: false,
    bg: '#002b36',
    subAlt: '#00212b',
    main: '#859900',
    caret: '#859900',
    sub: '#586e75',
    text: '#93a1a1',
    error: '#dc322f',
    errorExtra: '#862321',
  },
  {
    id: 'olivia',
    name: 'olivia',
    isLight: false,
    bg: '#1c1b1d',
    subAlt: '#151416',
    main: '#deaf9d',
    caret: '#deaf9d',
    sub: '#645c5f',
    text: '#f2efed',
    error: '#cf6679',
    errorExtra: '#8c3b4a',
  },
  {
    id: 'matrix',
    name: 'matrix',
    isLight: false,
    bg: '#000000',
    subAlt: '#0a0f0a',
    main: '#15ff00',
    caret: '#15ff00',
    sub: '#1e5c1a',
    text: '#d1ffcd',
    error: '#da3333',
    errorExtra: '#791717',
  },
];

export function getThemeById(id: string): ThemePalette {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

export function applyThemeToDocument(theme: ThemePalette): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.style.setProperty('--bg-color', theme.bg);
  root.style.setProperty('--sub-alt-color', theme.subAlt);
  root.style.setProperty('--main-color', theme.main);
  root.style.setProperty('--caret-color', theme.caret);
  root.style.setProperty('--sub-color', theme.sub);
  root.style.setProperty('--text-color', theme.text);
  root.style.setProperty('--error-color', theme.error);
  root.style.setProperty('--error-extra-color', theme.errorExtra);
  root.dataset.theme = theme.id;
}
