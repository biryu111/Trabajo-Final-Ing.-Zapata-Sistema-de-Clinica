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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Gestión Integral de Usuarios
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Administración de accesos RBAC, roles (Admin, Doctor, Paciente), bloqueos de seguridad y trazabilidad.
          </p>
        </div>

        {/* Filtros */}
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="relative max-w-xs w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Buscar por nombre o correo..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-xl text-xs outline-none focus:ring-2 focus:ring-primary-500 text-slate-900 dark:text-white"
            />
          </div>

          <select
            value={rolFiltro}
            onChange={(e) => {
              setRolFiltro(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-xl text-xs outline-none focus:ring-2 focus:ring-primary-500 text-slate-900 dark:text-white"
          >
            <option value="">Todos los roles</option>
            <option value="ADMIN">ADMIN</option>
            <option value="DOCTOR">DOCTOR</option>
            <option value="CLIENTE">CLIENTE</option>
          </select>

          <button
            onClick={fetchUsuarios}
            className="p-2 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tabla */}
      {loading ? (
        <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-3xl animate-pulse"></div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-extrabold uppercase">
                <tr>
                  <th className="px-6 py-4">Usuario</th>
                  <th className="px-6 py-4">Rol Actual</th>
                  <th className="px-6 py-4">Estado / Bloqueo</th>
                  <th className="px-6 py-4">Seguridad 2FA</th>
                  <th className="px-6 py-4 text-right">Acciones de Gestión</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {usuarios.map((u) => {
                  const isLocked =
                    u.permanentlyLocked ||
                    (u.lockedUntil && new Date(u.lockedUntil) > new Date());
                  const isCurrent = u.id === currentUser?.id;

                  return (
                    <tr
                      key={u.id}
                      className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span>{u.nombre}</span>
                            {isCurrent && (
                              <span className="text-[10px] bg-primary-100 dark:bg-primary-950 text-primary-700 dark:text-primary-300 px-1.5 py-0.2 rounded font-normal">
                                Tú
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400 font-normal">{u.email}</p>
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
                            <p className="text-[10px] text-slate-400 font-normal">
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
                          onChange={(e) => handleCambiarRol(u, e.target.value as Rol)}
                          className={`px-2.5 py-1 rounded-xl text-xs font-bold outline-none border transition-colors ${
                            u.rol === 'ADMIN'
                              ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-300'
                              : u.rol === 'DOCTOR'
                              ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300 border-blue-300'
                              : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-300'
                          } ${isCurrent ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'}`}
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
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                              Activo
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">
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
                          <span className="text-slate-400 text-xs">Desactivado</span>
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

                          {/* Activar / Desactivar */}
                          <button
                            disabled={isCurrent}
                            onClick={() => handleToggleActivo(u)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                              isCurrent
                                ? 'opacity-40 cursor-not-allowed border border-slate-200'
                                : u.activo
                                ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            }`}
                          >
                            {u.activo ? 'Desactivar' : 'Activar'}
                          </button>

                          {/* Eliminar (soft delete) */}
                          <button
                            disabled={isCurrent}
                            onClick={() => handleEliminar(u)}
                            title="Eliminar usuario (soft delete)"
                            className={`p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors ${
                              isCurrent ? 'opacity-30 cursor-not-allowed' : ''
                            }`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>

                          {/* Link a eventos de auditoría del usuario */}
                          <Link
                            to={`/admin/auditoria?actorId=${u.id}`}
                            title="Ver eventos en auditoría"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-slate-100 transition-colors"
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
            <div className="p-4 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-500">
                Página {page} de {totalPages} ({total} usuarios)
              </span>
              <div className="flex gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40"
                >
                  Anterior
                </button>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40"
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
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-amber-600 dark:text-amber-400">
              <div className="p-3 rounded-full bg-amber-100 dark:bg-amber-950/60">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Verificación de Seguridad Reforzada
                </h3>
                <p className="text-xs text-slate-500">
                  Elevación de privilegios a ADMINISTRADOR
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Estás a punto de conceder privilegios totales de <strong>ADMINISTRADOR</strong> a{' '}
              <strong>{adminPasswordModal.targetUserName}</strong>. Por política de seguridad (Invariante 3), debes confirmar tu contraseña actual.
            </p>

            <form onSubmit={handleConfirmElevateToAdmin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Tu Contraseña de Administrador
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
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
                    className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-amber-500"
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
                  className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"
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
