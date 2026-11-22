import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Stethoscope,
  GraduationCap,
  Award,
  Languages,
  Calendar,
  Search,
  Sparkles,
  Filter,
  ArrowRight,
  ShieldAlert,
  Clock,
  User,
} from 'lucide-react';
import { doctorsApi } from '../../services/api';
import { Doctor, Especialidad } from '../../types';
import { getAvatarDisplay } from '../../utils/avatar.util';
import { useAuth } from '../../context/AuthContext';

export const DoctoresPage: React.FC = () => {
  const { user } = useAuth();
  const [doctores, setDoctores] = useState<Doctor[]>([]);
  const [especialidades, setEspecialidades] = useState<Especialidad[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEsp, setSelectedEsp] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [docsData, espData] = await Promise.all([
        doctorsApi.getDoctores(),
        doctorsApi.getEspecialidades(),
      ]);
      setDoctores(docsData);
      setEspecialidades(espData);
    } catch (err) {
      console.error('Error cargando catálogo médico:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredDoctores = doctores.filter((doc) => {
    const matchesEsp =
      selectedEsp === 'ALL' ||
      doc.especialidadId === selectedEsp ||
      doc.especialidad?.id === selectedEsp;

    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      doc.nombre.toLowerCase().includes(q) ||
      doc.especialidad?.nombre.toLowerCase().includes(q) ||
      doc.biografia?.toLowerCase().includes(q) ||
      doc.universidades?.toLowerCase().includes(q) ||
      doc.formacion?.toLowerCase().includes(q);

    return matchesEsp && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-10 px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Banner / Header Hero */}
      <div className="max-w-7xl mx-auto text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-bold border border-emerald-200 dark:border-emerald-800 shadow-sm">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>Cuerpo Médico de Demostración • UNSCH 2026</span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
          Nuestros <span className="text-emerald-600 dark:text-emerald-400">Especialistas</span> Médicos
        </h1>

        <p className="max-w-2xl mx-auto text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Explora la plana docente y especialistas simulados para la gestión clínica en Ayacucho.
          Filtra por especialidad, años de trayectoria y formación universitaria.
        </p>

        {/* Aviso de Perfiles Ficticios Académicos */}
        <div className="max-w-3xl mx-auto p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 text-amber-900 dark:text-amber-200 text-xs flex items-center justify-center gap-2.5">
          <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
          <p className="leading-snug text-center">
            <strong>Aviso de Perfiles Ficticios:</strong> Los nombres, trayectorias e información médica
            son generados exclusivamente con fines didácticos y de evaluación para la Universidad Nacional de San Cristóbal de Huamanga.
          </p>
        </div>
      </div>

      {/* Barra de Filtros y Búsqueda */}
      <div className="max-w-7xl mx-auto space-y-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          {/* Buscador */}
          <div className="relative flex-1 w-full">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              data-testid="input-buscar-doctor"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por médico, especialidad, universidad o formación..."
              className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 text-xs sm:text-sm outline-none focus:ring-2 focus:ring-emerald-500 shadow-sm"
            />
          </div>
        </div>

        {/* Píldoras de Filtro por Especialidad */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
          <button
            type="button"
            onClick={() => setSelectedEsp('ALL')}
            data-testid="filtro-esp-all"
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              selectedEsp === 'ALL'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25 ring-2 ring-emerald-500/30'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-300'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>Todas ({doctores.length})</span>
          </button>

          {especialidades.map((esp) => (
            <button
              key={esp.id}
              type="button"
              onClick={() => setSelectedEsp(esp.id)}
              data-testid={`filtro-esp-${esp.id}`}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                selectedEsp === esp.id
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25 ring-2 ring-emerald-500/30'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-300'
              }`}
            >
              {esp.nombre}
            </button>
          ))}
        </div>
      </div>

      {/* Grid de Doctores */}
      <div className="max-w-7xl mx-auto">
        {loading ? (
          <div className="py-24 text-center space-y-3">
            <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm font-semibold text-slate-500">Cargando especialistas clínicos...</p>
          </div>
        ) : filteredDoctores.length === 0 ? (
          <div className="py-20 text-center space-y-3 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8">
            <Stethoscope className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto" />
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
              No se encontraron especialistas
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              No hay médicos que coincidan con los filtros seleccionados. Intenta restablecer el filtro de especialidad o limpiar la búsqueda.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedEsp('ALL');
                setSearchQuery('');
              }}
              className="mt-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-200 transition-colors"
            >
              Restablecer filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {filteredDoctores.map((doc) => {
                const avatar = getAvatarDisplay(
                  doc.usuario?.avatarKey,
                  doc.usuario?.avatarUrl,
                  doc.nombre
                );

                return (
                  <motion.div
                    key={doc.id}
                    layout
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    data-testid={`doctor-card-${doc.id}`}
                    className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between relative overflow-hidden group"
                  >
                    {/* Badge destacado de Perfil Ficticio */}
                    <div className="absolute top-4 right-4">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700 shadow-xs">
                        Perfil Ficticio
                      </span>
                    </div>

                    <div className="space-y-4">
                      {/* Cabecera de la Ficha: Avatar y Datos Básicos */}
                      <div className="flex items-start gap-4 pr-24">
                        <div className="w-16 h-16 rounded-2xl overflow-hidden shadow-inner flex items-center justify-center shrink-0 border border-slate-100 dark:border-slate-800">
                          {avatar.type === 'url' ? (
                            <img
                              src={avatar.src}
                              alt={doc.nombre}
                              className="w-full h-full object-cover"
                            />
                          ) : avatar.type === 'preset' ? (
                            <div
                              className={`w-full h-full bg-gradient-to-tr ${avatar.bgGradient} flex items-center justify-center text-3xl shadow-sm`}
                            >
                              {avatar.emoji}
                            </div>
                          ) : (
                            <div
                              className={`w-full h-full bg-gradient-to-tr ${avatar.bgGradient} flex items-center justify-center text-white font-bold text-xl`}
                            >
                              {avatar.initials}
                            </div>
                          )}
                        </div>

                        <div>
                          <span className="inline-block px-2.5 py-0.5 rounded-lg text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                            {doc.especialidad?.nombre || 'Medicina General'}
                          </span>
                          <h3 className="text-base font-extrabold text-slate-900 dark:text-white mt-1 leading-snug">
                            {doc.nombre}
                          </h3>
                        </div>
                      </div>

                      {/* Biografía */}
                      {doc.biografia && (
                        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                          {doc.biografia}
                        </p>
                      )}

                      {/* Ficha de Detalles Médicos */}
                      <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80 space-y-2 text-xs">
                        {/* Años de Experiencia */}
                        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                          <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <span className="font-semibold">Experiencia:</span>
                          <span className="text-slate-600 dark:text-slate-400">
                            {doc.anosExperiencia || 8} años de práctica clínica
                          </span>
                        </div>

                        {/* Universidades */}
                        <div className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
                          <GraduationCap className="w-4 h-4 text-primary-600 dark:text-primary-400 shrink-0 mt-0.5" />
                          <div className="leading-snug">
                            <span className="font-semibold">Universidades: </span>
                            <span className="text-slate-600 dark:text-slate-400">
                              {doc.universidades || 'Universidad Nacional de San Cristóbal de Huamanga (UNSCH)'}
                            </span>
                          </div>
                        </div>

                        {/* Formación y Especialidad */}
                        {doc.formacion && (
                          <div className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
                            <Stethoscope className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                            <div className="leading-snug">
                              <span className="font-semibold">Formación: </span>
                              <span className="text-slate-600 dark:text-slate-400">
                                {doc.formacion}
                              </span>
                            </div>
                          </div>
                        )}

                        {/* Idiomas */}
                        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 pt-1">
                          <Languages className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                          <span className="font-semibold">Idiomas:</span>
                          <div className="flex flex-wrap gap-1">
                            {(doc.idiomas && doc.idiomas.length > 0
                              ? doc.idiomas
                              : ['Español', 'Quechua']
                            ).map((lang, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200"
                              >
                                {lang}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Botón de Acción para Agendar Cita */}
                    <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <div className="text-[11px] text-slate-500">
                        {doc.horarios && doc.horarios.length > 0 ? (
                          <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                            <Clock className="w-3.5 h-3.5" /> Horarios disponibles
                          </span>
                        ) : (
                          <span>Consultar turnos</span>
                        )}
                      </div>

                      <Link
                        to={user ? `/cliente/doctor/${doc.id}` : '/login'}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 flex items-center gap-1.5 transition-all group-hover:scale-[1.02]"
                      >
                        <span>Agendar Cita</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
};
