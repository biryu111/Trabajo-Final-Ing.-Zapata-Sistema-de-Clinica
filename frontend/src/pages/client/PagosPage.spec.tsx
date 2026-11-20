import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { PagosPage } from './PagosPage';
import { BrowserRouter } from 'react-router-dom';
import * as apiModule from '../../services/api';

vi.mock('../../services/api', () => ({
  pagosApi: {
    getMisPagos: vi.fn(),
    pagar: vi.fn(),
    getComprobante: vi.fn(),
  },
  noticiasApi: {
    getNoticiasActivas: vi.fn().mockResolvedValue([]),
  },
}));

describe('PagosPage (Component Test)', () => {
  const mockPagosData = {
    citasPendientes: [
      {
        id: 'cita-1',
        pacienteId: 'u-1',
        doctorId: 'd-1',
        fecha: '2026-11-20',
        horaInicio: '09:00',
        horaFin: '09:30',
        estado: 'CONFIRMADA',
        monto: 60,
        estadoPago: 'PENDIENTE',
        doctor: {
          id: 'd-1',
          nombre: 'Roberto Mendoza',
          especialidad: { nombre: 'Medicina General' },
        },
      },
    ],
    citasPagadas: [],
    citasGratis: [],
    citasReembolsadas: [],
    totalPendiente: '60.00',
    consultasGratis: 2,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (apiModule.pagosApi.getMisPagos as any).mockResolvedValue(mockPagosData);
  });

  it('muestra la página con el aviso de precios ficticios y consultas gratis', async () => {
    render(
      <BrowserRouter>
        <PagosPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Mis Pagos y Ofertas')).toBeDefined();
      expect(screen.getByText('Precios ficticios de demostración')).toBeDefined();
      expect(screen.getByText('Consultas Gratis Restantes')).toBeDefined();
      expect(screen.getAllByText(/60.00/).length).toBeGreaterThan(0);
    });
  });

  it('al abrir el modal de pago, el aviso demo grande siempre está visible y la confirmación funciona', async () => {
    (apiModule.pagosApi.pagar as any).mockResolvedValue({
      id: 'pago-nuevo-1',
      citaId: 'cita-1',
      monto: 60,
      metodo: 'DEMO',
      estado: 'PAGADO',
    });

    render(
      <BrowserRouter>
        <PagosPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Pagar Ahora')).toBeDefined();
    });

    // Abrir modal
    fireEvent.click(screen.getByText('Pagar Ahora'));

    // Verificar aviso demo en el modal
    await waitFor(() => {
      expect(
        screen.getByText(/ESTO ES SOLO UNA DEMOSTRACIÓN DE UNA PASARELA DE PAGOS/i)
      ).toBeDefined();
    });

    // Enviar pago demo mediante el botón submit
    const submitBtn = screen.getByRole('button', { name: /Confirmar Pago \(Demostración de Prueba\)/i });
    expect(submitBtn).toBeDefined();
    fireEvent.click(submitBtn);

    // Debe llamar a pagar con el ID de la cita
    await waitFor(
      () => {
        expect(apiModule.pagosApi.pagar).toHaveBeenCalledWith('cita-1');
      },
      { timeout: 3500 }
    );
  });
});
