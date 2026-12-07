import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Navbar } from './Navbar';

let mockUser: {
  id: string;
  nombre: string;
  email: string;
  rol: 'CLIENTE' | 'ADMIN' | 'DOCTOR';
  avatarKey?: string | null;
  avatarUrl?: string | null;
} | null = null;

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: mockUser,
    logout: vi.fn(),
  }),
}));

vi.mock('./NotificationBell', () => ({
  NotificationBell: () => <div data-testid="notification-bell" />,
}));

vi.mock('./ThemeToggle', () => ({
  ThemeToggle: () => <button type="button">Tema</button>,
}));

vi.mock('./PaletteSelector', () => ({
  PaletteSelector: () => <button type="button">Paleta</button>,
}));

describe('Navbar — acceso a Sugerencias', () => {
  beforeEach(() => {
    mockUser = null;
  });

  it('muestra el enlace Sugerencias en la barra principal para el rol CLIENTE', () => {
    mockUser = {
      id: 'cli-1',
      nombre: 'Alan Garcia',
      email: 'alan@example.com',
      rol: 'CLIENTE',
    };

    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    const sugerenciasLinks = screen.getAllByRole('link', { name: /Sugerencias/i });
    expect(sugerenciasLinks.length).toBeGreaterThan(0);
    expect(sugerenciasLinks[0]).toHaveAttribute('href', '/cliente/sugerencias');
  });

  it('NO muestra el enlace Sugerencias en el Navbar para visitantes sin sesión', () => {
    mockUser = null;

    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    expect(screen.queryByRole('link', { name: /Sugerencias/i })).not.toBeInTheDocument();
  });

  it('muestra el enlace del asistente sin candado ni indicación de que estará disponible más adelante', () => {
    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    expect(screen.getAllByRole('link', { name: 'Asistente IA' }).length).toBeGreaterThan(0);
    expect(screen.queryByText(/Próximamente|🔒/i)).not.toBeInTheDocument();
  });
});
