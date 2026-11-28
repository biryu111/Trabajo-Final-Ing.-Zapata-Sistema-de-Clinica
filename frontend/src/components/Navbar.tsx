import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Activity,
  Calendar,
  LogOut,
  Shield,
  Menu,
  X,
  HeartHandshake,
  KeyRound,
  Stethoscope,
  Clock,
  MessageSquarePlus,
  TrendingUp,
  CreditCard,
  DollarSign,
  Lock,
  Sparkles,
  MapPin,
  Users,
  Newspaper,
  RotateCcw,
  FileText,
  Settings,
  ChevronDown,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { NotificationBell } from './NotificationBell';
import { ThemeToggle } from './ThemeToggle';
import { PaletteSelector } from './PaletteSelector';
import { getAvatarDisplay } from '../utils/avatar.util';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [adminMenuOpen, setAdminMenuOpen] = useState(false);
  const adminMenuTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const adminMenuContainerRef = useRef<HTMLDivElement>(null);

  const handleAdminMenuEnter = () => {
    if (adminMenuTimeoutRef.current) {
      clearTimeout(adminMenuTimeoutRef.current);
      adminMenuTimeoutRef.current = null;
    }
    setAdminMenuOpen(true);
  };

  const handleAdminMenuLeave = () => {
    if (adminMenuTimeoutRef.current) {
      clearTimeout(adminMenuTimeoutRef.current);
    }
    adminMenuTimeoutRef.current = setTimeout(() => {
      setAdminMenuOpen(false);
    }, 250);
  };

  const handleAdminMenuToggle = () => {
    if (adminMenuTimeoutRef.current) {
      clearTimeout(adminMenuTimeoutRef.current);
      adminMenuTimeoutRef.current = null;
    }
    setAdminMenuOpen((prev) => !prev);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAdminMenuOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (
        adminMenuContainerRef.current &&
        !adminMenuContainerRef.current.contains(e.target as Node)
      ) {
        setAdminMenuOpen(false);
      }
    };

    if (adminMenuOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [adminMenuOpen]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const avatarDisplay = getAvatarDisplay(user?.avatarKey, user?.avatarUrl, user?.nombre);

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 shadow-sm transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          
          {/* Logo y Marca */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-amber-400 p-0.5 shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-white dark:bg-slate-900 rounded-[14px] flex items-center justify-center">
                <Activity className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>
            <div>
              <span className="font-display font-extrabold text-xl tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
                Clínica <span className="text-emerald-600 dark:text-emerald-400">Salud</span>
                <span className="inline-block w-2 h-2 rounded-full bg-amber-400"></span>
              </span>
              <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500 -mt-1 tracking-wider uppercase">
                & Bienestar Integral (UNSCH)
              </p>
            </div>
          </Link>

          {/* Navegación Desktop */}
          <nav className="hidden lg:flex items-center gap-4 xl:gap-5">
            <Link
              to="/"
              className="text-xs xl:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors py-2 px-1"
            >
              Inicio
            </Link>

            <Link
              to="/doctores"
              className="text-xs xl:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors py-2 px-1"
            >
              Doctores
            </Link>

            <Link
              to="/calendario-salud"
              className="text-xs xl:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors py-2 px-1"
            >
              Calendario de Salud
            </Link>

            <Link
              to="/nosotros"
              className="text-xs xl:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors py-2 px-1"
            >
              Nosotros
            </Link>

            <Link
              to="/ubicacion"
              className="text-xs xl:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors py-2 px-1"
            >
              Ubicación
            </Link>

            {/* Asistente de IA con candado */}
            <Link
              to="/asistente-ia"
              className="text-xs xl:text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors py-1.5 px-2.5 rounded-full bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/60 inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-500" />
              <span>Asistente IA</span>
              <Lock className="w-3 h-3 text-purple-400" />
            </Link>

            {/* Menú Paciente (Adicionales) */}
            {user?.rol === 'CLIENTE' && (
              <>
                <Link
                  to="/cliente/citas"
                  className="text-xs xl:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors py-2 px-1 flex items-center gap-1"
                >
                  <Calendar className="w-3.5 h-3.5 text-teal-500" />
                  <span>Mis Citas</span>
                </Link>
                <Link
                  to="/cliente/pagos"
                  className="text-xs xl:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors py-2 px-1 flex items-center gap-1"
                >
                  <CreditCard className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Mis Pagos</span>
                </Link>
              </>
            )}

            {/* Menú Portal Médico (DOCTOR) */}
            {user?.rol === 'DOCTOR' && (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
                <Link
                  to="/doctor/agenda"
                  className="text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-3 py-1.5 rounded-full flex items-center gap-1.5 hover:bg-blue-100 transition-colors"
                >
                  <Calendar className="w-3.5 h-3.5 text-blue-600" />
                  <span>Agenda</span>
                </Link>
                <Link
                  to="/doctor/disponibilidad"
                  className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 transition-colors py-1.5 px-2 flex items-center gap-1"
                >
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Turnos</span>
                </Link>
              </div>
            )}

            {/* Menú Administrador */}
            {user?.rol === 'ADMIN' && (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
                <Link
                  to="/admin/dashboard"
                  className="text-xs font-semibold bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border border-amber-200/80 dark:border-amber-800 px-3 py-1.5 rounded-full flex items-center gap-1 hover:bg-amber-100 transition-colors shadow-sm"
                >
                  <Shield className="w-3.5 h-3.5 text-amber-600" />
                  <span>Admin</span>
                </Link>

                <div
                  ref={adminMenuContainerRef}
                  onMouseEnter={handleAdminMenuEnter}
                  onMouseLeave={handleAdminMenuLeave}
                  className="relative"
                >
                  <button
                    type="button"
                    onClick={handleAdminMenuToggle}
                    aria-expanded={adminMenuOpen}
                    aria-label="Menú Gestión Administrador"
                    className="text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-amber-600 dark:hover:text-amber-400 px-2.5 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 flex items-center gap-1 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <span>Gestión</span>
                    <ChevronDown
                      className={`w-3 h-3 text-slate-400 transition-transform ${
                        adminMenuOpen ? 'rotate-180 text-amber-500' : ''
                      }`}
                    />
                  </button>

                  {adminMenuOpen && (
                    <div className="absolute right-0 top-full pt-1 z-50">
                      <div className="w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl py-2 animate-in fade-in-50 zoom-in-95">
                        <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                          Administración Clínica
                        </div>
                        <Link
                          to="/admin/sugerencias"
                          onClick={() => setAdminMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <MessageSquarePlus className="w-4 h-4 text-emerald-500" />
                          <span>Sugerencias</span>
                        </Link>
                        <Link
                          to="/admin/noticias"
                          onClick={() => setAdminMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <Newspaper className="w-4 h-4 text-blue-500" />
                          <span>Noticias y Banners</span>
                        </Link>
                        <Link
                          to="/admin/cambios-temporales"
                          onClick={() => setAdminMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <RotateCcw className="w-4 h-4 text-amber-500" />
                          <span>Cambios Temporales</span>
                        </Link>
                        <Link
                          to="/admin/auditoria"
                          onClick={() => setAdminMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <FileText className="w-4 h-4 text-purple-500" />
                          <span>Auditoría</span>
                        </Link>
                        <Link
                          to="/admin/ajustes"
                          onClick={() => setAdminMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <Settings className="w-4 h-4 text-rose-500" />
                          <span>Ajustes</span>
                        </Link>

                        <div className="border-t border-slate-100 dark:border-slate-800 my-1" />
                        <Link
                          to="/admin/usuarios"
                          onClick={() => setAdminMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <Users className="w-4 h-4 text-indigo-500" />
                          <span>Usuarios y Roles</span>
                        </Link>
                        <Link
                          to="/admin/analytics"
                          onClick={() => setAdminMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <TrendingUp className="w-4 h-4 text-teal-500" />
                          <span>Analíticas</span>
                        </Link>
                        <Link
                          to="/admin/ganancias"
                          onClick={() => setAdminMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <DollarSign className="w-4 h-4 text-green-500" />
                          <span>Ganancias</span>
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Selector de Tema Visual (Modo Oscuro / Claro y Paleta de 8 Colores) */}
            <div className="flex items-center gap-1 pl-2 border-l border-slate-200 dark:border-slate-800">
              <PaletteSelector />
              <ThemeToggle />
            </div>

            {/* Usuario Auth / Acciones */}
            {user ? (
              <div className="flex items-center gap-3 pl-2">
                <NotificationBell />

                <Link
                  to="/seguridad/2fa"
                  title="Seguridad y 2FA"
                  className="p-2 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-slate-800 rounded-full transition-colors"
                >
                  <KeyRound className="w-4 h-4" />
                </Link>

                <Link
                  to={user.rol === 'DOCTOR' ? '/doctor/perfil' : '/cliente/perfil'}
                  className="flex items-center gap-2 bg-slate-100/90 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 border border-slate-200/80 dark:border-slate-700 rounded-full px-3 py-1.5 transition-all text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  <div className="w-6 h-6 rounded-full overflow-hidden flex items-center justify-center flex-shrink-0 bg-slate-200 dark:bg-slate-700">
                    {avatarDisplay.type === 'url' ? (
                      <img src={avatarDisplay.src} alt="avatar" className="w-full h-full object-cover" />
                    ) : avatarDisplay.type === 'preset' ? (
                      <span className="text-sm">{avatarDisplay.emoji}</span>
                    ) : (
                      <span className="font-bold text-xs">{avatarDisplay.initials}</span>
                    )}
                  </div>
                  <span className="max-w-[100px] truncate">{user.nombre}</span>
                </Link>

                <button
                  onClick={handleLogout}
                  title="Cerrar sesión"
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-full transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 pl-2">
                <Link
                  to="/login"
                  className="text-xs xl:text-sm font-semibold text-slate-700 dark:text-slate-300 hover:text-emerald-600 px-3 py-2 rounded-xl transition-colors"
                >
                  Iniciar Sesión
                </Link>
                <Link
                  to="/registro"
                  className="text-xs xl:text-sm font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 px-4 py-2 rounded-xl shadow-md shadow-emerald-500/25 transition-all flex items-center gap-1.5"
                >
                  <HeartHandshake className="w-4 h-4 text-amber-300" />
                  <span>Crear Cuenta</span>
                </Link>
              </div>
            )}
          </nav>

          {/* Botones Header Mobile (Paleta, Tema, Notificaciones, Hamburguesa) */}
          <div className="flex items-center gap-1.5 lg:hidden">
            <PaletteSelector />
            <ThemeToggle />
            {user && <NotificationBell />}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Abrir menú de navegación"
              className="p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Menú Desplegable Mobile */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 pt-2 pb-6 space-y-2.5 overflow-hidden"
          >
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:text-emerald-600"
            >
              Inicio
            </Link>

            <Link
              to="/doctores"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:text-emerald-600"
            >
              Doctores
            </Link>

            <Link
              to="/calendario-salud"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:text-emerald-600"
            >
              Calendario de Salud
            </Link>

            <Link
              to="/nosotros"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:text-emerald-600"
            >
              Nosotros (Historia Ficticia)
            </Link>

            <Link
              to="/ubicacion"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:text-emerald-600"
            >
              Ubicación Referencial
            </Link>

            <Link
              to="/asistente-ia"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 py-2 text-sm font-semibold text-purple-600 dark:text-purple-400"
            >
              <Sparkles className="w-4 h-4 text-purple-500" />
              <span>Asistente IA (Próximamente)</span>
              <Lock className="w-3.5 h-3.5 text-purple-400" />
            </Link>

            {user?.rol === 'CLIENTE' && (
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <Link
                  to="/cliente/citas"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Mis Citas
                </Link>
                <Link
                  to="/cliente/pagos"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Mis Pagos y Comprobantes
                </Link>
                <Link
                  to="/cliente/sugerencias"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Buzón de Sugerencias
                </Link>
                <Link
                  to="/cliente/perfil"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Mi Perfil
                </Link>
                <Link
                  to="/seguridad/2fa"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Seguridad y 2FA
                </Link>
              </div>
            )}

            {user?.rol === 'DOCTOR' && (
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <Link
                  to="/doctor/agenda"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-sm font-semibold text-blue-600"
                >
                  Mi Agenda Médica
                </Link>
                <Link
                  to="/doctor/disponibilidad"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Disponibilidad y Bloqueos
                </Link>
                <Link
                  to="/doctor/comentarios"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Opiniones de Pacientes
                </Link>
                <Link
                  to="/doctor/perfil"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Mi Perfil
                </Link>
              </div>
            )}

            {user?.rol === 'ADMIN' && (
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1">
                <span className="block px-2 text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  Panel Administrador
                </span>
                <Link
                  to="/admin/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-1.5 px-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:text-amber-600"
                >
                  Dashboard Principal
                </Link>
                <Link
                  to="/admin/sugerencias"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 py-1.5 px-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-emerald-600"
                >
                  <MessageSquarePlus className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Sugerencias</span>
                </Link>
                <Link
                  to="/admin/noticias"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 py-1.5 px-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-blue-600"
                >
                  <Newspaper className="w-3.5 h-3.5 text-blue-500" />
                  <span>Noticias</span>
                </Link>
                <Link
                  to="/admin/cambios-temporales"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 py-1.5 px-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-amber-600"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-amber-500" />
                  <span>Cambios Temporales</span>
                </Link>
                <Link
                  to="/admin/auditoria"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 py-1.5 px-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-purple-600"
                >
                  <FileText className="w-3.5 h-3.5 text-purple-500" />
                  <span>Auditoría</span>
                </Link>
                <Link
                  to="/admin/ajustes"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 py-1.5 px-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-rose-600"
                >
                  <Settings className="w-3.5 h-3.5 text-rose-500" />
                  <span>Ajustes</span>
                </Link>
                <Link
                  to="/admin/usuarios"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 py-1.5 px-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-indigo-600"
                >
                  <Users className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Usuarios y Roles</span>
                </Link>
                <Link
                  to="/admin/analytics"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 py-1.5 px-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-teal-600"
                >
                  <TrendingUp className="w-3.5 h-3.5 text-teal-500" />
                  <span>Analíticas</span>
                </Link>
                <Link
                  to="/admin/ganancias"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 py-1.5 px-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-green-600"
                >
                  <DollarSign className="w-3.5 h-3.5 text-green-500" />
                  <span>Ganancias</span>
                </Link>
              </div>
            )}

            {user ? (
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full text-left py-2 text-sm font-semibold text-rose-600 hover:text-rose-700"
                >
                  Cerrar Sesión ({user.nombre})
                </button>
              </div>
            ) : (
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 rounded-xl"
                >
                  Iniciar Sesión
                </Link>
                <Link
                  to="/registro"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl"
                >
                  Registrarse
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
