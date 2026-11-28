import React, { useState, useEffect } from 'react';
import { AlertTriangle, Clock, X } from 'lucide-react';

export interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  delaySeconds?: number;
  isDestructive?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  message,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  delaySeconds = 5,
  isDestructive = true,
  onConfirm,
  onCancel,
}) => {
  const [remaining, setRemaining] = useState<number>(delaySeconds);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setRemaining(delaySeconds);
      setLoading(false);
      return;
    }

    setRemaining(delaySeconds);

    if (delaySeconds <= 0) return;

    const interval = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen, delaySeconds]);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    if (remaining > 0 || loading) return;
    try {
      setLoading(true);
      await onConfirm();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-md w-full p-6 relative overflow-hidden">
        {/* Encabezado con icono */}
        <div className="flex items-start gap-4">
          <div
            className={`p-3 rounded-full flex-shrink-0 ${
              isDestructive
                ? 'bg-rose-100 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400'
                : 'bg-amber-100 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400'
            }`}
          >
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {title}
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {message}
            </p>
          </div>
          <button
            onClick={onCancel}
            aria-label="Cerrar diálogo"
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Barra de progreso de cuenta regresiva */}
        {delaySeconds > 0 && remaining > 0 && (
          <div className="mt-5 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 flex items-center gap-2 text-xs text-amber-800 dark:text-amber-300">
            <Clock className="w-4 h-4 animate-spin text-amber-600 dark:text-amber-400" />
            <span>
              Por seguridad, la acción se habilitará en <strong>{remaining} segundos</strong> para prevenir clics accidentales.
            </span>
          </div>
        )}

        {/* Botones de acción */}
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2 text-sm font-semibold rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 shadow-sm transition-colors"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={remaining > 0 || loading}
            className={`px-5 py-2 text-sm font-semibold rounded-xl text-white transition-all shadow-md flex items-center gap-2 ${
              remaining > 0 || loading
                ? 'bg-slate-400 dark:bg-slate-700 cursor-not-allowed opacity-60'
                : isDestructive
                ? 'bg-rose-600 hover:bg-rose-700 active:scale-95'
                : 'bg-primary-600 hover:bg-primary-700 active:scale-95'
            }`}
          >
            {remaining > 0 ? (
              <>
                <Clock className="w-4 h-4" />
                <span>
                  {confirmText} ({remaining}s)
                </span>
              </>
            ) : (
              <span>{loading ? 'Procesando...' : confirmText}</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
