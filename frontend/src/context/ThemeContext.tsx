import React, { createContext, useContext, useEffect, useState } from 'react';

export type Theme = 'dark' | 'light';

export type Palette =
  | 'esmeralda'
  | 'oceano'
  | 'atardecer'
  | 'violeta'
  | 'bosque'
  | 'rosa'
  | 'dorado'
  | 'medianoche'
  | 'aurora-boreal'
  | 'atardecer-andino'
  | 'lagoon-tropical'
  | 'jardin-lavanda'
  | 'galaxia';

export interface BackgroundThemeColors {
  from: string;
  via: string;
  to: string;
  glow: string;
}

export interface PaletteOption {
  id: Palette;
  name: string;
  description: string;
  previewColor: string;
  secondaryColor: string;
  swatches: string[];
  colors: {
    50: string;
    100: string;
    200: string;
    300: string;
    400: string;
    500: string;
    600: string;
    700: string;
    800: string;
    900: string;
    950: string;
    secondary500: string;
    secondary600: string;
    secondary700: string;
    accent400?: string;
    accent500?: string;
    accent600?: string;
  };
  background: {
    light: BackgroundThemeColors;
    dark: BackgroundThemeColors;
  };
}

export const PALETTES: PaletteOption[] = [
  {
    id: 'esmeralda',
    name: 'Esmeralda',
    description: 'Paleta clínica por defecto, fresca y profesional',
    previewColor: '#059669',
    secondaryColor: '#0d9488',
    swatches: ['#059669', '#10b981', '#0d9488'],
    colors: {
      50: '#ecfdf5',
      100: '#d1fae5',
      200: '#a7f3d0',
      300: '#6ee7b7',
      400: '#34d399',
      500: '#10b981',
      600: '#059669',
      700: '#047857',
      800: '#065f46',
      900: '#064e3b',
      950: '#022c22',
      secondary500: '#14b8a6',
      secondary600: '#0d9488',
      secondary700: '#0f766e',
    },
    background: {
      light: { from: '#ecfdf5', via: '#f0fdfa', to: '#f8fafc', glow: '#d1fae5' },
      dark: { from: '#022c22', via: '#042f2e', to: '#02120e', glow: '#064e3b' },
    },
  },
  {
    id: 'oceano',
    name: 'Océano',
    description: 'Azul marítimo profundo, tranquilidad y confianza',
    previewColor: '#0284c7',
    secondaryColor: '#0891b2',
    swatches: ['#0284c7', '#0ea5e9', '#0891b2'],
    colors: {
      50: '#f0f9ff',
      100: '#e0f2fe',
      200: '#bae6fd',
      300: '#7dd3fc',
      400: '#38bdf8',
      500: '#0ea5e9',
      600: '#0284c7',
      700: '#0369a1',
      800: '#075985',
      900: '#0c4a6e',
      950: '#082f49',
      secondary500: '#06b6d4',
      secondary600: '#0891b2',
      secondary700: '#0e7490',
    },
    background: {
      light: { from: '#f0f9ff', via: '#ecfeff', to: '#f8fafc', glow: '#e0f2fe' },
      dark: { from: '#082f49', via: '#083344', to: '#031321', glow: '#0c4a6e' },
    },
  },
  {
    id: 'atardecer',
    name: 'Atardecer',
    description: 'Cálido naranja y ámbar, dinamismo y cercanía',
    previewColor: '#ea580c',
    secondaryColor: '#d97706',
    swatches: ['#ea580c', '#f97316', '#d97706'],
    colors: {
      50: '#fff7ed',
      100: '#ffedd5',
      200: '#fed7aa',
      300: '#fdba74',
      400: '#fb923c',
      500: '#f97316',
      600: '#ea580c',
      700: '#c2410c',
      800: '#9a3412',
      900: '#7c2d12',
      950: '#431407',
      secondary500: '#f59e0b',
      secondary600: '#d97706',
      secondary700: '#b45309',
    },
    background: {
      light: { from: '#fff7ed', via: '#fefce8', to: '#fafaf9', glow: '#ffedd5' },
      dark: { from: '#2c0f05', via: '#2c1a05', to: '#140702', glow: '#431407' },
    },
  },
  {
    id: 'violeta',
    name: 'Violeta',
    description: 'Púrpura y lavanda elegante, innovación médica',
    previewColor: '#7c3aed',
    secondaryColor: '#4f46e5',
    swatches: ['#7c3aed', '#8b5cf6', '#4f46e5'],
    colors: {
      50: '#f5f3ff',
      100: '#ede9fe',
      200: '#ddd6fe',
      300: '#c4b5fd',
      400: '#a78bfa',
      500: '#8b5cf6',
      600: '#7c3aed',
      700: '#6d28d9',
      800: '#5b21b6',
      900: '#4c1d95',
      950: '#2e1065',
      secondary500: '#6366f1',
      secondary600: '#4f46e5',
      secondary700: '#4338ca',
    },
    background: {
      light: { from: '#f5f3ff', via: '#eef2ff', to: '#fafafa', glow: '#ede9fe' },
      dark: { from: '#1e0b3d', via: '#171042', to: '#0c041c', glow: '#2e1065' },
    },
  },
  {
    id: 'bosque',
    name: 'Bosque',
    description: 'Verde orgánico y natural, serenidad y salud',
    previewColor: '#15803d',
    secondaryColor: '#047857',
    swatches: ['#15803d', '#16a34a', '#047857'],
    colors: {
      50: '#f0fdf4',
      100: '#dcfce7',
      200: '#bbf7d0',
      300: '#86efac',
      400: '#4ade80',
      500: '#22c55e',
      600: '#16a34a',
      700: '#15803d',
      800: '#166534',
      900: '#14532d',
      950: '#052e16',
      secondary500: '#10b981',
      secondary600: '#059669',
      secondary700: '#047857',
    },
    background: {
      light: { from: '#f0fdf4', via: '#ecfdf5', to: '#f8fafc', glow: '#dcfce7' },
      dark: { from: '#042612', via: '#03271a', to: '#021207', glow: '#052e16' },
    },
  },
  {
    id: 'rosa',
    name: 'Rosa',
    description: 'Rosa y magenta cálido, empatía y cuidado humanizado',
    previewColor: '#e11d48',
    secondaryColor: '#db2777',
    swatches: ['#e11d48', '#f43f5e', '#db2777'],
    colors: {
      50: '#fff1f2',
      100: '#ffe4e6',
      200: '#fecdd3',
      300: '#fda4af',
      400: '#fb7185',
      500: '#f43f5e',
      600: '#e11d48',
      700: '#be123c',
      800: '#9f1239',
      900: '#881337',
      950: '#4c0519',
      secondary500: '#ec4899',
      secondary600: '#db2777',
      secondary700: '#be185d',
    },
    background: {
      light: { from: '#fff1f2', via: '#fdf2f8', to: '#fafaf9', glow: '#ffe4e6' },
      dark: { from: '#310310', via: '#2e051a', to: '#170107', glow: '#4c0519' },
    },
  },
  {
    id: 'dorado',
    name: 'Dorado',
    description: 'Tonos ocres y dorados, distinción y calidez',
    previewColor: '#ca8a04',
    secondaryColor: '#b45309',
    swatches: ['#ca8a04', '#eab308', '#b45309'],
    colors: {
      50: '#fefce8',
      100: '#fef9c3',
      200: '#fef08a',
      300: '#fde047',
      400: '#facc15',
      500: '#eab308',
      600: '#ca8a04',
      700: '#a16207',
      800: '#854d0e',
      900: '#713f12',
      950: '#422006',
      secondary500: '#d97706',
      secondary600: '#b45309',
      secondary700: '#92400e',
    },
    background: {
      light: { from: '#fefce8', via: '#fffbeb', to: '#fafaf9', glow: '#fef9c3' },
      dark: { from: '#2b1704', via: '#2b1a03', to: '#140a02', glow: '#422006' },
    },
  },
  {
    id: 'medianoche',
    name: 'Medianoche',
    description: 'Índigo y azul nocturno de alto contraste, precisión',
    previewColor: '#4338ca',
    secondaryColor: '#2563eb',
    swatches: ['#4338ca', '#4f46e5', '#2563eb'],
    colors: {
      50: '#eef2ff',
      100: '#e0e7ff',
      200: '#c7d2fe',
      300: '#a5b4fc',
      400: '#818cf8',
      500: '#6366f1',
      600: '#4f46e5',
      700: '#4338ca',
      800: '#3730a3',
      900: '#312e81',
      950: '#1e1b4b',
      secondary500: '#3b82f6',
      secondary600: '#2563eb',
      secondary700: '#1d4ed8',
    },
    background: {
      light: { from: '#eef2ff', via: '#eff6ff', to: '#f8fafc', glow: '#e0e7ff' },
      dark: { from: '#121038', via: '#0c1c3d', to: '#060517', glow: '#1e1b4b' },
    },
  },
  {
    id: 'aurora-boreal',
    name: 'Aurora Boreal',
    description: 'Verde menta, turquesa, violeta y rosa polar',
    previewColor: '#059669',
    secondaryColor: '#7c3aed',
    swatches: ['#34d399', '#14b8a6', '#8b5cf6', '#ec4899'],
    colors: {
      50: '#ecfdf5',
      100: '#d1fae5',
      200: '#a7f3d0',
      300: '#6ee7b7',
      400: '#34d399',
      500: '#10b981',
      600: '#059669',
      700: '#047857',
      800: '#065f46',
      900: '#064e3b',
      950: '#022c22',
      secondary500: '#8b5cf6',
      secondary600: '#7c3aed',
      secondary700: '#6d28d9',
      accent400: '#f472b6',
      accent500: '#ec4899',
      accent600: '#db2777',
    },
    background: {
      light: { from: '#ecfdf5', via: '#f5f3ff', to: '#f8fafc', glow: '#fdf2f8' },
      dark: { from: '#02231b', via: '#180931', to: '#030d10', glow: '#220826' },
    },
  },
  {
    id: 'atardecer-andino',
    name: 'Atardecer Andino',
    description: 'Fusión de naranja, magenta, índigo y dorado',
    previewColor: '#ea580c',
    secondaryColor: '#db2777',
    swatches: ['#f97316', '#ec4899', '#4f46e5', '#eab308'],
    colors: {
      50: '#fff7ed',
      100: '#ffedd5',
      200: '#fed7aa',
      300: '#fdba74',
      400: '#fb923c',
      500: '#f97316',
      600: '#ea580c',
      700: '#c2410c',
      800: '#9a3412',
      900: '#7c2d12',
      950: '#431407',
      secondary500: '#ec4899',
      secondary600: '#db2777',
      secondary700: '#be185d',
      accent400: '#818cf8',
      accent500: '#6366f1',
      accent600: '#4f46e5',
    },
    background: {
      light: { from: '#fff7ed', via: '#fdf2f8', to: '#fafaf9', glow: '#eef2ff' },
      dark: { from: '#2e0d04', via: '#26051c', to: '#110508', glow: '#0d0c2b' },
    },
  },
  {
    id: 'lagoon-tropical',
    name: 'Lagoon Tropical',
    description: 'Turquesa, coral, amarillo cálido y azul caribeño',
    previewColor: '#0d9488',
    secondaryColor: '#0284c7',
    swatches: ['#14b8a6', '#f43f5e', '#facc15', '#0284c7'],
    colors: {
      50: '#f0fdfa',
      100: '#ccfbf1',
      200: '#99f6e4',
      300: '#5eead4',
      400: '#2dd4bf',
      500: '#14b8a6',
      600: '#0d9488',
      700: '#0f766e',
      800: '#115e59',
      900: '#134e4a',
      950: '#042f2e',
      secondary500: '#0ea5e9',
      secondary600: '#0284c7',
      secondary700: '#0369a1',
      accent400: '#fb7185',
      accent500: '#f43f5e',
      accent600: '#e11d48',
    },
    background: {
      light: { from: '#f0fdfa', via: '#fff1f2', to: '#f8fafc', glow: '#f0f9ff' },
      dark: { from: '#022421', via: '#29060b', to: '#020e17', glow: '#041f33' },
    },
  },
  {
    id: 'jardin-lavanda',
    name: 'Jardín Lavanda',
    description: 'Lavanda, rosa botánico, verde salvia y crema',
    previewColor: '#7c3aed',
    secondaryColor: '#15803d',
    swatches: ['#a78bfa', '#f43f5e', '#4ade80', '#fef3c7'],
    colors: {
      50: '#f5f3ff',
      100: '#ede9fe',
      200: '#ddd6fe',
      300: '#c4b5fd',
      400: '#a78bfa',
      500: '#8b5cf6',
      600: '#7c3aed',
      700: '#6d28d9',
      800: '#5b21b6',
      900: '#4c1d95',
      950: '#2e1065',
      secondary500: '#22c55e',
      secondary600: '#15803d',
      secondary700: '#166534',
      accent400: '#fb7185',
      accent500: '#f43f5e',
      accent600: '#e11d48',
    },
    background: {
      light: { from: '#f5f3ff', via: '#f0fdf4', to: '#fffdf7', glow: '#fdf2f8' },
      dark: { from: '#190a36', via: '#062110', to: '#0d061c', glow: '#24051a' },
    },
  },
  {
    id: 'galaxia',
    name: 'Galaxia',
    description: 'Azul noche cósmico, violeta, fucsia y cian neón',
    previewColor: '#4338ca',
    secondaryColor: '#c026d3',
    swatches: ['#1e3a8a', '#7c3aed', '#d946ef', '#06b6d4'],
    colors: {
      50: '#eef2ff',
      100: '#e0e7ff',
      200: '#c7d2fe',
      300: '#a5b4fc',
      400: '#818cf8',
      500: '#6366f1',
      600: '#4f46e5',
      700: '#4338ca',
      800: '#3730a3',
      900: '#312e81',
      950: '#1e1b4b',
      secondary500: '#d946ef',
      secondary600: '#c026d3',
      secondary700: '#a21caf',
      accent400: '#22d3ee',
      accent500: '#06b6d4',
      accent600: '#0891b2',
    },
    background: {
      light: { from: '#eef2ff', via: '#f5f3ff', to: '#f8fafc', glow: '#ecfeff' },
      dark: { from: '#0c1033', via: '#1a0833', to: '#030412', glow: '#022733' },
    },
  },
];

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (t: Theme) => void;
  palette: Palette;
  setPalette: (p: Palette) => void;
  palettes: PaletteOption[];
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>(() => {
    try {
      const saved = localStorage.getItem('theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {}
    return 'dark'; // Modo oscuro por defecto según Extra/12
  });

  const [palette, setPaletteState] = useState<Palette>(() => {
    try {
      const saved = localStorage.getItem('theme-palette') as Palette;
      if (PALETTES.some((p) => p.id === saved)) return saved;
    } catch {}
    return 'esmeralda'; // Esmeralda por defecto
  });

  // Manejo de clase dark / light
  useEffect(() => {
    try {
      localStorage.setItem('theme', theme);
    } catch {}

    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Manejo de paleta de colores activa y variables CSS (incluyendo fondo temático por modo)
  useEffect(() => {
    try {
      localStorage.setItem('theme-palette', palette);
    } catch {}

    const root = document.documentElement;
    root.setAttribute('data-palette', palette);

    const activeConfig = PALETTES.find((p) => p.id === palette) || PALETTES[0];
    const { colors, background } = activeConfig;

    root.style.setProperty('--color-primary-50', colors[50]);
    root.style.setProperty('--color-primary-100', colors[100]);
    root.style.setProperty('--color-primary-200', colors[200]);
    root.style.setProperty('--color-primary-300', colors[300]);
    root.style.setProperty('--color-primary-400', colors[400]);
    root.style.setProperty('--color-primary-500', colors[500]);
    root.style.setProperty('--color-primary-600', colors[600]);
    root.style.setProperty('--color-primary-700', colors[700]);
    root.style.setProperty('--color-primary-800', colors[800]);
    root.style.setProperty('--color-primary-900', colors[900]);
    root.style.setProperty('--color-primary-950', colors[950]);
    root.style.setProperty('--color-secondary-500', colors.secondary500);
    root.style.setProperty('--color-secondary-600', colors.secondary600);
    root.style.setProperty('--color-secondary-700', colors.secondary700);
    root.style.setProperty('--color-accent-400', colors.accent400 || colors[400]);
    root.style.setProperty('--color-accent-500', colors.accent500 || colors.secondary500);
    root.style.setProperty('--color-accent-600', colors.accent600 || colors.secondary600);
    root.style.setProperty(
      '--gradient-theme',
      `linear-gradient(135deg, ${activeConfig.swatches.join(', ')})`
    );

    // Fondo temático suave en capas según modo claro / oscuro
    const bgColors = theme === 'dark' ? background.dark : background.light;
    root.style.setProperty('--bg-from', bgColors.from);
    root.style.setProperty('--bg-via', bgColors.via);
    root.style.setProperty('--bg-to', bgColors.to);
    root.style.setProperty('--bg-glow', bgColors.glow);

    const hexToRgb = (hex: string) => {
      const clean = hex.replace('#', '');
      const bigint = parseInt(clean, 16);
      return `${(bigint >> 16) & 255}, ${(bigint >> 8) & 255}, ${bigint & 255}`;
    };

    const hexToChannels = (hex: string) => {
      const clean = hex.replace('#', '');
      const bigint = parseInt(clean, 16);
      return `${(bigint >> 16) & 255} ${(bigint >> 8) & 255} ${bigint & 255}`;
    };

    // Canales RGB para que Tailwind v3 soporte modificadores de opacidad (/40, /50, etc.) en todas las paletas
    ([50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const).forEach((shade) => {
      root.style.setProperty(`--rgb-primary-${shade}`, hexToChannels(colors[shade]));
    });
    root.style.setProperty('--rgb-secondary-500', hexToChannels(colors.secondary500));
    root.style.setProperty('--rgb-secondary-600', hexToChannels(colors.secondary600));
    root.style.setProperty('--rgb-secondary-700', hexToChannels(colors.secondary700));
    root.style.setProperty('--rgb-accent-400', hexToChannels(colors.accent400 || colors[400]));
    root.style.setProperty('--rgb-accent-500', hexToChannels(colors.accent500 || colors.secondary500));
    root.style.setProperty('--rgb-accent-600', hexToChannels(colors.accent600 || colors.secondary600));

    const mixHex = (hexA: string, hexB: string, weightA: number): string => {
      const parse = (h: string) => {
        const c = h.replace('#', '');
        return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)];
      };
      const [r1, g1, b1] = parse(hexA);
      const [r2, g2, b2] = parse(hexB);
      const r = Math.round(r1 * weightA + r2 * (1 - weightA));
      const g = Math.round(g1 * weightA + g2 * (1 - weightA));
      const b = Math.round(b1 * weightA + b2 * (1 - weightA));
      return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
    };

    const getLum = (hex: string): number => {
      const c = hex.replace('#', '');
      const rgb = [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
      const [r, g, b] = rgb.map((v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };

    const contrast = (h1: string, h2: string): number => {
      const l1 = getLum(h1);
      const l2 = getLum(h2);
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    };

    const textoSobrePrimario =
      contrast(colors[600], '#ffffff') >= 4.5 ||
      contrast(colors[600], '#ffffff') >= contrast(colors[600], '#090d16')
        ? '#ffffff'
        : '#090d16';

    const primaryRgb = hexToRgb(colors[600]);
    root.style.setProperty('--color-primary-rgb', primaryRgb);
    root.style.setProperty('--color-secondary-rgb', hexToRgb(colors.secondary600));
    root.style.setProperty('--texto-sobre-primario', textoSobrePrimario);

    if (theme === 'dark') {
      const superficieDarkHex = mixHex(colors[950], '#090d16', 0.32);
      const elevadaDarkHex = mixHex(colors[950], '#111827', 0.45);
      root.style.setProperty('--texto-fuerte', colors[200]);
      root.style.setProperty('--texto-normal', '#f1f5f9');
      root.style.setProperty('--texto-suave', '#cbd5e1');
      root.style.setProperty('--superficie', `rgba(${hexToRgb(superficieDarkHex)}, 0.88)`);
      root.style.setProperty('--superficie-solida', superficieDarkHex);
      root.style.setProperty('--superficie-elevada', `rgba(${hexToRgb(elevadaDarkHex)}, 0.94)`);
      root.style.setProperty('--superficie-elevada-solida', elevadaDarkHex);
      root.style.setProperty('--borde', `rgba(${primaryRgb}, 0.30)`);
    } else {
      const elevadaLightHex = mixHex(colors[50], '#ffffff', 0.65);
      root.style.setProperty('--texto-fuerte', colors[950]);
      root.style.setProperty('--texto-normal', '#0f172a');
      root.style.setProperty('--texto-suave', '#475569');
      root.style.setProperty('--superficie', 'rgba(255, 255, 255, 0.90)');
      root.style.setProperty('--superficie-solida', '#ffffff');
      root.style.setProperty('--superficie-elevada', `rgba(${hexToRgb(elevadaLightHex)}, 0.96)`);
      root.style.setProperty('--superficie-elevada-solida', elevadaLightHex);
      root.style.setProperty('--borde', `rgba(${primaryRgb}, 0.22)`);
    }
  }, [palette, theme]);

  const toggleTheme = () => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
  };

  const setPalette = (newPalette: Palette) => {
    setPaletteState(newPalette);
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        toggleTheme,
        setTheme,
        palette,
        setPalette,
        palettes: PALETTES,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme debe ser usado dentro de un ThemeProvider');
  }
  return context;
};
