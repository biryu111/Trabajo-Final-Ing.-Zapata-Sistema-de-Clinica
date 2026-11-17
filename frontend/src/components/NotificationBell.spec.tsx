import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { NotificationBell } from './NotificationBell';
import { BrowserRouter } from 'react-router-dom';
import * as apiModule from '../services/api';

vi.mock('../services/api', () => ({
  notificationsApi: {
    getContador: vi.fn(),
    getMisNotificaciones: vi.fn(),
    marcarLeida: vi.fn(),
    marcarTodasLeidas: vi.fn(),
  },
}));

describe('NotificationBell (Component Test)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('muestra el badge con el contador de notificaciones no leídas', async () => {
    (apiModule.notificationsApi.getContador as any).mockResolvedValue({
      unreadCount: 4,
    });
    (apiModule.notificationsApi.getMisNotificaciones as any).mockResolvedValue({
      data: [],
      meta: { total: 0 },
    });

    render(
      <BrowserRouter>
        <NotificationBell />
      </BrowserRouter>
    );

    await waitFor(() => {
      const badge = screen.getByTestId('notification-badge');
      expect(badge).toBeDefined();
      expect(badge.textContent).toBe('4');
    });
  });

  it('abre el menú desplegable y lista las notificaciones recientes al hacer clic', async () => {
    (apiModule.notificationsApi.getContador as any).mockResolvedValue({
      unreadCount: 2,
    });
    (apiModule.notificationsApi.getMisNotificaciones as any).mockResolvedValue({
      data: [
        {
          id: 'notif-1',
          tipo: 'CITA',
          titulo: 'Cita Confirmada',
          mensaje: 'Tu cita para Medicina General fue agendada.',
          leida: false,
          creadoEn: new Date().toISOString(),
        },
        {
          id: 'notif-2',
          tipo: 'DOCTOR',
          titulo: 'Comentario de tu Médico',
          mensaje: 'Tomar descanso por 48 horas.',
          leida: true,
          creadoEn: new Date().toISOString(),
        },
      ],
      meta: { total: 2 },
    });

    render(
      <BrowserRouter>
        <NotificationBell />
      </BrowserRouter>
    );

    const bellBtn = screen.getByLabelText('Notificaciones');
    fireEvent.click(bellBtn);

    await waitFor(() => {
      expect(screen.getByText('Cita Confirmada')).toBeDefined();
      expect(screen.getByText('Comentario de tu Médico')).toBeDefined();
      expect(screen.getByText('Ver historial completo')).toBeDefined();
    });
  });
});
