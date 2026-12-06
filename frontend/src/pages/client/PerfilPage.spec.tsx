import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PerfilPage } from './PerfilPage';
import { BrowserRouter } from 'react-router-dom';
import React from 'react';

const mockUser = {
  id: 'user-123',
  nombre: 'Carlos Mendoza',
  email: 'carlos@example.com',
  telefono: '+51 987654321',
  rol: 'CLIENTE',
  avatarKey: 'avatar-1',
  avatarUrl: undefined,
  twoFactorEnabled: false,
};

const mockUpdateUser = vi.fn();
const mockShowToast = vi.fn();

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    user: mockUser,
    updateUser: mockUpdateUser,
    showToast: mockShowToast,
  }),
}));

vi.mock('../../services/api', () => ({
  usersApi: {
    getProfile: vi.fn(),
    updateProfile: vi.fn(),
    uploadAvatar: vi.fn(),
  },
}));

describe('PerfilPage (Unsaved Changes & Photo Upload)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('muestra botones Guardar y Cancelar, inicialmente deshabilitados sin cambios', () => {
    render(
      <BrowserRouter>
        <PerfilPage />
      </BrowserRouter>
    );

    const guardarBtn = screen.getByRole('button', { name: /Guardar Cambios/i });
    const cancelarBtn = screen.getByRole('button', { name: /Cancelar/i });

    expect(guardarBtn).toBeDisabled();
    expect(cancelarBtn).toBeDisabled();
    expect(screen.queryByText(/Tienes cambios sin guardar/i)).not.toBeInTheDocument();
  });

  it('habilita botones y muestra aviso de cambios sin guardar al modificar el nombre', () => {
    render(
      <BrowserRouter>
        <PerfilPage />
      </BrowserRouter>
    );

    const nombreInput = screen.getByDisplayValue('Carlos Mendoza');
    fireEvent.change(nombreInput, { target: { value: 'Carlos Mendoza Ramos' } });

    expect(screen.getByText(/Tienes cambios sin guardar en tu perfil/i)).toBeInTheDocument();

    const guardarBtn = screen.getByRole('button', { name: /Guardar Cambios/i });
    const cancelarBtn = screen.getByRole('button', { name: /Cancelar/i });

    expect(guardarBtn).not.toBeDisabled();
    expect(cancelarBtn).not.toBeDisabled();
  });

  it('al presionar Cancelar con cambios, abre el modal de confirmación y permite descartar', () => {
    render(
      <BrowserRouter>
        <PerfilPage />
      </BrowserRouter>
    );

    const nombreInput = screen.getByDisplayValue('Carlos Mendoza');
    fireEvent.change(nombreInput, { target: { value: 'Nombre Modificado' } });

    const cancelarBtn = screen.getByRole('button', { name: /Cancelar/i });
    fireEvent.click(cancelarBtn);

    // Debe mostrar modal de confirmación
    expect(screen.getByText(/¿Descartar cambios sin guardar\?/i)).toBeInTheDocument();

    // Confirmar descarte
    const confirmarDescarteBtn = screen.getByRole('button', { name: /Descartar cambios/i });
    fireEvent.click(confirmarDescarteBtn);

    // Debe restaurar el valor inicial y ocultar el aviso
    expect(screen.getByDisplayValue('Carlos Mendoza')).toBeInTheDocument();
    expect(screen.queryByText(/Tienes cambios sin guardar/i)).not.toBeInTheDocument();
    expect(mockShowToast).toHaveBeenCalledWith('Cambios descartados', 'info');
  });

  it('permite seleccionar el tab de subir foto y advierte que no se admiten archivos SVG', () => {
    render(
      <BrowserRouter>
        <PerfilPage />
      </BrowserRouter>
    );

    // Cambiar al tab de Subir Foto
    const subirFotoTab = screen.getByRole('button', { name: /Subir Foto/i });
    fireEvent.click(subirFotoTab);

    expect(screen.getByText(/Haz clic para seleccionar tu foto de perfil/i)).toBeInTheDocument();
    expect(screen.getByText(/Sin SVG por motivos de seguridad/i)).toBeInTheDocument();

    const selectBtn = screen.getByRole('button', { name: /Seleccionar Foto/i });
    expect(selectBtn).toBeInTheDocument();
    expect(selectBtn).toHaveClass('bg-primary-600');
    expect(selectBtn).toHaveClass('text-white');

    // Simular intento de subir un archivo SVG
    const fileInput = document.getElementById('avatar-file-upload') as HTMLInputElement;
    const fakeSvg = new File(['<svg></svg>'], 'malware.svg', { type: 'image/svg+xml' });

    fireEvent.change(fileInput, { target: { files: [fakeSvg] } });

    expect(
      screen.getByText(/El formato SVG no está permitido por motivos de seguridad/i)
    ).toBeInTheDocument();
  });

  it('muestra las iniciales del nombre real (AG para Alan Garcia) en el avatar del perfil y la vista previa en lugar de U', () => {
    const previousAvatarKey = mockUser.avatarKey;
    const previousNombre = mockUser.nombre;
    (mockUser as any).avatarKey = undefined;
    mockUser.nombre = 'Alan Garcia';

    try {
      render(
        <BrowserRouter>
          <PerfilPage />
        </BrowserRouter>
      );

      const agBadges = screen.getAllByText('AG');
      expect(agBadges.length).toBeGreaterThanOrEqual(2);
      expect(screen.queryByText('U')).not.toBeInTheDocument();
    } finally {
      (mockUser as any).avatarKey = previousAvatarKey;
      mockUser.nombre = previousNombre;
    }
  });
});
