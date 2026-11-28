import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import React from 'react';
import { PALETTES, ThemeProvider, useTheme } from './ThemeContext';

/**
 * Cálculo de luminancia relativa sRGB según estándar W3C WCAG 2.1
 * https://www.w3.org/WAI/GL/wiki/Relative_luminance
 */
function getRelativeLuminance(hex: string): number {
  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
  const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
  const b = parseInt(cleanHex.substring(4, 6), 16) / 255;

  const [rLin, gLin, bLin] = [r, g, b].map((val) =>
    val <= 0.04045 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4)
  );

  return 0.2126 * rLin + 0.7152 * gLin + 0.0722 * bLin;
}

/**
 * Cálculo de ratio de contraste según WCAG 2.1
 * https://www.w3.org/WAI/GL/wiki/Contrast_ratio
 */
function getContrastRatio(hex1: string, hex2: string): number {
  const lum1 = getRelativeLuminance(hex1);
  const lum2 = getRelativeLuminance(hex2);
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  return (lighter + 0.05) / (darker + 0.05);
}

describe('Fondo Temático y Contraste WCAG AA (26 combinaciones: 13 paletas × claro/oscuro)', () => {
  const TEXT_LIGHT_MODE = '#0f172a'; // slate-900 para modo claro
  const TEXT_DARK_MODE = '#f8fafc';  // slate-50 para modo oscuro
  const WCAG_AA_MINIMUM_RATIO = 4.5; // Mínimo AA para texto normal

  beforeEach(() => {
    localStorage.clear();
  });

  it('cuenta con exactamente 13 paletas configuradas con backgrounds en claro y oscuro', () => {
    expect(PALETTES).toHaveLength(13);

    PALETTES.forEach((palette) => {
      expect(palette.background).toBeDefined();
      expect(palette.background.light).toBeDefined();
      expect(palette.background.dark).toBeDefined();

      // Verifica que cada modo posea las 4 variables requeridas
      ['from', 'via', 'to', 'glow'].forEach((key) => {
        expect(palette.background.light[key as keyof typeof palette.background.light]).toMatch(/^#[0-9a-fA-F]{6}$/);
        expect(palette.background.dark[key as keyof typeof palette.background.dark]).toMatch(/^#[0-9a-fA-F]{6}$/);
      });
    });
  });

  it('garantiza contraste WCAG AA (>= 4.5:1) en las 26 combinaciones para cada variable de fondo', () => {
    const results: Array<{
      palette: string;
      mode: 'light' | 'dark';
      variable: string;
      bgHex: string;
      ratio: number;
    }> = [];

    PALETTES.forEach((palette) => {
      // Modo Claro (13 paletas)
      const lightBg = palette.background.light;
      (['from', 'via', 'to', 'glow'] as const).forEach((variable) => {
        const bgHex = lightBg[variable];
        const ratio = getContrastRatio(TEXT_LIGHT_MODE, bgHex);
        results.push({ palette: palette.id, mode: 'light', variable, bgHex, ratio });

        expect(
          ratio,
          `Paleta ${palette.name} en modo claro [${variable}: ${bgHex}] tiene contraste ${ratio.toFixed(2)}:1 (debe ser >= ${WCAG_AA_MINIMUM_RATIO})`
        ).toBeGreaterThanOrEqual(WCAG_AA_MINIMUM_RATIO);
      });

      // Modo Oscuro (13 paletas)
      const darkBg = palette.background.dark;
      (['from', 'via', 'to', 'glow'] as const).forEach((variable) => {
        const bgHex = darkBg[variable];
        const ratio = getContrastRatio(TEXT_DARK_MODE, bgHex);
        results.push({ palette: palette.id, mode: 'dark', variable, bgHex, ratio });

        expect(
          ratio,
          `Paleta ${palette.name} en modo oscuro [${variable}: ${bgHex}] tiene contraste ${ratio.toFixed(2)}:1 (debe ser >= ${WCAG_AA_MINIMUM_RATIO})`
        ).toBeGreaterThanOrEqual(WCAG_AA_MINIMUM_RATIO);
      });
    });

    // Total de verificaciones: 13 paletas * 2 modos * 4 variables = 104 verificaciones
    expect(results).toHaveLength(104);

    // Mínimo ratio observado en todas las combinaciones
    const minRatio = Math.min(...results.map((r) => r.ratio));
    expect(minRatio).toBeGreaterThanOrEqual(WCAG_AA_MINIMUM_RATIO);
  });

  it('actualiza las variables CSS (--bg-from, --bg-via, --bg-to, --bg-glow) en :root al cambiar paleta o tema', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ThemeProvider>{children}</ThemeProvider>
    );

    const { result } = renderHook(() => useTheme(), { wrapper });

    // Activar paleta galaxia en dark
    act(() => {
      result.current.setPalette('galaxia');
      result.current.setTheme('dark');
    });

    const root = document.documentElement;
    expect(root.style.getPropertyValue('--bg-from')).toBe('#0c1033');
    expect(root.style.getPropertyValue('--bg-via')).toBe('#1a0833');
    expect(root.style.getPropertyValue('--bg-to')).toBe('#030412');
    expect(root.style.getPropertyValue('--bg-glow')).toBe('#022733');

    // Cambiar a light
    act(() => {
      result.current.setTheme('light');
    });

    expect(root.style.getPropertyValue('--bg-from')).toBe('#eef2ff');
    expect(root.style.getPropertyValue('--bg-via')).toBe('#f5f3ff');
    expect(root.style.getPropertyValue('--bg-to')).toBe('#f8fafc');
    expect(root.style.getPropertyValue('--bg-glow')).toBe('#ecfeff');

    // Cambiar a esmeralda
    act(() => {
      result.current.setPalette('esmeralda');
    });

    expect(root.style.getPropertyValue('--bg-from')).toBe('#ecfdf5');
    expect(root.style.getPropertyValue('--bg-via')).toBe('#f0fdfa');
    expect(root.style.getPropertyValue('--bg-to')).toBe('#f8fafc');
    expect(root.style.getPropertyValue('--bg-glow')).toBe('#d1fae5');
  });
});
