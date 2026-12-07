import React, { useEffect, useState } from 'react';
import { adminApi } from '../../services/api';
import { User, Rol } from '../../types';
import { useAuth } from '../../context/AuthContext';
import {
  Search,
  Shield,
  ShieldAlert,
  Lock,
  Unlock,
  Trash2,
  RefreshCw,
  UserCheck,
  UserX,
  ExternalLink,
  KeyRound,
  AlertTriangle,
  Bot,
} from 'lucide-react';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Link } from 'react-router-dom';

export const AdminUsuariosPage: React.FC = () => {
  const { user: currentUser, showToast } = useAuth();
  const [usuarios, setUsuarios] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [rolFiltro, setRolFiltro] = useState<string>('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Modal para elevación a ADMIN (exige contraseña del admin)
  const [adminPasswordModal, setAdminPasswordModal] = useState<{
    open: boolean;
    targetUserId: string;
    targetUserName: string;
    password: '';
  }>({ open: false, targetUserId: '', targetUserName: '', password: '' });

  // Modal de acceso VIP al Asistente IA
  const [aiModal, setAiModal] = useState<{
    open: boolean;
    userId: string;
    userName: string;
    activo: boolean;
    cupoDiario: number;
    venceEn: string | null;
    saving: boolean;
  }>({
    open: false,
    userId: '',
    userName: '',
    activo: false,
    cupoDiario: 20,
    venceEn: null,
    saving: false,
  });

  // Dialogo de confirmación genérico de 5 segundos
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    title: string;
    message: string;
    confirmText: string;
    action: () => Promise<void>;
  }>({
    open: false,
    title: '',
    message: '',
    confirmText: 'Confirmar',
    action: async () => {},
  });

  const fetchUsuarios = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getUsuarios({
        q: query || undefined,
        rol: (rolFiltro as Rol) || undefined,
        page,
        limit: 20,
      });
      setUsuarios(res.data);
      setTotal(res.meta.total);
      setTotalPages(res.meta.totalPages);
    } catch {
      showToast('Error al cargar usuarios', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsuarios();
  }, [query, rolFiltro, page]);

  // Manejo de cambio de rol
  const handleCambiarRol = (targetUser: User, nuevoRol: Rol) => {
    if (targetUser.id === currentUser?.id) {
      showToast('No puedes cambiar tu propio rol de administrador', 'error');
      return;
    }

    if (nuevoRol === 'ADMIN') {
      if (!targetUser.emailVerificadoEn && !targetUser.esDemo) {
        showToast('No puedes promover a ADMIN a un usuario cuyo correo no ha sido verificado', 'error');
        return;
      }
      // Invariante 3: exige modal de contraseña del administrador
      setAdminPasswordModal({
        open: true,
        targetUserId: targetUser.id,
        targetUserName: targetUser.nombre,
        password: '',
      });
    } else {
      // Confirmar cambio a DOCTOR o CLIENTE
      setConfirmDialog({
        open: true,
        title: `¿Cambiar rol a ${nuevoRol}?`,
        message: `¿Estás seguro de modificar el rol de ${targetUser.nombre} a ${nuevoRol}? El cambio es reversible en los próximos 10 minutos desde Cambios Temporales.`,
        confirmText: `Cambiar a ${nuevoRol}`,
        action: async () => {
          try {
            await adminApi.cambiarRol(targetUser.id, { rol: nuevoRol });
            showToast(`Rol actualizado a ${nuevoRol}`, 'success');
            fetchUsuarios();
          } catch (err: any) {
            showToast(err.response?.data?.message || 'Error al cambiar rol', 'error');
          }
        },
      });
    }
  };

  const handleConfirmElevateToAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminPasswordModal.password) {
      showToast('Debes ingresar tu contraseña de administrador para continuar', 'error');
      return;
    }

    try {
      await adminApi.cambiarRol(adminPasswordModal.targetUserId, {
        rol: 'ADMIN',
        confirmPassword: adminPasswordModal.password,
      });
      showToast('Usuario promovido a ADMINISTRADOR con éxito', 'success');
      setAdminPasswordModal({ open: false, targetUserId: '', targetUserName: '', password: '' });
      fetchUsuarios();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Contraseña incorrecta o error al promover', 'error');
    }
  };

  // Desactivar / Activar
  const handleToggleActivo = (u: User) => {
    if (u.id === currentUser?.id) {
      showToast('No puedes desactivar tu propia cuenta de administrador', 'error');
      return;
    }

    setConfirmDialog({
      open: true,
      title: u.activo ? '¿Desactivar usuario?' : '¿Reactivar usuario?',
      message: u.activo
        ? `¿Estás seguro de desactivar la cuenta de ${u.nombre}? Se cerrarán sus sesiones activas de inmediato. (Reversible por 10 min)`
        : `¿Reactivar la cuenta de ${u.nombre}? Podrá volver a iniciar sesión.`,
      confirmText: u.activo ? 'Sí, desactivar' : 'Sí, reactivar',
      action: async () => {
        try {
          await adminApi.toggleUsuarioActivo(u.id);
          showToast('Estado de usuario actualizado', 'success');
          fetchUsuarios();
        } catch (err: any) {
          showToast(err.response?.data?.message || 'Error al modificar estado', 'error');
        }
      },
    });
  };

  // Desbloquear cuenta
  const handleDesbloquear = (u: User) => {
    setConfirmDialog({
      open: true,
      title: '¿Desbloquear cuenta de usuario?',
      message: `¿Estás seguro de desbloquear el acceso para ${u.nombre}? Se reiniciará su contador de intentos fallidos.`,
      confirmText: 'Sí, desbloquear',
      action: async () => {
        try {
          await adminApi.desbloquearUsuario(u.id);
          showToast('Cuenta desbloqueada exitosamente', 'success');
          fetchUsuarios();
        } catch (err: any) {
          showToast(err.response?.data?.message || 'Error al desbloquear cuenta', 'error');
        }
      },
    });
  };

  // Eliminación lógica (soft delete)
  const handleEliminar = (u: User) => {
    if (u.id === currentUser?.id) {
      showToast('No puedes eliminar tu propia cuenta de administrador', 'error');
      return;
    }

    setConfirmDialog({
      open: true,
      title: '¿Eliminar cuenta de usuario?',
      message: `¿Estás seguro de eliminar lógicamente la cuenta de ${u.nombre}? Sus citas e historial médico se conservarán, pero no podrá volver a ingresar. Tendrás 10 minutos para deshacerlo en Cambios Temporales.`,
      confirmText: 'Sí, eliminar usuario',
      action: async () => {
        try {
          await adminApi.eliminarUsuario(u.id);
          showToast('Usuario eliminado lógicamente (Reversible por 10 min)', 'success');
          fetchUsuarios();
        } catch (err: any) {
          showToast(err.response?.data?.message || 'Error al eliminar usuario', 'error');
        }
      },
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-borde pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-texto-fuerte tracking-tight">
            Gestión Integral de Usuarios
          </h1>
          <p className="text-xs text-texto-suave mt-1">
            Administración de accesos RBAC, roles (Admin, Doctor, Paciente), bloqueos de seguridad y trazabilidad.
          </p>
        </div>

        {/* Filtros */}
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="relative max-w-xs w-full">
            <Search className="w-4 h-4 text-texto-suave absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Buscar por nombre o correo..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 border border-borde bg-superficie rounded-xl text-xs outline-none focus:ring-2 focus:ring-primary-500 text-texto-fuerte"
            />
          </div>

          <select
            value={rolFiltro}
            onChange={(e) => {
              setRolFiltro(e.target.value);
              setPage(1);
            }}
            aria-label="Filtrar por rol"
            className="px-3 py-2 border border-borde bg-superficie-elevada rounded-xl text-xs font-semibold outline-none focus:ring-2 focus:ring-primary-500 text-texto-fuerte"
          >
            <option value="">Todos los roles</option>
            <option value="ADMIN">ADMIN</option>
            <option value="DOCTOR">DOCTOR</option>
            <option value="CLIENTE">CLIENTE</option>
          </select>

          <button
            onClick={fetchUsuarios}
            className="p-2 border border-borde rounded-xl hover:bg-superficie-elevada text-texto-normal"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tabla */}
      {loading ? (
        <div className="h-64 bg-superficie-elevada rounded-3xl animate-pulse"></div>
      ) : (
        <div className="surface-card rounded-3xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-texto-normal">
              <thead className="bg-superficie-elevada border-b border-borde text-texto-fuerte font-extrabold uppercase">
                <tr>
                  <th className="px-6 py-4">Usuario</th>
                  <th className="px-6 py-4">Rol Actual</th>
                  <th className="px-6 py-4">Estado / Bloqueo</th>
                  <th className="px-6 py-4">Seguridad 2FA</th>
                  <th className="px-6 py-4 text-right">Acciones de Gestión</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borde">
                {usuarios.map((u) => {
                  const isLocked =
                    u.permanentlyLocked ||
                    (u.lockedUntil && new Date(u.lockedUntil) > new Date());
                  const isCurrent = u.id === currentUser?.id;

                  return (
                    <tr
                      key={u.id}
                      className="transition-colors"
                    >
                      <td className="px-6 py-4 font-bold text-texto-fuerte">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span>{u.nombre}</span>
                            {isCurrent && (
                              <span className="text-[10px] bg-primary-600 text-sobre-primario px-1.5 py-0.5 rounded font-bold">
                                Tú
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-texto-suave font-normal">{u.email}</p>
                          <div className="mt-0.5">
                            {u.emailVerificadoEn || u.esDemo ? (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                                Correo verificado ✓
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
                                Sin verificar ⚠
                              </span>
                            )}
                          </div>
                          {u.telefono && (
                            <p className="text-[10px] text-texto-suave font-normal">
                              Tel: {u.telefono}
                            </p>
                          )}
                        </div>
                      </td>

                      {/* Selector de Rol */}
                      <td className="px-6 py-4">
                        <select
                          disabled={isCurrent}
                          value={u.rol}
                          aria-label={`Rol de ${u.nombre}`}
                          onChange={(e) => handleCambiarRol(u, e.target.value as Rol)}
                          className={`px-2.5 py-1 rounded-xl text-xs font-bold outline-none border transition-colors bg-superficie-elevada text-texto-fuerte border-borde focus:ring-2 focus:ring-primary-500 ${
                            isCurrent ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'
                          }`}
                        >
                          <option value="CLIENTE">CLIENTE</option>
                          <option value="DOCTOR">DOCTOR</option>
                          <option value="ADMIN" disabled={!u.emailVerificadoEn && !u.esDemo}>
                            ADMIN {!u.emailVerificadoEn && !u.esDemo ? '(requiere correo verificado)' : ''}
                          </option>
                        </select>
                      </td>

                      {/* Estado y Bloqueos */}
                      <td className="px-6 py-4 space-y-1">
                        <div>
                          {u.activo ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
                              Activo
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60">
                              Inactivo
                            </span>
                          )}
                        </div>

                        {isLocked && (
                          <div className="flex items-center gap-1 text-[11px] font-bold text-rose-600 bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 rounded-lg border border-rose-200">
                            <Lock className="w-3 h-3 flex-shrink-0" />
                            <span>
                              {u.permanentlyLocked
                                ? 'Bloqueo Definitivo'
                                : `Bloqueado (Etapa ${u.lockStage || 1})`}
                            </span>
                          </div>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        {u.twoFactorEnabled ? (
                          <span className="text-emerald-600 font-semibold flex items-center gap-1 text-xs">
                            <Shield className="w-3.5 h-3.5" /> Activo
                          </span>
                        ) : (
                          <span className="text-texto-suave text-xs">Desactivado</span>
                        )}
                      </td>

                      {/* Acciones */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {/* Desbloquear si está bloqueado */}
                          {isLocked && (
                            <button
                              onClick={() => handleDesbloquear(u)}
                              title="Desbloquear cuenta bloqueada"
                              className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold text-[11px] flex items-center gap-1 shadow-sm transition-colors"
                            >
                              <Unlock className="w-3.5 h-3.5" />
                              <span>Desbloquear</span>
                            </button>
                          )}

                          {/* Acceso VIP Asistente IA */}
                          <button
                            type="button"
                            onClick={() =>
                              setAiModal({
                                open: true,
                                userId: u.id,
                                userName: u.nombre,
                                activo: Boolean(u.asistenteActivo || u.rol === 'ADMIN'),
                                cupoDiario: u.asistenteCupoDiario || (u.rol === 'ADMIN' ? 100 : 20),
                                venceEn: u.asistenteVenceEn || null,
                                saving: false,
                              })
                            }
                            title="Configurar acceso VIP al Asistente IA"
                            data-testid={`btn-ia-vip-${u.id}`}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 border transition-colors ${
                              u.asistenteActivo || u.rol === 'ADMIN'
                                ? 'bg-primary-600 text-sobre-primario border-primary-600'
                                : 'bg-superficie text-texto-suave border-borde hover:bg-superficie-elevada'
                            }`}
                          >
                            <Bot className="w-3.5 h-3.5" />
                            <span>{u.asistenteActivo || u.rol === 'ADMIN' ? 'IA VIP' : 'IA'}</span>
                          </button>

                          {/* Activar / Desactivar */}
                          <button
                            disabled={isCurrent}
                            onClick={() => handleToggleActivo(u)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors border ${
                              isCurrent
                                ? 'opacity-40 cursor-not-allowed border-borde'
                                : u.activo
                                ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/60 hover:bg-rose-100 dark:hover:bg-rose-900/60'
                                : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60'
                            }`}
                          >
                            {u.activo ? 'Desactivar' : 'Activar'}
                          </button>

                          {/* Eliminar (soft delete) */}
                          <button
                            disabled={isCurrent}
                            onClick={() => handleEliminar(u)}
                            title="Eliminar usuario (soft delete)"
                            className={`p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors ${
                              isCurrent ? 'opacity-30 cursor-not-allowed' : ''
                            }`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>

                          {/* Link a eventos de auditoría del usuario */}
                          <Link
                            to={`/admin/auditoria?actorId=${u.id}`}
                            title="Ver eventos en auditoría"
                            className="p-1.5 rounded-lg text-texto-suave hover:text-primary-600 hover:bg-superficie-elevada transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Paginación */}
          {totalPages > 1 && (
            <div className="p-4 bg-superficie-elevada border-t border-borde flex items-center justify-between text-xs">
              <span className="text-texto-suave">
                Página {page} de {totalPages} ({total} usuarios)
              </span>
              <div className="flex gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="px-3 py-1.5 rounded-lg border border-borde text-texto-normal hover:bg-superficie disabled:opacity-40"
                >
                  Anterior
                </button>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-3 py-1.5 rounded-lg border border-borde text-texto-normal hover:bg-superficie disabled:opacity-40"
                >
                  Siguiente
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal de confirmación con contraseña para elevar a ADMIN (Invariante 3) */}
      {adminPasswordModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="surface-elevated rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-amber-600 dark:text-amber-400">
              <div className="p-3 rounded-full bg-amber-100 dark:bg-amber-950/60">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-texto-fuerte">
                  Verificación de Seguridad Reforzada
                </h3>
                <p className="text-xs text-texto-suave">
                  Elevación de privilegios a ADMINISTRADOR
                </p>
              </div>
            </div>

            <p className="text-xs text-texto-normal leading-relaxed">
              Estás a punto de conceder privilegios totales de <strong>ADMINISTRADOR</strong> a{' '}
              <strong>{adminPasswordModal.targetUserName}</strong>. Por política de seguridad (Invariante 3), debes confirmar tu contraseña actual.
            </p>

            <form onSubmit={handleConfirmElevateToAdmin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-texto-normal mb-1">
                  Tu Contraseña de Administrador
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-texto-suave absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    autoFocus
                    placeholder="Contraseña del administrador actual"
                    value={adminPasswordModal.password}
                    onChange={(e: any) =>
                      setAdminPasswordModal((prev: any) => ({
                        ...prev,
                        password: e.target.value,
                      }))
                    }
                    className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-borde outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    setAdminPasswordModal({
                      open: false,
                      targetUserId: '',
                      targetUserName: '',
                      password: '',
                    })
                  }
                  className="px-4 py-2 text-xs font-semibold rounded-xl border border-borde text-texto-normal hover:bg-superficie"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold rounded-xl bg-amber-600 hover:bg-amber-700 text-white shadow"
                >
                  Confirmar Elevación
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ConfirmDialog con cuenta regresiva de 5 segundos */}
      {aiModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="surface-elevated rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-borde pb-3">
              <div className="flex items-center gap-2.5">
                <Bot className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                <div>
                  <h3 className="text-sm font-bold text-texto-fuerte">
                    Acceso al Asistente IA (VIP)
                  </h3>
                  <p className="text-[11px] text-texto-suave">{aiModal.userName}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAiModal((prev) => ({ ...prev, open: false }))}
                className="text-texto-suave hover:text-texto-fuerte text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <label className="flex items-center justify-between p-3 rounded-xl bg-superficie border border-borde cursor-pointer">
                <span className="font-bold text-texto-fuerte">Acceso al Asistente IA</span>
                <input
                  type="checkbox"
                  checked={aiModal.activo}
                  onChange={(e) => setAiModal((prev) => ({ ...prev, activo: e.target.checked }))}
                  className="w-4 h-4 accent-primary-600"
                />
              </label>

              <div>
                <label className="block font-bold text-texto-normal mb-1">
                  Cupo diario (1 a 100 mensajes)
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={aiModal.cupoDiario}
                  onChange={(e) =>
                    setAiModal((prev) => ({
                      ...prev,
                      cupoDiario: Math.max(1, Math.min(100, Number(e.target.value) || 1)),
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-borde outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-texto-normal mb-1.5">
                  Vencimiento del acceso
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: '1 día', days: 1 },
                    { label: '7 días', days: 7 },
                    { label: '30 días', days: 30 },
                    { label: 'Sin vencimiento', days: null },
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() =>
                        setAiModal((prev) => ({
                          ...prev,
                          venceEn:
                            opt.days === null
                              ? null
                              : new Date(Date.now() + opt.days * 24 * 60 * 60 * 1000).toISOString(),
                        }))
                      }
                      className="px-3 py-2 rounded-xl border border-borde bg-superficie hover:bg-superficie-elevada text-texto-normal font-semibold transition-colors"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-texto-suave mt-1.5">
                  Actual:{' '}
                  {aiModal.venceEn
                    ? new Date(aiModal.venceEn).toLocaleDateString('es-PE', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })
                    : 'Sin vencimiento'}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAiModal((prev) => ({ ...prev, open: false }))}
                className="px-4 py-2 rounded-xl border border-borde text-texto-normal text-xs font-semibold hover:bg-superficie"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={aiModal.saving}
                onClick={async () => {
                  try {
                    setAiModal((prev) => ({ ...prev, saving: true }));
                    await adminApi.actualizarAsistenteUsuario(aiModal.userId, {
                      activo: aiModal.activo,
                      cupoDiario: aiModal.cupoDiario,
                      venceEn: aiModal.venceEn,
                    });
                    showToast('Acceso al Asistente IA actualizado', 'success');
                    setAiModal((prev) => ({ ...prev, open: false, saving: false }));
                    fetchUsuarios();
                  } catch (err: any) {
                    showToast(err.response?.data?.message || 'Error al actualizar acceso IA', 'error');
                    setAiModal((prev) => ({ ...prev, saving: false }));
                  }
                }}
                className="px-5 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-sobre-primario text-xs font-bold shadow disabled:opacity-50"
              >
                {aiModal.saving ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={confirmDialog.open}
        delaySeconds={5}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmText={confirmDialog.confirmText}
        cancelText="Cancelar"
        onConfirm={confirmDialog.action}
        onCancel={() =>
          setConfirmDialog({
            open: false,
            title: '',
            message: '',
            confirmText: 'Confirmar',
            action: async () => {},
          })
        }
      />
    </div>
  );
};
