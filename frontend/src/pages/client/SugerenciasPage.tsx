import React, { useState, useEffect } from 'react';
import { sugerenciasApi, appointmentsApi } from '../../services/api';
import { Sugerencia, CategoriaSugerencia, Doctor } from '../../types';
import { MessageSquarePlus, Send, History, AlertCircle, CheckCircle2, UserCheck } from 'lucide-react';

export const SugerenciasPage: React.FC = () => {
  const [categoria, setCategoria] = useState<CategoriaSugerencia>('PAGINA');
  const [doctorId, setDoctorId] = useState<string>('');
  const [mensaje, setMensaje] = useState<string>('');
  const [doctoresTratantes, setDoctoresTratantes] = useState<Doctor[]>([]);
  const [misSugerencias, setMisSugerencias] = useState<Sugerencia[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  const loadData = async () => {
    try {
      const [sugRes, citasRes] = await Promise.all([
        sugerenciasApi.getMisSugerencias(),
        appointmentsApi.getMisCitas(),
      ]);
      setMisSugerencias(sugRes);

      // Extraer doctores únicos con los que ha tenido cita
      const docsMap = new Map<string, Doctor>();
      citasRes.forEach((c) => {
        if (c.doctor && !docsMap.has(c.doctor.id)) {
          docsMap.set(c.doctor.id, c.doctor);
        }
      });
      setDoctoresTratantes(Array.from(docsMap.values()));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (mensaje.trim().length < 10) {
      setErrorMsg('El mensaje debe tener al menos 10 caracteres.');
      return;
    }

    if (categoria === 'TRATO_MEDICO' && !doctorId) {
      setErrorMsg('Debes seleccionar al médico que te atendió.');
      return;
    }

    try {
      setLoading(true);
      await sugerenciasApi.crearSugerencia({
        categoria,
        doctorId: categoria === 'TRATO_MEDICO' ? doctorId : undefined,
        mensaje: mensaje.trim(),
      });

      setSuccessMsg('¡Muchas gracias! Tu sugerencia ha sido registrada satisfactoriamente.');
      setMensaje('');
      setDoctorId('');
      setCategoria('PAGINA');
      await loadData();
    } catch (err: any) {
      const serverMsg =
        err.response?.data?.message ||
        err.response?.data?.error?.message ||
        'Error al enviar la sugerencia. Comprueba el límite diario.';
      setErrorMsg(serverMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Encabezado */}
      <div className="mb-8">
        <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
          <MessageSquarePlus className="w-7 h-7 text-primary-600" />
          Buzón de Sugerencias y Mejora
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Tus comentarios sirven para ver en qué mejorar este proyecto universitario.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Formulario de envío */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4">
            Enviar nueva sugerencia o comentario
          </h2>

          {successMsg && (
            <div className="mb-4 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="mb-4 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Selector de Categoría */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Categoría de tu comentario
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setCategoria('PAGINA')}
                  className={`p-3 text-xs font-semibold rounded-2xl border transition-all text-left ${
                    categoria === 'PAGINA'
                      ? 'border-primary-600 bg-primary-50/50 dark:bg-primary-950/30 text-primary-700 dark:text-primary-300 ring-2 ring-primary-500/20'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <p className="font-bold">🖥️ Sobre la Página Web</p>
                  <p className="text-[11px] font-normal text-slate-500 mt-0.5">
                    Diseño, facilidad de uso o funciones técnicas.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setCategoria('TRATO_MEDICO')}
                  className={`p-3 text-xs font-semibold rounded-2xl border transition-all text-left ${
                    categoria === 'TRATO_MEDICO'
                      ? 'border-primary-600 bg-primary-50/50 dark:bg-primary-950/30 text-primary-700 dark:text-primary-300 ring-2 ring-primary-500/20'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <p className="font-bold">🩺 Trato Médico Recibido</p>
                  <p className="text-[11px] font-normal text-slate-500 mt-0.5">
                    Opinión constructiva y anónima para tu doctor.
                  </p>
                </button>
              </div>
            </div>

            {/* Selector de doctor si es TRATO_MEDICO */}
            {categoria === 'TRATO_MEDICO' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Selecciona el médico que te atendió
                </label>
                {doctoresTratantes.length === 0 ? (
                  <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs">
                    No tienes citas registradas con ningún médico aún. Para calificar el trato médico, debes haber agendado al menos una consulta.
                  </div>
                ) : (
                  <select
                    value={doctorId}
                    onChange={(e) => setDoctorId(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="">-- Elige un médico --</option>
                    {doctoresTratantes.map((doc) => (
                      <option key={doc.id} value={doc.id}>
                        {doc.nombre} ({doc.especialidad?.nombre || 'General'})
                      </option>
                    ))}
                  </select>
                )}
                <p className="text-[11px] text-slate-400 mt-1">
                  Nota ética: El doctor recibirá tu mensaje de forma totalmente anónima.
                </p>
              </div>
            )}

            {/* Mensaje */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Tu mensaje
                </label>
                <span className="text-[11px] text-slate-400">
                  {mensaje.length}/1000 caracteres
                </span>
              </div>
              <textarea
                rows={5}
                value={mensaje}
                maxLength={1000}
                onChange={(e) => setMensaje(e.target.value)}
                placeholder="Escribe aquí tu opinión o sugerencia constructiva (mínimo 10 caracteres)..."
                className="w-full p-3.5 text-xs rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-[11px] text-slate-400">
                Máximo 5 sugerencias diarias por usuario.
              </span>
              <button
                type="submit"
                disabled={loading || (categoria === 'TRATO_MEDICO' && !doctorId)}
                className="px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white font-semibold text-xs transition-colors flex items-center gap-2 shadow"
              >
                <Send className="w-4 h-4" />
                <span>{loading ? 'Enviando...' : 'Enviar sugerencia'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Historial de sugerencias enviadas */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <History className="w-4 h-4 text-primary-600" />
            Tus sugerencias anteriores
          </div>

          {misSugerencias.length === 0 ? (
            <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl text-slate-400 text-xs">
              Aún no has enviado sugerencias.
            </div>
          ) : (
            <div className="space-y-3">
              {misSugerencias.map((sug) => (
                <div
                  key={sug.id}
                  className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm text-xs space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded-full font-bold text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {sug.categoria === 'PAGINA' ? '🖥️ Página Web' : '🩺 Trato Médico'}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(sug.creadoEn).toLocaleDateString('es-PE', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>

                  {sug.doctor && (
                    <div className="flex items-center gap-1.5 text-primary-600 dark:text-primary-400 font-semibold text-[11px]">
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>Para: {sug.doctor.nombre}</span>
                    </div>
                  )}

                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed italic bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-xl">
                    "{sug.mensaje}"
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
