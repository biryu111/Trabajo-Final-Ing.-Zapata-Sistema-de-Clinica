import React, { useState, useEffect } from 'react';
import { notificationsApi } from '../../services/api';
import { Notificacion, TipoNotificacion } from '../../types';
import { Bell, CheckCheck, Filter, Calendar, Stethoscope, Tag, Info, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const NotificacionesPage: React.FC = () => {
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([]);
  const [soloNoLeidas, setSoloNoLeidas] = useState(false);
  const [pagina, setPagina] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const loadNotificaciones = async () => {
    try {
      setLoading(true);
      const res = await notificationsApi.getMisNotificaciones({
        pagina,
        limite: 15,
        soloNoLeidas,
      });
      setNotificaciones(res.data);
      setTotal(res.meta.total);
      setTotalPages(res.meta.totalPages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotificaciones();
  }, [pagina, soloNoLeidas]);

  const handleMarcarLeida = async (notif: Notificacion) => {
    if (!notif.leida) {
      try {
        await notificationsApi.marcarLeida(notif.id);
        setNotificaciones((prev) =>
          prev.map((n) => (n.id === notif.id ? { ...n, leida: true } : n))
        );
      } catch (err) {
        console.error(err);
      }
    }
    if (notif.enlace) {
      navigate(notif.enlace);
    }
  };

  const handleMarcarTodas = async () => {
    try {
      await notificationsApi.marcarTodasLeidas();
      setNotificaciones((prev) => prev.map((n) => ({ ...n, leida: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const getIcon = (tipo: TipoNotificacion) => {
    switch (tipo) {
      case 'CITA':
        return <Calendar className="w-5 h-5 text-primary-500" />;
      case 'DOCTOR':
        return <Stethoscope className="w-5 h-5 text-emerald-500" />;
      case 'OFERTA':
        return <Tag className="w-5 h-5 text-amber-500" />;
      case 'SISTEMA':
      default:
        return <Info className="w-5 h-5 text-blue-500" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Bell className="w-7 h-7 text-primary-600" />
            Centro de Notificaciones
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Revisa tus confirmaciones de citas, avisos médicos y novedades de la clínica.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setSoloNoLeidas(!soloNoLeidas);
              setPagina(1);
            }}
            className={`px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors flex items-center gap-1.5 ${
              soloNoLeidas
                ? 'bg-primary-50 dark:bg-primary-950/50 border-primary-300 dark:border-primary-800 text-primary-700 dark:text-primary-300'
                : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            {soloNoLeidas ? 'Mostrando no leídas' : 'Todas'}
          </button>

          <button
            onClick={handleMarcarTodas}
            className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition-colors flex items-center gap-1.5"
          >
            <CheckCheck className="w-4 h-4 text-primary-600" />
            Marcar todas leídas
          </button>
        </div>
      </div>

      {/* Lista */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500 dark:text-slate-400">
            Cargando notificaciones...
          </div>
        ) : notificaciones.length === 0 ? (
          <div className="p-16 text-center text-slate-500 dark:text-slate-400">
            <Bell className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-700 mb-3" />
            <p className="text-base font-semibold">No tienes notificaciones en esta lista.</p>
            <p className="text-xs text-slate-400 mt-1">
              Aquí aparecerán las alertas cuando reserves citas o tus médicos envíen comentarios.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {notificaciones.map((notif) => (
              <div
                key={notif.id}
                onClick={() => handleMarcarLeida(notif)}
                className={`p-5 flex items-start gap-4 transition-colors cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                  !notif.leida ? 'bg-primary-50/30 dark:bg-primary-950/20' : ''
                }`}
              >
                <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 flex-shrink-0 mt-0.5">
                  {getIcon(notif.tipo)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3
                      className={`text-sm font-bold ${
                        !notif.leida
                          ? 'text-slate-900 dark:text-white'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {notif.titulo}
                    </h3>
                    <span className="text-xs text-slate-400">
                      {new Date(notif.creadoEn).toLocaleDateString('es-PE', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {notif.mensaje}
                  </p>

                  {notif.enlace && (
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary-600 dark:text-primary-400">
                      Ver detalle
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Paginación */}
        {totalPages > 1 && (
          <div className="p-4 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-500">
              Página {pagina} de {totalPages} ({total} total)
            </span>
            <div className="flex gap-2">
              <button
                disabled={pagina <= 1}
                onClick={() => setPagina((p) => p - 1)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40"
              >
                Anterior
              </button>
              <button
                disabled={pagina >= totalPages}
                onClick={() => setPagina((p) => p + 1)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40"
              >
                Siguiente
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
