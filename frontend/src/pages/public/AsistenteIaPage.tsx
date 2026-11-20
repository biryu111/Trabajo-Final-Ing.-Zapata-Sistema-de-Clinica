import React, { useState } from 'react';
import { Lock, Bot, Send, Sparkles, Bell, CheckCircle2, ShieldCheck, MessageSquare } from 'lucide-react';

export const AsistenteIaPage: React.FC = () => {
  const [notified, setNotified] = useState(false);

  const handleNotifyMe = (e: React.FormEvent) => {
    e.preventDefault();
    setNotified(true);
    // Extra/12: El botón "Avísame" NO guarda nada en BD
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-12">
      {/* Encabezado */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold">
          <Lock className="w-3.5 h-3.5 text-amber-500" />
          <span>Módulo en Desarrollo — Acceso Anticipado</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Próximamente: Asistente Virtual de Salud con IA
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Orientación clínica preliminar, resolución de dudas frecuentes y acompañamiento para agendar tus citas con el especialista indicado.
        </p>
      </div>

      {/* Maqueta Interactiva de Chat Deshabilitada (Mockup con Candado) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl overflow-hidden relative">
        {/* Barra Superior del Chat */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500 text-white flex items-center justify-center relative">
              <Bot className="w-6 h-6" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-amber-400 border-2 border-white rounded-full" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                  Asistente Clínico Inteligente
                </h4>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 rounded-full">
                  Bloqueado 🔒
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Modelo entrenado para triaje orientativo universitario</p>
            </div>
          </div>
          <Lock className="w-5 h-5 text-slate-400" />
        </div>

        {/* Mensajes Simulados */}
        <div className="p-6 space-y-4 min-h-[300px] bg-slate-50/50 dark:bg-slate-950/40">
          <div className="flex items-start gap-3 max-w-md">
            <div className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl rounded-tl-sm border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 space-y-1 shadow-sm">
              <p className="font-bold text-slate-900 dark:text-white">¡Hola! Soy tu asistente de orientación médica.</p>
              <p>¿Qué síntomas o dudas de salud te gustaría consultar hoy para orientarte hacia el médico adecuado?</p>
            </div>
          </div>

          <div className="flex items-start gap-3 max-w-md ml-auto justify-end opacity-60">
            <div className="p-3 bg-emerald-600 text-white rounded-2xl rounded-tr-sm text-xs">
              Tengo dolor de cabeza frecuente por las tardes y cansancio visual...
            </div>
          </div>

          <div className="flex items-start gap-3 max-w-md">
            <div className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl rounded-tl-sm border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 space-y-2 shadow-sm">
              <p>
                Por los síntomas descritos, te recomendaría iniciar con una evaluación en <strong>Oftalmología</strong> para descartar fatiga visual o vicios de refracción, o en <strong>Medicina General</strong> para un chequeo de presión arterial.
              </p>
              <span className="text-[10px] text-slate-400 block pt-1 border-t border-slate-100 dark:border-slate-700">
                * Simulación de respuesta orientativa — no constituye diagnóstico médico formal.
              </span>
            </div>
          </div>
        </div>

        {/* Input deshabilitado */}
        <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-3">
          <input
            type="text"
            disabled
            placeholder="El asistente de IA estará habilitado próximamente..."
            className="flex-1 px-4 py-3 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs text-slate-400 cursor-not-allowed"
          />
          <button
            disabled
            className="p-3 bg-slate-200 dark:bg-slate-800 text-slate-400 rounded-2xl cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Formulario "Avísame" (No guarda en BD) */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded-3xl p-8 sm:p-10 shadow-lg text-center space-y-4">
        <Sparkles className="w-8 h-8 mx-auto text-amber-300" />
        <h3 className="text-2xl font-black">¿Deseas probarlo antes que nadie?</h3>
        <p className="text-xs text-emerald-100 max-w-md mx-auto">
          Déjanos tu correo de demostración y te enviaremos una notificación cuando el asistente virtual universitario esté listo para interactuar.
        </p>

        {!notified ? (
          <form onSubmit={handleNotifyMe} className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto pt-2">
            <input
              type="email"
              required
              placeholder="tu.correo@ejemplo.com"
              className="flex-1 px-4 py-3 rounded-2xl bg-white text-slate-900 text-xs outline-none focus:ring-2 focus:ring-amber-300"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-2xl text-xs shadow transition flex items-center justify-center gap-1.5"
            >
              <Bell className="w-4 h-4" />
              Avísame
            </button>
          </form>
        ) : (
          <div className="p-4 bg-white/20 backdrop-blur-md rounded-2xl inline-flex items-center gap-2 text-xs font-bold text-white">
            <CheckCircle2 className="w-5 h-5 text-emerald-300" />
            <span>¡Gracias por tu interés! Te avisaremos cuando esté habilitado. (Simulación)</span>
          </div>
        )}
      </div>
    </div>
  );
};
