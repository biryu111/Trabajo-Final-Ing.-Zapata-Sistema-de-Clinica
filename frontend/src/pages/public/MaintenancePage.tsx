import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Wrench, ShieldAlert, RefreshCw } from 'lucide-react';
import { systemApi } from '../../services/api';

export const MaintenancePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [mensaje, setMensaje] = useState<string>(
    searchParams.get('mensaje') || 'Estamos realizando mejoras técnicas en el sistema.'
  );
  const [checking, setChecking] = useState<boolean>(false);

  const checkStatus = async () => {
    try {
      setChecking(true);
      const res = await systemApi.getEstado();
      if (!res.mantenimiento) {
        window.location.href = '/';
      } else if (res.mensaje) {
        setMensaje(res.mensaje);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    checkStatus();
    const timer = setInterval(checkStatus, 30000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-superficie">
      <div className="max-w-md w-full bg-superficie border border-borde rounded-3xl p-8 text-center shadow-xl">
        <div className="inline-flex p-4 rounded-3xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 mb-6">
          <Wrench className="w-12 h-12 animate-pulse" />
        </div>

        <h1 className="text-2xl font-black text-texto-fuerte mb-3">
          Sistema en Mantenimiento
        </h1>

        <p className="text-sm text-texto-normal leading-relaxed mb-6">
          {mensaje}
        </p>

        <div className="p-4 rounded-2xl bg-superficie-elevada border border-borde mb-6 text-xs text-texto-suave">
          Esta ventana se recargará automáticamente una vez concluyan las labores de actualización.
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={checkStatus}
            disabled={checking}
            className="px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
            <span>{checking ? 'Verificando...' : 'Comprobar ahora'}</span>
          </button>
          <Link
            to="/login"
            className="px-5 py-2.5 rounded-xl border border-borde text-texto-normal font-semibold text-xs hover:bg-superficie-elevada transition-colors flex items-center justify-center gap-2"
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Acceso Administrativo</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
