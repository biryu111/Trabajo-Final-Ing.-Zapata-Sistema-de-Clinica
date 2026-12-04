import React, { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import { Settings, Wrench, ShieldAlert, CheckCircle, AlertCircle, RefreshCw, Bot } from 'lucide-react';
import { ConfirmDialog } from '../../components/ConfirmDialog';

export const AdminAjustesPage: React.FC = () => {
  const [activo, setActivo] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    nuevoEstado: boolean;
  }>({ open: false, nuevoEstado: false });

  // Ajustes globales del Asistente IA
  const [aiActivo, setAiActivo] = useState(true);
  const [aiTopeGlobal, setAiTopeGlobal] = useState(200);
  const [savingAi, setSavingAi] = useState(false);

  const loadMantenimiento = async () => {
    try {
      setLoading(true);
      const [res, aiRes] = await Promise.all([
        adminApi.getMantenimiento(),
        adminApi.getAjustesAsistente().catch(() => ({ activo: true, topeGlobalDiario: 200 })),
      ]);
      setActivo(res.activo || false);
      setMensaje(res.mensaje || '');
      setAiActivo(aiRes.activo);
      setAiTopeGlobal(aiRes.topeGlobalDiario);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMantenimiento();
  }, []);

  const handleToggleClick = () => {
    setConfirmDialog({
      open: true,
      nuevoEstado: !activo,
    });
  };

  const handleConfirmToggle = async () => {
    try {
      setSaving(true);
      const res = await adminApi.setMantenimiento({
        activo: confirmDialog.nuevoEstado,
        mensaje: mensaje.trim() || undefined,
      });
      setActivo(res.activo);
      setFeedback({
        type: 'success',
        text: res.activo
          ? 'Modo mantenimiento ACTIVADO. Los pacientes y doctores recibirán pantalla de mantenimiento 503. Los administradores conservan acceso.'
          : 'Modo mantenimiento DESACTIVADO. La plataforma vuelve a operar con normalidad para todos los usuarios.',
      });
      setTimeout(() => setFeedback(null), 5000);
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Error al cambiar modo de mantenimiento',
      });
    } finally {
      setSaving(false);
      setConfirmDialog({ open: false, nuevoEstado: false });
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      {/* Encabezado */}
      <div>
        <h1 className="text-2xl font-black text-texto-fuerte flex items-center gap-2">
          <Settings className="w-7 h-7 text-primary-600 dark:text-primary-400" />
          Ajustes del Sistema y Mantenimiento
        </h1>
        <p className="text-sm text-texto-suave mt-1">
          Configuración global operativa de la clínica, modo mantenimiento y políticas de servicio.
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

      {/* Tarjeta de Control de Mantenimiento */}
      <div className="surface-card rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-texto-fuerte flex items-center gap-2">
              <Wrench className="w-5 h-5 text-amber-500" />
              Modo Mantenimiento Global
            </h2>
            <p className="text-xs text-texto-suave max-w-xl leading-relaxed">
              Al activar el modo mantenimiento, todos los accesos públicos, de pacientes y doctores responderán con código HTTP 503 (Servicio no disponible) y mostrarán la pantalla de mantenimiento. Los administradores autenticados mantendrán acceso irrestricto para realizar despliegues o actualizaciones.
            </p>
          </div>

          <button
            type="button"
            onClick={handleToggleClick}
            disabled={loading || saving}
            className={`relative inline-flex h-7 w-14 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              activo ? 'bg-amber-600' : 'bg-slate-400 dark:bg-slate-700'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                activo ? 'translate-x-7' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-texto-normal">
            Mensaje informativo para los usuarios
          </label>
          <input
            type="text"
            value={mensaje}
            onChange={(e) => setMensaje(e.target.value)}
            placeholder="Ej. Estamos actualizando la infraestructura de base de datos. Regresamos en 30 minutos."
            className="w-full px-4 py-2.5 text-xs rounded-xl border border-borde outline-none focus:ring-2 focus:ring-primary-500"
          />
          <p className="text-[11px] text-texto-suave">
            Este texto se visualizará en la pantalla pública de mantenimiento y en el endpoint <code>/estado</code>.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-superficie-elevada border border-borde text-xs text-texto-normal flex items-center justify-between">
          <span>
            Estado actual:{' '}
            <strong className={activo ? 'text-amber-600 dark:text-amber-400 font-bold' : 'text-emerald-600 dark:text-emerald-400 font-bold'}>
              {activo ? 'ACTIVADO (En Mantenimiento)' : 'DESACTIVADO (Operación Normal)'}
            </strong>
          </span>
          <span className="text-[11px] text-texto-suave">
            Protegido por MaintenanceGuard global
          </span>
        </div>
      </div>

      {/* Tarjeta de Control Global del Asistente Virtual IA */}
      <div className="surface-card rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-texto-fuerte flex items-center gap-2">
              <Bot className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              Asistente Virtual de IA (Interruptor y Tope Global)
            </h2>
            <p className="text-xs text-texto-suave max-w-xl leading-relaxed">
              Controla el encendido general del asistente IA y el máximo de mensajes diarios entre todos los usuarios (incluidos administradores) para proteger la cuota del proveedor.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setAiActivo((prev) => !prev)}
            disabled={loading || savingAi}
            aria-label="Interruptor general del Asistente IA"
            className={`relative inline-flex h-7 w-14 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              aiActivo ? 'bg-primary-600' : 'bg-slate-400 dark:bg-slate-700'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                aiActivo ? 'translate-x-7' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-texto-normal mb-1.5">
              Tope Global Diario (mensajes/día)
            </label>
            <input
              type="number"
              min={1}
              max={100000}
              value={aiTopeGlobal}
              onChange={(e) => setAiTopeGlobal(Math.max(1, Number(e.target.value) || 1))}
              className="w-full px-4 py-2.5 text-xs rounded-xl border border-borde outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={loading || savingAi}
              onClick={async () => {
                try {
                  setSavingAi(true);
                  const updated = await adminApi.actualizarAjustesAsistente({
                    activo: aiActivo,
                    topeGlobalDiario: aiTopeGlobal,
                  });
                  setAiActivo(updated.activo);
                  setAiTopeGlobal(updated.topeGlobalDiario);
                  setFeedback({
                    type: 'success',
                    text: `Configuración del Asistente IA guardada (${updated.activo ? 'Encendido' : 'Apagado'}, tope ${updated.topeGlobalDiario}/día).`,
                  });
                  setTimeout(() => setFeedback(null), 4000);
                } catch (err: any) {
                  setFeedback({
                    type: 'error',
                    text: err.response?.data?.message || 'Error al guardar ajustes del Asistente IA',
                  });
                } finally {
                  setSavingAi(false);
                }
              }}
              className="px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-sobre-primario text-xs font-bold shadow transition disabled:opacity-50"
            >
              {savingAi ? 'Guardando...' : 'Guardar ajustes de IA'}
            </button>
          </div>
        </div>
      </div>

      {/* ConfirmDialog con cuenta regresiva obligatoria de 5s */}
      <ConfirmDialog
        isOpen={confirmDialog.open}
        delaySeconds={5}
        title={confirmDialog.nuevoEstado ? '¿Activar Modo Mantenimiento?' : '¿Desactivar Mantenimiento?'}
        message={
          confirmDialog.nuevoEstado
            ? 'Esta acción impedirá que los pacientes agenden citas y que los doctores accedan a sus agendas mientras el mantenimiento esté activo. ¿Deseas proceder?'
            : 'Se restaurará de inmediato el acceso público y de todos los usuarios al sistema clínico.'
        }
        confirmText={confirmDialog.nuevoEstado ? 'Sí, activar mantenimiento' : 'Sí, reanudar servicio'}
        cancelText="Cancelar"
        onConfirm={handleConfirmToggle}
        onCancel={() => setConfirmDialog({ open: false, nuevoEstado: false })}
      />
    </div>
  );
};
