import React, { useState, useEffect } from 'react';
import { doctorApi } from '../../services/api';
import { MessageSquare, ShieldCheck, HeartHandshake, RefreshCw } from 'lucide-react';

export const DoctorComentariosPage: React.FC = () => {
  const [comentarios, setComentarios] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadComentarios = async () => {
    try {
      setLoading(true);
      const data = await doctorApi.getComentarios();
      setComentarios(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComentarios();
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <HeartHandshake className="w-7 h-7 text-primary-600" />
            Opiniones de Pacientes (Trato Médico)
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Comentarios constructivos y retroalimentación recibida de pacientes atendidos.
          </p>
        </div>

        <button
          onClick={loadComentarios}
          className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 self-start sm:self-auto flex items-center gap-2 text-xs font-semibold"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Actualizar</span>
        </button>
      </div>

      {/* Nota de confidencialidad */}
      <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 flex items-start gap-3 text-xs text-blue-800 dark:text-blue-300">
        <ShieldCheck className="w-5 h-5 flex-shrink-0 text-blue-600 dark:text-blue-400 mt-0.5" />
        <p>
          <strong>Anonimato garantizado:</strong> Por política de ética y calidad en la atención de la clínica, los comentarios se presentan sin nombres ni datos personales del paciente, fomentando una retroalimentación sincera y respetuosa.
        </p>
      </div>

      {/* Lista de comentarios */}
      <div className="space-y-4">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">Cargando comentarios...</div>
        ) : comentarios.length === 0 ? (
          <div className="p-16 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl text-slate-400 text-sm">
            <MessageSquare className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-700 mb-3" />
            <p className="font-semibold text-slate-700 dark:text-slate-300">
              Aún no has recibido comentarios de trato médico.
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Las sugerencias que los pacientes escriban sobre tu atención aparecerán aquí.
            </p>
          </div>
        ) : (
          comentarios.map((item) => (
            <div
              key={item.id}
              className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  Opinión de Paciente Anónimo
                </span>
                <span className="text-xs text-slate-400">
                  {new Date(item.creadoEn).toLocaleDateString('es-PE', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                  })}
                </span>
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed italic bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                "{item.mensaje}"
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
