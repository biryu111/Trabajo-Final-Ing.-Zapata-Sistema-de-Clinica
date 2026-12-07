import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AsistenteIaPage } from './AsistenteIaPage';
import * as AuthContextModule from '../../context/AuthContext';
import { asistenteApi } from '../../services/api';

vi.mock('../../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../services/api', () => ({
  asistenteApi: {
    getEstado: vi.fn(),
    enviarMensaje: vi.fn(),
  },
}));

describe('AsistenteIaPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.HTMLElement.prototype.scrollIntoView = vi.fn();
  });

  it('explica el acceso V.I.P. a usuarios sin invitación activa', async () => {
    vi.mocked(AuthContextModule.useAuth).mockReturnValue({
      user: {
        id: 'u1',
        nombre: 'Paciente Normal',
        email: 'pac@clinica.com',
        rol: 'CLIENTE',
        activo: true,
        creadoEn: '2026-01-01',
      },
      loading: false,
      login: vi.fn(),
      verify2Fa: vi.fn(),
      register: vi.fn(),
      setSession: vi.fn(),
      logout: vi.fn(),
      updateUser: vi.fn(),
      toasts: [],
      showToast: vi.fn(),
      removeToast: vi.fn(),
    });

    vi.mocked(asistenteApi.getEstado).mockResolvedValueOnce({
      disponible: false,
      motivo: 'SIN_ACCESO',
      restantesHoy: 0,
      cupoDiario: 20,
      venceEn: null,
    });

    render(
      <MemoryRouter>
        <AsistenteIaPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('asistente-bloqueado')).toBeInTheDocument();
    });
    expect(screen.getByText('Tu cuenta aún no tiene acceso V.I.P.')).toBeInTheDocument();
    expect(screen.getByText(/Solicita al administrador que habilite o renueve/i)).toBeInTheDocument();
    expect(screen.queryByText(/Próximamente|Disponible por invitación|🔒/i)).not.toBeInTheDocument();
  });

  it('muestra el chat, actualiza el contador y renderiza HTML/script como texto seguro (sin ejecutar)', async () => {
    vi.mocked(AuthContextModule.useAuth).mockReturnValue({
      user: {
        id: 'u-vip',
        nombre: 'Paciente VIP',
        email: 'vip@clinica.com',
        rol: 'CLIENTE',
        activo: true,
        asistenteActivo: true,
        creadoEn: '2026-01-01',
      },
      loading: false,
      login: vi.fn(),
      verify2Fa: vi.fn(),
      register: vi.fn(),
      setSession: vi.fn(),
      logout: vi.fn(),
      updateUser: vi.fn(),
      toasts: [],
      showToast: vi.fn(),
      removeToast: vi.fn(),
    });

    vi.mocked(asistenteApi.getEstado).mockResolvedValueOnce({
      disponible: true,
      motivo: null,
      restantesHoy: 5,
      cupoDiario: 5,
      venceEn: null,
    });

    const payloadXss = 'Hola <script>window.__xss=1</script><img src=x onerror="alert(1)">';
    vi.mocked(asistenteApi.enviarMensaje).mockResolvedValueOnce({
      respuesta: payloadXss,
      restantesHoy: 4,
    });

    render(
      <MemoryRouter>
        <AsistenteIaPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('asistente-contador')).toHaveTextContent('Te quedan 5 mensajes hoy');
    });

    const input = screen.getByTestId('input-asistente-mensaje');
    fireEvent.change(input, { target: { value: '¿Qué especialidades tienen?' } });
    fireEvent.click(screen.getByTestId('btn-enviar-asistente'));

    await waitFor(() => {
      expect(screen.getByTestId('mensaje-asistente')).toHaveTextContent(payloadXss);
    });

    // Contador actualizado
    expect(screen.getByTestId('asistente-contador')).toHaveTextContent('Te quedan 4 mensajes hoy');

    // No se inyectó ningún elemento <script> ni <img> real en el DOM
    const botBubble = screen.getByTestId('mensaje-asistente');
    expect(botBubble.querySelector('script')).toBeNull();
    expect(botBubble.querySelector('img')).toBeNull();
  });

  it('muestra el error claro cuando el backend devuelve 429 CUPO_AGOTADO', async () => {
    vi.mocked(AuthContextModule.useAuth).mockReturnValue({
      user: {
        id: 'u-vip',
        nombre: 'Paciente VIP',
        email: 'vip@clinica.com',
        rol: 'CLIENTE',
        activo: true,
        creadoEn: '2026-01-01',
      },
      loading: false,
      login: vi.fn(),
      verify2Fa: vi.fn(),
      register: vi.fn(),
      setSession: vi.fn(),
      logout: vi.fn(),
      updateUser: vi.fn(),
      toasts: [],
      showToast: vi.fn(),
      removeToast: vi.fn(),
    });

    vi.mocked(asistenteApi.getEstado).mockResolvedValueOnce({
      disponible: true,
      motivo: null,
      restantesHoy: 1,
      cupoDiario: 1,
      venceEn: null,
    });

    vi.mocked(asistenteApi.enviarMensaje).mockRejectedValueOnce({
      response: {
        status: 429,
        data: {
          error: {
            code: 'CUPO_AGOTADO',
            message: 'Has alcanzado tu límite diario de mensajes con el asistente.',
          },
        },
      },
    });

    render(
      <MemoryRouter>
        <AsistenteIaPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('input-asistente-mensaje')).toBeInTheDocument();
    });

    fireEvent.change(screen.getByTestId('input-asistente-mensaje'), {
      target: { value: 'Consulta' },
    });
    fireEvent.click(screen.getByTestId('btn-enviar-asistente'));

    await waitFor(() => {
      expect(screen.getByTestId('asistente-error')).toHaveTextContent(
        'Has alcanzado tu límite diario de mensajes con el asistente.',
      );
    });
  });
});
