import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AdminLayout, ADMIN_NAV_ITEMS } from './AdminLayout';
import * as AuthContextModule from '../context/AuthContext';

// Mock de useAuth
vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

describe('AdminLayout (Sidebar colapsable y Drawer móvil)', () => {
  const mockUserAdmin = {
    id: 'admin-1',
    nombre: 'Super Admin',
    email: 'admin@clinica.com',
    rol: 'ADMIN',
  };

  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    (AuthContextModule.useAuth as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
      user: mockUserAdmin,
      logout: vi.fn(),
      showToast: vi.fn(),
    });
  });

  const renderWithRouter = (initialPath = '/admin/dashboard') => {
    return render(
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route
            path="/admin/*"
            element={
              <AdminLayout>
                <div data-testid="admin-content">Contenido de prueba</div>
              </AdminLayout>
            }
          />
        </Routes>
      </MemoryRouter>
    );
  };

  it('renderiza los 11 elementos de navegación en la barra lateral', () => {
    renderWithRouter('/admin/dashboard');

    expect(screen.getByTestId('admin-content')).toBeInTheDocument();

    ADMIN_NAV_ITEMS.forEach((item) => {
      // Verifica que cada elemento exista como enlace
      const links = screen.getAllByRole('link', { name: new RegExp(item.name, 'i') });
      expect(links.length).toBeGreaterThan(0);
      expect(links[0]).toHaveAttribute('href', item.path);
    });
  });

  it('resalta el elemento activo correspondiente a la ruta actual', () => {
    renderWithRouter('/admin/analytics');

    const analyticsLinks = screen.getAllByRole('link', { name: /Analíticas/i });
    const desktopLink = analyticsLinks[0];

    // Comprueba que tenga las clases o estilos del elemento resaltado activo
    expect(desktopLink.className).toContain('text-primary-700');
    expect(desktopLink.className).toContain('border-primary-600');
  });

  it('permite colapsar y expandir la barra lateral en desktop guardando en localStorage', () => {
    renderWithRouter('/admin/dashboard');

    const aside = screen.getByLabelText(/Barra lateral de administración/i);
    expect(aside.className).toContain('w-64');

    const collapseBtn = screen.getByRole('button', { name: /Colapsar barra lateral/i });
    fireEvent.click(collapseBtn);

    expect(aside.className).toContain('w-20');
    expect(localStorage.getItem('admin_sidebar_collapsed')).toBe('true');

    // Botón para expandir
    const expandBtn = screen.getByRole('button', { name: /Expandir barra lateral/i });
    fireEvent.click(expandBtn);

    expect(aside.className).toContain('w-64');
    expect(localStorage.getItem('admin_sidebar_collapsed')).toBe('false');
  });

  it('abre y cierra el drawer móvil de administración', () => {
    renderWithRouter('/admin/dashboard');

    // Inicialmente no está abierto el diálogo del drawer
    expect(screen.queryByRole('dialog', { name: /Navegación Admin Móvil/i })).not.toBeInTheDocument();

    // Abrir drawer
    const openDrawerBtn = screen.getByRole('button', { name: /Abrir menú de administración/i });
    fireEvent.click(openDrawerBtn);

    const dialog = screen.getByRole('dialog', { name: /Navegación Admin Móvil/i });
    expect(dialog).toBeInTheDocument();

    // Cerrar con el botón X
    const closeDrawerBtn = screen.getByRole('button', { name: /Cerrar menú de administración/i });
    fireEvent.click(closeDrawerBtn);

    expect(screen.queryByRole('dialog', { name: /Navegación Admin Móvil/i })).not.toBeInTheDocument();
  });

  it('cierra el drawer móvil con la tecla Escape', () => {
    renderWithRouter('/admin/dashboard');

    const openDrawerBtn = screen.getByRole('button', { name: /Abrir menú de administración/i });
    fireEvent.click(openDrawerBtn);

    expect(screen.getByRole('dialog', { name: /Navegación Admin Móvil/i })).toBeInTheDocument();

    // Presionar Escape
    fireEvent.keyDown(document, { key: 'Escape' });

    expect(screen.queryByRole('dialog', { name: /Navegación Admin Móvil/i })).not.toBeInTheDocument();
  });

  it('no muestra la barra lateral si el usuario no es ADMIN', () => {
    (AuthContextModule.useAuth as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
      user: { id: 'client-1', nombre: 'Juan Pérez', rol: 'CLIENTE' },
      logout: vi.fn(),
      showToast: vi.fn(),
    });

    renderWithRouter('/admin/dashboard');

    // Muestra el contenido pero no la barra lateral
    expect(screen.getByTestId('admin-content')).toBeInTheDocument();
    expect(screen.queryByLabelText(/Barra lateral de administración/i)).not.toBeInTheDocument();
  });
});
