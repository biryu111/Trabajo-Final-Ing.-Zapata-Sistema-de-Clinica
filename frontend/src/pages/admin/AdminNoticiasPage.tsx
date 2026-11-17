import React, { useState, useEffect } from 'react';
import { noticiasApi } from '../../services/api';
import { Noticia, TipoNoticia } from '../../types';
import {
  Newspaper,
  Plus,
  Trash2,
  Edit2,
  Eye,
  CheckCircle,
  AlertCircle,
  ArrowUp,
  ArrowDown,
  ExternalLink,
  Bell,
  Sparkles,
} from 'lucide-react';
import { ConfirmDialog } from '../../components/ConfirmDialog';

const TIPOS_NOTICIA: TipoNoticia[] = [
  'PROMO',
  'OFERTA',
  'INFO',
  'DOCTORES',
  'CAMPANA',
  'NOVEDAD',
];

const PRESET_NEWS_IMAGES = [
  { label: 'Campaña Vacunación', url: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80' },
  { label: 'Chequeo Preventivo', url: 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=800&q=80' },
  { label: 'Equipo Médico', url: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=800&q=80' },
  { label: 'Pediatría Especializada', url: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=80' },
];

export const AdminNoticiasPage: React.FC = () => {
  const [noticias, setNoticias] = useState<Noticia[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Modal / Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [titulo, setTitulo] = useState('');
  const [subtitulo, setSubtitulo] = useState('');
  const [imagenUrl, setImagenUrl] = useState(PRESET_NEWS_IMAGES[0].url);
  const [tipo, setTipo] = useState<TipoNoticia>('PROMO');
  const [ctaTexto, setCtaTexto] = useState('');
  const [ctaEnlace, setCtaEnlace] = useState('');
  const [orden, setOrden] = useState(0);
  const [notificarPacientes, setNotificarPacientes] = useState(false);

  // Confirm delete dialog
  const [deleteConfirm, setDeleteConfirm] = useState<{ open: boolean; id: string; title: string }>({
    open: false,
    id: '',
    title: '',
  });

  const loadNoticias = async () => {
    try {
      setLoading(true);
      const res = await noticiasApi.getNoticiasAdmin({ page: 1, limit: 50 });
      setNoticias(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNoticias();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setTitulo('');
    setSubtitulo('');
    setImagenUrl(PRESET_NEWS_IMAGES[0].url);
    setTipo('PROMO');
    setCtaTexto('');
    setCtaEnlace('');
    setOrden(noticias.length);
    setNotificarPacientes(false);
    setIsModalOpen(true);
  };

  const openEditModal = (noticia: Noticia) => {
    setEditingId(noticia.id);
    setTitulo(noticia.titulo);
    setSubtitulo(noticia.subtitulo || '');
    setImagenUrl(noticia.imagenUrl);
    setTipo(noticia.tipo);
    setCtaTexto(noticia.ctaTexto || '');
    setCtaEnlace(noticia.ctaEnlace || '');
    setOrden(noticia.orden);
    setNotificarPacientes(false);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titulo.trim() || !imagenUrl.trim()) return;

    try {
      const payload: any = {
        titulo: titulo.trim(),
        subtitulo: subtitulo.trim() || undefined,
        imagenUrl: imagenUrl.trim(),
        tipo,
        ctaTexto: ctaTexto.trim() || undefined,
        ctaEnlace: ctaEnlace.trim() || undefined,
        orden: Number(orden),
        notificarPacientes: editingId ? false : notificarPacientes,
      };

      if (editingId) {
        await noticiasApi.actualizarNoticia(editingId, payload);
        setFeedback({ type: 'success', text: 'Noticia actualizada exitosamente.' });
      } else {
        await noticiasApi.crearNoticia(payload);
        setFeedback({
          type: 'success',
          text: `Noticia publicada exitosamente${notificarPacientes ? ' y pacientes notificados' : ''}.`,
        });
      }

      setIsModalOpen(false);
      await loadNoticias();
      setTimeout(() => setFeedback(null), 4000);
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Error al guardar la noticia',
      });
    }
  };

  const handleToggleActiva = async (noticia: Noticia) => {
    try {
      await noticiasApi.actualizarNoticia(noticia.id, { activa: !noticia.activa });
      setNoticias((prev) =>
        prev.map((n) => (n.id === noticia.id ? { ...n, activa: !n.activa } : n))
      );
    } catch (err: any) {
      console.error(err);
    }
  };

  const handleReordenar = async (noticia: Noticia, delta: number) => {
    const nuevoOrden = Math.max(0, noticia.orden + delta);
    try {
      await noticiasApi.actualizarNoticia(noticia.id, { orden: nuevoOrden });
      await loadNoticias();
    } catch (err) {
      console.error(err);
    }
  };

  const handleConfirmDelete = async () => {
    try {
      await noticiasApi.eliminarNoticia(deleteConfirm.id);
      setNoticias((prev) => prev.filter((n) => n.id !== deleteConfirm.id));
      setFeedback({ type: 'success', text: 'Noticia eliminada. (Reversible en Cambios Temporales)' });
      setTimeout(() => setFeedback(null), 4000);
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Error al eliminar noticia',
      });
    } finally {
      setDeleteConfirm({ open: false, id: '', title: '' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Newspaper className="w-7 h-7 text-primary-600" />
            Gestión de Noticias y Carrusel de Inicio
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Administra los banners publicitarios, anuncios de salud y promociones con vista previa en vivo.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-4 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-semibold text-xs flex items-center gap-2 shadow self-start sm:self-auto transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Nueva Noticia</span>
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

      {/* Lista de noticias */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">Cargando noticias...</div>
        ) : noticias.length === 0 ? (
          <div className="p-16 text-center text-slate-500">
            <Newspaper className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-700 mb-3" />
            <p className="font-semibold">No hay noticias o anuncios registrados.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {noticias.map((item) => (
              <div
                key={item.id}
                className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors"
              >
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <img
                    src={item.imagenUrl}
                    alt={item.titulo}
                    className="w-20 h-14 rounded-xl object-cover flex-shrink-0 border border-slate-200 dark:border-slate-700"
                  />
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary-100 dark:bg-primary-950 text-primary-700 dark:text-primary-300">
                        {item.tipo}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {item.titulo}
                      </h4>
                    </div>
                    {item.subtitulo && (
                      <p className="text-xs text-slate-500 truncate">{item.subtitulo}</p>
                    )}
                    <span className="text-[11px] text-slate-400">
                      Orden: #{item.orden} • Estado: {item.activa ? 'Visible' : 'Oculta'}
                    </span>
                  </div>
                </div>

                {/* Acciones */}
                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    onClick={() => handleReordenar(item, -1)}
                    title="Subir prioridad"
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleReordenar(item, 1)}
                    title="Bajar prioridad"
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleToggleActiva(item)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                      item.activa
                        ? 'border-emerald-300 text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40'
                        : 'border-slate-300 text-slate-500 bg-slate-100 dark:bg-slate-800'
                    }`}
                  >
                    {item.activa ? 'Activa' : 'Pausada'}
                  </button>
                  <button
                    onClick={() => openEditModal(item)}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() =>
                      setDeleteConfirm({ open: true, id: item.id, title: item.titulo })
                    }
                    className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900/50 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal de Creación / Edición con Vista Previa en Vivo */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-2xl w-full my-8 space-y-5 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {editingId ? 'Editar Noticia / Banner' : 'Publicar Nueva Noticia'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {/* Vista Previa en Vivo del Banner */}
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-primary-600" />
                Vista Previa en Vivo del Carrusel
              </span>
              <div className="relative rounded-2xl overflow-hidden h-44 bg-slate-900 shadow-md">
                <img
                  src={imagenUrl || PRESET_NEWS_IMAGES[0].url}
                  alt="Vista previa"
                  className="w-full h-full object-cover opacity-60"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = PRESET_NEWS_IMAGES[0].url;
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-5 flex flex-col justify-end text-white">
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-primary-600 w-max mb-1">
                    {tipo}
                  </span>
                  <h4 className="text-lg font-black leading-tight line-clamp-1">
                    {titulo || 'Título de la Noticia'}
                  </h4>
                  <p className="text-xs text-slate-200 line-clamp-1 mt-0.5">
                    {subtitulo || 'Subtítulo o descripción atractiva del anuncio...'}
                  </p>
                  {ctaTexto && (
                    <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-primary-300">
                      {ctaTexto} →
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Formulario */}
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Título Principal
                  </label>
                  <input
                    type="text"
                    required
                    value={titulo}
                    onChange={(e) => setTitulo(e.target.value)}
                    placeholder="Ej. Campaña Gratuita de Descarte"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Categoría / Tipo
                  </label>
                  <select
                    value={tipo}
                    onChange={(e) => setTipo(e.target.value as TipoNoticia)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  >
                    {TIPOS_NOTICIA.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Subtítulo / Bajada informativa
                </label>
                <input
                  type="text"
                  value={subtitulo}
                  onChange={(e) => setSubtitulo(e.target.value)}
                  placeholder="Detalles breves para despertar el interés del paciente"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              {/* Selector de imágenes predeterminadas o URL */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Imagen de Fondo (Elige una muestra médica o ingresa URL HTTPS)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-2">
                  {PRESET_NEWS_IMAGES.map((img) => (
                    <button
                      key={img.label}
                      type="button"
                      onClick={() => setImagenUrl(img.url)}
                      className={`p-1 rounded-xl border text-[10px] text-left truncate transition-all ${
                        imagenUrl === img.url
                          ? 'border-primary-600 bg-primary-50 dark:bg-primary-950/40 text-primary-700'
                          : 'border-slate-200 dark:border-slate-700 text-slate-500'
                      }`}
                    >
                      {img.label}
                    </button>
                  ))}
                </div>
                <input
                  type="url"
                  required
                  value={imagenUrl}
                  onChange={(e) => setImagenUrl(e.target.value)}
                  placeholder="https://ejemplo.com/foto.jpg"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Texto del Botón CTA (Opcional)
                  </label>
                  <input
                    type="text"
                    value={ctaTexto}
                    onChange={(e) => setCtaTexto(e.target.value)}
                    placeholder="Ej. Agendar Ahora"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Enlace de Destino (Opcional)
                  </label>
                  <input
                    type="text"
                    value={ctaEnlace}
                    onChange={(e) => setCtaEnlace(e.target.value)}
                    placeholder="/citas o /doctores"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Opción de difusión a pacientes si es PROMO u OFERTA */}
              {!editingId && (tipo === 'PROMO' || tipo === 'OFERTA') && (
                <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="notificarPacientesCheck"
                    checked={notificarPacientes}
                    onChange={(e) => setNotificarPacientes(e.target.checked)}
                    className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500"
                  />
                  <label
                    htmlFor="notificarPacientesCheck"
                    className="text-xs text-amber-900 dark:text-amber-200 cursor-pointer"
                  >
                    <strong>Notificar a todos los pacientes activos:</strong> Enviará una alerta a la campanita de los usuarios para informarles de esta promoción.
                  </label>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold rounded-xl bg-primary-600 hover:bg-primary-700 text-white shadow"
                >
                  {editingId ? 'Guardar Cambios' : 'Publicar Noticia'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm dialog con retraso de 5 segundos */}
      <ConfirmDialog
        isOpen={deleteConfirm.open}
        delaySeconds={5}
        title="¿Eliminar noticia del carrusel?"
        message={`¿Estás seguro de eliminar "${deleteConfirm.title}"? Podrás deshacer este cambio en los próximos 10 minutos desde Cambios Temporales.`}
        confirmText="Sí, eliminar noticia"
        cancelText="Conservar"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteConfirm({ open: false, id: '', title: '' })}
      />
    </div>
  );
};
