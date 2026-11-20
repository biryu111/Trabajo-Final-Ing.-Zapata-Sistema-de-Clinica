import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CreditCard,
  Gift,
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  Loader2,
  Tag,
} from 'lucide-react';
import { pagosApi, noticiasApi } from '../../services/api';
import { Cita, MisPagosResponse, Noticia, Pago } from '../../types';

export const PagosPage: React.FC = () => {
  const [data, setData] = useState<MisPagosResponse | null>(null);
  const [noticias, setNoticias] = useState<Noticia[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal de pago demo
  const [selectedCita, setSelectedCita] = useState<Cita | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [pagoExitoso, setPagoExitoso] = useState<Pago | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [pagosRes, noticiasRes] = await Promise.all([
        pagosApi.getMisPagos(),
        noticiasApi.getNoticiasActivas().catch(() => []),
      ]);
      setData(pagosRes);
      // Filtrar ofertas o promos activas
      setNoticias(noticiasRes.filter((n) => n.tipo === 'OFERTA' || n.tipo === 'PROMO'));
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Error al cargar información de pagos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenPagoModal = (cita: Cita) => {
    setSelectedCita(cita);
    setPagoExitoso(null);
    setIsProcessing(false);
  };

  const handleCloseModal = () => {
    setSelectedCita(null);
    setPagoExitoso(null);
    setIsProcessing(false);
  };

  const handleConfirmarPagoDemo = async () => {
    if (!selectedCita) return;
    try {
      setIsProcessing(true);
      // Simular animación de procesamiento de 2 segundos requerida por Extra/11
      await new Promise((resolve) => setTimeout(resolve, 2000));
      // NOTA: Ningún dato de tarjeta se lee ni se envía. Solo citaId.
      const pago = await pagosApi.pagar(selectedCita.id);
      setPagoExitoso(pago);
      await fetchData();
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Error al registrar pago demo.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      {/* Encabezado */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
          <CreditCard className="w-8 h-8 text-emerald-500" />
          Mis Pagos y Ofertas
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">
          Gestiona los pagos de tus citas médicas y aprovecha tus consultas gratuitas.
        </p>
        <span className="inline-block mt-2 px-3 py-1 bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-xs font-semibold rounded-full border border-amber-300 dark:border-amber-800">
          Precios ficticios de demostración
        </span>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 rounded-2xl text-rose-700 dark:text-rose-300 text-sm">
          {error}
        </div>
      )}

      {/* Tarjetas KPI */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total a Pagar Pendiente</p>
            <h2 className="text-3xl font-black text-slate-900 dark:text-white mt-1">
              S/ {Number(data?.totalPendiente || 0).toFixed(2)}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {data?.citasPendientes.length || 0} cita(s) pendiente(s) de pago
            </p>
          </div>
          <div className="w-14 h-14 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center">
            <CreditCard className="w-7 h-7" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-3xl p-6 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-emerald-100">Consultas Gratis Restantes</p>
            <h2 className="text-3xl font-black mt-1">
              {data?.consultasGratis ?? 0}
            </h2>
            <p className="text-xs text-emerald-200 mt-1">
              Se aplican automáticamente al agendar tus citas
            </p>
          </div>
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
            <Gift className="w-7 h-7" />
          </div>
        </div>
      </div>

      {/* Ofertas y Promociones Activas */}
      {noticias.length > 0 && (
        <div className="bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/40 rounded-3xl p-6">
          <div className="flex items-center gap-2 mb-4 text-amber-900 dark:text-amber-300 font-bold">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <span>Promociones y Ofertas Vigentes</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {noticias.map((n) => (
              <div
                key={n.id}
                className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-amber-200 dark:border-amber-900/50 flex items-center justify-between gap-4"
              >
                <div>
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                    {n.tipo}
                  </span>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">{n.titulo}</h4>
                  {n.subtitulo && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{n.subtitulo}</p>
                  )}
                </div>
                {n.ctaEnlace && (
                  <Link
                    to={n.ctaEnlace}
                    className="shrink-0 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl flex items-center gap-1 transition"
                  >
                    {n.ctaTexto || 'Ver'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Citas Pendientes de Pago */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-amber-500" />
          Citas Pendientes de Pago
        </h3>

        {!data?.citasPendientes || data.citasPendientes.length === 0 ? (
          <div className="text-center py-8 text-slate-500 dark:text-slate-400">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-2 opacity-80" />
            <p>No tienes citas pendientes de pago. ¡Todo al día!</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.citasPendientes.map((cita) => (
              <div
                key={cita.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white">
                      Dr. {cita.doctor?.nombre}
                    </span>
                    <span className="text-xs px-2.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-full">
                      {cita.doctor?.especialidad?.nombre}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Fecha: {new Date(cita.fecha).toLocaleDateString('es-PE', { timeZone: 'UTC' })} | Horario:{' '}
                    {cita.horaInicio} - {cita.horaFin}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="text-xs text-slate-400 block">Monto a pagar</span>
                    <span className="text-lg font-black text-slate-900 dark:text-white">
                      S/ {Number(cita.monto || 60).toFixed(2)}
                    </span>
                  </div>
                  <button
                    onClick={() => handleOpenPagoModal(cita)}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-sm transition flex items-center gap-2 text-sm"
                  >
                    <CreditCard className="w-4 h-4" />
                    Pagar Ahora
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Historial de Pagos y Citas Atendidas */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-emerald-500" />
          Historial de Pagos y Consultas
        </h3>

        {(!data?.citasPagadas || data.citasPagadas.length === 0) &&
        (!data?.citasGratis || data.citasGratis.length === 0) ? (
          <p className="text-center py-8 text-slate-500 dark:text-slate-400">
            Aún no tienes pagos ni consultas registradas en tu historial.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {[...(data?.citasPagadas || []), ...(data?.citasGratis || []), ...(data?.citasReembolsadas || [])].map(
              (cita) => (
                <div
                  key={cita.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-white">
                        Dr. {cita.doctor?.nombre}
                      </span>
                      <span className="text-xs px-2.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-full">
                        {cita.doctor?.especialidad?.nombre}
                      </span>
                      <span
                        className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                          cita.estadoPago === 'PAGADO'
                            ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                            : cita.estadoPago === 'GRATIS'
                            ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                            : 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {cita.estadoPago}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Fecha de cita: {new Date(cita.fecha).toLocaleDateString('es-PE', { timeZone: 'UTC' })} (
                      {cita.horaInicio} - {cita.horaFin})
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="text-base font-extrabold text-slate-900 dark:text-white">
                      {cita.estadoPago === 'GRATIS' ? 'S/ 0.00 (Gratis)' : `S/ ${Number(cita.monto || 0).toFixed(2)}`}
                    </span>
                    {cita.pago?.id && (
                      <Link
                        to={`/cliente/pagos/${cita.pago.id}/comprobante`}
                        className="px-3.5 py-1.5 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        Comprobante
                      </Link>
                    )}
                  </div>
                </div>
              ),
            )}
          </div>
        )}
      </div>

      {/* MODAL DE PASARELA DE PAGO DEMO (REGLAS DE ORO EXTRA/11) */}
      {selectedCita && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative">
            {!pagoExitoso ? (
              <>
                {/* AVISO PERMANENTE GRANDE DE ALTO CONTRASTE (REGLA 3) */}
                <div className="p-4 bg-amber-500/15 border-2 border-amber-500 rounded-2xl mb-6">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0 mt-0.5" />
                    <div className="text-xs text-amber-900 dark:text-amber-200 font-bold leading-relaxed">
                      ⚠️ ESTO ES SOLO UNA DEMOSTRACIÓN DE UNA PASARELA DE PAGOS. NO ESCRIBAS NINGÚN DATO REAL DE TU
                      TARJETA. Solo presiona «Confirmar pago» para completar el pago de prueba. No se cobrará ni se
                      guardará ningún dinero ni dato.
                    </div>
                  </div>
                </div>

                {/* Resumen de la cita */}
                <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl mb-6 space-y-2 border border-slate-200 dark:border-slate-700/60">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Resumen de Consulta
                  </h4>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-600 dark:text-slate-300">Doctor:</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      Dr. {selectedCita.doctor?.nombre}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-600 dark:text-slate-300">Especialidad:</span>
                    <span className="text-slate-700 dark:text-slate-200">
                      {selectedCita.doctor?.especialidad?.nombre}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-600 dark:text-slate-300">Fecha y Hora:</span>
                    <span className="text-slate-700 dark:text-slate-200">
                      {new Date(selectedCita.fecha).toLocaleDateString('es-PE', { timeZone: 'UTC' })} ({selectedCita.horaInicio})
                    </span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center text-base">
                    <span className="font-extrabold text-slate-900 dark:text-white">Total a Pagar:</span>
                    <span className="font-black text-emerald-600 dark:text-emerald-400 text-lg">
                      S/ {Number(selectedCita.monto || 60).toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Formulario DECORATIVO (Campos pre-llenados con datos falsos, autoComplete=off, no se guardan en state) */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleConfirmarPagoDemo();
                  }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Número de Tarjeta (Ficticio)
                    </label>
                    <input
                      type="text"
                      defaultValue="4242 4242 4242 4242"
                      autoComplete="off"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono text-sm cursor-not-allowed"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Titular (Ficticio)
                      </label>
                      <input
                        type="text"
                        defaultValue="USUARIO DE PRUEBA"
                        autoComplete="off"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-sm cursor-not-allowed"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                          Venc.
                        </label>
                        <input
                          type="text"
                          defaultValue="12/30"
                          autoComplete="off"
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono text-sm text-center cursor-not-allowed"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                          CVV
                        </label>
                        <input
                          type="text"
                          defaultValue="123"
                          autoComplete="off"
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono text-sm text-center cursor-not-allowed"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Botones de acción */}
                  <div className="pt-4 flex flex-col gap-2">
                    <button
                      type="submit"
                      disabled={isProcessing}
                      className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold rounded-2xl shadow-lg transition flex items-center justify-center gap-2"
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          <span>Procesando pago demo de prueba...</span>
                        </>
                      ) : (
                        <>
                          <CreditCard className="w-5 h-5" />
                          <span>Confirmar Pago (Demostración de Prueba)</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleCloseModal}
                      disabled={isProcessing}
                      className="w-full py-2.5 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 text-sm font-semibold transition"
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              </>
            ) : (
              /* PANTALLA DE ÉXITO */
              <div className="text-center py-6 space-y-4">
                <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                  ¡Pago Demo Confirmado!
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm mx-auto">
                  La simulación académica se registró correctamente. Tu cita médica está completamente asegurada.
                </p>

                <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
                  <Link
                    to={`/cliente/pagos/${pagoExitoso.id}/comprobante`}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow transition text-sm flex items-center justify-center gap-2"
                  >
                    <FileText className="w-4 h-4" />
                    Ver Comprobante
                  </Link>
                  <button
                    onClick={handleCloseModal}
                    className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold rounded-2xl transition text-sm"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
