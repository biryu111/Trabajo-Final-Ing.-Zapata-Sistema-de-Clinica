import React, { useState, useEffect, useRef } from 'react';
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
  CreditCard,
  Lock,
  Sparkles,
  MessageSquare,
  ChevronDown,
  User,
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
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const avatarMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target as Node)) {
        setMoreMenuOpen(false);
      }
      if (avatarMenuRef.current && !avatarMenuRef.current.contains(event.target as Node)) {
        setAvatarMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMoreMenuOpen(false);
        setAvatarMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const avatarDisplay = getAvatarDisplay(user?.avatarKey, user?.avatarUrl, user?.nombre);

  return (
    <header className="sticky top-0 z-40 bg-superficie backdrop-blur-md border-b border-primary-500/20 dark:border-primary-500/30 shadow-xs transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          
          {/* Logo y Marca */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-amber-400 p-0.5 shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-superficie rounded-[14px] flex items-center justify-center">
                <Activity className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>
            <div>
              <span className="font-display font-extrabold text-xl tracking-tight text-texto-fuerte flex items-center gap-1.5">
                Clínica <span className="text-emerald-600 dark:text-emerald-400">Salud</span>
                <span className="inline-block w-2 h-2 rounded-full bg-amber-400"></span>
              </span>
              <p className="text-[11px] font-medium text-texto-suave -mt-1 tracking-wider uppercase">
                & Bienestar Integral (UNSCH)
              </p>
            </div>
          </Link>

          {/* Navegación Desktop */}
          <nav className="hidden lg:flex items-center gap-4 xl:gap-5">
            <Link
              to="/"
              className="text-xs xl:text-sm font-semibold text-texto-normal hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors py-2 px-1"
            >
              Inicio
            </Link>

            <Link
              to="/doctores"
              className="text-xs xl:text-sm font-semibold text-texto-normal hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors py-2 px-1 whitespace-nowrap"
            >
              Doctores
            </Link>

            <div className="hidden xl:flex items-center gap-4">
              <Link
                to="/calendario-salud"
                className="text-xs xl:text-sm font-semibold text-texto-normal hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors py-2 px-1 whitespace-nowrap"
              >
                Calendario de Salud
              </Link>

              <Link
                to="/nosotros"
                className="text-xs xl:text-sm font-semibold text-texto-normal hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors py-2 px-1 whitespace-nowrap"
              >
                Nosotros
              </Link>

              <Link
                to="/ubicacion"
                className="text-xs xl:text-sm font-semibold text-texto-normal hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors py-2 px-1 whitespace-nowrap"
              >
                Ubicación
              </Link>
            </div>

            {/* Menú "Más" para pantallas medianas (lg) */}
            <div ref={moreMenuRef} className="relative xl:hidden">
              <button
                type="button"
                onClick={() => setMoreMenuOpen((prev) => !prev)}
                aria-expanded={moreMenuOpen}
                className="flex items-center gap-1 text-xs font-semibold text-texto-normal hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors py-2 px-1 whitespace-nowrap"
              >
                <span>Más</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${moreMenuOpen ? 'rotate-180' : ''}`} />
              </button>
              {moreMenuOpen && (
                <div className="absolute left-0 mt-2 w-48 rounded-2xl bg-superficie border border-borde shadow-xl py-2 z-50">
                  <Link
                    to="/calendario-salud"
                    onClick={() => setMoreMenuOpen(false)}
                    className="block px-4 py-2 text-xs font-semibold text-texto-normal hover:bg-superficie-elevada hover:text-emerald-600"
                  >
                    Calendario de Salud
                  </Link>
                  <Link
                    to="/nosotros"
                    onClick={() => setMoreMenuOpen(false)}
                    className="block px-4 py-2 text-xs font-semibold text-texto-normal hover:bg-superficie-elevada hover:text-emerald-600"
                  >
                    Nosotros
                  </Link>
                  <Link
                    to="/ubicacion"
                    onClick={() => setMoreMenuOpen(false)}
                    className="block px-4 py-2 text-xs font-semibold text-texto-normal hover:bg-superficie-elevada hover:text-emerald-600"
                  >
                    Ubicación
                  </Link>
                </div>
              )}
            </div>

            {/* Asistente de IA con candado */}
            <Link
              to="/asistente-ia"
              className="text-xs xl:text-sm font-semibold text-texto-suave hover:text-purple-600 dark:hover:text-purple-400 transition-colors py-1.5 px-2.5 rounded-full bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/60 inline-flex items-center gap-1.5"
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
                  className="text-xs xl:text-sm font-semibold text-texto-normal hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors py-2 px-1 flex items-center gap-1 whitespace-nowrap"
                >
                  <Calendar className="w-3.5 h-3.5 text-teal-500" />
                  <span>Mis Citas</span>
                </Link>
                <Link
                  to="/cliente/pagos"
                  className="text-xs xl:text-sm font-semibold text-texto-normal hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors py-2 px-1 flex items-center gap-1 whitespace-nowrap"
                >
                  <CreditCard className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Mis Pagos</span>
                </Link>
                <Link
                  to="/cliente/sugerencias"
                  className="text-xs xl:text-sm font-semibold text-texto-normal hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors py-2 px-1 flex items-center gap-1 whitespace-nowrap"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-amber-500" />
                  <span>Sugerencias</span>
                </Link>
              </>
            )}

            {/* Menú Portal Médico (DOCTOR) */}
            {user?.rol === 'DOCTOR' && (
              <div className="flex items-center gap-2 pl-2 border-l border-borde">
                <Link
                  to="/doctor/agenda"
                  className="text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-3 py-1.5 rounded-full flex items-center gap-1.5 hover:bg-blue-100 transition-colors"
                >
                  <Calendar className="w-3.5 h-3.5 text-blue-600" />
                  <span>Agenda</span>
                </Link>
                <Link
                  to="/doctor/disponibilidad"
                  className="text-xs font-semibold text-texto-normal hover:text-blue-600 transition-colors py-1.5 px-2 flex items-center gap-1"
                >
                  <Clock className="w-3.5 h-3.5 text-texto-suave" />
                  <span>Turnos</span>
                </Link>
              </div>
            )}

            {/* Acceso Administrador */}
            {user?.rol === 'ADMIN' && (
              <div className="flex items-center gap-2 pl-2 border-l border-borde">
                <Link
                  to="/admin/dashboard"
                  className="text-xs font-semibold bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border border-amber-200/80 dark:border-amber-800 px-3 py-1.5 rounded-full flex items-center gap-1 hover:bg-amber-100 transition-colors shadow-sm"
                >
                  <Shield className="w-3.5 h-3.5 text-amber-600" />
                  <span>Admin</span>
                </Link>
              </div>
            )}

            {/* Selector de Tema Visual (Modo Oscuro / Claro y Paleta de 8 Colores) */}
            <div className="flex items-center gap-1 pl-2 border-l border-borde">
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
                  className="p-2 text-texto-suave hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-slate-800 rounded-full transition-colors"
                >
                  <KeyRound className="w-4 h-4" />
                </Link>

                <div ref={avatarMenuRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setAvatarMenuOpen((prev) => !prev)}
                    aria-expanded={avatarMenuOpen}
                    aria-label="Menú de usuario"
                    className="flex items-center gap-2 bg-superficie-elevada hover:bg-emerald-50 dark:hover:bg-emerald-950/40 border border-borde rounded-full px-3 py-1.5 transition-all text-xs font-semibold text-texto-normal"
                  >
                    <div className="w-6 h-6 rounded-full overflow-hidden flex items-center justify-center flex-shrink-0 bg-primary-600 text-sobre-primario">
                      {avatarDisplay.type === 'url' ? (
                        <img src={avatarDisplay.src} alt="avatar" className="w-full h-full object-cover" />
                      ) : avatarDisplay.type === 'preset' ? (
                        <span className="text-sm">{avatarDisplay.emoji}</span>
                      ) : (
                        <span className="font-bold text-xs">{avatarDisplay.initials}</span>
                      )}
                    </div>
                    <span className="max-w-[100px] truncate">{user.nombre}</span>
                    <ChevronDown className={`w-3.5 h-3.5 text-texto-suave transition-transform ${avatarMenuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {avatarMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-superficie border border-borde shadow-xl py-2 z-50">
                      <div className="px-4 py-2 border-b border-borde">
                        <p className="text-xs font-bold text-texto-fuerte truncate">{user.nombre}</p>
                        <p className="text-[11px] text-texto-suave uppercase">{user.rol}</p>
                      </div>
                      <Link
                        to={user.rol === 'DOCTOR' ? '/doctor/perfil' : '/cliente/perfil'}
                        onClick={() => setAvatarMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-texto-normal hover:bg-superficie-elevada hover:text-emerald-600"
                      >
                        <User className="w-3.5 h-3.5" />
                        <span>Mi Perfil</span>
                      </Link>
                      {user.rol === 'CLIENTE' && (
                        <>
                          <Link
                            to="/cliente/citas"
                            onClick={() => setAvatarMenuOpen(false)}
                            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-texto-normal hover:bg-superficie-elevada hover:text-emerald-600"
                          >
                            <Calendar className="w-3.5 h-3.5 text-teal-500" />
                            <span>Mis Citas</span>
                          </Link>
                          <Link
                            to="/cliente/pagos"
                            onClick={() => setAvatarMenuOpen(false)}
                            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-texto-normal hover:bg-superficie-elevada hover:text-emerald-600"
                          >
                            <CreditCard className="w-3.5 h-3.5 text-emerald-500" />
                            <span>Mis Pagos</span>
                          </Link>
                          <Link
                            to="/cliente/sugerencias"
                            onClick={() => setAvatarMenuOpen(false)}
                            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-texto-normal hover:bg-superficie-elevada hover:text-emerald-600"
                          >
                            <MessageSquare className="w-3.5 h-3.5 text-amber-500" />
                            <span>Sugerencias</span>
                          </Link>
                        </>
                      )}
                      <Link
                        to="/seguridad/2fa"
                        onClick={() => setAvatarMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-texto-normal hover:bg-superficie-elevada hover:text-emerald-600"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                        <span>Seguridad y 2FA</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setAvatarMenuOpen(false);
                          handleLogout();
                        }}
                        className="w-full flex items-center gap-2 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 border-t border-borde mt-1"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Cerrar Sesión</span>
                      </button>
                    </div>
                  )}
                </div>

                <button
                  onClick={handleLogout}
                  title="Cerrar sesión"
                  className="p-2 text-texto-suave hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-full transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 pl-2">
                <Link
                  to="/login"
                  className="text-xs xl:text-sm font-semibold text-texto-normal hover:text-emerald-600 px-3 py-2 rounded-xl transition-colors"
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
              className="p-2 text-texto-normal hover:text-texto-fuerte rounded-xl hover:bg-superficie-elevada"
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
            className="lg:hidden bg-superficie border-b border-borde px-4 pt-2 pb-6 space-y-2.5 overflow-hidden"
          >
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-semibold text-texto-normal hover:text-emerald-600"
            >
              Inicio
            </Link>

            <Link
              to="/doctores"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-semibold text-texto-normal hover:text-emerald-600"
            >
              Doctores
            </Link>

            <Link
              to="/calendario-salud"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-semibold text-texto-normal hover:text-emerald-600"
            >
              Calendario de Salud
            </Link>

            <Link
              to="/nosotros"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-semibold text-texto-normal hover:text-emerald-600"
            >
              Nosotros (Historia Ficticia)
            </Link>

            <Link
              to="/ubicacion"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-semibold text-texto-normal hover:text-emerald-600"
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
              <div className="pt-2 border-t border-borde space-y-2">
                <Link
                  to="/cliente/citas"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-sm font-semibold text-texto-normal"
                >
                  Mis Citas
                </Link>
                <Link
                  to="/cliente/pagos"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-sm font-semibold text-texto-normal"
                >
                  Mis Pagos y Comprobantes
                </Link>
                <Link
                  to="/cliente/sugerencias"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-sm font-semibold text-texto-normal"
                >
                  Sugerencias
                </Link>
                <Link
                  to="/cliente/perfil"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-sm font-semibold text-texto-normal"
                >
                  Mi Perfil
                </Link>
                <Link
                  to="/seguridad/2fa"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-sm font-semibold text-texto-normal"
                >
                  Seguridad y 2FA
                </Link>
              </div>
            )}

            {user?.rol === 'DOCTOR' && (
              <div className="pt-2 border-t border-borde space-y-2">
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
                  className="block py-2 text-sm font-semibold text-texto-normal"
                >
                  Disponibilidad y Bloqueos
                </Link>
                <Link
                  to="/doctor/comentarios"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-sm font-semibold text-texto-normal"
                >
                  Opiniones de Pacientes
                </Link>
                <Link
                  to="/doctor/perfil"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-sm font-semibold text-texto-normal"
                >
                  Mi Perfil
                </Link>
              </div>
            )}

            {user?.rol === 'ADMIN' && (
              <div className="pt-2 border-t border-borde space-y-1">
                <span className="block px-2 text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  Panel Administrador
                </span>
                <Link
                  to="/admin/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 py-1.5 px-2 text-xs font-semibold text-texto-fuerte hover:text-amber-600"
                >
                  <Shield className="w-3.5 h-3.5 text-amber-600" />
                  <span>Dashboard Principal</span>
                </Link>
              </div>
            )}

            {user ? (
              <div className="pt-3 border-t border-borde">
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
              <div className="pt-3 border-t border-borde flex flex-col gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 font-semibold text-texto-normal bg-superficie-elevada rounded-xl"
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
