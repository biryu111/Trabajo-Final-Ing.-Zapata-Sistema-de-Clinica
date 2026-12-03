import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { VerificarCorreoPage, enmascararCorreo } from './VerificarCorreoPage';
import { AuthProvider } from '../../context/AuthContext';
import { ToastContainer } from '../../components/ToastContainer';
import { authApi } from '../../services/api';

vi.mock('../../services/api', () => ({
  authApi: {
    verificarCorreo: vi.fn(),
    reenviarCodigo: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
  },
}));

describe('VerificarCorreoPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const renderComponent = (initialEntry = '/verificar-correo?email=juan.perez@clinica.com') => {
    return render(
      <AuthProvider>
        <MemoryRouter initialEntries={[initialEntry]}>
          <Routes>
            <Route path="/verificar-correo" element={<VerificarCorreoPage />} />
            <Route path="/cliente/dashboard" element={<div>Dashboard Paciente</div>} />
            <Route path="/registro" element={<div>Registro Page</div>} />
          </Routes>
          <ToastContainer />
        </MemoryRouter>
      </AuthProvider>,
    );
  };

  it('enmascara parcialmente el correo electrónico', () => {
    expect(enmascararCorreo('juan.perez@gmail.com')).toBe('ju***@gmail.com');
    renderComponent();
    expect(screen.getByTestId('masked-email').textContent).toBe('ju***@clinica.com');
  });

  it('soporta pegar 6 dígitos y los distribuye en las 6 cajas individuales', () => {
    renderComponent();

    const firstInput = screen.getByTestId('otp-input-0') as HTMLInputElement;
    fireEvent.paste(firstInput, {
      clipboardData: {
        getData: () => '482910',
      },
    });

    expect((screen.getByTestId('otp-input-0') as HTMLInputElement).value).toBe('4');
    expect((screen.getByTestId('otp-input-1') as HTMLInputElement).value).toBe('8');
    expect((screen.getByTestId('otp-input-2') as HTMLInputElement).value).toBe('2');
    expect((screen.getByTestId('otp-input-3') as HTMLInputElement).value).toBe('9');
    expect((screen.getByTestId('otp-input-4') as HTMLInputElement).value).toBe('1');
    expect((screen.getByTestId('otp-input-5') as HTMLInputElement).value).toBe('0');
  });

  it('inicia con contador de 60s deshabilitado y habilita reenviar al llegar a 0', async () => {
    vi.useFakeTimers();
    renderComponent();

    const resendBtn = screen.getByTestId('btn-reenviar-codigo') as HTMLButtonElement;
    expect(resendBtn).toBeDisabled();
    expect(resendBtn.textContent).toContain('Reenviar en 60s');

    await act(async () => {
      vi.advanceTimersByTime(60_000);
    });

    expect(resendBtn).not.toBeDisabled();
    expect(resendBtn.textContent).toContain('Reenviar código');
  });

  it('muestra mensaje de error cuando el código es incorrecto', async () => {
    vi.mocked(authApi.verificarCorreo).mockRejectedValueOnce({
      response: {
        status: 400,
        data: {
          message: 'Código incorrecto. Te quedan 4 intentos.',
        },
      },
    });

    renderComponent();

    const firstInput = screen.getByTestId('otp-input-0');
    fireEvent.paste(firstInput, {
      clipboardData: { getData: () => '111111' },
    });

    fireEvent.click(screen.getByTestId('btn-verificar-correo'));

    await waitFor(() => {
      expect(screen.getByTestId('verificacion-error')).toHaveTextContent(
        'Código incorrecto. Te quedan 4 intentos.',
      );
    });
  });

  it('llama a verificarCorreo y redirige al dashboard cuando el código es válido', async () => {
    vi.mocked(authApi.verificarCorreo).mockResolvedValueOnce({
      accessToken: 'acc-tok',
      refreshToken: 'ref-tok',
      user: {
        id: 'u1',
        nombre: 'Juan',
        email: 'juan.perez@clinica.com',
        rol: 'CLIENTE',
        activo: true,
        creadoEn: new Date().toISOString(),
      },
    });

    renderComponent();

    const firstInput = screen.getByTestId('otp-input-0');
    fireEvent.paste(firstInput, {
      clipboardData: { getData: () => '654321' },
    });

    fireEvent.click(screen.getByTestId('btn-verificar-correo'));

    await waitFor(() => {
      expect(authApi.verificarCorreo).toHaveBeenCalledWith('juan.perez@clinica.com', '654321');
      expect(screen.getByText('Dashboard Paciente')).toBeInTheDocument();
    });
  });
});
