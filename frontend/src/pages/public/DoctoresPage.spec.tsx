import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { DoctoresPage } from './DoctoresPage';
import { AuthProvider } from '../../context/AuthContext';
import { doctorsApi } from '../../services/api';

vi.mock('../../services/api', () => ({
  doctorsApi: {
    getDoctores: vi.fn(),
    getEspecialidades: vi.fn(),
  },
}));

describe('DoctoresPage (Public Catalog & Mock Profile)', () => {
  const mockEspecialidades = [
    { id: 'esp-1', nombre: 'Cardiología' },
    { id: 'esp-2', nombre: 'Pediatría' },
  ];

  const mockDoctores = [
    {
      id: 'doc-1',
      nombre: 'Dr. Roberto Mendoza',
      biografia: 'Cardiólogo senior ayacuchano enfocado en prevención.',
      especialidadId: 'esp-1',
      especialidad: { id: 'esp-1', nombre: 'Cardiología' },
      anosExperiencia: 15,
      universidades: 'UNSCH / Universidad Peruana Cayetano Heredia',
      formacion: 'Especialista en Cardiología Clínica',
      idiomas: ['Español', 'Inglés'],
      horarios: [{ id: 'h1', doctorId: 'doc-1', diaSemana: 1, horaInicio: '08:00', horaFin: '12:00' }],
    },
    {
      id: 'doc-2',
      nombre: 'Dra. Sofía Valdivia',
      biografia: 'Pediatra certificada en atención integral de la infancia.',
      especialidadId: 'esp-2',
      especialidad: { id: 'esp-2', nombre: 'Pediatría' },
      anosExperiencia: 10,
      universidades: 'UNSCH / UNMSM',
      formacion: 'Pediatría Integral y Neonatología',
      idiomas: ['Español', 'Quechua'],
      horarios: [],
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(doctorsApi.getEspecialidades).mockResolvedValue(mockEspecialidades as any);
    vi.mocked(doctorsApi.getDoctores).mockResolvedValue(mockDoctores as any);
  });

  const renderComponent = () => {
    return render(
      <AuthProvider>
        <MemoryRouter>
          <DoctoresPage />
        </MemoryRouter>
      </AuthProvider>
    );
  };

  it('renderiza el catálogo de doctores con la etiqueta de "Perfil Ficticio" y detalles de experiencia', async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByText('Dr. Roberto Mendoza')).toBeInTheDocument();
      expect(screen.getByText('Dra. Sofía Valdivia')).toBeInTheDocument();
    });

    // Validar etiquetas de perfil ficticio
    const labelsFicticios = screen.getAllByText(/Perfil Ficticio/i);
    expect(labelsFicticios.length).toBeGreaterThanOrEqual(2);

    // Validar años de experiencia, universidades e idiomas
    expect(screen.getByText(/15 años de práctica clínica/i)).toBeInTheDocument();
    expect(screen.getByText(/UNSCH \/ Universidad Peruana Cayetano Heredia/i)).toBeInTheDocument();
    expect(screen.getByText('Inglés')).toBeInTheDocument();
    expect(screen.getByText('Quechua')).toBeInTheDocument();
  });

  it('filtra los médicos por especialidad al hacer clic en las píldoras', async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByText('Dr. Roberto Mendoza')).toBeInTheDocument();
    });

    // Filtrar por Pediatría
    const btnPediatria = screen.getByTestId('filtro-esp-esp-2');
    fireEvent.click(btnPediatria);

    await waitFor(() => {
      expect(screen.queryByText('Dr. Roberto Mendoza')).not.toBeInTheDocument();
      expect(screen.getByText('Dra. Sofía Valdivia')).toBeInTheDocument();
    });

    // Restablecer a Todas
    const btnAll = screen.getByTestId('filtro-esp-all');
    fireEvent.click(btnAll);

    await waitFor(() => {
      expect(screen.getByText('Dr. Roberto Mendoza')).toBeInTheDocument();
      expect(screen.getByText('Dra. Sofía Valdivia')).toBeInTheDocument();
    });
  });
});
