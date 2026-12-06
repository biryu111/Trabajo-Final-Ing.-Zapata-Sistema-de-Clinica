import React, { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import { AnalyticsData } from '../../types';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  TrendingUp,
  Calendar,
  Users,
  Stethoscope,
  Clock,
  Filter,
  RefreshCw,
  PieChart as PieIcon,
  BarChart2,
  Bot,
} from 'lucide-react';

const DONUT_COLORS = [
  'var(--color-primary-500, #10b981)',
  'var(--color-secondary-500, #14b8a6)',
  'var(--color-accent-500, #0284c7)',
  '#f59e0b',
];

export const AdminAnalyticsPage: React.FC = () => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [loading, setLoading] = useState(true);
  const [usoAi, setUsoAi] = useState<{
    totalMensajesHoy: number;
    topeGlobalDiario: number;
    totalTokensEntrada: number;
    totalTokensSalida: number;
  } | null>(null);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const [res, aiRes] = await Promise.all([
        adminApi.getAnalytics({
          desde: desde || undefined,
          hasta: hasta || undefined,
        }),
        adminApi.getUsoAsistente().catch(() => null),
      ]);
      setData(res);
      if (aiRes) setUsoAi(aiRes);
    } catch (err) {
      console.error('Error al cargar analíticas:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, [desde, hasta]);

  if (loading && !data) {
    return (
      <div className="p-16 text-center text-sm text-texto-suave">
        <RefreshCw className="w-8 h-8 animate-spin mx-auto text-primary-600 dark:text-primary-400 mb-3" />
        Generando métricas y analíticas en tiempo real...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-texto-fuerte flex items-center gap-2">
            <TrendingUp className="w-7 h-7 text-primary-600 dark:text-primary-400" />
            Dashboard Analítico de la Clínica
          </h1>
          <p className="text-sm text-texto-suave mt-1">
            Métricas de atención, demanda de especialidades, histogramas de horarios y tendencias de pacientes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="flex items-center gap-1.5 surface-card rounded-xl px-3 py-1.5 shadow-sm">
            <Filter className="w-3.5 h-3.5 text-texto-suave" />
            <input
              type="date"
              value={desde}
              onChange={(e) => setDesde(e.target.value)}
              className="bg-transparent text-texto-normal outline-none"
            />
            <span className="text-texto-suave">—</span>
            <input
              type="date"
              value={hasta}
              onChange={(e) => setHasta(e.target.value)}
              className="bg-transparent text-texto-normal outline-none"
            />
          </div>

          <button
            onClick={loadAnalytics}
            className="p-2 rounded-xl border border-borde bg-superficie text-texto-normal hover:bg-superficie-elevada transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tarjetas KPI */}
      {data && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-3xl surface-card shadow-sm flex items-center gap-4">
            <div className="p-3.5 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-texto-suave uppercase">Citas Hoy</p>
              <h3 className="text-2xl font-black text-texto-fuerte mt-0.5">
                {data.kpis.citasHoy}
              </h3>
            </div>
          </div>

          <div className="p-5 rounded-3xl surface-card shadow-sm flex items-center gap-4">
            <div className="p-3.5 rounded-2xl bg-primary-100 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-texto-suave uppercase">Doctores Activos</p>
              <h3 className="text-2xl font-black text-texto-fuerte mt-0.5">
                {data.kpis.doctoresActivos}
              </h3>
            </div>
          </div>

          <div className="p-5 rounded-3xl surface-card shadow-sm flex items-center gap-4">
            <div className="p-3.5 rounded-2xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-texto-suave uppercase">Pacientes Registrados</p>
              <h3 className="text-2xl font-black text-texto-fuerte mt-0.5">
                {data.kpis.pacientesRegistrados}
              </h3>
            </div>
          </div>

          <div className="p-5 rounded-3xl surface-card shadow-sm flex items-center gap-4">
            <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-texto-suave uppercase">Uso de IA Hoy</p>
              <h3 className="text-lg font-black text-texto-fuerte mt-0.5">
                {usoAi ? `${usoAi.totalMensajesHoy} / ${usoAi.topeGlobalDiario} msg` : '0 msg'}
              </h3>
              <p className="text-[11px] text-texto-suave">
                {usoAi ? `${usoAi.totalTokensEntrada + usoAi.totalTokensSalida} tokens` : 'Sin consumo'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Gráficos Fila 1: Línea (Citas por Día) + Dona (Estado de Citas) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 p-6 rounded-3xl surface-card shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-texto-fuerte flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary-600 dark:text-primary-400" />
              Tendencia de Citas por Día
            </h3>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.citasPorDia || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--borde)" opacity={0.45} />
                <XAxis dataKey="fecha" stroke="var(--texto-suave)" tick={{ fill: 'var(--texto-suave)', fontSize: 11 }} />
                <YAxis allowDecimals={false} stroke="var(--texto-suave)" tick={{ fill: 'var(--texto-suave)', fontSize: 11 }} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--superficie-solida)', borderColor: 'var(--borde)', borderRadius: '0.75rem', color: 'var(--texto-fuerte)', fontSize: '12px' }} itemStyle={{ color: 'var(--texto-normal)' }} />
                <Line
                  type="monotone"
                  dataKey="cantidad"
                  name="Citas"
                  stroke="var(--color-primary-600, #0284c7)"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 p-6 rounded-3xl surface-card shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-texto-fuerte flex items-center gap-2">
            <PieIcon className="w-4 h-4 text-primary-600 dark:text-primary-400" />
            Distribución por Estado
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data?.citasPorEstado || []}
                  dataKey="cantidad"
                  nameKey="estado"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={5}
                >
                  {(data?.citasPorEstado || []).map((_, index) => (
                    <Cell key={`cell-${index}`} fill={DONUT_COLORS[index % DONUT_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: 'var(--superficie-solida)', borderColor: 'var(--borde)', borderRadius: '0.75rem', color: 'var(--texto-fuerte)', fontSize: '12px' }} itemStyle={{ color: 'var(--texto-normal)' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', color: 'var(--texto-normal)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Gráficos Fila 2: Especialidades más y menos solicitadas (Barras) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-3xl surface-card shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-texto-fuerte flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-primary-600 dark:text-primary-400" />
            Top 5 Especialidades Más Solicitadas
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={data?.especialidadesMasSolicitadas || []}
                margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--borde)" opacity={0.45} />
                <XAxis type="number" allowDecimals={false} stroke="var(--texto-suave)" tick={{ fill: 'var(--texto-suave)', fontSize: 11 }} />
                <YAxis dataKey="nombre" type="category" stroke="var(--texto-suave)" tick={{ fill: 'var(--texto-suave)', fontSize: 11 }} width={120} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--superficie-solida)', borderColor: 'var(--borde)', borderRadius: '0.75rem', color: 'var(--texto-fuerte)', fontSize: '12px' }} itemStyle={{ color: 'var(--texto-normal)' }} />
                <Bar dataKey="cantidad" name="Consultas" fill="var(--color-primary-500, #10b981)" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-6 rounded-3xl surface-card shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-texto-fuerte flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            Especialidades Menos Solicitadas (Bottom 5)
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={data?.especialidadesMenosSolicitadas || []}
                margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--borde)" opacity={0.45} />
                <XAxis type="number" allowDecimals={false} stroke="var(--texto-suave)" tick={{ fill: 'var(--texto-suave)', fontSize: 11 }} />
                <YAxis dataKey="nombre" type="category" stroke="var(--texto-suave)" tick={{ fill: 'var(--texto-suave)', fontSize: 11 }} width={120} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--superficie-solida)', borderColor: 'var(--borde)', borderRadius: '0.75rem', color: 'var(--texto-fuerte)', fontSize: '12px' }} itemStyle={{ color: 'var(--texto-normal)' }} />
                <Bar dataKey="cantidad" name="Consultas" fill="#f59e0b" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Gráficos Fila 3: Horarios Más Frecuentes (Histograma 08:00 a 20:00) */}
      <div className="p-6 rounded-3xl surface-card shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-texto-fuerte flex items-center gap-2">
          <Clock className="w-4 h-4 text-primary-600 dark:text-primary-400" />
          Histograma de Horarios Más Frecuentes (08:00 a 20:00)
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data?.horariosFrecuentes || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--borde)" opacity={0.45} />
              <XAxis dataKey="hora" stroke="var(--texto-suave)" tick={{ fill: 'var(--texto-suave)', fontSize: 11 }} />
              <YAxis allowDecimals={false} stroke="var(--texto-suave)" tick={{ fill: 'var(--texto-suave)', fontSize: 11 }} />
              <Tooltip contentStyle={{ backgroundColor: 'var(--superficie-solida)', borderColor: 'var(--borde)', borderRadius: '0.75rem', color: 'var(--texto-fuerte)', fontSize: '12px' }} itemStyle={{ color: 'var(--texto-normal)' }} />
              <Bar dataKey="cantidad" name="Citas por Hora" fill="var(--color-secondary-600, #6366f1)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Fila 4: Doctores Top 10 + Nuevos Pacientes por Semana */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-3xl surface-card shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-texto-fuerte flex items-center gap-2">
            <Stethoscope className="w-4 h-4 text-primary-600 dark:text-primary-400" />
            Top Doctores Más Solicitados
          </h3>
          <div className="divide-y divide-borde">
            {(data?.doctoresTop || []).length === 0 ? (
              <p className="text-xs text-texto-suave py-4">No hay datos de citas registrados aún.</p>
            ) : (
              (data?.doctoresTop || []).map((doc, idx) => (
                <div key={doc.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-superficie-elevada border border-borde flex items-center justify-center font-bold text-texto-fuerte">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="font-bold text-texto-fuerte">{doc.nombre}</p>
                      <p className="text-[11px] text-texto-suave">{doc.especialidad}</p>
                    </div>
                  </div>
                  <span className="font-extrabold text-primary-600 dark:text-primary-400">
                    {doc.totalCitas} citas
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="p-6 rounded-3xl surface-card shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-texto-fuerte flex items-center gap-2">
            <Users className="w-4 h-4 text-primary-600 dark:text-primary-400" />
            Nuevos Pacientes Registrados por Semana
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.nuevosPacientesPorSemana || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--borde)" opacity={0.45} />
                <XAxis dataKey="semana" stroke="var(--texto-suave)" tick={{ fill: 'var(--texto-suave)', fontSize: 11 }} />
                <YAxis allowDecimals={false} stroke="var(--texto-suave)" tick={{ fill: 'var(--texto-suave)', fontSize: 11 }} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--superficie-solida)', borderColor: 'var(--borde)', borderRadius: '0.75rem', color: 'var(--texto-fuerte)', fontSize: '12px' }} itemStyle={{ color: 'var(--texto-normal)' }} />
                <Line
                  type="monotone"
                  dataKey="cantidad"
                  name="Nuevos Pacientes"
                  stroke="#ec4899"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
