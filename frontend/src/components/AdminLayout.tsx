import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  Calendar,
  TrendingUp,
  DollarSign,
  MessageSquarePlus,
  Newspaper,
  RotateCcw,
  FileText,
  Settings,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Shield,
} from 'lucide-react';

export interface AdminNavItem {
  name: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { name: 'Resumen', path: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Usuarios y Roles', path: '/admin/usuarios', icon: Users },
  { name: 'Doctores', path: '/admin/doctores', icon: Stethoscope },
  { name: 'Citas', path: '/admin/citas', icon: Calendar },
  { name: 'Analíticas', path: '/admin/analytics', icon: TrendingUp },
  { name: 'Ganancias', path: '/admin/ganancias', icon: DollarSign },
  { name: 'Sugerencias', path: '/admin/sugerencias', icon: MessageSquarePlus },
  { name: 'Noticias y Banners', path: '/admin/noticias', icon: Newspaper },
  { name: 'Cambios Temporales', path: '/admin/cambios-temporales', icon: RotateCcw },
  { name: 'Auditoría', path: '/admin/auditoria', icon: FileText },
  { name: 'Ajustes', path: '/admin/ajustes', icon: Settings },
];

interface AdminLayoutProps {
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const { user } = useAuth();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('admin_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // Guardar preferencia de colapso
  const handleToggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('admin_sidebar_collapsed', String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Cerrar drawer con tecla Esc
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileDrawerOpen(false);
      }
    };
    if (mobileDrawerOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileDrawerOpen]);

  // Si no es ADMIN, solo renderiza los hijos o nada
  if (user && user.rol !== 'ADMIN') {
    return <>{children}</>;
  }

  const currentItem = ADMIN_NAV_ITEMS.find((item) => item.path === location.pathname);

  return (
    <div className="flex-1 flex flex-col md:flex-row min-h-[calc(100vh-5rem)] w-full bg-transparent transition-colors duration-200">
      {/* Sub-barra superior en móvil con trigger para Drawer */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-primary-500/20 dark:border-primary-500/30 shadow-xs">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-amber-500/10 dark:bg-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400">
            <Shield className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block leading-tight">
              Panel Admin
            </span>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
              {currentItem?.name || 'Administración'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          aria-label="Abrir menú de administración"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors shadow-2xs"
        >
          <Menu className="w-4 h-4 text-amber-500" />
          <span>Opciones</span>
        </button>
      </div>

      {/* Drawer móvil (Backdrop + Panel Offcanvas) */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex" role="dialog" aria-modal="true" aria-label="Navegación Admin Móvil">
          {/* Backdrop con desenfoque suave */}
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in-50"
            onClick={() => setMobileDrawerOpen(false)}
            aria-hidden="true"
          />

          {/* Panel Drawer */}
          <div className="relative w-72 max-w-[85vw] bg-white/95 dark:bg-slate-900/95 backdrop-blur-md h-full shadow-2xl flex flex-col border-r border-primary-500/20 dark:border-primary-500/30 z-10 animate-in slide-in-from-left duration-200">
            {/* Header del drawer */}
            <div className="flex items-center justify-between p-4 border-b border-primary-500/20 dark:border-primary-500/30 bg-white/40 dark:bg-slate-900/40">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-600 flex items-center justify-center text-white shadow-xs">
                  <Shield className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                    Gestión Clínica
                  </h2>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                    Panel del Administrador
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Cerrar menú de administración"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Lista de enlaces en el drawer móvil */}
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {ADMIN_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileDrawerOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 ${
                      isActive
                        ? 'bg-primary-50 dark:bg-primary-950/70 text-primary-700 dark:text-primary-300 border-l-4 border-primary-600 shadow-2xs font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60 border-l-4 border-transparent'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-primary-600 dark:text-primary-400' : 'text-slate-400 dark:text-slate-500'}`} />
                    <span className="truncate">{item.name}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Footer del drawer */}
            <div className="p-3 border-t border-primary-500/20 dark:border-primary-500/30 text-center">
              <span className="text-[11px] text-slate-400 dark:text-slate-500">
                Clínica Salud (UNSCH) &copy; 2026
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Barra Lateral Izquierda Desktop (Colapsable con fondo translúcido y borde sutil) */}
      <aside
        aria-label="Barra lateral de administración"
        className={`hidden md:flex flex-col border-r border-primary-500/20 dark:border-primary-500/30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md transition-all duration-300 shrink-0 select-none ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        {/* Encabezado de la barra lateral con botón para colapsar/expandir */}
        <div
          className={`h-14 flex items-center px-3.5 border-b border-slate-200 dark:border-slate-800 ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          {!collapsed && (
            <div className="flex items-center gap-2 overflow-hidden">
              <div className="w-7 h-7 rounded-lg bg-amber-500/10 dark:bg-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
                <Shield className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 truncate">
                Administración
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={handleToggleCollapse}
            aria-label={collapsed ? 'Expandir barra lateral' : 'Colapsar barra lateral'}
            title={collapsed ? 'Expandir barra lateral' : 'Colapsar barra lateral'}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Lista de navegación de los 11 ítems */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                title={collapsed ? item.name : undefined}
                className={`flex items-center gap-3 rounded-xl transition-all duration-150 ${
                  collapsed
                    ? 'justify-center p-2.5'
                    : 'px-3 py-2.5 text-xs'
                } ${
                  isActive
                    ? 'bg-primary-50 dark:bg-primary-950/70 text-primary-700 dark:text-primary-300 font-bold border-l-4 border-primary-600 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60 font-medium border-l-4 border-transparent'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-primary-600 dark:text-primary-400' : 'text-slate-400 dark:text-slate-500'
                  }`}
                />
                {!collapsed && <span className="truncate">{item.name}</span>}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Contenido Principal */}
      <div className="flex-1 min-w-0 overflow-y-auto">
        {children}
      </div>
    </div>
  );
};
