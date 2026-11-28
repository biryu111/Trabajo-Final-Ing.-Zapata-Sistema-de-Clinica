import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Tag, Sparkles, ArrowRight, HeartPulse, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { publicApi } from '../../services/api';
import { EventoSalud } from '../../types';

export const CalendarioSaludPage: React.FC = () => {
  const [eventos, setEventos] = useState<EventoSalud[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState<string>('TODAS');

  useEffect(() => {
    publicApi
      .getEventosSalud()
      .then(setEventos)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const categorias = ['TODAS', ...Array.from(new Set(eventos.map((e) => e.categoria)))];

  const eventosFiltrados =
    categoriaSeleccionada === 'TODAS'
      ? eventos
      : eventos.filter((e) => e.categoria === categoriaSeleccionada);

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 space-y-10">
      {/* Encabezado */}
      <div className="text-center space-y-3 max-w-3xl mx-auto">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-bold rounded-full border border-emerald-300 dark:border-emerald-800">
          <Sparkles className="w-3.5 h-3.5" /> Promoción y Prevención en Salud
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Calendario de Salud Anual
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Fechas mundiales de concientización sanitaria y campañas de despistaje preventivo en Huamanga.
        </p>
        <span className="inline-block mt-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
          * Las campañas gratuitas y eventos son de carácter demostrativo académico.
        </span>
      </div>

      {/* Filtros de Categoría */}
      <div className="flex flex-wrap gap-2 justify-center items-center">
        {categorias.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoriaSeleccionada(cat)}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
              categoriaSeleccionada === cat
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid de Eventos */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {eventosFiltrados.map((ev) => (
            <div
              key={ev.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow relative overflow-hidden"
            >
              <div
                className="absolute top-0 left-0 right-0 h-1.5"
                style={{ backgroundColor: ev.color || 'var(--color-primary-500, #10B981)' }}
              />

              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="font-bold text-slate-400 uppercase tracking-wider">
                    {new Date(ev.fecha).toLocaleDateString('es-PE', { month: 'long', day: 'numeric', timeZone: 'UTC' })}
                  </span>
                  {ev.esCampanaGratuita && (
                    <span className="px-2.5 py-0.5 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold rounded-full border border-emerald-200 dark:border-emerald-800">
                      Campaña Gratuita (Demo)
                    </span>
                  )}
                </div>

                <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                  {ev.titulo}
                </h3>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {ev.descripcion}
                </p>

                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Tag className="w-3.5 h-3.5" />
                  <span>{ev.categoria}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <Link
                  to="/cliente/dashboard"
                  className="w-full py-2.5 px-4 bg-slate-100 hover:bg-emerald-600 dark:bg-slate-800 dark:hover:bg-emerald-600 text-slate-700 hover:text-white dark:text-slate-200 dark:hover:text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 group"
                >
                  <HeartPulse className="w-4 h-4 text-emerald-500 group-hover:text-white transition" />
                  <span>Agendar chequeo relacionado</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
