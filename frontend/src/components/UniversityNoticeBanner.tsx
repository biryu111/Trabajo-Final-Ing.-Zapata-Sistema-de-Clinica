import React, { useState, useEffect } from 'react';
import { AlertCircle, X } from 'lucide-react';

export const UniversityNoticeBanner: React.FC = () => {
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    try {
      const isDismissed = sessionStorage.getItem('unsch_banner_dismissed');
      if (!isDismissed) {
        setDismissed(false);
      }
    } catch {}
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem('unsch_banner_dismissed', 'true');
    } catch {}
  };

  if (dismissed) return null;

  return (
    <div className="bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 text-slate-950 px-4 py-2 text-xs font-semibold flex items-center justify-between shadow-sm relative z-50">
      <div className="max-w-7xl mx-auto flex items-center gap-2 text-center sm:text-left justify-center flex-1">
        <AlertCircle className="w-4 h-4 shrink-0 text-slate-950" />
        <span>
          <strong>Proyecto universitario de la UNSCH.</strong> Sitio de demostración: no es una clínica real y ningún dato, doctor ni precio es real.
        </span>
      </div>
      <button
        onClick={handleDismiss}
        aria-label="Cerrar aviso"
        className="p-1 hover:bg-black/10 rounded-lg transition ml-2 shrink-0"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
