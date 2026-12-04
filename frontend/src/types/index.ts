export type Rol = 'ADMIN' | 'DOCTOR' | 'CLIENTE';

export type EstadoCita = 'PENDIENTE' | 'CONFIRMADA' | 'CANCELADA' | 'ATENDIDA';

export type EstadoPago = 'PENDIENTE' | 'PAGADO' | 'GRATIS' | 'REEMBOLSADO';

export type TipoNotificacion = 'CITA' | 'DOCTOR' | 'OFERTA' | 'SISTEMA';

export type CategoriaSugerencia = 'PAGINA' | 'TRATO_MEDICO';

export type TipoNoticia = 'PROMO' | 'OFERTA' | 'INFO' | 'DOCTORES' | 'CAMPANA' | 'NOVEDAD';

export interface User {
  id: string;
  nombre: string;
  email: string;
  telefono?: string;
  rol: Rol;
  activo: boolean;
  avatarKey?: string;
  avatarUrl?: string;
  twoFactorEnabled?: boolean;
  permanentlyLocked?: boolean;
  lockedUntil?: string | null;
  failedAttempts?: number;
  lockStage?: number;
  consultasGratis?: number;
  esDemo?: boolean;
  emailVerificadoEn?: string | null;
  asistenteActivo?: boolean;
  asistenteCupoDiario?: number;
  asistenteVenceEn?: string | null;
  creadoEn: string;
}

export interface Especialidad {
  id: string;
  nombre: string;
  descripcion?: string;
  precioConsulta?: string;
  _count?: {
    doctores: number;
  };
}

export interface Horario {
  id: string;
  doctorId: string;
  diaSemana: number; // 1=Lunes..7=Domingo
  horaInicio: string;
  horaFin: string;
}

export interface BloqueoHorario {
  id: string;
  doctorId: string;
  fecha: string;
  motivo?: string;
}

export interface Doctor {
  id: string;
  usuarioId?: string;
  nombre: string;
  biografia?: string;
  activo: boolean;
  especialidadId: string;
  especialidad: Especialidad;
  anosExperiencia?: number;
  universidades?: string;
  formacion?: string;
  idiomas?: string[];
  horarios?: Horario[];
  bloqueos?: BloqueoHorario[];
  usuario?: User;
}

export interface Cita {
  id: string;
  pacienteId: string;
  doctorId: string;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  estado: EstadoCita;
  comentarioDoctor?: string;
  comentarioEn?: string;
  monto?: string | number;
  estadoPago?: EstadoPago;
  pago?: Pago;
  creadoEn: string;
  doctor: Doctor;
  paciente?: User;
}

export interface SlotDisponibilidad {
  horaInicio: string;
  horaFin: string;
  disponible: boolean;
}

export interface DisponibilidadResponse {
  doctorId: string;
  fecha: string;
  diaSemana: number;
  slots: SlotDisponibilidad[];
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
  requires2FA?: boolean;
  challengeToken?: string;
}

export interface Notificacion {
  id: string;
  usuarioId: string;
  tipo: TipoNotificacion;
  titulo: string;
  mensaje: string;
  enlace?: string;
  leida: boolean;
  creadoEn: string;
}

export interface Sugerencia {
  id: string;
  usuarioId: string;
  categoria: CategoriaSugerencia;
  doctorId?: string;
  mensaje: string;
  eliminadaEn?: string | null;
  creadoEn: string;
  usuario?: User;
  doctor?: Doctor;
}

export interface Noticia {
  id: string;
  titulo: string;
  subtitulo?: string;
  imagenUrl: string;
  tipo: TipoNoticia;
  ctaTexto?: string;
  ctaEnlace?: string;
  activa: boolean;
  orden: number;
  visibleDesde?: string | null;
  visibleHasta?: string | null;
  eliminadaEn?: string | null;
  creadoEn: string;
}

export interface CambioTemporal {
  id: string;
  tipo: string;
  entidad: string;
  entidadId: string;
  estadoPrevio: any;
  estadoNuevo: any;
  descripcion: string;
  adminId: string;
  creadoEn: string;
  expiraEn: string;
  revertidoEn?: string | null;
}

export interface AuditLogItem {
  id: string;
  actorId?: string;
  accion: string;
  entidad?: string;
  entidadId?: string;
  detalle?: any;
  ip?: string;
  creadoEn: string;
}

export interface MetricasAdmin {
  citasHoy: number;
  doctoresActivos: number;
  clientesRegistrados: number;
  totalCitas: number;
  citasPorEstado: { estado: EstadoCita; cantidad: number }[];
  doctoresMasSolicitados: {
    id: string;
    nombre: string;
    especialidad: string;
    totalCitas: number;
  }[];
}

export interface AnalyticsData {
  citasPorDia: { fecha: string; cantidad: number }[];
  citasPorEstado: { estado: EstadoCita; cantidad: number }[];
  especialidadesMasSolicitadas: { nombre: string; cantidad: number }[];
  especialidadesMenosSolicitadas: { nombre: string; cantidad: number }[];
  horariosFrecuentes: { hora: string; cantidad: number }[];
  doctoresTop: { id: string; nombre: string; especialidad: string; totalCitas: number }[];
  nuevosPacientesPorSemana: { semana: string; cantidad: number }[];
  kpis: {
    citasHoy: number;
    doctoresActivos: number;
    pacientesRegistrados: number;
    gananciasMes?: number;
  };
}

export interface Pago {
  id: string;
  citaId: string;
  pacienteId: string;
  monto: string | number;
  metodo: string;
  estado: EstadoPago;
  creadoEn: string;
  reembolsadoEn?: string | null;
  cita?: Cita;
}

export interface MisPagosResponse {
  citasPendientes: Cita[];
  citasPagadas: Cita[];
  citasGratis: Cita[];
  citasReembolsadas: Cita[];
  totalPendiente: string;
  consultasGratis: number;
}

export interface Comprobante {
  id: string;
  citaId: string;
  pacienteId: string;
  monto: string | number;
  metodo: string;
  estado: EstadoPago;
  creadoEn: string;
  cita: Cita;
}

export interface GananciasData {
  serie: { periodo: string; total: string }[];
  totalPeriodo: string;
  comparacionAnterior: number;
  desglosePorEspecialidad: { nombre: string; total: string }[];
  desglosePorDoctor: { nombre: string; total: string }[];
  ticketPromedio: string;
}

export interface EventoSalud {
  id: string;
  titulo: string;
  descripcion: string;
  fecha: string;
  categoria: string;
  color?: string | null;
  esCampanaGratuita: boolean;
  creadoEn: string;
}

export interface PublicoResumen {
  doctores: number;
  especialidades: number;
  pacientes: number;
  citas: number;
}
