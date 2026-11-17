import React, { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import { Settings, Wrench, ShieldAlert, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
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

  const loadMantenimiento = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getMantenimiento();
      setActivo(res.activo || false);
      setMensaje(res.mensaje || '');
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
        <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
          <Settings className="w-7 h-7 text-primary-600" />
          Ajustes del Sistema y Mantenimiento
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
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
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Wrench className="w-5 h-5 text-amber-500" />
              Modo Mantenimiento Global
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xl leading-relaxed">
              Al activar el modo mantenimiento, todos los accesos públicos, de pacientes y doctores responderán con código HTTP 503 (Servicio no disponible) y mostrarán la pantalla de mantenimiento. Los administradores autenticados mantendrán acceso irrestricto para realizar despliegues o actualizaciones.
            </p>
          </div>

          <button
            type="button"
            onClick={handleToggleClick}
            disabled={loading || saving}
            className={`relative inline-flex h-7 w-14 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              activo ? 'bg-amber-600' : 'bg-slate-300 dark:bg-slate-700'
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
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Mensaje informativo para los usuarios
          </label>
          <input
            type="text"
            value={mensaje}
            onChange={(e) => setMensaje(e.target.value)}
            placeholder="Ej. Estamos actualizando la infraestructura de base de datos. Regresamos en 30 minutos."
            className="w-full px-4 py-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-primary-500"
          />
          <p className="text-[11px] text-slate-400">
            Este texto se visualizará en la pantalla pública de mantenimiento y en el endpoint <code>/estado</code>.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 flex items-center justify-between">
          <span>
            Estado actual:{' '}
            <strong className={activo ? 'text-amber-600 font-bold' : 'text-emerald-600 font-bold'}>
              {activo ? 'ACTIVADO (En Mantenimiento)' : 'DESACTIVADO (Operación Normal)'}
            </strong>
          </span>
          <span className="text-[11px] text-slate-400">
            Protegido por MaintenanceGuard global
          </span>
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
