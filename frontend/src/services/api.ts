import axios from 'axios';
import {
  AuthResponse,
  User,
  Doctor,
  Especialidad,
  Cita,
  Horario,
  BloqueoHorario,
  DisponibilidadResponse,
  MetricasAdmin,
  AnalyticsData,
  Notificacion,
  Sugerencia,
  Noticia,
  CambioTemporal,
  AuditLogItem,
  Rol,
  Pago,
  MisPagosResponse,
  Comprobante,
  GananciasData,
  EventoSalud,
  PublicoResumen,
} from '../types';

const rawApiUrl = (import.meta as any).env?.VITE_API_URL || '/api';
const API_BASE_URL = rawApiUrl.endsWith('/') ? rawApiUrl.slice(0, -1) : rawApiUrl;

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para inyectar token de autorización
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Cola y candado para asegurar una sola renovación de token a la vez
let refreshPromise: Promise<string> | null = null;

const executeTokenRefresh = async (): Promise<string> => {
  const refreshToken = localStorage.getItem('refreshToken');
  if (!refreshToken) {
    throw new Error('No refresh token disponible');
  }

  const res = await axios.post<{ accessToken: string; refreshToken: string }>(
    `${API_BASE_URL}/auth/refresh`,
    { refreshToken }
  );

  localStorage.setItem('accessToken', res.data.accessToken);
  localStorage.setItem('refreshToken', res.data.refreshToken);
  return res.data.accessToken;
};

// Interceptor para manejo de refresco automático de token, 2FA forzado y modo mantenimiento
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // Si el sistema está en mantenimiento y no somos admin en auth
    if (
      error.response?.status === 503 &&
      (error.response?.data?.code === 'MANTENIMIENTO' ||
        error.response?.data?.error?.code === 'MANTENIMIENTO')
    ) {
      if (!window.location.pathname.startsWith('/mantenimiento')) {
        const msg = encodeURIComponent(
          error.response?.data?.message ||
            error.response?.data?.error?.message ||
            'El sistema se encuentra en mantenimiento temporal'
        );
        window.location.href = `/mantenimiento?mensaje=${msg}`;
      }
      return Promise.reject(error);
    }

    // Si el usuario es ADMIN y no tiene 2FA activo, redirige a la configuración obligatoria
    if (
      error.response?.status === 403 &&
      (error.response?.data?.code === 'DOBLE_FACTOR_REQUERIDO' ||
        error.response?.data?.error?.code === 'DOBLE_FACTOR_REQUERIDO')
    ) {
      if (!window.location.pathname.startsWith('/seguridad/2fa')) {
        window.location.href = '/seguridad/2fa?mfaRequired=true';
      }
      return Promise.reject(error);
    }

    const originalRequest = error.config;
    const isAuthRoute =
      originalRequest?.url?.includes('/auth/login') ||
      originalRequest?.url?.includes('/auth/refresh') ||
      originalRequest?.url?.includes('/auth/register') ||
      originalRequest?.url?.includes('/auth/verificar-correo') ||
      originalRequest?.url?.includes('/auth/restablecer-password');

    if (error.response?.status === 401 && !originalRequest._retry && !isAuthRoute) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('refreshToken');

      if (!refreshToken) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        if (
          !window.location.pathname.startsWith('/login') &&
          !window.location.pathname.startsWith('/registro')
        ) {
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }

      try {
        if (!refreshPromise) {
          refreshPromise = executeTokenRefresh().finally(() => {
            refreshPromise = null;
          });
        }

        const newAccessToken = await refreshPromise;
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);
      } catch (refreshErr) {
        // La sesión solo se cierra ante fallo real del refresh (revocación o expiración de 30d/7d)
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        if (
          !window.location.pathname.startsWith('/login') &&
          !window.location.pathname.startsWith('/registro')
        ) {
          window.location.href = '/login';
        }
        return Promise.reject(refreshErr);
      }
    }
    return Promise.reject(error);
  }
);

// Servicio público de estado del sistema
export const systemApi = {
  getEstado: () =>
    api.get<{ mantenimiento: boolean; mensaje?: string }>('/estado').then((res) => res.data),
};

// Autenticación
export const authApi = {
  register: (data: any) => api.post<AuthResponse>('/auth/register', data).then((res) => res.data),
  login: (data: any) => api.post<any>('/auth/login', data).then((res) => res.data),
  verify2Fa: (data: { challengeToken: string; code?: string; recoveryCode?: string }) =>
    api.post<AuthResponse>('/auth/2fa/verify', data).then((res) => res.data),
  setup2Fa: () =>
    api.post<{ secret: string; otpauthUrl: string; qrCode: string }>('/auth/2fa/setup').then((res) => res.data),
  enable2Fa: (code: string) =>
    api.post<{ message: string; recoveryCodes: string[] }>('/auth/2fa/enable', { code }).then((res) => res.data),
  disable2Fa: (password: string, code: string) =>
    api.post<{ message: string }>('/auth/2fa/disable', { password, code }).then((res) => res.data),
  regenerateRecoveryCodes: (password: string, code: string) =>
    api
      .post<{ message: string; recoveryCodes: string[] }>('/auth/2fa/recovery-codes/regenerate', { password, code })
      .then((res) => res.data),
  logout: () => {
    const refreshToken = localStorage.getItem('refreshToken');
    return api.post('/auth/logout', { refreshToken }).then(() => {
      localStorage.clear();
    });
  },
  verificarCorreo: (email: string, codigo: string) =>
    api.post<AuthResponse>('/auth/verificar-correo', { email, codigo }).then((res) => res.data),
  reenviarCodigo: (email: string, turnstileToken?: string) =>
    api.post<{ message: string }>('/auth/reenviar-codigo', { email, turnstileToken }).then((res) => res.data),
  olvidePassword: (email: string, turnstileToken?: string) =>
    api.post<{ message: string }>('/auth/olvide-password', { email, turnstileToken }).then((res) => res.data),
  restablecerPassword: (email: string, codigo: string, nuevaPassword: string) =>
    api
      .post<{ message: string }>('/auth/restablecer-password', { email, codigo, nuevaPassword })
      .then((res) => res.data),
};

// Usuarios y Perfil
export const usersApi = {
  getProfile: () => api.get<User>('/usuarios/perfil').then((res) => res.data),
  updateProfile: (data: {
    nombre?: string;
    telefono?: string;
    currentPassword?: string;
    password?: string;
    avatarKey?: string;
    avatarUrl?: string;
  }) => api.patch<User>('/usuarios/perfil', data).then((res) => res.data),
  uploadAvatar: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api
      .post<{ avatarUrl: string; user: User }>('/usuarios/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((res) => res.data);
  },
};

// Doctores y Especialidades (Público + Admin)
export const doctorsApi = {
  getEspecialidades: () => api.get<Especialidad[]>('/especialidades').then((res) => res.data),
  getDoctores: (especialidadId?: string) =>
    api.get<Doctor[]>('/doctores', { params: { especialidad: especialidadId } }).then((res) => res.data),
  getDoctorById: (id: string) => api.get<Doctor>(`/doctores/${id}`).then((res) => res.data),
  getDisponibilidad: (doctorId: string, fecha: string) =>
    api.get<DisponibilidadResponse>(`/doctores/${doctorId}/disponibilidad`, { params: { fecha } }).then((res) => res.data),

  // Admin
  createEspecialidad: (data: any) => api.post('/admin/especialidades', data).then((res) => res.data),
  createDoctor: (data: any) => api.post('/admin/doctores', data).then((res) => res.data),
  updateDoctor: (id: string, data: any) => api.put(`/admin/doctores/${id}`, data).then((res) => res.data),
  deleteDoctor: (id: string) => api.delete(`/admin/doctores/${id}`).then((res) => res.data),
};

// Citas Paciente
export const appointmentsApi = {
  createCita: (data: { doctorId: string; fecha: string; horaInicio: string; horaFin: string }) =>
    api.post<Cita>('/citas', data).then((res) => res.data),
  getMisCitas: () => api.get<Cita[]>('/citas/mias').then((res) => res.data),
  cancelarCita: (id: string) => api.patch<Cita>(`/citas/${id}/cancelar`).then((res) => res.data),
  reprogramarCita: (id: string, data: { fecha: string; horaInicio: string; horaFin: string }) =>
    api.patch<Cita>(`/citas/${id}/reprogramar`, data).then((res) => res.data),

  // Admin
  getAllCitas: (params?: { doctor?: string; fecha?: string; estado?: string }) =>
    api.get<Cita[]>('/admin/citas', { params }).then((res) => res.data),
  updateCitaAdmin: (id: string, data: { estado?: string; doctorId?: string }) =>
    api.patch<Cita>(`/admin/citas/${id}`, data).then((res) => res.data),
};

// Notificaciones
export const notificationsApi = {
  getMisNotificaciones: (params?: { pagina?: number; limite?: number; soloNoLeidas?: boolean }) =>
    api.get<{ data: Notificacion[]; meta: any }>('/notificaciones', { params }).then((res) => res.data),
  getContador: () => api.get<{ unreadCount: number }>('/notificaciones/contador').then((res) => res.data),
  marcarLeida: (id: string) => api.patch<Notificacion>(`/notificaciones/${id}/leida`).then((res) => res.data),
  marcarTodasLeidas: () => api.patch<{ updatedCount: number }>('/notificaciones/leidas').then((res) => res.data),
};

// Sugerencias
export const sugerenciasApi = {
  crearSugerencia: (data: { categoria: 'PAGINA' | 'TRATO_MEDICO'; doctorId?: string; mensaje: string }) =>
    api.post<Sugerencia>('/sugerencias', data).then((res) => res.data),
  getMisSugerencias: () => api.get<Sugerencia[]>('/sugerencias/mias').then((res) => res.data),
  getSugerenciasAdmin: (params?: {
    categoria?: string;
    doctorId?: string;
    fecha?: string;
    page?: number;
    limit?: number;
  }) => api.get<Sugerencia[]>('/sugerencias/admin', { params }).then((res) => res.data),
  eliminarSugerenciaAdmin: (id: string) =>
    api.delete<{ message: string }>(`/sugerencias/admin/${id}`).then((res) => res.data),
};

// Noticias / Carrusel
export const noticiasApi = {
  getNoticiasActivas: () => api.get<Noticia[]>('/noticias/activas').then((res) => res.data),
  getNoticiasAdmin: (params?: { page?: number; limit?: number }) =>
    api.get<Noticia[]>('/admin/noticias', { params }).then((res) => res.data),
  crearNoticia: (data: any) => api.post<Noticia>('/admin/noticias', data).then((res) => res.data),
  actualizarNoticia: (id: string, data: any) => api.put<Noticia>(`/admin/noticias/${id}`, data).then((res) => res.data),
  eliminarNoticia: (id: string) => api.delete(`/admin/noticias/${id}`).then((res) => res.data),
};

// Portal del DOCTOR
export const doctorApi = {
  getAgenda: (params?: { fecha?: string; estado?: string }) =>
    api.get<Cita[]>('/doctor/agenda', { params }).then((res) => res.data),
  actualizarCita: (id: string, data: { estado?: string; comentarioDoctor?: string }) =>
    api.patch<Cita>(`/doctor/citas/${id}`, data).then((res) => res.data),
  getHorarios: () => api.get<Horario[]>('/doctor/horarios').then((res) => res.data),
  crearHorario: (data: { diaSemana: number; horaInicio: string; horaFin: string }) =>
    api.post<Horario>('/doctor/horarios', data).then((res) => res.data),
  eliminarHorario: (id: string) => api.delete(`/doctor/horarios/${id}`).then((res) => res.data),
  getBloqueos: () => api.get<BloqueoHorario[]>('/doctor/bloqueos').then((res) => res.data),
  crearBloqueo: (data: { fecha: string; motivo?: string }) =>
    api.post<BloqueoHorario>('/doctor/bloqueos', data).then((res) => res.data),
  eliminarBloqueo: (id: string) => api.delete(`/doctor/bloqueos/${id}`).then((res) => res.data),
  getComentarios: () => api.get<any[]>('/doctor/comentarios').then((res) => res.data),
  getPerfil: () => api.get<Doctor>('/doctor/perfil').then((res) => res.data),
  actualizarPerfil: (data: { biografia?: string; avatarKey?: string; avatarUrl?: string }) =>
    api.patch<Doctor>('/doctor/perfil', data).then((res) => res.data),
};

// Panel ADMIN Extendido
export const adminApi = {
  getMetricas: () => api.get<MetricasAdmin>('/admin/metricas').then((res) => res.data),
  getAnalytics: (params?: { desde?: string; hasta?: string }) =>
    api.get<AnalyticsData>('/admin/analytics', { params }).then((res) => res.data),
  getUsuarios: (params?: { q?: string; rol?: Rol; page?: number; limit?: number }) =>
    api.get<{ data: User[]; meta: any }>('/admin/usuarios', { params }).then((res) => res.data),
  toggleUsuarioActivo: (id: string) => api.patch(`/admin/usuarios/${id}/toggle-activo`).then((res) => res.data),
  cambiarRol: (id: string, data: { rol: Rol; confirmPassword?: string }) =>
    api.patch<User>(`/admin/usuarios/${id}/rol`, data).then((res) => res.data),
  eliminarUsuario: (id: string) =>
    api.delete<{ message: string }>(`/admin/usuarios/${id}`).then((res) => res.data),
  desbloquearUsuario: (id: string) => api.post<User>(`/admin/usuarios/${id}/desbloquear`).then((res) => res.data),
  vincularDoctor: (doctorId: string, usuarioId: string) =>
    api.post(`/admin/doctores/${doctorId}/vincular-usuario`, { usuarioId }).then((res) => res.data),
  desvincularDoctor: (doctorId: string) =>
    api.delete(`/admin/doctores/${doctorId}/vincular-usuario`).then((res) => res.data),
  getCambiosTemporales: () => api.get<CambioTemporal[]>('/admin/cambios-temporales').then((res) => res.data),
  deshacerCambioTemporal: (id: string) =>
    api.post<{ message: string; cambio: CambioTemporal }>(`/admin/cambios-temporales/${id}/deshacer`).then((res) => res.data),
  finalizarBorradosUsuarios: (ids: string[]) =>
    api.post<{ message: string; count: number }>('/admin/cambios-temporales/finalizar', { ids }).then((res) => res.data),
  getAuditoria: (params?: {
    page?: number;
    limit?: number;
    accion?: string;
    actorId?: string;
    desde?: string;
    hasta?: string;
  }) => api.get<{ data: AuditLogItem[]; meta: any }>('/admin/auditoria', { params }).then((res) => res.data),
  getMantenimiento: () => api.get<{ activo: boolean; mensaje?: string }>('/admin/ajustes/mantenimiento').then((res) => res.data),
  setMantenimiento: (data: { activo: boolean; mensaje?: string }) =>
    api.put<{ activo: boolean; mensaje?: string }>('/admin/ajustes/mantenimiento', data).then((res) => res.data),
  getGanancias: (params?: { agrupar?: string; desde?: string; hasta?: string }) =>
    api.get<GananciasData>('/admin/ganancias', { params }).then((res) => res.data),
  actualizarAsistenteUsuario: (
    id: string,
    data: { activo: boolean; cupoDiario?: number; venceEn?: string | null },
  ) => api.patch<User>(`/admin/usuarios/${id}/asistente`, data).then((res) => res.data),
  getUsoAsistente: () =>
    api
      .get<{
        fecha: string;
        asistenteActivo: boolean;
        topeGlobalDiario: number;
        totalMensajesHoy: number;
        totalTokensEntrada: number;
        totalTokensSalida: number;
        porUsuario: Array<{
          usuarioId: string;
          nombre: string;
          email: string;
          rol: string;
          mensajes: number;
          cupoDiario: number;
          tokensEntrada: number;
          tokensSalida: number;
        }>;
      }>('/admin/asistente/uso')
      .then((res) => res.data),
  getAjustesAsistente: () =>
    api.get<{ activo: boolean; topeGlobalDiario: number }>('/admin/ajustes/asistente').then((res) => res.data),
  actualizarAjustesAsistente: (data: { activo: boolean; topeGlobalDiario: number }) =>
    api
      .patch<{ activo: boolean; topeGlobalDiario: number }>('/admin/ajustes/asistente', data)
      .then((res) => res.data),
};

// Asistente Virtual IA (VIP)
export const asistenteApi = {
  getEstado: () =>
    api
      .get<{
        disponible: boolean;
        motivo: 'SIN_ACCESO' | 'VENCIDO' | 'APAGADO' | 'TOPE_GLOBAL' | 'CUPO_AGOTADO' | 'SIN_PROVEEDOR' | null;
        restantesHoy: number;
        cupoDiario: number;
        venceEn: string | null;
      }>('/asistente/estado')
      .then((res) => res.data),
  enviarMensaje: (
    mensaje: string,
    historial?: Array<{ role: 'user' | 'assistant'; content: string }>,
  ) =>
    api
      .post<{ respuesta: string; restantesHoy: number }>('/asistente/mensaje', {
        mensaje,
        historial,
      })
      .then((res) => res.data),
};

// Pasarela de Pagos DEMO
export const pagosApi = {
  pagar: (citaId: string) => api.post<Pago>('/pagos', { citaId }).then((res) => res.data),
  getMisPagos: () => api.get<MisPagosResponse>('/pagos/mios').then((res) => res.data),
  getComprobante: (id: string) => api.get<Comprobante>(`/pagos/${id}/comprobante`).then((res) => res.data),
};

// Endpoints Públicos de Información y Salud
export const publicApi = {
  getResumen: () => api.get<PublicoResumen>('/publico/resumen').then((res) => res.data),
  getEventosSalud: () => api.get<EventoSalud[]>('/eventos-salud').then((res) => res.data),
  getNoticiasActivas: () => api.get<any[]>('/noticias/activas').then((res) => res.data),
};
