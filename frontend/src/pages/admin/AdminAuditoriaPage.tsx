import React, { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import { AuditLogItem } from '../../types';
import { ShieldCheck, Filter, RefreshCw, Calendar, User, Terminal } from 'lucide-react';

export const AdminAuditoriaPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [accion, setAccion] = useState('');
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const loadAuditoria = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getAuditoria({
        accion: accion || undefined,
        desde: desde || undefined,
        hasta: hasta || undefined,
        page,
        limit: 25,
      });
      setLogs(res.data);
      setTotal(res.meta.total);
      setTotalPages(res.meta.totalPages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAuditoria();
  }, [accion, desde, hasta, page]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-7 h-7 text-primary-600" />
            Registro Inmutable de Auditoría
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Trazabilidad completa de operaciones críticas: autenticaciones, cambios de roles, bloqueos y desvíos (ISO 27001 / NIST).
          </p>
        </div>

        <button
          onClick={loadAuditoria}
          className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 self-start sm:self-auto flex items-center gap-2 text-xs font-semibold"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Actualizar</span>
        </button>
      </div>

      {/* Filtros */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap items-center gap-4 text-xs">
        <div className="flex items-center gap-2 font-bold text-slate-700 dark:text-slate-300">
          <Filter className="w-4 h-4 text-slate-400" />
          <span>Filtros:</span>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-slate-500">Acción:</label>
          <input
            type="text"
            placeholder="Ej. ROL_CAMBIADO, LOGIN..."
            value={accion}
            onChange={(e) => {
              setAccion(e.target.value);
              setPage(1);
            }}
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <label className="text-slate-500">Desde:</label>
          <input
            type="date"
            value={desde}
            onChange={(e) => {
              setDesde(e.target.value);
              setPage(1);
            }}
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
          />
        </div>

        <div className="flex items-center gap-2">
          <label className="text-slate-500">Hasta:</label>
          <input
            type="date"
            value={hasta}
            onChange={(e) => {
              setHasta(e.target.value);
              setPage(1);
            }}
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
          />
        </div>

        {(accion || desde || hasta) && (
          <button
            onClick={() => {
              setAccion('');
              setDesde('');
              setHasta('');
              setPage(1);
            }}
            className="text-primary-600 dark:text-primary-400 hover:underline font-semibold ml-auto"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {/* Tabla de Auditoría */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">Cargando eventos de auditoría...</div>
        ) : logs.length === 0 ? (
          <div className="p-16 text-center text-slate-500">
            <Terminal className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-700 mb-3" />
            <p className="font-semibold">No se encontraron eventos con los filtros especificados.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="px-5 py-3">Fecha y Hora</th>
                  <th className="px-5 py-3">Acción</th>
                  <th className="px-5 py-3">Actor / IP</th>
                  <th className="px-5 py-3">Entidad Afectada</th>
                  <th className="px-5 py-3">Detalle Técnico</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {logs.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-3.5 whitespace-nowrap text-slate-600 dark:text-slate-300">
                      {new Date(item.creadoEn).toLocaleDateString('es-PE', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="px-2.5 py-0.5 rounded-full font-mono text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                        {item.accion}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-slate-600 dark:text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-primary-600" />
                        <span>{item.actorId ? `ID: ${item.actorId.slice(0, 8)}...` : 'Sistema'}</span>
                      </div>
                      {item.ip && <span className="text-[10px] text-slate-400">IP: {item.ip}</span>}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-slate-600 dark:text-slate-300">
                      {item.entidad ? (
                        <span>
                          {item.entidad}{' '}
                          <code className="text-[10px] text-slate-400">
                            ({item.entidadId?.slice(0, 8)}...)
                          </code>
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 max-w-xs truncate font-mono text-[11px]">
                      {item.detalle ? JSON.stringify(item.detalle) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="p-4 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-500">
              Página {page} de {totalPages} ({total} eventos totales)
            </span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40"
              >
                Anterior
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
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
