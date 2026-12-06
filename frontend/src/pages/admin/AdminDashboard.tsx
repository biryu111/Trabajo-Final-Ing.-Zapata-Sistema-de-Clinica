import React, { useEffect, useState } from 'react';
import { adminApi } from '../../services/api';
import { MetricasAdmin } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Calendar,
  Users,
  Stethoscope,
  Activity,
  Shield,
  ArrowUpRight,
  UserCheck,
} from 'lucide-react';

const COLORS = [
  'var(--color-primary-500, #2ECC71)',
  'var(--color-secondary-500, #14B8A6)',
  'var(--color-accent-400, #FB7185)',
  '#FACC15',
];

export const AdminDashboard: React.FC = () => {
  const { showToast } = useAuth();
  const [metricas, setMetricas] = useState<MetricasAdmin | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .getMetricas()
      .then((data) => setMetricas(data))
      .catch(() => showToast('Error al cargar métricas del sistema', 'error'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-superficie-elevada rounded-3xl animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  const tooltipStyle = {
    backgroundColor: 'var(--superficie-solida)',
    borderColor: 'var(--borde)',
    borderRadius: '0.75rem',
    color: 'var(--texto-fuerte)',
    fontSize: '12px',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-borde pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full alerta-aviso text-xs font-bold mb-2">
            <Shield className="w-3.5 h-3.5" />
            PANEL ADMINISTRATIVO
          </div>
          <h1 data-testid="admin-dashboard-title" className="text-3xl font-extrabold text-texto-fuerte tracking-tight">Dashboard General</h1>
          <p className="text-xs text-texto-suave">Métricas globales de atención médica y demanda de pacientes</p>
        </div>

        <div className="flex gap-3">
          <Link
            to="/admin/doctores"
            className="px-4 py-2 rounded-xl bg-superficie-elevada border border-borde text-texto-fuerte font-bold text-xs hover:border-primary-500 transition-colors flex items-center gap-1.5"
          >
            Gestión Doctores <ArrowUpRight className="w-4 h-4" />
          </Link>
          <Link
            to="/admin/citas"
            className="px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-sobre-primario font-bold text-xs transition-colors flex items-center gap-1.5"
          >
            Gestión Citas <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Tarjetas de Métricas con Stagger */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: { staggerChildren: 0.08 },
          },
        }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 15 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
          }}
          className="surface-card p-6 rounded-3xl shadow-md flex items-center gap-4"
        >
          <div className="w-14 h-14 rounded-2xl bg-primary-500/15 text-primary-600 dark:text-primary-400 flex items-center justify-center font-bold">
            <Calendar className="w-7 h-7" />
          </div>
          <div>
            <span className="text-2xl font-black text-texto-fuerte block">{metricas?.citasHoy || 0}</span>
            <span className="text-xs font-semibold text-texto-suave">Citas Programadas Hoy</span>
          </div>
        </motion.div>

        <motion.div
          variants={{
            hidden: { opacity: 0, y: 15 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
          }}
          className="surface-card p-6 rounded-3xl shadow-md flex items-center gap-4"
        >
          <div className="w-14 h-14 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
            <Stethoscope className="w-7 h-7" />
          </div>
          <div>
            <span className="text-2xl font-black text-texto-fuerte block">{metricas?.doctoresActivos || 0}</span>
            <span className="text-xs font-semibold text-texto-suave">Doctores Activos</span>
          </div>
        </motion.div>

        <motion.div
          variants={{
            hidden: { opacity: 0, y: 15 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
          }}
          className="surface-card p-6 rounded-3xl shadow-md flex items-center gap-4"
        >
          <div className="w-14 h-14 rounded-2xl bg-pink-500/15 text-pink-600 dark:text-pink-400 flex items-center justify-center font-bold">
            <Users className="w-7 h-7" />
          </div>
          <div>
            <span className="text-2xl font-black text-texto-fuerte block">{metricas?.clientesRegistrados || 0}</span>
            <span className="text-xs font-semibold text-texto-suave">Pacientes Registrados</span>
          </div>
        </motion.div>

        <motion.div
          variants={{
            hidden: { opacity: 0, y: 15 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
          }}
          className="surface-card p-6 rounded-3xl shadow-md flex items-center gap-4"
        >
          <div className="w-14 h-14 rounded-2xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
            <Activity className="w-7 h-7" />
          </div>
          <div>
            <span className="text-2xl font-black text-texto-fuerte block">{metricas?.totalCitas || 0}</span>
            <span className="text-xs font-semibold text-texto-suave">Total Histórico Citas</span>
          </div>
        </motion.div>
      </motion.div>

      {/* Gráficos Recharts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Gráfico 1: Doctores más solicitados */}
        <div className="surface-card p-6 rounded-3xl shadow-md space-y-4">
          <h3 className="font-extrabold text-texto-fuerte text-base flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-primary-600 dark:text-primary-400" /> Doctores Más Solicitados
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metricas?.doctoresMasSolicitados || []}>
                <XAxis dataKey="nombre" stroke="var(--texto-suave)" tick={{ fill: 'var(--texto-suave)', fontSize: 11 }} />
                <YAxis stroke="var(--texto-suave)" tick={{ fill: 'var(--texto-suave)', fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: 'var(--texto-normal)' }} labelStyle={{ color: 'var(--texto-fuerte)', fontWeight: 700 }} />
                <Bar dataKey="totalCitas" fill="var(--color-primary-600, #16A34A)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico 2: Citas por Estado */}
        <div className="surface-card p-6 rounded-3xl shadow-md space-y-4">
          <h3 className="font-extrabold text-texto-fuerte text-base flex items-center gap-2">
            <Activity className="w-5 h-5 text-amber-500" /> Distribución de Citas por Estado
          </h3>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={metricas?.citasPorEstado || []}
                  dataKey="cantidad"
                  nameKey="estado"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={{ fill: 'var(--texto-normal)', fontSize: 11 }}
                >
                  {(metricas?.citasPorEstado || []).map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: 'var(--texto-normal)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
