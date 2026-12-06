import React, { useEffect, useState } from 'react';
import {
  TrendingUp,
  DollarSign,
  Calendar,
  Filter,
  BarChart3,
  PieChart as PieIcon,
  Users,
  Award,
  RefreshCw,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { adminApi } from '../../services/api';
import { GananciasData } from '../../types';

const COLORS = [
  'var(--color-primary-500, #10B981)',
  'var(--color-secondary-500, #06B6D4)',
  'var(--color-accent-500, #6366F1)',
  'var(--color-primary-700, #047857)',
  '#F59E0B',
  '#8B5CF6',
  '#3B82F6',
  'var(--color-secondary-600, #14B8A6)',
];

export const AdminGananciasPage: React.FC = () => {
  const [data, setData] = useState<GananciasData | null>(null);
  const [loading, setLoading] = useState(true);
  const [agrupar, setAgrupar] = useState<'dia' | 'semana' | 'mes' | 'anio'>('mes');
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');

  const fetchGanancias = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getGanancias({
        agrupar,
        desde: desde || undefined,
        hasta: hasta || undefined,
      });
      setData(res);
    } catch (err: any) {
      console.error('Error fetching ganancias:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGanancias();
  }, [agrupar]);

  const handleApplyFilter = (e: React.FormEvent) => {
    e.preventDefault();
    fetchGanancias();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-texto-fuerte tracking-tight flex items-center gap-3">
            <DollarSign className="w-8 h-8 text-primary-600 dark:text-primary-400" />
            Panel de Ganancias
          </h1>
          <p className="text-texto-suave mt-1">
            Análisis financiero y métricas de facturación por servicios médicos.
          </p>
          <span className="inline-block mt-2 px-3 py-1 bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-xs font-semibold rounded-full border border-amber-300 dark:border-amber-800">
            Ganancias ficticias de demostración
          </span>
        </div>

        <button
          onClick={fetchGanancias}
          className="self-start sm:self-auto px-4 py-2 border border-borde bg-superficie hover:bg-superficie-elevada text-texto-normal rounded-2xl text-xs font-semibold flex items-center gap-2 transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Actualizar
        </button>
      </div>

      {/* Filtros de periodo y rango */}
      <div className="surface-card rounded-3xl p-6 shadow-sm">
        <form onSubmit={handleApplyFilter} className="flex flex-wrap items-end gap-4">
          <div>
            <label className="block text-xs font-bold text-texto-suave mb-1.5">
              Agrupar por
            </label>
            <div className="flex bg-superficie-elevada border border-borde p-1 rounded-2xl">
              {(['dia', 'semana', 'mes', 'anio'] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setAgrupar(opt)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-xl capitalize transition ${
                    agrupar === opt
                      ? 'bg-primary-600 text-sobre-primario shadow-sm'
                      : 'text-texto-suave hover:text-texto-fuerte'
                  }`}
                >
                  {opt === 'anio' ? 'Año' : opt === 'dia' ? 'Día' : opt}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-texto-suave mb-1.5">
              Desde
            </label>
            <input
              type="date"
              value={desde}
              onChange={(e) => setDesde(e.target.value)}
              className="px-3 py-2 border border-borde rounded-xl text-xs font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-texto-suave mb-1.5">
              Hasta
            </label>
            <input
              type="date"
              value={hasta}
              onChange={(e) => setHasta(e.target.value)}
              className="px-3 py-2 border border-borde rounded-xl text-xs font-medium"
            />
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-sobre-primario text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5"
          >
            <Filter className="w-3.5 h-3.5" />
            Filtrar
          </button>
        </form>
      </div>

      {loading && !data ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500" />
        </div>
      ) : (
        <>
          {/* Tarjetas KPI */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="surface-card rounded-3xl p-6 shadow-sm">
              <p className="text-xs font-semibold text-texto-suave">Total en el Periodo</p>
              <h2 className="text-3xl font-black text-texto-fuerte mt-1">
                S/ {Number(data?.totalPeriodo || 0).toFixed(2)}
              </h2>
              <div className="flex items-center gap-1 mt-2 text-xs font-bold">
                {Number(data?.comparacionAnterior || 0) >= 0 ? (
                  <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                    <TrendingUp className="w-3.5 h-3.5" />
                    +{data?.comparacionAnterior}% vs anterior
                  </span>
                ) : (
                  <span className="text-rose-600 dark:text-rose-400 flex items-center gap-0.5">
                    {data?.comparacionAnterior}% vs anterior
                  </span>
                )}
              </div>
            </div>

            <div className="surface-card rounded-3xl p-6 shadow-sm">
              <p className="text-xs font-semibold text-texto-suave">Ticket Promedio</p>
              <h2 className="text-3xl font-black text-texto-fuerte mt-1">
                S/ {Number(data?.ticketPromedio || 0).toFixed(2)}
              </h2>
              <p className="text-xs text-texto-suave mt-2">Por consulta pagada en el periodo</p>
            </div>

            <div className="surface-card rounded-3xl p-6 shadow-sm">
              <p className="text-xs font-semibold text-texto-suave">Especialidades Activas</p>
              <h2 className="text-3xl font-black text-texto-fuerte mt-1">
                {data?.desglosePorEspecialidad?.length || 0}
              </h2>
              <p className="text-xs text-texto-suave mt-2">Con ingresos generados</p>
            </div>
          </div>

          {/* Gráfico Serie Temporal */}
          <div className="surface-card rounded-3xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-texto-fuerte mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              Evolución de Ingresos en el Tiempo
            </h3>
            <div className="h-72 w-full">
              {data?.serie && data.serie.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.serie}>
                    <defs>
                      <linearGradient id="colorIngresos" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-primary-500, #10B981)" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="var(--color-primary-500, #10B981)" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="periodo"
                      stroke="var(--texto-suave)"
                      tick={{ fill: 'var(--texto-suave)', fontSize: 11 }}
                      tickFormatter={(val) => {
                        const d = new Date(val);
                        return isNaN(d.getTime()) ? val : d.toLocaleDateString('es-PE', { month: 'short', day: 'numeric' });
                      }}
                    />
                    <YAxis
                      stroke="var(--texto-suave)"
                      tick={{ fill: 'var(--texto-suave)', fontSize: 11 }}
                      tickFormatter={(val) => `S/ ${val}`}
                    />
                    <Tooltip
                      formatter={(value: any) => [`S/ ${Number(value).toFixed(2)}`, 'Total']}
                      labelFormatter={(label) => `Periodo: ${label}`}
                      contentStyle={{
                        backgroundColor: 'var(--superficie-solida)',
                        borderRadius: '1rem',
                        borderColor: 'var(--borde)',
                        color: 'var(--texto-fuerte)',
                        fontSize: '12px',
                      }}
                      itemStyle={{ color: 'var(--texto-normal)' }}
                    />
                    <Area
                      type="monotone"
                      dataKey="total"
                      stroke="var(--color-primary-500, #10B981)"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#colorIngresos)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                  No hay datos para mostrar en este periodo.
                </div>
              )}
            </div>
          </div>

          {/* Grillas de Desglose: Especialidades y Doctores */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Dona por especialidad */}
            <div className="surface-card rounded-3xl p-6 shadow-sm">
              <h3 className="text-lg font-bold text-texto-fuerte mb-4 flex items-center gap-2">
                <PieIcon className="w-5 h-5 text-secondary-500" />
                Ingresos por Especialidad
              </h3>
              <div className="h-64 w-full">
                {data?.desglosePorEspecialidad && data.desglosePorEspecialidad.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.desglosePorEspecialidad.map((item) => ({
                          name: item.nombre,
                          value: Number(item.total),
                        }))}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {data.desglosePorEspecialidad.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: any) => [`S/ ${Number(value).toFixed(2)}`, 'Ingreso']}
                        contentStyle={{
                          backgroundColor: 'var(--superficie-solida)',
                          borderRadius: '1rem',
                          borderColor: 'var(--borde)',
                          color: 'var(--texto-fuerte)',
                          fontSize: '12px',
                        }}
                        itemStyle={{ color: 'var(--texto-normal)' }}
                      />
                      <Legend wrapperStyle={{ fontSize: '12px', color: 'var(--texto-normal)' }} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-texto-suave text-sm">
                    Sin datos disponibles.
                  </div>
                )}
              </div>
            </div>

            {/* Top Doctores con Mayores Ingresos */}
            <div className="surface-card rounded-3xl p-6 shadow-sm">
              <h3 className="text-lg font-bold text-texto-fuerte mb-4 flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-500" />
                Top Doctores por Facturación
              </h3>
              <div className="divide-y divide-borde">
                {data?.desglosePorDoctor && data.desglosePorDoctor.length > 0 ? (
                  data.desglosePorDoctor.map((doc, idx) => (
                    <div key={idx} className="py-3 flex items-center justify-between text-sm">
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full bg-superficie-elevada border border-borde text-texto-fuerte font-bold text-xs flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <span className="font-semibold text-texto-fuerte">{doc.nombre}</span>
                      </div>
                      <span className="font-black text-texto-fuerte">
                        S/ {Number(doc.total).toFixed(2)}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-center py-8 text-texto-suave text-sm">
                    No se registran datos en el periodo.
                  </p>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
