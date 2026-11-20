import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { LandingPage } from './LandingPage';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../../context/AuthContext';

// Mocks de APIs
vi.mock('../../services/api', () => ({
  doctorsApi: {
    getEspecialidades: vi.fn().mockResolvedValue([
      { id: 'esp-1', nombre: 'Medicina General', descripcion: 'Atención general', precioConsulta: '50.00' },
      { id: 'esp-2', nombre: 'Pediatría', descripcion: 'Atención infantil', precioConsulta: '60.00' },
    ]),
    getDoctores: vi.fn().mockResolvedValue([
      { id: 'doc-1', nombre: 'Dr. Roberto Mendoza', activo: true, especialidad: { nombre: 'Cardiología' } },
    ]),
  },
  publicApi: {
    getNoticiasActivas: vi.fn().mockResolvedValue([
      {
        id: 'n-1',
        tipo: 'PROMO',
        titulo: 'Regístrate y recibe 3 consultas gratis',
        subtitulo: 'Promoción ficticia de bienvenida',
        enlace: '/registro',
        enlaceTexto: 'Crear cuenta',
      },
      {
        id: 'n-2',
        tipo: 'OFERTA',
        titulo: 'Chequeo preventivo integral con 30 % de descuento',
        subtitulo: 'Descuento ficticio en Medicina General',
        enlace: '/cliente/dashboard',
        enlaceTexto: 'Ver doctores',
      },
    ]),
    getEventosSalud: vi.fn().mockResolvedValue([
      { id: 'evt-1', titulo: 'Día Mundial contra el Cáncer', descripcion: 'Prevención oncológica', fecha: '4 feb', esCampanaGratuita: true },
    ]),
    getResumen: vi.fn().mockResolvedValue({
      doctores: 28,
      especialidades: 15,
      pacientes: 120,
      citas: 340,
    }),
  },
  authApi: {
    login: vi.fn(),
  },
}));

describe('LandingPage (Fase 4)', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renderiza el héroe, buscador y el carrusel de destacados', async () => {
    await act(async () => {
      render(
        <AuthProvider>
          <BrowserRouter>
            <LandingPage />
          </BrowserRouter>
        </AuthProvider>
      );
    });

    // Título y Hero
    expect(screen.getByText(/Tu salud en manos de/i)).toBeInTheDocument();
    expect(screen.getByText(/especialistas dedicados/i)).toBeInTheDocument();

    // Carrusel accesible
    const carouselRegion = screen.getByRole('region', { name: /noticias y promociones destacadas/i });
    expect(carouselRegion).toBeInTheDocument();
    expect(screen.getByText('Regístrate y recibe 3 consultas gratis')).toBeInTheDocument();
  });

  it('el carrusel avanza automáticamente con el temporizador y se pausa al pasar el cursor o enfocar', async () => {
    await act(async () => {
      render(
        <AuthProvider>
          <BrowserRouter>
            <LandingPage />
          </BrowserRouter>
        </AuthProvider>
      );
    });

    const carouselRegion = screen.getByRole('region', { name: /noticias y promociones destacadas/i });

    // Estado inicial: primera noticia
    expect(screen.getByText('Regístrate y recibe 3 consultas gratis')).toBeInTheDocument();

    // Avanza 6 segundos
    act(() => {
      vi.advanceTimersByTime(6000);
    });

    // Ahora muestra la segunda noticia
    expect(screen.getByText('Chequeo preventivo integral con 30 % de descuento')).toBeInTheDocument();

    // Pausa en hover
    fireEvent.mouseEnter(carouselRegion);
    expect(screen.getByText('Pausado')).toBeInTheDocument();

    // Con el cursor encima, avanzar tiempo no cambia de noticia
    act(() => {
      vi.advanceTimersByTime(12000);
    });
    expect(screen.getByText('Chequeo preventivo integral con 30 % de descuento')).toBeInTheDocument();

    // Al salir el cursor se reanuda
    fireEvent.mouseLeave(carouselRegion);
    expect(screen.queryByText('Pausado')).not.toBeInTheDocument();
  });
});
