import React from 'react';
import { MapPin, Phone, Mail, Clock, Navigation, AlertCircle, Compass, Bus, Car } from 'lucide-react';

export const UbicacionPage: React.FC = () => {
  return (
    <div className="max-w-6xl mx-auto px-4 py-12 space-y-12">
      {/* Encabezado */}
      <div className="text-center space-y-3 max-w-3xl mx-auto">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-xs font-bold rounded-full border border-amber-300 dark:border-amber-800">
          Dirección referencial ficticia — Ayacucho
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Sede Principal y Cómo Llegar
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Ubicada estratégicamente en el centro histórico de Huamanga para brindar atención oportuna.
        </p>
      </div>

      {/* Grid de Mapa e Información de Contacto */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Mapa OpenStreetMap Embebido */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 shadow-sm overflow-hidden">
          <div className="rounded-2xl overflow-hidden h-96 w-full relative">
            <iframe
              title="Mapa de Ubicación Huamanga"
              width="100%"
              height="100%"
              frameBorder="0"
              scrolling="no"
              marginHeight={0}
              marginWidth={0}
              src="https://www.openstreetmap.org/export/embed.html?bbox=-74.2280%2C-13.1630%2C-74.2180%2C-13.1540&amp;layer=mapnik&amp;marker=-13.1588%2C-74.2236"
              className="border-0 w-full h-full"
            />
          </div>
          <div className="p-3 text-center">
            <span className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
              <Compass className="w-3.5 h-3.5" /> Punto referencial aproximado a la Plaza Mayor de Huamanga (-13.1588, -74.2236)
            </span>
          </div>
        </div>

        {/* Tarjeta de Datos y Horarios */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-sm space-y-6">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <MapPin className="w-5 h-5 text-emerald-500" />
              Datos de la Sede
            </h3>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">Dirección:</p>
                  <p className="text-slate-500 mt-0.5">Jr. Ayacucho 123, Huamanga, Ayacucho, Perú</p>
                  <p className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">(Dirección referencial ficticia)</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">Central Telefónica:</p>
                  <p className="text-slate-500 mt-0.5">(066) 000-000 / +51 966 000 000</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">Correo de Atención:</p>
                  <p className="text-slate-500 mt-0.5">contacto.demo@unsch.edu.pe</p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <Clock className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">Horarios de Consultorios:</p>
                  <p className="text-slate-500 mt-0.5">Lunes a Viernes: 08:00 AM - 07:00 PM</p>
                  <p className="text-slate-500">Sábados: 08:00 AM - 02:00 PM</p>
                  <p className="text-emerald-600 dark:text-emerald-400 font-semibold mt-1">Emergencias: 24 Horas</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Guía: Cómo Llegar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 sm:p-10 shadow-sm space-y-6">
        <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
          <Navigation className="w-6 h-6 text-emerald-500" />
          Recomendaciones para llegar a la sede
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60 space-y-2">
            <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
              <Compass className="w-4 h-4 text-emerald-500" />
              <span>A pie desde la Plaza</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Camina aproximadamente 2 cuadras desde el portal principal de la Plaza Mayor de Huamanga en dirección a Jr. Ayacucho (3 minutos de caminata).
            </p>
          </div>

          <div className="p-5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60 space-y-2">
            <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
              <Car className="w-4 h-4 text-teal-500" />
              <span>En Taxi</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Indica al conductor como referencia el centro histórico a media cuadra del Arco de San Francisco. Hay zona rápida de bajada de pasajeros.
            </p>
          </div>

          <div className="p-5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60 space-y-2">
            <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
              <Bus className="w-4 h-4 text-amber-500" />
              <span>Transporte Público</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Las líneas de combi que transitan por el jirón 28 de Julio te dejan a 1 cuadra caminando hacia la sede.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
