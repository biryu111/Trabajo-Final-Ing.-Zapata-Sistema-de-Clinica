import React, { useState } from 'react';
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
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { NotificationBell } from './NotificationBell';
import { getAvatarDisplay } from '../utils/avatar.util';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const avatarDisplay = getAvatarDisplay(user?.avatarKey, user?.avatarUrl, user?.nombre);

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-100 dark:border-slate-800 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          {/* Logo y Marca */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-primary-500 via-secondary-500 to-amber-400 p-0.5 shadow-md shadow-primary-500/20 group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-white dark:bg-slate-900 rounded-[14px] flex items-center justify-center">
                <Activity className="w-6 h-6 text-primary-600 dark:text-primary-400" />
              </div>
            </div>
            <div>
              <span className="font-display font-extrabold text-xl tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
                Clínica <span className="text-primary-600 dark:text-primary-400">Salud</span>
                <span className="inline-block w-2 h-2 rounded-full bg-amber-400"></span>
              </span>
              <p className="text-[11px] font-medium text-slate-400 -mt-1 tracking-wider uppercase">
                & Bienestar Integral
              </p>
            </div>
          </Link>

          {/* Navegación Desktop */}
          <nav className="hidden md:flex items-center gap-5">
            <Link
              to="/"
              className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors py-2 px-1"
            >
              Inicio
            </Link>

            {/* Menú Paciente */}
            {user?.rol === 'CLIENTE' && (
              <>
                <Link
                  to="/cliente/dashboard"
                  className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors py-2 px-1 flex items-center gap-1.5"
                >
                  <Activity className="w-4 h-4 text-primary-500" />
                  Reservar Cita
                </Link>
                <Link
                  to="/cliente/citas"
                  className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors py-2 px-1 flex items-center gap-1.5"
                >
                  <Calendar className="w-4 h-4 text-secondary-500" />
                  Mis Citas
                </Link>
                <Link
                  to="/cliente/sugerencias"
                  className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors py-2 px-1 flex items-center gap-1.5"
                >
                  <MessageSquarePlus className="w-4 h-4 text-amber-500" />
                  Sugerencias
                </Link>
                <Link
                  to="/cliente/pagos"
                  className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors py-2 px-1 flex items-center gap-1.5"
                >
                  <CreditCard className="w-4 h-4 text-emerald-500" />
                  Mis Pagos
                </Link>
              </>
            )}

            {/* Menú Portal Médico (DOCTOR) */}
            {user?.rol === 'DOCTOR' && (
              <>
                <Link
                  to="/doctor/agenda"
                  className="text-sm font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-3 py-1.5 rounded-full flex items-center gap-1.5 hover:bg-blue-100 transition-colors"
                >
                  <Calendar className="w-4 h-4 text-blue-600" />
                  Mi Agenda
                </Link>
                <Link
                  to="/doctor/disponibilidad"
                  className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 transition-colors py-2 px-1 flex items-center gap-1.5"
                >
                  <Clock className="w-4 h-4 text-slate-400" />
                  Disponibilidad
                </Link>
                <Link
                  to="/doctor/comentarios"
                  className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 transition-colors py-2 px-1 flex items-center gap-1.5"
                >
                  Opiniones
                </Link>
              </>
            )}

            {/* Menú Administrador */}
            {user?.rol === 'ADMIN' && (
              <div className="flex items-center gap-2">
                <Link
                  to="/admin/dashboard"
                  className="text-sm font-semibold bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border border-amber-200/80 dark:border-amber-800 px-3.5 py-1.5 rounded-full flex items-center gap-1.5 hover:bg-amber-100 transition-colors shadow-sm"
                >
                  <Shield className="w-4 h-4 text-amber-600" />
                  Admin
                </Link>
                <Link
                  to="/admin/analytics"
                  title="Analíticas en tiempo real"
                  className="p-2 text-slate-600 hover:text-primary-600 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <TrendingUp className="w-4 h-4" />
                </Link>
                <Link
                  to="/admin/ganancias"
                  title="Panel de Ganancias"
                  className="p-2 text-slate-600 hover:text-emerald-600 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <DollarSign className="w-4 h-4" />
                </Link>
              </div>
            )}

            {/* Usuario Auth / Acciones */}
            {user ? (
              <div className="flex items-center gap-3 pl-3 border-l border-slate-200 dark:border-slate-800">
                {/* Campanita de Notificaciones con Polling 45s */}
                <NotificationBell />

                <Link
                  to="/seguridad/2fa"
                  title="Seguridad y 2FA"
                  className="p-2 text-slate-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-slate-800 rounded-full transition-colors"
                >
                  <KeyRound className="w-4 h-4" />
                </Link>

                <Link
                  to={user.rol === 'DOCTOR' ? '/doctor/perfil' : '/cliente/perfil'}
                  className="flex items-center gap-2.5 bg-slate-100/80 dark:bg-slate-800 hover:bg-primary-50 dark:hover:bg-primary-950/40 border border-slate-200/80 dark:border-slate-700 rounded-full px-3 py-1.5 transition-all text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  <div className="w-6 h-6 rounded-full overflow-hidden flex items-center justify-center flex-shrink-0">
                    {avatarDisplay.type === 'url' ? (
                      <img src={avatarDisplay.src} alt="avatar" className="w-full h-full object-cover" />
                    ) : avatarDisplay.type === 'preset' ? (
                      <span className="text-sm">{avatarDisplay.emoji}</span>
                    ) : (
                      <span className="font-bold text-xs">{avatarDisplay.initials}</span>
                    )}
                  </div>
                  <span className="max-w-[110px] truncate">{user.nombre}</span>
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
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="text-sm font-semibold text-slate-700 dark:text-slate-300 hover:text-primary-600 px-4 py-2 rounded-xl transition-colors"
                >
                  Iniciar Sesión
                </Link>
                <Link
                  to="/registro"
                  className="text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 px-5 py-2.5 rounded-xl shadow-md shadow-primary-500/25 transition-all flex items-center gap-2"
                >
                  <HeartHandshake className="w-4 h-4 text-amber-300" />
                  Agendar Cita
                </Link>
              </div>
            )}
          </nav>

          {/* Botón Menú Mobile */}
          <div className="flex items-center gap-2 md:hidden">
            {user && <NotificationBell />}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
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
            className="md:hidden bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 px-4 pt-2 pb-6 space-y-3"
          >
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2.5 text-base font-semibold text-slate-700 dark:text-slate-300 hover:text-primary-600"
            >
              Inicio
            </Link>

            {user?.rol === 'CLIENTE' && (
              <>
                <Link
                  to="/cliente/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2.5 text-base font-semibold text-slate-700 dark:text-slate-300"
                >
                  Reservar Cita
                </Link>
                <Link
                  to="/cliente/citas"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2.5 text-base font-semibold text-slate-700 dark:text-slate-300"
                >
                  Mis Citas
                </Link>
                <Link
                  to="/cliente/sugerencias"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2.5 text-base font-semibold text-slate-700 dark:text-slate-300"
                >
                  Buzón de Sugerencias
                </Link>
                <Link
                  to="/cliente/pagos"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2.5 text-base font-semibold text-slate-700 dark:text-slate-300"
                >
                  Mis Pagos y Ofertas
                </Link>
                <Link
                  to="/cliente/notificaciones"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2.5 text-base font-semibold text-slate-700 dark:text-slate-300"
                >
                  Notificaciones
                </Link>
                <Link
                  to="/cliente/perfil"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2.5 text-base font-semibold text-slate-700 dark:text-slate-300"
                >
                  Mi Perfil
                </Link>
              </>
            )}

            {user?.rol === 'DOCTOR' && (
              <>
                <Link
                  to="/doctor/agenda"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2.5 text-base font-semibold text-blue-600"
                >
                  Mi Agenda Médica
                </Link>
                <Link
                  to="/doctor/disponibilidad"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2.5 text-base font-semibold text-slate-700 dark:text-slate-300"
                >
                  Disponibilidad y Bloqueos
                </Link>
                <Link
                  to="/doctor/comentarios"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2.5 text-base font-semibold text-slate-700 dark:text-slate-300"
                >
                  Opiniones de Pacientes
                </Link>
                <Link
                  to="/doctor/perfil"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2.5 text-base font-semibold text-slate-700 dark:text-slate-300"
                >
                  Mi Perfil Profesional
                </Link>
              </>
            )}

            {user?.rol === 'ADMIN' && (
              <>
                <Link
                  to="/admin/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2.5 text-base font-semibold text-amber-700"
                >
                  Panel Administrador
                </Link>
                <Link
                  to="/admin/analytics"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2.5 text-base font-semibold text-slate-700 dark:text-slate-300"
                >
                  Analíticas
                </Link>
                <Link
                  to="/admin/ganancias"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2.5 text-base font-semibold text-slate-700 dark:text-slate-300"
                >
                  Ganancias y Finanzas
                </Link>
                <Link
                  to="/admin/usuarios"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2.5 text-base font-semibold text-slate-700 dark:text-slate-300"
                >
                  Usuarios y Roles
                </Link>
                <Link
                  to="/admin/noticias"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2.5 text-base font-semibold text-slate-700 dark:text-slate-300"
                >
                  Noticias y Banners
                </Link>
                <Link
                  to="/admin/sugerencias"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2.5 text-base font-semibold text-slate-700 dark:text-slate-300"
                >
                  Moderación de Sugerencias
                </Link>
                <Link
                  to="/admin/cambios-temporales"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2.5 text-base font-semibold text-slate-700 dark:text-slate-300"
                >
                  Cambios Temporales (Deshacer)
                </Link>
                <Link
                  to="/admin/auditoria"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2.5 text-base font-semibold text-slate-700 dark:text-slate-300"
                >
                  Registro de Auditoría
                </Link>
                <Link
                  to="/admin/ajustes"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2.5 text-base font-semibold text-slate-700 dark:text-slate-300"
                >
                  Ajustes y Mantenimiento
                </Link>
              </>
            )}

            {user ? (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full text-left py-2.5 text-base font-semibold text-rose-600"
              >
                Cerrar Sesión
              </button>
            ) : (
              <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 font-semibold text-slate-700 bg-slate-100 rounded-xl"
                >
                  Iniciar Sesión
                </Link>
                <Link
                  to="/registro"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 font-semibold text-white bg-primary-600 rounded-xl"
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
