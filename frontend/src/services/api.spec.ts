import { AxiosResponse } from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api, sugerenciasApi } from './api';
import { Sugerencia } from '../types';

describe('sugerenciasApi', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('consulta las sugerencias administrativas en la ruta expuesta por el backend', async () => {
    const response = { data: [] } as AxiosResponse<Sugerencia[]>;
    const getSpy = vi.spyOn(api, 'get').mockResolvedValue(response);

    await expect(sugerenciasApi.getSugerenciasAdmin()).resolves.toEqual([]);

    expect(getSpy).toHaveBeenCalledWith('/sugerencias/admin', { params: undefined });
  });
});
