import React, { useState, useEffect } from 'react';
import { doctorApi } from '../../services/api';
import { Horario, BloqueoHorario } from '../../types';
import { Clock, CalendarX, Plus, Trash2, AlertCircle, CheckCircle } from 'lucide-react';
import { ConfirmDialog } from '../../components/ConfirmDialog';

const DIAS_SEMANA = [
  { id: 1, nombre: 'Lunes' },
  { id: 2, nombre: 'Martes' },
  { id: 3, nombre: 'Miércoles' },
  { id: 4, nombre: 'Jueves' },
  { id: 5, nombre: 'Viernes' },
  { id: 6, nombre: 'Sábado' },
  { id: 7, nombre: 'Domingo' },
];

export const DoctorDisponibilidadPage: React.FC = () => {
  const [horarios, setHorarios] = useState<Horario[]>([]);
  const [bloqueos, setBloqueos] = useState<BloqueoHorario[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Formulario nuevo Horario
  const [diaSemana, setDiaSemana] = useState(1);
  const [horaInicio, setHoraInicio] = useState('09:00');
  const [horaFin, setHoraFin] = useState('13:00');

  // Formulario nuevo Bloqueo
  const [fechaBloqueo, setFechaBloqueo] = useState('');
  const [motivoBloqueo, setMotivoBloqueo] = useState('');

  // Dialogo de confirmación para eliminar
  const [deleteConfirm, setDeleteConfirm] = useState<{
    open: boolean;
    type: 'horario' | 'bloqueo';
    id: string;
    description: string;
  }>({ open: false, type: 'horario', id: '', description: '' });

  const loadData = async () => {
    try {
      setLoading(true);
      const [hData, bData] = await Promise.all([
        doctorApi.getHorarios(),
        doctorApi.getBloqueos(),
      ]);
      setHorarios(hData);
      setBloqueos(bData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCrearHorario = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const nuevo = await doctorApi.crearHorario({ diaSemana, horaInicio, horaFin });
      setHorarios((prev) => [...prev, nuevo]);
      setFeedback({ type: 'success', text: 'Turno de atención agregado exitosamente.' });
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Error al agregar turno de atención',
      });
    }
  };

  const handleCrearBloqueo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fechaBloqueo) return;
    try {
      const nuevo = await doctorApi.crearBloqueo({
        fecha: fechaBloqueo,
        motivo: motivoBloqueo.trim() || undefined,
      });
      setBloqueos((prev) => [...prev, nuevo]);
      setFechaBloqueo('');
      setMotivoBloqueo('');
      setFeedback({ type: 'success', text: 'Día bloqueado correctamente. Los pacientes no podrán agendar en esta fecha.' });
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Error al registrar bloqueo de día',
      });
    }
  };

  const handleConfirmDelete = async () => {
    try {
      if (deleteConfirm.type === 'horario') {
        await doctorApi.eliminarHorario(deleteConfirm.id);
        setHorarios((prev) => prev.filter((h) => h.id !== deleteConfirm.id));
      } else {
        await doctorApi.eliminarBloqueo(deleteConfirm.id);
        setBloqueos((prev) => prev.filter((b) => b.id !== deleteConfirm.id));
      }
      setFeedback({ type: 'success', text: 'Registro eliminado correctamente.' });
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Error al eliminar el registro',
      });
    } finally {
      setDeleteConfirm({ open: false, type: 'horario', id: '', description: '' });
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      {/* Encabezado */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
          <Clock className="w-7 h-7 text-primary-600" />
          Mi Disponibilidad y Días No Laborables
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Configura tus franjas horarias semanales de atención y bloquea días específicos por vacaciones, descansos o guardias.
        </p>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-2xl text-xs flex items-center gap-2 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
              : 'bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* SECCIÓN 1: HORARIOS SEMANALES */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5 text-primary-600" />
              Turnos de Atención Semanales
            </h2>

            <form onSubmit={handleCrearHorario} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Día
                  </label>
                  <select
                    value={diaSemana}
                    onChange={(e) => setDiaSemana(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  >
                    {DIAS_SEMANA.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Hora Inicio
                  </label>
                  <input
                    type="time"
                    required
                    value={horaInicio}
                    onChange={(e) => setHoraInicio(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Hora Fin
                  </label>
                  <input
                    type="time"
                    required
                    value={horaFin}
                    onChange={(e) => setHoraFin(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 shadow"
              >
                <Plus className="w-4 h-4" />
                <span>Agregar Turno Semanal</span>
              </button>
            </form>

            {/* Lista de horarios */}
            <div className="mt-6 divide-y divide-slate-100 dark:divide-slate-800 border-t border-slate-100 dark:border-slate-800 pt-4">
              {horarios.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-4">
                  No tienes horarios configurados todavía.
                </p>
              ) : (
                horarios.map((h) => {
                  const diaObj = DIAS_SEMANA.find((d) => d.id === h.diaSemana);
                  return (
                    <div
                      key={h.id}
                      className="py-2.5 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800 dark:text-slate-200 w-20">
                          {diaObj?.nombre}:
                        </span>
                        <span className="text-slate-600 dark:text-slate-400">
                          {h.horaInicio} - {h.horaFin}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteConfirm({
                            open: true,
                            type: 'horario',
                            id: h.id,
                            description: `Turno de ${diaObj?.nombre} (${h.horaInicio} - ${h.horaFin})`,
                          })
                        }
                        className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* SECCIÓN 2: BLOQUEOS DE DÍAS (VACACIONES / LICENCIA) */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
              <CalendarX className="w-5 h-5 text-rose-500" />
              Bloqueo de Días Completos
            </h2>

            <form onSubmit={handleCrearBloqueo} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Fecha a Bloquear
                </label>
                <input
                  type="date"
                  required
                  value={fechaBloqueo}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setFechaBloqueo(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Motivo (opcional)
                </label>
                <input
                  type="text"
                  placeholder="Ej. Vacaciones, Congreso médico, Guardia nocturna previa..."
                  value={motivoBloqueo}
                  onChange={(e) => setMotivoBloqueo(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 shadow"
              >
                <CalendarX className="w-4 h-4" />
                <span>Bloquear Este Día</span>
              </button>
            </form>

            {/* Lista de bloqueos */}
            <div className="mt-6 divide-y divide-slate-100 dark:divide-slate-800 border-t border-slate-100 dark:border-slate-800 pt-4">
              {bloqueos.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-4">
                  No tienes días bloqueados actualmente.
                </p>
              ) : (
                bloqueos.map((b) => (
                  <div
                    key={b.id}
                    className="py-2.5 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-800 dark:text-slate-200">
                        {new Date(b.fecha).toLocaleDateString('es-PE', {
                          weekday: 'long',
                          day: '2-digit',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </p>
                      {b.motivo && (
                        <p className="text-slate-500 text-[11px] italic">{b.motivo}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteConfirm({
                          open: true,
                          type: 'bloqueo',
                          id: b.id,
                          description: `Bloqueo del día ${new Date(b.fecha).toLocaleDateString('es-PE')}`,
                        })
                      }
                      className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal de confirmación */}
      <ConfirmDialog
        isOpen={deleteConfirm.open}
        delaySeconds={3}
        title="¿Eliminar registro?"
        message={`¿Estás seguro de eliminar: ${deleteConfirm.description}? Se actualizará la disponibilidad en línea inmediatamente.`}
        confirmText="Sí, eliminar"
        cancelText="Conservar"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteConfirm({ open: false, type: 'horario', id: '', description: '' })}
      />
    </div>
  );
};
