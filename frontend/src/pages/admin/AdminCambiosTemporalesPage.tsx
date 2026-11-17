import React, { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import { CambioTemporal } from '../../types';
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

export const AdminCambiosTemporalesPage: React.FC = () => {
  const [cambios, setCambios] = useState<CambioTemporal[]>([]);
  const [loading, setLoading] = useState(true);
  const [undoingId, setUndoingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadCambios = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getCambiosTemporales();
      setCambios(data);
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
    } catch (err: any) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error?.message ||
        'No se pudo deshacer el cambio.';
      setFeedback({ type: 'error', text: msg });
    } finally {
      setUndoingId(null);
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
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <History className="w-7 h-7 text-primary-600" />
            Cambios Temporales y Deshacer Rápido
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Ventana de seguridad de 10 minutos para revertir acciones administrativas críticas sin pérdida de integridad.
          </p>
        </div>

        <button
          onClick={loadCambios}
          className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 self-start sm:self-auto flex items-center gap-2 text-xs font-semibold"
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
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
        {loading && cambios.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            Cargando cambios temporales vigentes...
          </div>
        ) : cambios.length === 0 ? (
          <div className="p-16 text-center text-slate-500">
            <ShieldCheck className="w-12 h-12 mx-auto text-emerald-500 mb-3" />
            <p className="font-semibold text-slate-800 dark:text-slate-200">
              No hay cambios reversibles activos en los últimos 10 minutos.
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Todas las operaciones recientes ya fueron consolidadas definitivamente en la base de datos y registradas en Auditoría.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {cambios.map((cambio) => {
              const remainingStr = getRemainingTime(cambio.expiraEn);
              const isExpired = remainingStr === 'Expirado';

              return (
                <div
                  key={cambio.id}
                  className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-primary-50 dark:bg-primary-950 text-primary-700 dark:text-primary-300 border border-primary-200 dark:border-primary-800">
                        {cambio.tipo}
                      </span>
                      <span className="text-xs text-slate-500">
                        Entidad: <strong>{cambio.entidad}</strong>
                      </span>
                    </div>

                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {cambio.descripcion}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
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
                    className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-primary-50 dark:hover:bg-primary-950/60 text-slate-800 dark:text-slate-200 hover:text-primary-600 dark:hover:text-primary-400 border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center gap-2 transition-all disabled:opacity-40 self-end sm:self-center shadow-sm"
                  >
                    <RotateCcw className={`w-3.5 h-3.5 ${undoingId === cambio.id ? 'animate-spin' : ''}`} />
                    <span>{undoingId === cambio.id ? 'Revirtiendo...' : 'Deshacer Cambio'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
