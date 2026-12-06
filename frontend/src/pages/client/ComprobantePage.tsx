import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Printer, ArrowLeft, ShieldCheck, AlertCircle } from 'lucide-react';
import { pagosApi } from '../../services/api';
import { Comprobante } from '../../types';

export const ComprobantePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [comprobante, setComprobante] = useState<Comprobante | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    pagosApi
      .getComprobante(id)
      .then(setComprobante)
      .catch((err) => {
        setError(err?.response?.data?.message || 'Error al cargar el comprobante.');
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500" />
      </div>
    );
  }

  if (error || !comprobante) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-texto-fuerte">Error al cargar comprobante</h2>
        <p className="text-sm text-texto-suave mt-2">{error || 'No se encontró el comprobante solicitado.'}</p>
        <Link
          to="/cliente/pagos"
          className="inline-block mt-6 px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-semibold"
        >
          Volver a Mis Pagos
        </Link>
      </div>
    );
  }

  const { cita } = comprobante;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Botones de navegación (ocultos al imprimir) */}
      <div className="flex items-center justify-between mb-6 print:hidden">
        <Link
          to="/cliente/pagos"
          className="text-sm font-medium text-texto-suave hover:text-texto-fuerte flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a Mis Pagos
        </Link>

        <button
          onClick={handlePrint}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl flex items-center gap-2 shadow-sm transition"
        >
          <Printer className="w-4 h-4" />
          Imprimir Comprobante
        </button>
      </div>

      {/* Comprobante imprimible */}
      <div className="bg-superficie text-texto-fuerte p-8 sm:p-12 rounded-3xl border border-borde shadow-lg print:shadow-none print:border-none print:p-0">
        {/* LEYENDA DEMOSTRATIVA OBLIGATORIA (REGLA 4 EXTRA/11) */}
        <div className="text-center pb-6 border-b-2 border-dashed border-borde">
          <span className="inline-block px-4 py-1 bg-amber-100 text-amber-900 font-extrabold text-xs tracking-wider uppercase rounded-full mb-2">
            COMPROBANTE DEMOSTRATIVO — SIN VALOR LEGAL NI TRIBUTARIO
          </span>
          <h1 className="text-2xl font-black text-texto-fuerte uppercase tracking-tight mt-1">
            Sistema de Gestión Clínica
          </h1>
          <p className="text-xs text-texto-suave mt-1">
            Universidad Nacional de San Cristóbal de Huamanga (UNSCH) — Proyecto Universitario
          </p>
        </div>

        {/* Metadatos de la Transacción */}
        <div className="grid grid-cols-2 gap-4 py-6 text-sm border-b border-borde">
          <div>
            <p className="text-xs text-texto-suave">N° de Comprobante:</p>
            <p className="font-mono font-bold text-xs">{comprobante.id}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-texto-suave">Fecha de Emisión:</p>
            <p className="font-medium text-xs">
              {new Date(comprobante.creadoEn).toLocaleString('es-PE', { timeZone: 'America/Lima' })}
            </p>
          </div>
          <div>
            <p className="text-xs text-texto-suave">Paciente:</p>
            <p className="font-bold">{cita.paciente?.nombre || 'Paciente Registrado'}</p>
            <p className="text-xs text-texto-suave">{cita.paciente?.email}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-texto-suave">Método de Pago:</p>
            <span className="inline-block px-2 py-0.5 bg-emerald-100 text-emerald-800 text-xs font-bold rounded">
              {comprobante.metodo} (Prueba Académica)
            </span>
          </div>
        </div>

        {/* Detalle del Servicio Médico */}
        <div className="py-6 border-b border-borde">
          <h3 className="text-xs font-bold uppercase tracking-wider text-texto-suave mb-4">
            Detalle de la Atención
          </h3>
          <div className="bg-superficie-elevada p-4 rounded-2xl flex justify-between items-center text-sm">
            <div>
              <p className="font-extrabold text-texto-fuerte">
                Consulta Médica en {cita.doctor?.especialidad?.nombre}
              </p>
              <p className="text-xs text-texto-suave mt-0.5">
                Profesional: Dr. {cita.doctor?.nombre}
              </p>
              <p className="text-xs text-texto-suave">
                Fecha de Consulta: {new Date(cita.fecha).toLocaleDateString('es-PE', { timeZone: 'UTC' })} ({cita.horaInicio} - {cita.horaFin})
              </p>
            </div>
            <div className="text-right">
              <span className="text-lg font-black text-texto-fuerte">
                S/ {Number(comprobante.monto).toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Total Final */}
        <div className="pt-6 flex justify-between items-center">
          <div className="flex items-center gap-2 text-xs text-texto-suave">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Transacción simulada en entorno de pruebas controlado</span>
          </div>
          <div className="text-right">
            <p className="text-xs text-texto-suave">Total Cancelado:</p>
            <p className="text-2xl font-black text-emerald-600">
              S/ {Number(comprobante.monto).toFixed(2)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
