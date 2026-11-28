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

  // Manejo de paleta de colores activa y variables CSS
  useEffect(() => {
    try {
      localStorage.setItem('theme-palette', palette);
    } catch {}

    const root = document.documentElement;
    root.setAttribute('data-palette', palette);

    const activeConfig = PALETTES.find((p) => p.id === palette) || PALETTES[0];
    const { colors } = activeConfig;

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

    const hexToRgb = (hex: string) => {
      const clean = hex.replace('#', '');
      const bigint = parseInt(clean, 16);
      return `${(bigint >> 16) & 255}, ${(bigint >> 8) & 255}, ${bigint & 255}`;
    };
    root.style.setProperty('--color-primary-rgb', hexToRgb(colors[600]));
    root.style.setProperty('--color-secondary-rgb', hexToRgb(colors.secondary600));
  }, [palette]);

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
