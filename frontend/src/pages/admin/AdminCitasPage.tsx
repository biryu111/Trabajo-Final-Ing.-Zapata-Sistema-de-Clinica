import React, { useEffect, useState } from 'react';
import { appointmentsApi } from '../../services/api';
import { Cita, EstadoCita } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/StatusBadge';
import { motion } from 'framer-motion';
import { Calendar, Clock, User, Stethoscope, CheckCircle, XCircle } from 'lucide-react';

export const AdminCitasPage: React.FC = () => {
  const { showToast } = useAuth();
  const [citas, setCitas] = useState<Cita[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroEstado, setFiltroEstado] = useState<string>('');

  useEffect(() => {
    fetchCitas();
  }, [filtroEstado]);

  const fetchCitas = () => {
    setLoading(true);
    appointmentsApi
      .getAllCitas({ estado: filtroEstado || undefined })
      .then((data) => setCitas(data))
      .catch(() => showToast('Error al obtener lista de citas admin', 'error'))
      .finally(() => setLoading(false));
  };

  const handleCambiarEstado = async (citaId: string, nuevoEstado: EstadoCita) => {
    try {
      await appointmentsApi.updateCitaAdmin(citaId, { estado: nuevoEstado });
      showToast(`Estado actualizado a ${nuevoEstado}`, 'success');
      fetchCitas();
    } catch {
      showToast('Error al actualizar estado de cita', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-borde pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-texto-fuerte tracking-tight">Supervisión General de Citas</h1>
          <p className="text-xs text-texto-suave">Visualiza, filtra y modifica el estado de todas las citas del sistema</p>
        </div>

        {/* Filtros */}
        <div className="flex flex-wrap gap-2">
          {['', 'CONFIRMADA', 'PENDIENTE', 'ATENDIDA', 'CANCELADA'].map((e) => (
            <button
              key={e}
              onClick={() => setFiltroEstado(e)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                filtroEstado === e
                  ? 'bg-primary-600 text-sobre-primario shadow-sm'
                  : 'bg-superficie text-texto-normal border border-borde hover:bg-superficie-elevada'
              }`}
            >
              {e === '' ? 'TODAS' : e}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="h-64 bg-superficie-elevada rounded-3xl animate-pulse"></div>
      ) : (
        <div className="surface-card rounded-3xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-texto-normal">
              <thead className="bg-superficie-elevada border-b border-borde text-xs uppercase font-extrabold text-texto-fuerte">
                <tr>
                  <th className="px-6 py-4">Paciente</th>
                  <th className="px-6 py-4">Doctor & Especialidad</th>
                  <th className="px-6 py-4">Fecha & Hora</th>
                  <th className="px-6 py-4">Estado</th>
                  <th className="px-6 py-4 text-right">Cambiar Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borde">
                {citas.map((cita) => (
                  <tr key={cita.id} className="transition-colors">
                    <td className="px-6 py-4 font-bold text-texto-fuerte">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300 flex items-center justify-center font-bold text-xs">
                          {cita.paciente?.nombre?.charAt(0) || 'P'}
                        </div>
                        <div>
                          <span>{cita.paciente?.nombre || 'Paciente'}</span>
                          <p className="text-[11px] text-texto-suave font-normal">{cita.paciente?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-semibold text-texto-fuerte">{cita.doctor.nombre}</span>
                      <p className="text-xs text-primary-700 dark:text-primary-300 font-medium">{cita.doctor.especialidad.nombre}</p>
                    </td>
                    <td className="px-6 py-4 text-xs">
                      <span className="block font-semibold text-texto-fuerte">
                        {new Date(cita.fecha).toLocaleDateString()}
                      </span>
                      <span className="text-texto-suave">{cita.horaInicio} - {cita.horaFin}</span>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge estado={cita.estado} />
                    </td>
                    <td className="px-6 py-4 text-right space-x-1">
                      {cita.estado !== 'ATENDIDA' && (
                        <button
                          onClick={() => handleCambiarEstado(cita.id, 'ATENDIDA')}
                          className="px-2.5 py-1 text-xs font-bold text-blue-700 dark:text-blue-200 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/70 rounded-lg border border-blue-200 dark:border-blue-800"
                        >
                          Marcar Atendida
                        </button>
                      )}
                      {cita.estado !== 'CANCELADA' && (
                        <button
                          onClick={() => handleCambiarEstado(cita.id, 'CANCELADA')}
                          className="px-2.5 py-1 text-xs font-bold text-rose-700 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900/70 rounded-lg border border-rose-200 dark:border-rose-800"
                        >
                          Cancelar
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
