import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, Phone, Mail, MapPin, AlertTriangle, ShieldAlert } from 'lucide-react';
import { useOptionalAuth } from '../context/AuthContext';

export const Footer: React.FC = () => {
  const auth = useOptionalAuth();
  const user = auth?.user;
  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-800/80 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Columna 1: Info Clínica */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-500 flex items-center justify-center text-white">
                <Activity className="w-5 h-5" />
              </div>
              <span className="font-display font-bold text-lg text-white">
                Clínica <span className="text-emerald-400">Salud & Bienestar</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Plataforma digital universitaria para reserva de turnos, orientación médica y gestión de citas en Huamanga, Ayacucho.
            </p>
            <div className="pt-2">
              <span className="inline-block px-3 py-1 bg-amber-950/60 text-amber-300 text-[11px] font-bold rounded-full border border-amber-800">
                Proyecto Académico Demostrativo
              </span>
            </div>
          </div>

          {/* Columna 2: Navegación Rápida */}
          <div>
            <h4 className="font-display font-semibold text-white text-sm mb-4">Conoce Más</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/nosotros" className="hover:text-emerald-400 transition-colors">
                  Nuestra Historia
                </Link>
              </li>
              <li>
                <Link to="/ubicacion" className="hover:text-emerald-400 transition-colors">
                  Cómo Llegar y Sede
                </Link>
              </li>
              <li>
                <Link to="/calendario-salud" className="hover:text-emerald-400 transition-colors">
                  Calendario de Salud
                </Link>
              </li>
              <li>
                <Link to="/asistente-ia" className="hover:text-emerald-400 transition-colors flex items-center gap-1.5">
                  Asistente de IA <span className="text-[10px]">🔒</span>
                </Link>
              </li>
              <li>
                <Link
                  to={user?.rol === 'CLIENTE' ? '/cliente/sugerencias' : '/login'}
                  className="hover:text-emerald-400 transition-colors"
                >
                  Sugerencias
                </Link>
              </li>
            </ul>
          </div>

          {/* Columna 3: Legal y Cumplimiento */}
          <div>
            <h4 className="font-display font-semibold text-white text-sm mb-4">Legal y Cumplimiento</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/terminos" className="hover:text-emerald-400 transition-colors">
                  Términos y Condiciones
                </Link>
              </li>
              <li>
                <Link to="/privacidad" className="hover:text-emerald-400 transition-colors">
                  Política de Privacidad (Ley 29733)
                </Link>
              </li>
              <li>
                <Link to="/cookies" className="hover:text-emerald-400 transition-colors">
                  Política de Cookies
                </Link>
              </li>
              <li>
                <Link to="/libro-de-reclamaciones" className="hover:text-emerald-400 transition-colors">
                  Libro de Reclamaciones (Demo)
                </Link>
              </li>
            </ul>
          </div>

          {/* Columna 4: Contacto Ficticio */}
          <div>
            <h4 className="font-display font-semibold text-white text-sm mb-4">Contacto Referencial</h4>
            <ul className="space-y-2.5 text-xs">
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Jr. Ayacucho 123, Huamanga, Ayacucho</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>(066) 000-000 (Ficticio)</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>contacto.demo@unsch.edu.pe</span>
              </li>
              <li className="pt-2">
                <div className="p-2.5 bg-rose-950/40 border border-rose-900/60 rounded-xl text-[11px] text-rose-300 font-bold flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>En una emergencia real llama al 106 (SAMU)</span>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* AVISO OBLIGATORIO PROYECTO UNIVERSITARIO UNSCH (EXTRA/12 SECCIÓN 2) */}
        <div className="pt-8 border-t border-slate-800/80 space-y-4">
          <div className="p-4 bg-slate-900/90 border border-slate-800 rounded-2xl text-xs text-slate-400 leading-relaxed text-center sm:text-left flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <p>
              Este es un proyecto universitario desarrollado en la Universidad Nacional de San Cristóbal de Huamanga (UNSCH). No es un sitio oficial de la universidad ni un establecimiento de salud real. Ningún doctor, precio, promoción o dato médico es real. No ingreses datos personales ni sensibles reales.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 gap-2">
            <p>© {new Date().getFullYear()} Sistema de Gestión Clínica — Proyecto Académico UNSCH.</p>
            <p>Huamanga, Ayacucho, Perú</p>
          </div>
        </div>
      </div>
    </footer>
  );
};
