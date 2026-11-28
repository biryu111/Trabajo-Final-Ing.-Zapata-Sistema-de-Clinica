import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { doctorsApi, publicApi } from '../../services/api';
import { Especialidad, Doctor, EventoSalud, PublicoResumen } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';
import medicalCareIllustration from '../../assets/illustrations/medical_care.svg';
import {
  Calendar,
  ShieldCheck,
  Award,
  ArrowRight,
  Clock,
  Sparkles,
  Stethoscope,
  HeartPulse,
  Users,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  ChevronDown,
  X,
  Search,
} from 'lucide-react';

const FALLBACK_NOTICIAS = [
  {
    id: 'f-1',
    tipo: 'PROMO',
    titulo: 'Regístrate y recibe 3 consultas gratis',
    subtitulo: 'Promoción ficticia de bienvenida para pacientes nuevos',
    enlace: '/registro',
    enlaceTexto: 'Crear cuenta',
  },
  {
    id: 'f-2',
    tipo: 'OFERTA',
    titulo: 'Chequeo preventivo integral con 30 % de descuento',
    subtitulo: 'Descuento ficticio válido este mes en Medicina General',
    enlace: '/cliente/dashboard',
    enlaceTexto: 'Ver doctores',
  },
  {
    id: 'f-3',
    tipo: 'DOCTORES',
    titulo: 'Conoce a nuestro equipo de más de 20 especialistas',
    subtitulo: 'Doctores ficticios de 15 especialidades para Huamanga',
    enlace: '/cliente/dashboard',
    enlaceTexto: 'Ver equipo',
  },
  {
    id: 'f-4',
    tipo: 'INFO',
    titulo: 'Reserva tu cita en segundos, a cualquier hora',
    subtitulo: 'Disponibilidad en tiempo real desde tu celular o computadora',
    enlace: '#como-funciona',
    enlaceTexto: 'Cómo funciona',
  },
  {
    id: 'f-5',
    tipo: 'CAMPANA',
    titulo: 'Noviembre: mes de la prevención de la diabetes',
    subtitulo: 'Día Mundial de la Diabetes: 14 de noviembre',
    enlace: '/calendario-salud',
    enlaceTexto: 'Calendario de salud',
  },
  {
    id: 'f-6',
    tipo: 'NOVEDAD',
    titulo: 'Muy pronto: Asistente de IA 🔒',
    subtitulo: 'Pronto podrás resolver dudas con nuestro asistente virtual',
    enlace: '/asistente-ia',
    enlaceTexto: 'Ver más',
  },
  {
    id: 'f-7',
    tipo: 'INFO',
    titulo: 'Visítanos en el corazón de Huamanga',
    subtitulo: 'Dirección referencial ficticia, Ayacucho',
    enlace: '/ubicacion',
    enlaceTexto: 'Cómo llegar',
  },
];

const FAQS = [
  {
    q: '¿Este sistema pertenece a una clínica real de Ayacucho?',
    a: 'No. Es un proyecto de software demostrativo desarrollado para la Universidad Nacional de San Cristóbal de Huamanga (UNSCH). Ningún médico, horario, clínica ni precio es real.',
  },
  {
    q: '¿Cómo funciona la promoción de 3 consultas gratis?',
    a: 'Al registrar una cuenta de paciente en la demo, el sistema asigna automáticamente un saldo de 3 consultas gratuitas simuladas (S/ 0.00). Al agendar, se aplica el descuento sin necesidad de ingresar tarjeta.',
  },
  {
    q: '¿Se realizan cobros reales con tarjeta de crédito?',
    a: 'En absoluto. La pasarela de pagos es 100% simulada y académica. No solicita ni almacena números reales de tarjeta, fecha de expiración ni CVV.',
  },
  {
    q: '¿Cómo se evitan los cruces de horarios entre pacientes?',
    a: 'El backend utiliza transacciones con aislamiento y un modelo de bloqueo optimista para garantizar que ningún horario pueda ser reservado por dos pacientes simultáneamente.',
  },
  {
    q: '¿Por qué el asistente de IA aparece con candado?',
    a: 'El módulo de Asistente de IA está preparado a nivel de diseño y arquitectura como prototipo conceptual. Actualmente se encuentra restringido a la fase demostrativa.',
  },
];

export const LandingPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [especialidades, setEspecialidades] = useState<Especialidad[]>([]);
  const [doctores, setDoctores] = useState<Doctor[]>([]);
  const [noticias, setNoticias] = useState<any[]>(FALLBACK_NOTICIAS);
  const [eventos, setEventos] = useState<EventoSalud[]>([]);
  const [resumen, setResumen] = useState<PublicoResumen>({ doctores: 28, especialidades: 15, pacientes: 120, citas: 340 });
  const [loading, setLoading] = useState(true);

  // Search in hero
  const [searchEspecialidad, setSearchEspecialidad] = useState('');

  // Promo Banner dismiss state
  const [promoDismissed, setPromoDismissed] = useState(() => {
    return sessionStorage.getItem('promo_banner_dismissed') === 'true';
  });

  // Carousel state
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isCarouselPaused, setIsCarouselPaused] = useState(false);
  const carouselTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // FAQ open item
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    Promise.allSettled([
      doctorsApi.getEspecialidades(),
      doctorsApi.getDoctores(),
      publicApi.getNoticiasActivas(),
      publicApi.getEventosSalud(),
      publicApi.getResumen(),
    ]).then(([espRes, docRes, notRes, evtRes, resRes]) => {
      if (espRes.status === 'fulfilled' && espRes.value && espRes.value.length > 0) {
        setEspecialidades(espRes.value);
      }
      if (docRes.status === 'fulfilled' && docRes.value && docRes.value.length > 0) {
        setDoctores(docRes.value.slice(0, 4));
      }
      if (notRes.status === 'fulfilled' && notRes.value && notRes.value.length > 0) {
        setNoticias(notRes.value);
      }
      if (evtRes.status === 'fulfilled' && evtRes.value && evtRes.value.length > 0) {
        setEventos(evtRes.value.slice(0, 3));
      }
      if (resRes.status === 'fulfilled' && resRes.value) {
        setResumen(resRes.value);
      }
      setLoading(false);
    });
  }, []);

  // Carousel auto-rotation 6s with pause on hover/focus
  useEffect(() => {
    if (isCarouselPaused || noticias.length <= 1) return;

    carouselTimerRef.current = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % noticias.length);
    }, 6000);

    return () => {
      if (carouselTimerRef.current) clearInterval(carouselTimerRef.current);
    };
  }, [isCarouselPaused, noticias.length]);

  const handleDismissPromo = () => {
    setPromoDismissed(true);
    sessionStorage.setItem('promo_banner_dismissed', 'true');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchEspecialidad) {
      navigate(`/cliente/dashboard?especialidad=${searchEspecialidad}`);
    } else {
      navigate('/cliente/dashboard');
    }
  };

  const getSpecialtyColor = (index: number) => {
    const colors = [
      'border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
      'border-rose-500/20 bg-rose-500/10 text-rose-600 dark:text-rose-400',
      'border-sky-500/20 bg-sky-500/10 text-sky-600 dark:text-sky-400',
      'border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400',
      'border-violet-500/20 bg-violet-500/10 text-violet-600 dark:text-violet-400',
      'border-teal-500/20 bg-teal-500/10 text-teal-600 dark:text-teal-400',
      'border-orange-500/20 bg-orange-500/10 text-orange-600 dark:text-orange-400',
      'border-indigo-500/20 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
    ];
    return colors[index % colors.length];
  };

  return (
    <div className="space-y-16 lg:space-y-24 pb-20 text-slate-800 dark:text-slate-100 transition-colors">
      
      {/* 1. Promo Banner Fijo y Descartable (solo si no hay sesión iniciada) */}
      {!user && !promoDismissed && (
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white px-4 py-2.5 sm:py-3 shadow-md">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 text-xs sm:text-sm">
            <div className="flex items-center gap-2 overflow-hidden">
              <span className="text-lg flex-shrink-0">🎁</span>
              <p className="font-medium truncate">
                <strong>Regístrate ahora y obtén 3 consultas gratis</strong>{' '}
                <span className="opacity-90 hidden md:inline">(promoción ficticia de demostración para nuevos pacientes)</span>
              </p>
            </div>
            <div className="flex items-center gap-3 flex-shrink-0">
              <Link
                to="/registro"
                className="px-3 py-1 rounded-lg bg-white text-emerald-800 hover:bg-emerald-50 font-bold text-xs shadow-sm transition-all whitespace-nowrap"
              >
                Reclamar beneficio
              </Link>
              <button
                onClick={handleDismissPromo}
                aria-label="Cerrar aviso de promoción"
                className="p-1 rounded-md text-white/80 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Hero Section Rediseñado */}
      <section className="relative overflow-hidden pt-8 lg:pt-16 pb-12 bg-gradient-to-b from-emerald-50/70 via-teal-50/20 to-transparent dark:from-slate-900/60 dark:via-slate-900/20 dark:to-transparent">
        {/* Glow animado de fondo */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-emerald-400/20 dark:bg-emerald-500/10 rounded-full blur-3xl -z-10 pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Texto Hero */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-7 space-y-6 text-center lg:text-left"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/90 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700/60 text-emerald-800 dark:text-emerald-300 text-xs font-bold tracking-wide">
                <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>SALUD DIGITAL DE VANGUARDIA — HUAMANGA</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
                Tu salud en manos de{' '}
                <span className="bg-gradient-to-r from-primary-600 via-secondary-500 to-accent-500 bg-clip-text text-transparent">
                  especialistas dedicados
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 font-normal leading-relaxed max-w-2xl mx-auto lg:mx-0">
                Agenda tu cita médica en línea en pocos segundos. Consulta horarios en tiempo real, 
                descubre a nuestros 28 especialistas y experimenta un sistema de gestión clínica moderno, 
                ágil y transparente.
              </p>

              {/* Botones de acción */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-4 pt-2">
                <Link
                  to="/cliente/dashboard"
                  className="px-7 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-base shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/35 transition-all flex items-center justify-center gap-3 group"
                >
                  <Calendar className="w-5 h-5 text-amber-300" />
                  <span>Agendar Cita Ahora</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>

                <Link
                  to="/registro"
                  className="px-7 py-3.5 rounded-2xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-semibold border border-slate-200 dark:border-slate-700 shadow-sm transition-all text-center"
                >
                  Crear Cuenta Paciente
                </Link>
              </div>

              {/* Buscador Rápido de Especialidad */}
              <form onSubmit={handleSearchSubmit} className="pt-4 max-w-lg mx-auto lg:mx-0">
                <div className="flex items-center p-1.5 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 shadow-sm">
                  <div className="pl-3 pr-2 text-slate-400">
                    <Search className="w-4 h-4" />
                  </div>
                  <select
                    value={searchEspecialidad}
                    onChange={(e) => setSearchEspecialidad(e.target.value)}
                    className="flex-1 bg-transparent text-xs sm:text-sm text-slate-700 dark:text-slate-200 focus:outline-none py-1.5 cursor-pointer"
                  >
                    <option value="">¿Qué especialidad buscas hoy?</option>
                    {especialidades.map((esp) => (
                      <option key={esp.id} value={esp.id} className="dark:bg-slate-900">
                        {esp.nombre} {esp.precioConsulta ? `(desde S/ ${parseFloat(esp.precioConsulta).toFixed(2)})` : ''}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors shrink-0"
                  >
                    Buscar
                  </button>
                </div>
              </form>

              {/* Badges de confianza */}
              <div className="pt-4 grid grid-cols-3 gap-3 border-t border-slate-200/80 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-400">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Médicos Certificados</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>Turnos en Tiempo Real</span>
                </div>
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-sky-500 shrink-0" />
                  <span>Atención UNSCH</span>
                </div>
              </div>
            </motion.div>

            {/* Ilustración Hero con Floating Cards */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="lg:col-span-5 relative"
            >
              <div className="relative mx-auto max-w-sm sm:max-w-md">
                {/* Imagen principal */}
                <div className="w-full rounded-3xl overflow-hidden bg-gradient-to-b from-emerald-100/50 to-teal-100/30 dark:from-slate-800/80 dark:to-slate-900/60 p-6 border border-slate-200/60 dark:border-slate-800 shadow-xl backdrop-blur-sm">
                  <img
                    src={medicalCareIllustration}
                    alt="Atención médica digital y reserva de citas"
                    className="w-full h-auto object-contain max-h-56 mx-auto drop-shadow-md"
                  />
                  <div className="mt-4 text-center">
                    <h3 className="font-bold text-slate-900 dark:text-white text-base">Clínica de Demostración Huamanga</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Atención integral y reserva digital preventiva</p>
                  </div>
                </div>

                {/* Floating Card 1: Próxima Cita */}
                <motion.div
                  initial={{ y: 15, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4, duration: 0.5 }}
                  className="absolute -top-4 -left-4 sm:-left-6 bg-white dark:bg-slate-800 rounded-2xl p-3 sm:p-3.5 shadow-lg border border-slate-200/80 dark:border-slate-700 flex items-center gap-3 backdrop-blur-md"
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      Próxima Cita
                    </span>
                    <span className="block text-xs font-bold text-slate-900 dark:text-white">
                      Hoy 10:30 AM
                    </span>
                  </div>
                </motion.div>

                {/* Floating Card 2: Doctor Disponible */}
                <motion.div
                  initial={{ y: -15, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.5, duration: 0.5 }}
                  className="absolute -bottom-4 -right-4 sm:-right-6 bg-white dark:bg-slate-800 rounded-2xl p-3 sm:p-3.5 shadow-lg border border-slate-200/80 dark:border-slate-700 flex items-center gap-3 backdrop-blur-md"
                >
                  <div className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                    <Stethoscope className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                      28 Especialistas
                    </span>
                    <span className="block text-xs font-bold text-slate-900 dark:text-white">
                      Turnos disponibles
                    </span>
                  </div>
                </motion.div>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* 3. Carrusel de Destacados (Noticias, Promociones y Novedades) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Noticias y promociones destacadas"
          aria-live={isCarouselPaused ? 'polite' : 'off'}
          onMouseEnter={() => setIsCarouselPaused(true)}
          onMouseLeave={() => setIsCarouselPaused(false)}
          onFocus={() => setIsCarouselPaused(true)}
          onBlur={() => setIsCarouselPaused(false)}
          className="relative bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white rounded-3xl p-6 sm:p-8 lg:p-10 shadow-xl overflow-hidden border border-slate-700/60"
        >
          {/* Fondo estético */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="max-w-3xl space-y-3">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {noticias[currentSlide]?.tipo || 'NOVEDAD'}
                </span>
                <span className="text-xs text-slate-400 font-medium">
                  {currentSlide + 1} de {noticias.length}
                </span>
                {isCarouselPaused && (
                  <span className="text-[10px] uppercase font-bold text-amber-400 px-2 py-0.5 rounded bg-amber-950/60 border border-amber-800">
                    Pausado
                  </span>
                )}
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                {noticias[currentSlide]?.titulo}
              </h2>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {noticias[currentSlide]?.subtitulo}
              </p>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <Link
                to={noticias[currentSlide]?.enlace || '/cliente/dashboard'}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-md transition-colors"
              >
                <span>{noticias[currentSlide]?.enlaceTexto || 'Ver más'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Controles de Navegación del Carrusel */}
          <div className="mt-8 pt-6 border-t border-slate-700/80 flex items-center justify-between">
            {/* Indicadores / Puntos */}
            <div className="flex items-center gap-2">
              {noticias.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentSlide(idx)}
                  aria-label={`Ir a noticia ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === currentSlide
                      ? 'w-8 bg-emerald-400'
                      : 'w-2 bg-slate-600 hover:bg-slate-400'
                  }`}
                />
              ))}
            </div>

            {/* Flechas Prev / Next */}
            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  setCurrentSlide((prev) => (prev === 0 ? noticias.length - 1 : prev - 1))
                }
                aria-label="Noticia anterior"
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors border border-slate-700"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() =>
                  setCurrentSlide((prev) => (prev + 1) % noticias.length)
                }
                aria-label="Siguiente noticia"
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors border border-slate-700"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Cifras Animadas (GET /publico/resumen) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-md text-center">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-3">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
              +{resumen.doctores}
            </div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-1">
              Doctores Especialistas
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-md text-center">
            <div className="w-12 h-12 rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center mx-auto mb-3">
              <HeartPulse className="w-6 h-6" />
            </div>
            <div className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
              {resumen.especialidades}
            </div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-1">
              Especialidades Médicas
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-md text-center">
            <div className="w-12 h-12 rounded-2xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center mx-auto mb-3">
              <Users className="w-6 h-6" />
            </div>
            <div className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
              +{resumen.pacientes}
            </div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-1">
              Pacientes Registrados
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-md text-center">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto mb-3">
              <Calendar className="w-6 h-6" />
            </div>
            <div className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
              +{resumen.citas}
            </div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-1">
              Citas Gestionadas
            </p>
          </div>
        </div>
      </section>

      {/* 5. Especialidades Médicas (15 especialidades con precios y colores) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
            NUESTRAS 15 ESPECIALIDADES
          </span>
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-3 tracking-tight">
            Atención integral para cada etapa de tu vida
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            Consulta tarifas referenciales y disponibilidad de turnos en Huamanga
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-44 bg-slate-200 dark:bg-slate-800 rounded-3xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {especialidades.map((esp, idx) => {
              const colorClass = getSpecialtyColor(idx);
              return (
                <motion.div
                  key={esp.id}
                  whileHover={{ y: -4 }}
                  className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold border ${colorClass}`}>
                        <HeartPulse className="w-6 h-6" />
                      </div>
                      {esp.precioConsulta && (
                        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          desde S/ {parseFloat(esp.precioConsulta).toFixed(2)}
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-lg">
                      {esp.nombre}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                      {esp.descripcion || 'Atención especializada con los mejores estándares.'}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-500 dark:text-slate-400">
                      {esp._count?.doctores ?? 2} especialistas
                    </span>
                    <Link
                      to={`/cliente/dashboard?especialidad=${esp.id}`}
                      className="text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
                    >
                      Ver turnos <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>

      {/* 6. Doctores Destacados */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-xs font-extrabold text-sky-600 dark:text-sky-400 uppercase tracking-widest bg-sky-50 dark:bg-sky-950/60 px-3 py-1 rounded-full border border-sky-200 dark:border-sky-800">
              EQUIPO MÉDICO DE DEMOSTRACIÓN
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-2 tracking-tight">
              Profesionales comprometidos con tu bienestar
            </h2>
          </div>
          <Link
            to="/cliente/dashboard"
            className="text-sm font-bold text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1 shrink-0"
          >
            Ver todos los especialistas <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {doctores.map((doc) => (
            <div
              key={doc.id}
              className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white font-extrabold text-lg flex items-center justify-center shadow-sm">
                    {doc.nombre.replace('Dr. ', '').replace('Dra. ', '').charAt(0)}
                  </div>
                  <div className="overflow-hidden">
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm truncate">
                      {doc.nombre}
                    </h3>
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium truncate">
                      {doc.especialidad?.nombre || 'Especialista'}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed mb-4">
                  {doc.biografia || 'Médico especialista certificado con amplia experiencia clínica en atención preventiva y personalizada.'}
                </p>

                <div className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-400 font-semibold mb-4 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl">
                  <Clock className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>Turnos disponibles esta semana</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <Link
                  to={`/cliente/dashboard?doctor=${doc.id}`}
                  className="w-full block py-2 px-3 text-center rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-emerald-600 dark:hover:bg-emerald-600 text-white font-semibold text-xs transition-colors"
                >
                  Agendar con este doctor
                </Link>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 text-center mt-1.5">
                  Doctor ficticio — perfil de demostración
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Calendario de Salud Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-teal-900 to-slate-900 text-white rounded-3xl p-6 sm:p-10 shadow-lg border border-teal-800/40">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
                CAMPAÑAS DE PREVENCIÓN
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
                Calendario de Salud Ficticio
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                Conoce las efemérides y jornadas de concientización sanitaria
              </p>
            </div>
            <Link
              to="/calendario-salud"
              className="px-4 py-2 rounded-xl bg-teal-700/60 hover:bg-teal-600 text-white font-semibold text-xs border border-teal-500/30 transition-all inline-flex items-center gap-1.5 shrink-0"
            >
              <span>Ver calendario completo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {eventos.map((ev) => (
              <div
                key={ev.id}
                className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-teal-300">{ev.fecha}</span>
                    {ev.esCampanaGratuita && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        Campaña Simulada
                      </span>
                    )}
                  </div>
                  <h4 className="font-bold text-white text-sm mb-1">{ev.titulo}</h4>
                  <p className="text-xs text-slate-300 line-clamp-2">{ev.descripcion}</p>
                </div>
                <Link
                  to="/cliente/dashboard"
                  className="mt-4 text-xs font-semibold text-teal-300 hover:text-white inline-flex items-center gap-1"
                >
                  Agendar chequeo <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. ¿Cómo Funciona? en 3 Pasos */}
      <section id="como-funciona" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
            PASO A PASO
          </span>
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-3 tracking-tight">
            ¿Cómo agendar tu consulta médica?
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            Tres sencillos pasos para asegurar tu turno en minutos
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm relative text-center">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white font-extrabold text-xl flex items-center justify-center mx-auto mb-4 shadow-md shadow-emerald-500/30">
              1
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-lg mb-2">
              Regístrate en la Plataforma
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Crea tu cuenta de paciente con tus datos básicos. Recibirás 3 consultas gratis de bienvenida para la demo.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm relative text-center">
            <div className="w-12 h-12 rounded-2xl bg-teal-500 text-white font-extrabold text-xl flex items-center justify-center mx-auto mb-4 shadow-md shadow-teal-500/30">
              2
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-lg mb-2">
              Elige Doctor y Horario
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Explora las 15 especialidades, revisa turnos en tiempo real con bloqueo garantizado y selecciona tu fecha.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm relative text-center">
            <div className="w-12 h-12 rounded-2xl bg-sky-500 text-white font-extrabold text-xl flex items-center justify-center mx-auto mb-4 shadow-md shadow-sky-500/30">
              3
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-lg mb-2">
              Confirma y Paga la Demo
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Aplica tus consultas gratis o simula el pago en la pasarela académica. Recibe comprobante electrónico y recordatorio.
            </p>
          </div>
        </div>
      </section>

      {/* 9. Preguntas Frecuentes (FAQ Acordeón) */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold mb-3">
            <HelpCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>RESOLVEMOS TUS DUDAS</span>
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Preguntas Frecuentes
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            Todo lo que necesitas saber sobre el alcance y funcionamiento del prototipo
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, idx) => (
            <div
              key={idx}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-sm transition-all"
            >
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full py-4 px-6 text-left flex items-center justify-between gap-4 font-bold text-slate-900 dark:text-white text-sm sm:text-base hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                    openFaq === idx ? 'rotate-180 text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
                  }`}
                />
              </button>
              {openFaq === idx && (
                <div className="px-6 pb-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800/80 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 10. Llamada Final (CTA) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-primary-600 via-secondary-600 to-accent-600 text-white p-8 sm:p-12 lg:p-16 text-center shadow-xl relative overflow-hidden">
          <div className="relative z-10 max-w-2xl mx-auto space-y-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              ¿Listo para probar la plataforma de gestión clínica?
            </h2>
            <p className="text-sm sm:text-base text-emerald-50 leading-relaxed">
              Crea tu cuenta de demostración en pocos segundos y experimenta la reserva de citas, pasarela de pagos simulada y gestión de turnos médicos.
            </p>
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/registro"
                className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-white text-emerald-800 hover:bg-emerald-50 font-bold text-base shadow-lg transition-all"
              >
                Crear Cuenta Gratuita
              </Link>
              <Link
                to="/cliente/dashboard"
                className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-emerald-800/60 hover:bg-emerald-800 text-white font-semibold text-base border border-emerald-400/40 transition-all"
              >
                Explorar Doctores
              </Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};
