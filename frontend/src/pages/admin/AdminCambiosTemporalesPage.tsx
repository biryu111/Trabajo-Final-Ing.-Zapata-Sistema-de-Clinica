import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { adminApi } from '../../services/api';
import { CambioTemporal } from '../../types';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import {
  History,
  RotateCcw,
  Clock,
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';

const getErrorMessage = (error: unknown, fallback: string) => {
  if (!axios.isAxiosError<{ message?: string; error?: { message?: string } }>(error)) {
    return error instanceof Error ? error.message : fallback;
  }
  return error.response?.data?.message || error.response?.data?.error?.message || fallback;
};

export const AdminCambiosTemporalesPage: React.FC = () => {
  const [cambios, setCambios] = useState<CambioTemporal[]>([]);
  const [loading, setLoading] = useState(true);
  const [undoingId, setUndoingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkAction, setBulkAction] = useState<'restore' | 'finalize' | ''>('');
  const [bulkProcessing, setBulkProcessing] = useState(false);
  const [finalizeDialogOpen, setFinalizeDialogOpen] = useState(false);

  const selectableChanges = cambios.filter(
    (cambio) => new Date(cambio.expiraEn).getTime() > Date.now(),
  );
  const selectedChanges = selectableChanges.filter((cambio) => selectedIds.has(cambio.id));
  const canFinalizeSelection =
    selectedChanges.length > 0 &&
    selectedChanges.every(
      (cambio) => cambio.entidad === 'Usuario' && cambio.tipo === 'USUARIO_ELIMINADO',
    );

  const loadCambios = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getCambiosTemporales();
      setCambios(data);
      setSelectedIds((previous) => new Set([...previous].filter((id) => data.some((cambio) => cambio.id === id))));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCambios();
    // Actualizar lista y tiempos cada 10 segundos
    const timer = setInterval(loadCambios, 10000);
    return () => clearInterval(timer);
  }, []);

  const handleDeshacer = async (id: string) => {
    try {
      setUndoingId(id);
      const res = await adminApi.deshacerCambioTemporal(id);
      setFeedback({
        type: 'success',
        text: res.message || 'Cambio revertido exitosamente al estado anterior.',
      });
      await loadCambios();
      setTimeout(() => setFeedback(null), 5000);
    } catch (err: unknown) {
      setFeedback({ type: 'error', text: getErrorMessage(err, 'No se pudo deshacer el cambio.') });
    } finally {
      setUndoingId(null);
    }
  };

  const handleRestaurarSeleccion = async () => {
    const seleccion = selectableChanges
      .filter((cambio) => selectedIds.has(cambio.id))
      .sort((a, b) => new Date(b.creadoEn).getTime() - new Date(a.creadoEn).getTime());
    if (seleccion.length === 0) return;

    setBulkProcessing(true);
    let restaurados = 0;
    const fallidos: Array<{ id: string; error: string }> = [];
    try {
      for (const cambio of seleccion) {
        try {
          await adminApi.deshacerCambioTemporal(cambio.id);
          restaurados += 1;
        } catch (error: unknown) {
          fallidos.push({
            id: cambio.id,
            error: getErrorMessage(error, 'No se pudo restaurar este cambio.'),
          });
        }
      }

      setFeedback({
        type: fallidos.length > 0 ? 'error' : 'success',
        text:
          fallidos.length > 0
            ? `${restaurados} cambio(s) restaurado(s). No se pudieron restaurar ${fallidos.length}: ${fallidos[0].error}`
            : `${restaurados} cambio(s) restaurado(s) correctamente.`,
      });
      setSelectedIds(new Set(fallidos.map((fallido) => fallido.id)));
      setBulkAction('');
      await loadCambios();
      setTimeout(() => setFeedback(null), 5000);
    } finally {
      setBulkProcessing(false);
    }
  };

  const handleFinalizarSeleccion = async () => {
    if (!canFinalizeSelection) return;

    setFinalizeDialogOpen(false);
    setBulkProcessing(true);
    try {
      const resultado = await adminApi.finalizarBorradosUsuarios(
        selectedChanges.map((cambio) => cambio.id),
      );
      setFeedback({ type: 'success', text: resultado.message });
      setSelectedIds(new Set());
      setBulkAction('');
      await loadCambios();
      setTimeout(() => setFeedback(null), 5000);
    } catch (error: unknown) {
      setFeedback({
        type: 'error',
        text: getErrorMessage(error, 'No se pudieron consolidar los borrados seleccionados.'),
      });
    } finally {
      setBulkProcessing(false);
    }
  };

  const handleApplyBulkAction = () => {
    if (bulkAction === 'restore') {
      void handleRestaurarSeleccion();
    } else if (bulkAction === 'finalize' && canFinalizeSelection) {
      setFinalizeDialogOpen(true);
    }
  };

  // Helper para calcular minutos y segundos restantes
  const getRemainingTime = (expiraEn: string) => {
    const diff = new Date(expiraEn).getTime() - Date.now();
    if (diff <= 0) return 'Expirado';
    const mins = Math.floor(diff / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    return `${mins}m ${secs < 10 ? '0' : ''}${secs}s`;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-texto-fuerte flex items-center gap-2">
            <History className="w-7 h-7 text-primary-600 dark:text-primary-400" />
            Cambios Temporales y Deshacer Rápido
          </h1>
          <p className="text-sm text-texto-suave mt-1">
            Ventana de seguridad de 10 minutos para revertir acciones administrativas críticas sin pérdida de integridad.
          </p>
        </div>

        <button
          onClick={loadCambios}
          className="p-2.5 rounded-xl border border-borde bg-superficie text-texto-normal hover:bg-superficie-elevada self-start sm:self-auto flex items-center gap-2 text-xs font-semibold"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Actualizar</span>
        </button>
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

      {/* Tarjeta explicativa */}
      <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 flex items-start gap-3 text-xs text-amber-800 dark:text-amber-300">
        <Clock className="w-5 h-5 flex-shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
        <p>
          <strong>Regla de Reversibilidad:</strong> Todo cambio administrativo (roles, bloqueos, vinculaciones o eliminaciones lógicas) cuenta con una cuenta regresiva estricta de 10 minutos. Si el registro objetivo no fue modificado posteriormente, podrás hacer clic en <strong>"Deshacer"</strong> y se restaurará su estado exacto de forma instantánea. Pasados los 10 minutos, el cambio se consolida y queda en Auditoría.
        </p>
      </div>

      {/* Tabla de Cambios */}
      <div className="surface-card rounded-3xl overflow-hidden shadow-sm">
        {loading && cambios.length === 0 ? (
          <div className="p-12 text-center text-sm text-texto-suave">
            Cargando cambios temporales vigentes...
          </div>
        ) : cambios.length === 0 ? (
          <div className="p-16 text-center text-texto-suave">
            <ShieldCheck className="w-12 h-12 mx-auto text-emerald-500 mb-3" />
            <p className="font-semibold text-texto-fuerte">
              No hay cambios reversibles activos en los últimos 10 minutos.
            </p>
            <p className="text-xs text-texto-suave mt-1">
              Todas las operaciones recientes ya fueron consolidadas definitivamente en la base de datos y registradas en Auditoría.
            </p>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-3 border-b border-borde bg-superficie-elevada p-4 sm:flex-row sm:items-center sm:justify-between">
              <label className="flex items-center gap-2 text-xs font-semibold text-texto-normal">
                <input
                  type="checkbox"
                  aria-label="Seleccionar todos los cambios"
                  checked={
                    selectableChanges.length > 0 &&
                    selectedChanges.length === selectableChanges.length
                  }
                  onChange={(event) => {
                    setSelectedIds(
                      event.target.checked
                        ? new Set(selectableChanges.map((cambio) => cambio.id))
                        : new Set(),
                    );
                    setBulkAction('');
                  }}
                  disabled={bulkProcessing}
                  className="h-4 w-4 rounded border-borde text-primary-600 focus:ring-primary-500"
                />
                Seleccionar todos
                <span className="font-normal text-texto-suave">
                  ({selectedChanges.length} seleccionados)
                </span>
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <label className="sr-only" htmlFor="bulk-change-action">
                  Acción para los cambios seleccionados
                </label>
                <select
                  id="bulk-change-action"
                  aria-label="Acción para los cambios seleccionados"
                  value={bulkAction}
                  onChange={(event) => setBulkAction(event.target.value as typeof bulkAction)}
                  disabled={bulkProcessing}
                  className="rounded-xl border border-borde bg-superficie px-3 py-2 text-xs text-texto-normal focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Elige una acción</option>
                  <option value="restore">Restaurar automáticamente</option>
                  <option value="finalize" disabled={!canFinalizeSelection}>
                    Borrar definitivamente
                  </option>
                </select>
                <button
                  type="button"
                  onClick={handleApplyBulkAction}
                  disabled={
                    bulkProcessing ||
                    selectedChanges.length === 0 ||
                    bulkAction === '' ||
                    (bulkAction === 'finalize' && !canFinalizeSelection)
                  }
                  className="rounded-xl bg-primary-600 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {bulkProcessing ? 'Procesando...' : 'Aplicar'}
                </button>
              </div>
            </div>
            <div className="divide-y divide-borde">
              {cambios.map((cambio) => {
              const remainingStr = getRemainingTime(cambio.expiraEn);
              const isExpired = remainingStr === 'Expirado';

              return (
                <div
                  key={cambio.id}
                  className="flex flex-col items-start gap-4 p-5 transition-colors hover:bg-superficie-elevada sm:flex-row sm:items-center"
                >
                  <input
                    type="checkbox"
                    aria-label={`Seleccionar ${cambio.descripcion}`}
                    checked={selectedIds.has(cambio.id)}
                    onChange={(event) => {
                      setSelectedIds((previous) => {
                        const next = new Set(previous);
                        if (event.target.checked) next.add(cambio.id);
                        else next.delete(cambio.id);
                        return next;
                      });
                      setBulkAction('');
                    }}
                    disabled={isExpired || bulkProcessing}
                    className="h-4 w-4 flex-shrink-0 rounded border-borde text-primary-600 focus:ring-primary-500"
                  />
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-primary-600 text-sobre-primario">
                        {cambio.tipo}
                      </span>
                      <span className="text-xs text-texto-suave">
                        Entidad: <strong className="text-texto-normal">{cambio.entidad}</strong>
                      </span>
                    </div>

                    <p className="text-sm font-bold text-texto-fuerte">
                      {cambio.descripcion}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-texto-suave">
                      <span>
                        Registrado:{' '}
                        {new Date(cambio.creadoEn).toLocaleTimeString('es-PE', {
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                        })}
                      </span>
                      <span className="flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
                        <Clock className="w-3.5 h-3.5" />
                        Expira en: {remainingStr}
                      </span>
                    </div>
                  </div>

                  <button
                    disabled={isExpired || undoingId === cambio.id}
                    onClick={() => handleDeshacer(cambio.id)}
                    className="px-4 py-2 rounded-xl bg-superficie-elevada hover:bg-primary-50 dark:hover:bg-primary-950/60 text-texto-fuerte hover:text-primary-600 dark:hover:text-primary-400 border border-borde text-xs font-bold flex items-center gap-2 transition-all disabled:opacity-40 self-end sm:self-center shadow-sm"
                  >
                    <RotateCcw className={`w-3.5 h-3.5 ${undoingId === cambio.id ? 'animate-spin' : ''}`} />
                    <span>{undoingId === cambio.id ? 'Revirtiendo...' : 'Deshacer Cambio'}</span>
                  </button>
                </div>
              );
              })}
            </div>
          </>
        )}
      </div>

      <ConfirmDialog
        isOpen={finalizeDialogOpen}
        onCancel={() => setFinalizeDialogOpen(false)}
        onConfirm={handleFinalizarSeleccion}
        title="¿Borrar definitivamente?"
        message="Se consolidará el borrado lógico de las cuentas seleccionadas y ya no se podrán restaurar desde Cambios Temporales. Las cuentas y su historial se conservarán en la base de datos."
        confirmText="Borrar definitivamente"
        delaySeconds={5}
      />
    </div>
  );
};
