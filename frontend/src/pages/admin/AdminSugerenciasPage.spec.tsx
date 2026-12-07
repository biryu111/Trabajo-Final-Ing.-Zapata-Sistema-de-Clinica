import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminSugerenciasPage } from './AdminSugerenciasPage';
import { doctorsApi, sugerenciasApi } from '../../services/api';
import { Sugerencia } from '../../types';

vi.mock('../../services/api', () => ({
  doctorsApi: {
    getDoctores: vi.fn(),
  },
  sugerenciasApi: {
    getSugerenciasAdmin: vi.fn(),
    eliminarSugerenciaAdmin: vi.fn(),
  },
}));

describe('AdminSugerenciasPage', () => {
  const sugerencia: Sugerencia = {
    id: 'sugerencia-1',
    usuarioId: 'usuario-1',
    categoria: 'PAGINA',
    mensaje: 'Comentario enviado desde el buzón de sugerencias.',
    creadoEn: '2026-12-06T12:00:00.000Z',
    usuario: {
      id: 'usuario-1',
      nombre: 'Paciente de prueba',
      email: 'paciente@example.invalid',
      rol: 'CLIENTE',
      activo: true,
      creadoEn: '2026-01-01T00:00:00.000Z',
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(sugerenciasApi.getSugerenciasAdmin).mockResolvedValue([sugerencia]);
    vi.mocked(doctorsApi.getDoctores).mockResolvedValue([]);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('muestra las sugerencias sin filtros aunque no haya doctores en el selector', async () => {
    render(<AdminSugerenciasPage />);

    expect(await screen.findByText(sugerencia.mensaje)).toBeInTheDocument();
    expect(screen.getByText('Paciente de prueba')).toBeInTheDocument();
  });

  it('mantiene visibles las sugerencias aunque falle la carga de doctores', async () => {
    vi.mocked(doctorsApi.getDoctores).mockRejectedValue(new Error('Doctores no disponibles'));
    vi.spyOn(console, 'error').mockImplementation(() => {});

    render(<AdminSugerenciasPage />);

    expect(await screen.findByText(sugerencia.mensaje)).toBeInTheDocument();
    expect(await screen.findByRole('status')).toHaveTextContent(
      'puedes seguir revisando todas las sugerencias',
    );
  });

  it('muestra un error de carga en lugar de informar que la lista está vacía', async () => {
    vi.mocked(sugerenciasApi.getSugerenciasAdmin).mockRejectedValue(new Error('API no disponible'));
    vi.spyOn(console, 'error').mockImplementation(() => {});

    render(<AdminSugerenciasPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudieron cargar las sugerencias. Intenta actualizar.',
    );
  });
});
