import React, { useState, useEffect } from 'react';
import { doctorApi } from '../../services/api';
import { Cita, EstadoCita } from '../../types';
import { Calendar, Clock, User, CheckCircle, XCircle, MessageSquare, Filter, RefreshCw, AlertCircle } from 'lucide-react';
import { ConfirmDialog } from '../../components/ConfirmDialog';

export const DoctorAgendaPage: React.FC = () => {
  const [citas, setCitas] = useState<Cita[]>([]);
  const [fechaFiltro, setFechaFiltro] = useState<string>('');
  const [estadoFiltro, setEstadoFiltro] = useState<string>('');
  const [loading, setLoading] = useState(true);

  // Modal para comentar / cambiar estado
  const [selectedCita, setSelectedCita] = useState<Cita | null>(null);
  const [comentarioTexto, setComentarioTexto] = useState('');
  const [savingAction, setSavingAction] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Dialogo de confirmación destructiva al cancelar cita
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [citaACancelar, setCitaACancelar] = useState<Cita | null>(null);

  const loadAgenda = async () => {
    try {
      setLoading(true);
      const data = await doctorApi.getAgenda({
        fecha: fechaFiltro || undefined,
        estado: estadoFiltro || undefined,
      });
      setCitas(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAgenda();
  }, [fechaFiltro, estadoFiltro]);

  const handleOpenComment = (cita: Cita) => {
    setSelectedCita(cita);
    setComentarioTexto(cita.comentarioDoctor || '');
  };

  const handleSaveCommentAndState = async (nuevoEstado?: EstadoCita) => {
    if (!selectedCita) return;
    try {
      setSavingAction(true);
      const updated = await doctorApi.actualizarCita(selectedCita.id, {
        estado: nuevoEstado || selectedCita.estado,
        comentarioDoctor: comentarioTexto.trim() || undefined,
      });

      setCitas((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      setSelectedCita(null);
      setFeedbackMsg({
        type: 'success',
        text: 'Cita médica y comentarios actualizados correctamente. El paciente fue notificado.',
      });
      setTimeout(() => setFeedbackMsg(null), 4000);
    } catch (err: any) {
      setFeedbackMsg({
        type: 'error',
        text: err.response?.data?.message || 'Error al actualizar la cita médica',
      });
    } finally {
      setSavingAction(false);
    }
  };

  const promptCancelarCita = (cita: Cita) => {
    setCitaACancelar(cita);
    setConfirmCancelOpen(true);
  };

  const handleConfirmCancel = async () => {
    if (!citaACancelar) return;
    try {
      const updated = await doctorApi.actualizarCita(citaACancelar.id, {
        estado: 'CANCELADA',
      });
      setCitas((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      setConfirmCancelOpen(false);
      setCitaACancelar(null);
      setFeedbackMsg({
        type: 'success',
        text: 'La cita ha sido cancelada y el paciente ha sido notificado.',
      });
      setTimeout(() => setFeedbackMsg(null), 4000);
    } catch (err: any) {
      setFeedbackMsg({
        type: 'error',
        text: err.response?.data?.message || 'Error al cancelar la cita',
      });
    }
  };

  const getStatusBadge = (estado: EstadoCita) => {
    switch (estado) {
      case 'CONFIRMADA':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
            Confirmada
          </span>
        );
      case 'ATENDIDA':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            Atendida
          </span>
        );
      case 'CANCELADA':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
            Cancelada
          </span>
        );
      case 'PENDIENTE':
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
            Pendiente
          </span>
        );
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Calendar className="w-7 h-7 text-primary-600" />
            Agenda Médica y Pacientes
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Revisa tus citas programadas, añade comentarios médicos para los pacientes y actualiza los estados de atención.
          </p>
        </div>

        <button
          onClick={loadAgenda}
          className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 self-start sm:self-auto flex items-center gap-2 text-xs font-semibold"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Actualizar</span>
        </button>
      </div>

      {feedbackMsg && (
        <div
          className={`p-4 rounded-2xl text-xs flex items-center gap-2 ${
            feedbackMsg.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
              : 'bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300'
          }`}
        >
          {feedbackMsg.type === 'success' ? (
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
          )}
          <span>{feedbackMsg.text}</span>
        </div>
      )}

      {/* Filtros */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap items-center gap-4 text-xs">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="font-bold text-slate-700 dark:text-slate-300">Filtros:</span>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-slate-500">Fecha:</label>
          <input
            type="date"
            value={fechaFiltro}
            onChange={(e) => setFechaFiltro(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
          />
        </div>

        <div className="flex items-center gap-2">
          <label className="text-slate-500">Estado:</label>
          <select
            value={estadoFiltro}
            onChange={(e) => setEstadoFiltro(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
          >
            <option value="">Todos los estados</option>
            <option value="CONFIRMADA">Confirmadas</option>
            <option value="ATENDIDA">Atendidas</option>
            <option value="CANCELADA">Canceladas</option>
            <option value="PENDIENTE">Pendientes</option>
          </select>
        </div>

        {(fechaFiltro || estadoFiltro) && (
          <button
            onClick={() => {
              setFechaFiltro('');
              setEstadoFiltro('');
            }}
            className="text-primary-600 dark:text-primary-400 hover:underline font-semibold ml-auto"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {/* Tabla / Tarjetas de Citas */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">Cargando agenda médica...</div>
        ) : citas.length === 0 ? (
          <div className="p-16 text-center text-slate-500 dark:text-slate-400">
            <Calendar className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-700 mb-3" />
            <p className="text-base font-semibold">No se encontraron citas en el rango seleccionado.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {citas.map((cita) => (
              <div
                key={cita.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                      <User className="w-4 h-4 text-primary-600" />
                      {cita.paciente?.nombre || 'Paciente Registrado'}
                    </span>
                    {getStatusBadge(cita.estado)}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(cita.fecha).toLocaleDateString('es-PE', {
                        weekday: 'short',
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {cita.horaInicio} - {cita.horaFin}
                    </span>
                    {cita.paciente?.telefono && (
                      <span>Tel: {cita.paciente.telefono}</span>
                    )}
                  </div>

                  {cita.comentarioDoctor && (
                    <div className="mt-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
                      <span className="font-semibold text-primary-600 dark:text-primary-400">
                        Comentario guardado:{' '}
                      </span>
                      <span>"{cita.comentarioDoctor}"</span>
                    </div>
                  )}
                </div>

                {/* Acciones */}
                <div className="flex items-center gap-2 self-end sm:self-center flex-shrink-0">
                  <button
                    onClick={() => handleOpenComment(cita)}
                    className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-primary-600" />
                    <span>{cita.comentarioDoctor ? 'Editar comentario' : 'Comentar / Atender'}</span>
                  </button>

                  {cita.estado !== 'CANCELADA' && cita.estado !== 'ATENDIDA' && (
                    <button
                      onClick={() => promptCancelarCita(cita)}
                      className="px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-900/50 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-1 transition-colors"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Cancelar</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal para comentario del doctor y marcar atendida */}
      {selectedCita && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Atención de Paciente: {selectedCita.paciente?.nombre}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Horario: {selectedCita.horaInicio} - {selectedCita.horaFin} (
                  {new Date(selectedCita.fecha).toLocaleDateString('es-PE')})
                </p>
              </div>
              <button
                onClick={() => setSelectedCita(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Comentario o Indicación Médica (máx 500 caracteres)
                </label>
                <span className="text-[10px] text-slate-400">
                  {comentarioTexto.length}/500
                </span>
              </div>
              <textarea
                rows={4}
                maxLength={500}
                value={comentarioTexto}
                onChange={(e) => setComentarioTexto(e.target.value)}
                placeholder="Escribe recomendaciones, diagnóstico breve o indicaciones para el paciente..."
                className="w-full p-3 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-primary-500"
              />
              <p className="text-[10px] text-slate-400 mt-1">
                Al guardar, el paciente recibirá una notificación automática con tu comentario.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setSelectedCita(null)}
                className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"
              >
                Cerrar
              </button>

              <button
                type="button"
                disabled={savingAction}
                onClick={() => handleSaveCommentAndState()}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200"
              >
                Solo Guardar Comentario
              </button>

              <button
                type="button"
                disabled={savingAction}
                onClick={() => handleSaveCommentAndState('ATENDIDA')}
                className="px-5 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 shadow"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Marcar Atendida y Notificar</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmación con retraso al cancelar cita */}
      <ConfirmDialog
        isOpen={confirmCancelOpen}
        delaySeconds={5}
        title="¿Cancelar cita médica?"
        message={`¿Estás seguro de cancelar la cita de ${citaACancelar?.paciente?.nombre || 'este paciente'} el día ${citaACancelar?.fecha ? new Date(citaACancelar.fecha).toLocaleDateString('es-PE') : ''}? El paciente recibirá una notificación inmediata.`}
        confirmText="Sí, cancelar cita"
        cancelText="Volver a la agenda"
        onConfirm={handleConfirmCancel}
        onCancel={() => {
          setConfirmCancelOpen(false);
          setCitaACancelar(null);
        }}
      />
    </div>
  );
};
