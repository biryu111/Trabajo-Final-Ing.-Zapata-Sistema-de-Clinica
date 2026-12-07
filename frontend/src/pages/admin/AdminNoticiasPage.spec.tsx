import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminNoticiasPage } from './AdminNoticiasPage';
import { noticiasApi } from '../../services/api';
import { Noticia } from '../../types';

vi.mock('../../services/api', () => ({
  noticiasApi: {
    getNoticiasAdmin: vi.fn(),
  },
}));

describe('AdminNoticiasPage', () => {
  const noticia: Noticia = {
    id: 'noticia-1',
    titulo: 'Campaña de prevención',
    subtitulo: 'Anuncio de prueba',
    imagenUrl: 'https://example.com/noticia.jpg',
    tipo: 'INFO',
    activa: true,
    orden: 0,
    creadoEn: '2026-01-01T00:00:00.000Z',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renderiza las noticias recibidas como una lista desde la API', async () => {
    vi.mocked(noticiasApi.getNoticiasAdmin).mockResolvedValue([noticia]);

    render(<AdminNoticiasPage />);

    expect(await screen.findByText('Campaña de prevención')).toBeInTheDocument();
    expect(screen.getByText('Anuncio de prueba')).toBeInTheDocument();
  });
});
