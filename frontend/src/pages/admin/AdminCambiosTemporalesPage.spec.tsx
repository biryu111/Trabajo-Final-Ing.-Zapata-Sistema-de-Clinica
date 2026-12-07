import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminCambiosTemporalesPage } from './AdminCambiosTemporalesPage';
import { adminApi } from '../../services/api';
import { CambioTemporal } from '../../types';

vi.mock('../../services/api', () => ({
  adminApi: {
    getCambiosTemporales: vi.fn(),
    deshacerCambioTemporal: vi.fn(),
    finalizarBorradosUsuarios: vi.fn(),
  },
}));

vi.mock('../../components/ConfirmDialog', () => ({
  ConfirmDialog: ({
    isOpen,
    title,
    confirmText,
    onConfirm,
    onCancel,
  }: {
    isOpen: boolean;
    title: string;
    confirmText: string;
    onConfirm: () => void | Promise<void>;
    onCancel: () => void;
  }) =>
    isOpen ? (
      <div role="dialog">
        <h2>{title}</h2>
        <button type="button" onClick={() => void onConfirm()}>
          {confirmText}
        </button>
        <button type="button" onClick={onCancel}>
          Cancelar
        </button>
      </div>
    ) : null,
}));

const makeChange = (id: string, creadoEn: string): CambioTemporal => ({
  id,
  tipo: 'USUARIO_ELIMINADO',
  entidad: 'Usuario',
  entidadId: `usuario-${id}`,
  estadoPrevio: { eliminadoEn: null, activo: true },
  estadoNuevo: { eliminadoEn: creadoEn, activo: false },
  descripcion: `Eliminación temporal ${id}`,
  adminId: 'admin-1',
  creadoEn,
  expiraEn: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
  revertidoEn: null,
});

describe('AdminCambiosTemporalesPage', () => {
  const cambios = [
    makeChange('anterior', '2026-01-01T10:00:00.000Z'),
    makeChange('reciente', '2026-01-01T11:00:00.000Z'),
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(adminApi.getCambiosTemporales).mockResolvedValue(cambios);
    vi.mocked(adminApi.deshacerCambioTemporal).mockResolvedValue({
      message: 'Cambio revertido.',
      cambio: cambios[0],
    });
    vi.mocked(adminApi.finalizarBorradosUsuarios).mockResolvedValue({
      message: '2 borrados lógicos consolidados.',
      count: 2,
    });
  });

  it('restaura en lote los cambios seleccionados del más reciente al más antiguo', async () => {
    render(<AdminCambiosTemporalesPage />);

    await screen.findByText('Eliminación temporal anterior');
    fireEvent.click(screen.getByLabelText('Seleccionar todos los cambios'));
    fireEvent.change(screen.getByLabelText('Acción para los cambios seleccionados'), {
      target: { value: 'restore' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar' }));

    await waitFor(() => {
      expect(vi.mocked(adminApi.deshacerCambioTemporal).mock.calls).toEqual([
        ['reciente'],
        ['anterior'],
      ]);
    });
    expect(await screen.findByText('2 cambio(s) restaurado(s) correctamente.')).toBeInTheDocument();
  });

  it('pide confirmación antes de consolidar los borrados seleccionados', async () => {
    vi.mocked(adminApi.getCambiosTemporales).mockResolvedValueOnce(cambios).mockResolvedValueOnce([]);
    render(<AdminCambiosTemporalesPage />);

    await screen.findByText('Eliminación temporal anterior');
    fireEvent.click(screen.getByLabelText('Seleccionar todos los cambios'));
    fireEvent.change(screen.getByLabelText('Acción para los cambios seleccionados'), {
      target: { value: 'finalize' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar' }));

    expect(screen.getByRole('dialog')).toHaveTextContent('¿Borrar definitivamente?');
    fireEvent.click(screen.getByRole('button', { name: 'Borrar definitivamente' }));

    await waitFor(() => {
      expect(adminApi.finalizarBorradosUsuarios).toHaveBeenCalledWith(['anterior', 'reciente']);
    });
    expect(await screen.findByText('2 borrados lógicos consolidados.')).toBeInTheDocument();
  });

  it('solo permite la acción de borrado definitivo cuando la selección contiene borrados de usuarios', async () => {
    vi.mocked(adminApi.getCambiosTemporales).mockResolvedValue([
      cambios[0],
      { ...cambios[1], tipo: 'USUARIO_DESACTIVADO' },
    ]);
    render(<AdminCambiosTemporalesPage />);

    await screen.findByText('Eliminación temporal anterior');
    fireEvent.click(screen.getByLabelText('Seleccionar todos los cambios'));

    expect(screen.getByRole('option', { name: 'Borrar definitivamente' })).toBeDisabled();
  });
});
