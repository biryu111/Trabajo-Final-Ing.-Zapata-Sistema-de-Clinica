import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { ThemeProvider, useTheme, PALETTES } from '../context/ThemeContext';
import { PaletteSelector } from './PaletteSelector';

const TestConsumer: React.FC = () => {
  const { palette, setPalette } = useTheme();
  return (
    <div>
      <span data-testid="current-palette">{palette}</span>
      <button onClick={() => setPalette('oceano')}>Cambiar a Oceano</button>
      <PaletteSelector />
    </div>
  );
};

describe('PaletteSelector & ThemeContext (8 Paletas x Claro/Oscuro con Contraste AA)', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-palette');
  });

  it('cuenta con exactamente las 8 paletas requeridas con Esmeralda por defecto', () => {
    expect(PALETTES).toHaveLength(8);
    const paletteIds = PALETTES.map((p) => p.id);
    expect(paletteIds).toEqual([
      'esmeralda',
      'oceano',
      'atardecer',
      'violeta',
      'bosque',
      'rosa',
      'dorado',
      'medianoche',
    ]);
  });

  it('inicia con la paleta Esmeralda por defecto y aplica atributos y variables CSS', () => {
    render(
      <ThemeProvider>
        <TestConsumer />
      </ThemeProvider>
    );

    expect(screen.getByTestId('current-palette').textContent).toBe('esmeralda');
    expect(document.documentElement.getAttribute('data-palette')).toBe('esmeralda');
    expect(document.documentElement.style.getPropertyValue('--color-primary-600')).toBe('#059669');
  });

  it('abre el selector y lista las 8 paletas con sus nombres', () => {
    render(
      <ThemeProvider>
        <TestConsumer />
      </ThemeProvider>
    );

    const toggleBtn = screen.getByRole('button', { name: /Seleccionar paleta de color/i });
    fireEvent.click(toggleBtn);

    expect(screen.getByText(/Paletas de Color \(8\)/i)).toBeInTheDocument();
    expect(screen.getByText('WCAG AA')).toBeInTheDocument();

    expect(screen.getByText('Esmeralda')).toBeInTheDocument();
    expect(screen.getByText('Océano')).toBeInTheDocument();
    expect(screen.getByText('Atardecer')).toBeInTheDocument();
    expect(screen.getByText('Violeta')).toBeInTheDocument();
    expect(screen.getByText('Bosque')).toBeInTheDocument();
    expect(screen.getByText('Rosa')).toBeInTheDocument();
    expect(screen.getByText('Dorado')).toBeInTheDocument();
    expect(screen.getByText('Medianoche')).toBeInTheDocument();
  });

  it('al seleccionar una paleta (ej. Atardecer), actualiza el estado, localStorage y variables CSS', () => {
    render(
      <ThemeProvider>
        <TestConsumer />
      </ThemeProvider>
    );

    const toggleBtn = screen.getByRole('button', { name: /Seleccionar paleta de color/i });
    fireEvent.click(toggleBtn);

    const atardecerBtn = screen.getByRole('option', { name: /Atardecer/i });
    fireEvent.click(atardecerBtn);

    expect(screen.getByTestId('current-palette').textContent).toBe('atardecer');
    expect(localStorage.getItem('theme-palette')).toBe('atardecer');
    expect(document.documentElement.getAttribute('data-palette')).toBe('atardecer');
    expect(document.documentElement.style.getPropertyValue('--color-primary-600')).toBe('#ea580c');
  });

  it('persiste la elección guardada en localStorage al recargar', () => {
    localStorage.setItem('theme-palette', 'medianoche');

    render(
      <ThemeProvider>
        <TestConsumer />
      </ThemeProvider>
    );

    expect(screen.getByTestId('current-palette').textContent).toBe('medianoche');
    expect(document.documentElement.getAttribute('data-palette')).toBe('medianoche');
    expect(document.documentElement.style.getPropertyValue('--color-primary-600')).toBe('#4f46e5');
  });
});
