import React, { useState, useEffect } from 'react';
import { sugerenciasApi, doctorsApi } from '../../services/api';
import { Sugerencia, Doctor, CategoriaSugerencia } from '../../types';
import {
  MessageSquare,
  Filter,
  Trash2,
  RefreshCw,
  User,
  Stethoscope,
  Calendar,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import { ConfirmDialog } from '../../components/ConfirmDialog';

export const AdminSugerenciasPage: React.FC = () => {
  const [sugerencias, setSugerencias] = useState<Sugerencia[]>([]);
  const [doctores, setDoctores] = useState<Doctor[]>([]);
  const [categoria, setCategoria] = useState<string>('');
  const [doctorId, setDoctorId] = useState<string>('');
  const [fecha, setFecha] = useState<string>('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [deleteConfirm, setDeleteConfirm] = useState<{ open: boolean; id: string; text: string }>({
    open: false,
    id: '',
    text: '',
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [sugRes, docRes] = await Promise.all([
        sugerenciasApi.getSugerenciasAdmin({
          categoria: categoria || undefined,
          doctorId: doctorId || undefined,
          fecha: fecha || undefined,
          page,
          limit: 20,
        }),
        doctorsApi.getDoctores(),
      ]);
      setSugerencias(sugRes.data);
      setTotal(sugRes.meta.total);
      setTotalPages(sugRes.meta.totalPages);
      setDoctores(docRes);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [categoria, doctorId, fecha, page]);

  const handleConfirmDelete = async () => {
    try {
      await sugerenciasApi.eliminarSugerenciaAdmin(deleteConfirm.id);
      setSugerencias((prev) => prev.filter((s) => s.id !== deleteConfirm.id));
      setFeedback({
        type: 'success',
        text: 'Sugerencia moderada y eliminada. Puedes deshacerla en los próximos 10 minutos desde Cambios Temporales.',
      });
      setTimeout(() => setFeedback(null), 4000);
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Error al eliminar sugerencia',
      });
    } finally {
      setDeleteConfirm({ open: false, id: '', text: '' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <MessageSquare className="w-7 h-7 text-primary-600" />
            Moderación de Sugerencias y Comentarios
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Lee las sugerencias de pacientes para la plataforma o el trato de médicos y modera posibles abusos o spam.
          </p>
        </div>

        <button
          onClick={loadData}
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

      {/* Filtros */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap items-center gap-4 text-xs">
        <div className="flex items-center gap-2 font-bold text-slate-700 dark:text-slate-300">
          <Filter className="w-4 h-4 text-slate-400" />
          <span>Filtros:</span>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-slate-500">Categoría:</label>
          <select
            value={categoria}
            onChange={(e) => {
              setCategoria(e.target.value);
              setPage(1);
            }}
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
          >
            <option value="">Todas</option>
            <option value="PAGINA">Página Web</option>
            <option value="TRATO_MEDICO">Trato Médico</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-slate-500">Doctor:</label>
          <select
            value={doctorId}
            onChange={(e) => {
              setDoctorId(e.target.value);
              setPage(1);
            }}
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
          >
            <option value="">Todos los doctores</option>
            {doctores.map((d) => (
              <option key={d.id} value={d.id}>
                {d.nombre}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-slate-500">Fecha:</label>
          <input
            type="date"
            value={fecha}
            onChange={(e) => {
              setFecha(e.target.value);
              setPage(1);
            }}
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
          />
        </div>

        {(categoria || doctorId || fecha) && (
          <button
            onClick={() => {
              setCategoria('');
              setDoctorId('');
              setFecha('');
              setPage(1);
            }}
            className="text-primary-600 dark:text-primary-400 hover:underline font-semibold ml-auto"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {/* Lista de sugerencias */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">Cargando sugerencias...</div>
        ) : sugerencias.length === 0 ? (
          <div className="p-16 text-center text-slate-500">
            <MessageSquare className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-700 mb-3" />
            <p className="font-semibold">No se encontraron sugerencias con los filtros aplicados.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {sugerencias.map((sug) => (
              <div
                key={sug.id}
                className="p-5 flex flex-col sm:flex-row items-start justify-between gap-4 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors"
              >
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {sug.categoria === 'PAGINA' ? '🖥️ Sobre la Página' : '🩺 Trato Médico'}
                    </span>
                    <span className="text-xs text-slate-400 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(sug.creadoEn).toLocaleDateString('es-PE', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-primary-600" />
                      Paciente: <strong>{sug.usuario?.nombre || 'Anónimo'}</strong> (
                      {sug.usuario?.email})
                    </span>
                    {sug.doctor && (
                      <span className="flex items-center gap-1">
                        <Stethoscope className="w-3.5 h-3.5 text-emerald-600" />
                        Médico: <strong>{sug.doctor.nombre}</strong>
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800 leading-relaxed">
                    {sug.mensaje}
                  </p>
                </div>

                <button
                  onClick={() =>
                    setDeleteConfirm({
                      open: true,
                      id: sug.id,
                      text: sug.mensaje.slice(0, 60) + '...',
                    })
                  }
                  className="px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 hover:bg-rose-50 text-xs font-semibold flex items-center gap-1.5 self-end sm:self-center transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Eliminar (Spam)</span>
                </button>
              </div>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="p-4 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-500">
              Página {page} de {totalPages} ({total} sugerencias)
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

      {/* Confirmación con temporizador */}
      <ConfirmDialog
        isOpen={deleteConfirm.open}
        delaySeconds={5}
        title="¿Eliminar sugerencia?"
        message={`¿Estás seguro de eliminar este comentario: "${deleteConfirm.text}"? Se realizará borrado lógico y tendrás 10 minutos para deshacerlo en Cambios Temporales.`}
        confirmText="Sí, eliminar"
        cancelText="Conservar"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteConfirm({ open: false, id: '', text: '' })}
      />
    </div>
  );
};
