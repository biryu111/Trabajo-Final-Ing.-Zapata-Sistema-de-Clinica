import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Cookie, ShieldCheck, Check } from 'lucide-react';

export const CookieBanner: React.FC = () => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      const consent = localStorage.getItem('cookie_consent');
      if (!consent) {
        setShow(true);
      }
    } catch {}
  }, []);

  const handleAcceptAll = () => {
    try {
      localStorage.setItem(
        'cookie_consent',
        JSON.stringify({ necesarias: true, seguridad: true, date: new Date().toISOString() })
      );
    } catch {}
    setShow(false);
  };

  const handleAcceptNecessaryOnly = () => {
    try {
      localStorage.setItem(
        'cookie_consent',
        JSON.stringify({ necesarias: true, seguridad: true, date: new Date().toISOString() })
      );
    } catch {}
    setShow(false);
  };

  if (!show) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-2xl space-y-4">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center shrink-0">
          <Cookie className="w-5 h-5" />
        </div>
        <div>
          <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
            Privacidad y Cookies de Navegación
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
            Utilizamos únicamente cookies técnicas para mantener tu sesión, recordar tu tema visual y proteger el sitio contra bots con Cloudflare Turnstile. No usamos publicidad ni rastreo comercial.
          </p>
        </div>
      </div>

      <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl space-y-2 text-xs">
        <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
          <span className="flex items-center gap-1.5 font-semibold">
            <Check className="w-3.5 h-3.5 text-emerald-500" />
            Necesarias (Sesión y tema)
          </span>
          <span className="text-[10px] uppercase font-bold text-slate-400">Siempre activas</span>
        </div>
        <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
          <span className="flex items-center gap-1.5 font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
            Seguridad (Cloudflare / Turnstile)
          </span>
          <span className="text-[10px] uppercase font-bold text-slate-400">Protección bot</span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 pt-1">
        <Link
          to="/cookies"
          className="text-xs text-slate-500 hover:text-emerald-600 underline transition"
        >
          Leer política
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={handleAcceptNecessaryOnly}
            className="px-3.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
          >
            Solo esenciales
          </button>
          <button
            onClick={handleAcceptAll}
            className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm transition"
          >
            Aceptar todas
          </button>
        </div>
      </div>
    </div>
  );
};
