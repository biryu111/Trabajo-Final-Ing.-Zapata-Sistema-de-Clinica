import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ThemeProvider, useTheme } from '../context/ThemeContext';
import { ThemeToggle } from './ThemeToggle';
import { CookieBanner } from './CookieBanner';
import { Footer } from './Footer';
import { UniversityNoticeBanner } from './UniversityNoticeBanner';
import { BrowserRouter } from 'react-router-dom';

describe('Fase 4: Componentes de Diseño Moderno, Legal y Universidad', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('ThemeToggle & ThemeContext', () => {
    it('inicia en modo dark por defecto y conmuta a light guardando en localStorage', () => {
      render(
        <ThemeProvider>
          <ThemeToggle />
        </ThemeProvider>
      );

      // Debe estar en dark por defecto
      expect(document.documentElement.classList.contains('dark')).toBe(true);
      expect(localStorage.getItem('theme')).toBe('dark');

      const toggleBtn = screen.getByRole('button', { name: /cambiar a modo claro/i });
      expect(toggleBtn).toBeInTheDocument();

      // Click para cambiar a light
      fireEvent.click(toggleBtn);

      expect(document.documentElement.classList.contains('dark')).toBe(false);
      expect(localStorage.getItem('theme')).toBe('light');

      // Click para volver a dark
      const darkToggleBtn = screen.getByRole('button', { name: /cambiar a modo oscuro/i });
      fireEvent.click(darkToggleBtn);

      expect(document.documentElement.classList.contains('dark')).toBe(true);
      expect(localStorage.getItem('theme')).toBe('dark');
    });
  });

  describe('CookieBanner', () => {
    it('muestra el banner de consentimiento y guarda la elección en localStorage', () => {
      render(
        <BrowserRouter>
          <CookieBanner />
        </BrowserRouter>
      );

      expect(screen.getByText(/Privacidad y Cookies de Navegación/i)).toBeInTheDocument();

      const acceptBtn = screen.getByRole('button', { name: /Aceptar todas/i });
      fireEvent.click(acceptBtn);

      const saved = localStorage.getItem('cookie_consent');
      expect(saved).not.toBeNull();
      const parsed = JSON.parse(saved!);
      expect(parsed.necesarias).toBe(true);
      expect(parsed.seguridad).toBe(true);

      // Al guardarse, no se vuelve a renderizar
      expect(screen.queryByText(/Privacidad y Cookies de Navegación/i)).not.toBeInTheDocument();
    });
  });

  describe('UniversityNoticeBanner', () => {
    it('muestra la franja superior de proyecto universitario UNSCH y permite descartarla', () => {
      render(<UniversityNoticeBanner />);

      expect(screen.getByText(/Proyecto universitario de la UNSCH/i)).toBeInTheDocument();

      const closeBtn = screen.getByRole('button', { name: /cerrar aviso/i });
      fireEvent.click(closeBtn);

      expect(sessionStorage.getItem('unsch_banner_dismissed')).toBe('true');
      expect(screen.queryByText(/Proyecto universitario de la UNSCH/i)).not.toBeInTheDocument();
    });
  });

  describe('Footer Disclaimers', () => {
    it('contiene el aviso completo de proyecto universitario y la línea de emergencia SAMU 106', () => {
      render(
        <BrowserRouter>
          <Footer />
        </BrowserRouter>
      );

      // Aviso completo UNSCH
      expect(
        screen.getByText(/Este es un proyecto universitario desarrollado en la Universidad Nacional de San Cristóbal de Huamanga \(UNSCH\)/i)
      ).toBeInTheDocument();

      // Línea de emergencia 106 SAMU
      expect(screen.getByText(/En una emergencia real llama al 106 \(SAMU\)/i)).toBeInTheDocument();

      // Enlaces legales
      expect(screen.getByRole('link', { name: /términos y condiciones/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /política de privacidad/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /política de cookies/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /libro de reclamaciones/i })).toBeInTheDocument();
    });
  });
});
