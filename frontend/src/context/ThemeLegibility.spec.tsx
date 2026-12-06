import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import React from 'react';
import { PALETTES, ThemeProvider, useTheme } from './ThemeContext';

const pageSources = import.meta.glob('../pages/**/*.tsx', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const allTsxSources = import.meta.glob('../**/*.tsx', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

/**
 * Cálculo de luminancia relativa sRGB según estándar W3C WCAG 2.1
 */
function getRelativeLuminance(hex: string): number {
  const cleanHex = hex.replace('#', '').trim();
  const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
  const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
  const b = parseInt(cleanHex.substring(4, 6), 16) / 255;

  const [rLin, gLin, bLin] = [r, g, b].map((val) =>
    val <= 0.04045 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4)
  );

  return 0.2126 * rLin + 0.7152 * gLin + 0.0722 * bLin;
}

/**
 * Ratio de contraste WCAG 2.1 (mínimo AA para texto normal = 4.5:1)
 */
function getContrastRatio(hex1: string, hex2: string): number {
  const lum1 = getRelativeLuminance(hex1);
  const lum2 = getRelativeLuminance(hex2);
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  return (lighter + 0.05) / (darker + 0.05);
}

describe('Legibilidad y Tokens Semánticos en las 26 combinaciones (13 paletas × claro/oscuro)', () => {
  const WCAG_AA = 4.5;

  beforeEach(() => {
    localStorage.clear();
  });

  it('define todos los tokens semánticos y garantiza contraste >= 4.5:1 en las 26 combinaciones', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ThemeProvider>{children}</ThemeProvider>
    );
    const { result } = renderHook(() => useTheme(), { wrapper });

    const root = document.documentElement;
    let totalChecks = 0;

    for (const palette of PALETTES) {
      for (const mode of ['light', 'dark'] as const) {
        act(() => {
          result.current.setPalette(palette.id);
          result.current.setTheme(mode);
        });

        const textoFuerte = root.style.getPropertyValue('--texto-fuerte').trim();
        const textoNormal = root.style.getPropertyValue('--texto-normal').trim();
        const textoSuave = root.style.getPropertyValue('--texto-suave').trim();
        const superficieSolida = root.style.getPropertyValue('--superficie-solida').trim();
        const elevadaSolida = root.style.getPropertyValue('--superficie-elevada-solida').trim();
        const textoSobrePrimario = root.style.getPropertyValue('--texto-sobre-primario').trim();
        const primary600 = root.style.getPropertyValue('--color-primary-600').trim();
        const bgTo = root.style.getPropertyValue('--bg-to').trim();

        // Todos los tokens semánticos requeridos deben estar definidos
        expect(textoFuerte).toMatch(/^#[0-9a-fA-F]{6}$/);
        expect(textoNormal).toMatch(/^#[0-9a-fA-F]{6}$/);
        expect(textoSuave).toMatch(/^#[0-9a-fA-F]{6}$/);
        expect(superficieSolida).toMatch(/^#[0-9a-fA-F]{6}$/);
        expect(elevadaSolida).toMatch(/^#[0-9a-fA-F]{6}$/);
        expect(textoSobrePrimario).toMatch(/^#[0-9a-fA-F]{6}$/);
        expect(root.style.getPropertyValue('--superficie')).toBeTruthy();
        expect(root.style.getPropertyValue('--superficie-elevada')).toBeTruthy();
        expect(root.style.getPropertyValue('--borde')).toBeTruthy();

        // En modo oscuro, la superficie nunca puede ser gris claro (luminancia < 0.08)
        if (mode === 'dark') {
          expect(
            getRelativeLuminance(superficieSolida),
            `${palette.id} dark --superficie-solida (${superficieSolida}) debe ser oscura`
          ).toBeLessThan(0.08);
          expect(
            getRelativeLuminance(elevadaSolida),
            `${palette.id} dark --superficie-elevada-solida (${elevadaSolida}) debe ser oscura`
          ).toBeLessThan(0.08);
        }

        // Verificar contraste >= 4.5:1 de cada nivel de texto sobre superficie, superficie elevada y fondo
        const surfaces = [
          { name: 'superficie', hex: superficieSolida },
          { name: 'superficie-elevada', hex: elevadaSolida },
          { name: 'bg-to', hex: bgTo },
        ];
        const texts = [
          { name: 'texto-fuerte', hex: textoFuerte },
          { name: 'texto-normal', hex: textoNormal },
          { name: 'texto-suave', hex: textoSuave },
        ];

        for (const s of surfaces) {
          for (const t of texts) {
            const ratio = getContrastRatio(t.hex, s.hex);
            totalChecks++;
            expect(
              ratio,
              `[${palette.id} / ${mode}] ${t.name} (${t.hex}) sobre ${s.name} (${s.hex}) = ${ratio.toFixed(2)}:1 (< ${WCAG_AA})`
            ).toBeGreaterThanOrEqual(WCAG_AA);
          }
        }

        // Verificar contraste del texto sobre el color primario sólido
        const primaryRatio = getContrastRatio(textoSobrePrimario, primary600);
        totalChecks++;
        expect(
          primaryRatio,
          `[${palette.id} / ${mode}] --texto-sobre-primario (${textoSobrePrimario}) sobre primary-600 (${primary600}) = ${primaryRatio.toFixed(2)}:1 (< ${WCAG_AA})`
        ).toBeGreaterThanOrEqual(WCAG_AA);
      }
    }

    // 13 paletas * 2 modos * (3 superficies * 3 textos + 1 primario) = 260 verificaciones
    expect(totalChecks).toBe(260);
  });

  it('garantiza contraste >= 4.5:1 en cuadros de alerta (info, exito, aviso, error) y >= 3:1 en deshabilitados en las 26 combinaciones', () => {
    const blendRgbaOverHex = (
      rgba: [number, number, number, number],
      bgHex: string,
    ): string => {
      const clean = bgHex.replace('#', '');
      const bgR = parseInt(clean.slice(0, 2), 16);
      const bgG = parseInt(clean.slice(2, 4), 16);
      const bgB = parseInt(clean.slice(4, 6), 16);
      const [r, g, b, a] = rgba;
      const outR = Math.round(r * a + bgR * (1 - a));
      const outG = Math.round(g * a + bgG * (1 - a));
      const outB = Math.round(b * a + bgB * (1 - a));
      return `#${[outR, outG, outB].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
    };

    const alertSpecs = {
      light: [
        { name: 'alerta-info', bg: [2, 132, 199, 0.12] as [number, number, number, number], text: '#0c4a6e' },
        { name: 'alerta-exito', bg: [5, 150, 105, 0.12] as [number, number, number, number], text: '#064e3b' },
        { name: 'alerta-aviso', bg: [217, 119, 6, 0.14] as [number, number, number, number], text: '#78350f' },
        { name: 'alerta-error', bg: [225, 29, 72, 0.12] as [number, number, number, number], text: '#881337' },
      ],
      dark: [
        { name: 'alerta-info', bg: [56, 189, 248, 0.16] as [number, number, number, number], text: '#e0f2fe' },
        { name: 'alerta-exito', bg: [52, 211, 153, 0.16] as [number, number, number, number], text: '#d1fae5' },
        { name: 'alerta-aviso', bg: [251, 191, 36, 0.16] as [number, number, number, number], text: '#fef3c7' },
        { name: 'alerta-error', bg: [251, 113, 133, 0.16] as [number, number, number, number], text: '#ffe4e6' },
      ],
    };

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ThemeProvider>{children}</ThemeProvider>
    );
    const { result } = renderHook(() => useTheme(), { wrapper });
    const root = document.documentElement;

    for (const palette of PALETTES) {
      for (const mode of ['light', 'dark'] as const) {
        act(() => {
          result.current.setPalette(palette.id);
          result.current.setTheme(mode);
        });

        const superficieSolida = root.style.getPropertyValue('--superficie-solida').trim();
        const textoSuave = root.style.getPropertyValue('--texto-suave').trim();

        for (const alert of alertSpecs[mode]) {
          const blendedBg = blendRgbaOverHex(alert.bg, superficieSolida);
          const ratio = getContrastRatio(alert.text, blendedBg);
          expect(
            ratio,
            `[${palette.id}/${mode}] ${alert.name} contraste ${ratio.toFixed(2)}:1 (< 4.5)`,
          ).toBeGreaterThanOrEqual(4.5);
        }

        // Botones deshabilitados / placeholders usando --texto-suave sobre --superficie-solida >= 3:1
        const disabledRatio = getContrastRatio(textoSuave, superficieSolida);
        expect(disabledRatio).toBeGreaterThanOrEqual(4.5);
      }
    }

    // Verificar uso de clases seguras en Login, Registro, Verificar correo, Recuperar contraseña y Usuarios y Roles
    const extraPages = [
      'pages/public/LoginPage.tsx',
      'pages/public/RegisterPage.tsx',
      'pages/public/VerificarCorreoPage.tsx',
      'pages/public/OlvidePasswordPage.tsx',
      'pages/admin/AdminUsuariosPage.tsx',
    ];
    for (const p of extraPages) {
      const content = pageSources[`../${p}`];
      expect(content).toBeDefined();
      expect(content).not.toMatch(/bg-primary-50\s+dark:bg-primary-950\/40/);
    }
  });

  it('las pantallas clave públicas, cliente y admin no usan superficies claras fijas ni fondos opacos que rompan el modo oscuro', () => {
    const pagesToCheck = [
      'pages/public/LoginPage.tsx',
      'pages/public/RegisterPage.tsx',
      'pages/public/DoctoresPage.tsx',
      'pages/public/LibroReclamacionesPage.tsx',
      'pages/client/PerfilPage.tsx',
      'pages/client/PagosPage.tsx',
      'pages/admin/AdminUsuariosPage.tsx',
      'pages/admin/AdminCitasPage.tsx',
      'pages/admin/AdminGananciasPage.tsx',
      'pages/admin/AdminAnalyticsPage.tsx',
      'pages/admin/AdminSugerenciasPage.tsx',
      'pages/admin/AdminNoticiasPage.tsx',
      'pages/admin/AdminCambiosTemporalesPage.tsx',
      'pages/admin/AdminAuditoriaPage.tsx',
      'pages/admin/AdminAjustesPage.tsx',
    ];

    for (const relPath of pagesToCheck) {
      const globKey = `../${relPath}`;
      const content = pageSources[globKey];
      expect(content, `No se encontró el archivo ${globKey}`).toBeDefined();

      // No debe existir bg-white sin dark: o sin ser reemplazado por surface-card en contenedores de tabla
      const hasRawTableBgWhite = /className="[^"]*\bbg-white\b(?![^"]*dark:)/.test(content);
      expect(
        hasRawTableBgWhite,
        `${relPath} contiene 'bg-white' sin variante oscura`
      ).toBe(false);

      // No debe haber contenedor raíz opaco bg-slate-50 dark:bg-slate-950 tapando el fondo temático
      expect(
        content.includes('min-h-screen bg-slate-50 dark:bg-slate-950'),
        `${relPath} tapa el fondo temático con bg-slate-50 dark:bg-slate-950`
      ).toBe(false);
    }
  });

  it('audita todo frontend/src para impedir la reaparición de colores fijos de superficie o texto', () => {
    const allowedLinePatterns = [
      /rounded-full bg-white shadow/, // círculo interno de interruptores toggle
      /bg-white text-emerald-800/, // botones sobre banner verde oscuro en LandingPage
      /bg-white\/20/, // badges translúcidos sobre fondos oscuros/primarios
      /bg-white text-slate-900 text-xs outline-none/, // input del banner "Avísame" en AsistenteIaPage sobre fondo oscuro
      /bg-white\/5|bg-white\/10/, // tarjetas translúcidas sobre fondo oscuro
    ];

    const forbiddenRegex =
      /\b(bg-white|bg-slate-50|bg-slate-100|text-slate-900|text-slate-800|text-slate-700|text-gray-\d+|border-slate-200)\b/;

    const violations: string[] = [];

    for (const [filePath, source] of Object.entries(allTsxSources)) {
      if (filePath.includes('.spec.') || filePath.includes('ThemeContext.tsx')) continue;

      const lines = source.split('\n');
      lines.forEach((line, idx) => {
        const match = line.match(forbiddenRegex);
        if (match) {
          const isAllowed = allowedLinePatterns.some((re) => re.test(line));
          if (!isAllowed) {
            violations.push(`${filePath}:${idx + 1} -> "${match[0]}"`);
          }
        }
      });
    }

    expect(
      violations,
      `Se encontraron colores fijos prohibidos:\n${violations.join('\n')}`,
    ).toEqual([]);
  });

  it('verifica uso de tokens semánticos y gráficos Recharts temáticos en las 11 pantallas principales en las 26 combinaciones', () => {
    const pantallasAuditadas = [
      'pages/public/DoctoresPage.tsx',
      'pages/admin/AdminDashboard.tsx',
      'pages/admin/AdminAnalyticsPage.tsx',
      'pages/admin/AdminGananciasPage.tsx',
      'pages/admin/AdminCitasPage.tsx',
      'pages/admin/AdminSugerenciasPage.tsx',
      'pages/admin/AdminNoticiasPage.tsx',
      'pages/admin/AdminCambiosTemporalesPage.tsx',
      'pages/admin/AdminAuditoriaPage.tsx',
      'pages/admin/AdminAjustesPage.tsx',
      'pages/client/PerfilPage.tsx',
    ];

    for (const p of pantallasAuditadas) {
      const content = pageSources[`../${p}`];
      expect(content, `Falta archivo ${p}`).toBeDefined();
      expect(content).toMatch(/surface-card|bg-superficie/);
      expect(content).toMatch(/text-texto-fuerte/);
    }

    for (const chartPage of [
      'pages/admin/AdminDashboard.tsx',
      'pages/admin/AdminAnalyticsPage.tsx',
      'pages/admin/AdminGananciasPage.tsx',
    ]) {
      const content = pageSources[`../${chartPage}`];
      expect(content).toContain('var(--texto-suave)');
      expect(content).toContain('var(--superficie-solida)');
    }
  });
});
