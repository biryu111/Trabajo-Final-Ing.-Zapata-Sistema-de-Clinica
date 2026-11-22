import React, { useEffect, useState } from 'react';
import { doctorsApi, adminApi } from '../../services/api';
import { Doctor, Especialidad, User } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Stethoscope,
  Trash2,
  X,
  Loader2,
  Calendar,
  Link as LinkIcon,
  Unlink,
  UserCheck,
} from 'lucide-react';
import { ConfirmDialog } from '../../components/ConfirmDialog';

export const AdminDoctoresPage: React.FC = () => {
  const { showToast } = useAuth();
  const [doctores, setDoctores] = useState<Doctor[]>([]);
  const [especialidades, setEspecialidades] = useState<Especialidad[]>([]);
  const [usuariosDisponibles, setUsuariosDisponibles] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal Crear Doctor
  const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [nombreDoc, setNombreDoc] = useState('');
  const [biografiaDoc, setBiografiaDoc] = useState('');
  const [especialidadIdDoc, setEspecialidadIdDoc] = useState('');
  const [savingDoc, setSavingDoc] = useState(false);

  // Modal Crear Especialidad
  const [showEspModal, setShowEspModal] = useState(false);
  const [nombreEsp, setNombreEsp] = useState('');
  const [descripcionEsp, setDescripcionEsp] = useState('');
  const [savingEsp, setSavingEsp] = useState(false);

  // Modal Vincular Usuario a Doctor
  const [vincularModal, setVincularModal] = useState<{
    open: boolean;
    doctor: Doctor | null;
    selectedUserId: string;
  }>({ open: false, doctor: null, selectedUserId: '' });
  const [savingVincular, setSavingVincular] = useState(false);

  // Confirm dialog para acciones destructivas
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

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      doctorsApi.getDoctores(),
      doctorsApi.getEspecialidades(),
      adminApi.getUsuarios({ limit: 100 }),
    ])
      .then(([docData, espData, usersData]) => {
        setDoctores(docData);
        setEspecialidades(espData);
        if (espData.length > 0) setEspecialidadIdDoc(espData[0].id);
        setUsuariosDisponibles(usersData.data);
      })
      .catch(() => showToast('Error al obtener doctores y especialidades', 'error'))
      .finally(() => setLoading(false));
  };

  const handleCreateDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombreDoc || !especialidadIdDoc) return;
    setSavingDoc(true);
    try {
      await doctorsApi.createDoctor({
        nombre: nombreDoc,
        biografia: biografiaDoc,
        especialidadId: especialidadIdDoc,
        horarios: [
          { diaSemana: 1, horaInicio: '08:00', horaFin: '13:00' },
          { diaSemana: 3, horaInicio: '08:00', horaFin: '13:00' },
          { diaSemana: 5, horaInicio: '08:00', horaFin: '13:00' },
        ],
      });
      showToast('Doctor creado exitosamente', 'success');
      setShowDoctorModal(false);
      setNombreDoc('');
      setBiografiaDoc('');
      fetchData();
    } catch {
      showToast('Error al registrar doctor', 'error');
    } finally {
      setSavingDoc(false);
    }
  };

  const handleCreateEspecialidad = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombreEsp) return;
    setSavingEsp(true);
    try {
      await doctorsApi.createEspecialidad({
        nombre: nombreEsp,
        descripcion: descripcionEsp,
      });
      showToast('Especialidad creada con éxito', 'success');
      setShowEspModal(false);
      setNombreEsp('');
      setDescripcionEsp('');
      fetchData();
    } catch {
      showToast('Error al crear especialidad', 'error');
    } finally {
      setSavingEsp(false);
    }
  };

  const handleDeleteDoctor = (doc: Doctor) => {
    setConfirmDialog({
      open: true,
      title: '¿Desactivar doctor?',
      message: `¿Estás seguro de desactivar al Dr(a). ${doc.nombre}? Ya no aparecerá en el listado público para nuevas citas.`,
      confirmText: 'Sí, desactivar',
      action: async () => {
        try {
          await doctorsApi.deleteDoctor(doc.id);
          showToast('Doctor desactivado', 'info');
          fetchData();
        } catch {
          showToast('Error al desactivar doctor', 'error');
        }
      },
    });
  };

  const handleOpenVincular = (doc: Doctor) => {
    setVincularModal({
      open: true,
      doctor: doc,
      selectedUserId: '',
    });
  };

  const handleConfirmVincular = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vincularModal.doctor || !vincularModal.selectedUserId) return;
    setSavingVincular(true);
    try {
      await adminApi.vincularDoctor(vincularModal.doctor.id, vincularModal.selectedUserId);
      showToast(
        'Cuenta de usuario vinculada con éxito. El usuario ahora tiene rol DOCTOR.',
        'success'
      );
      setVincularModal({ open: false, doctor: null, selectedUserId: '' });
      fetchData();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Error al vincular cuenta de usuario', 'error');
    } finally {
      setSavingVincular(false);
    }
  };

  const handleDesvincular = (doc: Doctor) => {
    setConfirmDialog({
      open: true,
      title: '¿Desvincular cuenta de acceso médico?',
      message: `¿Estás seguro de desvincular la cuenta del Dr(a). ${doc.nombre}? El usuario volverá al rol CLIENTE y perderá acceso al portal médico /doctor. (Reversible en Cambios Temporales)`,
      confirmText: 'Sí, desvincular cuenta',
      action: async () => {
        try {
          await adminApi.desvincularDoctor(doc.id);
          showToast('Cuenta de doctor desvinculada exitosamente', 'success');
          fetchData();
        } catch (err: any) {
          showToast(err.response?.data?.message || 'Error al desvincular cuenta', 'error');
        }
      },
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Gestión de Doctores
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Administra el personal médico, especialidades y vinculación de cuentas de acceso para el portal médico.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => setShowEspModal(true)}
            className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-xs flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Nueva Especialidad
          </button>

          <button
            data-testid="btn-nuevo-doctor"
            onClick={() => setShowDoctorModal(true)}
            className="px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs shadow-md shadow-primary-500/25 flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4 text-amber-300" /> Registrar Nuevo Doctor
          </button>
        </div>
      </div>

      {/* Tabla de Doctores */}
      {loading ? (
        <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-3xl animate-pulse"></div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800 text-xs uppercase font-extrabold text-slate-700 dark:text-slate-200">
                <tr>
                  <th className="px-6 py-4">Doctor</th>
                  <th className="px-6 py-4">Especialidad</th>
                  <th className="px-6 py-4">Cuenta de Acceso Vinculada</th>
                  <th className="px-6 py-4">Horarios</th>
                  <th className="px-6 py-4">Estado</th>
                  <th className="px-6 py-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {doctores.map((doc) => (
                  <tr
                    key={doc.id}
                    data-testid={`row-doctor-${doc.id}`}
                    className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-6 py-4 font-bold text-slate-900 dark:text-white flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-primary-50 dark:bg-primary-950 text-primary-600 dark:text-primary-400 flex items-center justify-center font-bold text-sm">
                        <Stethoscope className="w-5 h-5" />
                      </div>
                      <div>
                        <span data-testid={`doctor-nombre-${doc.id}`}>{doc.nombre}</span>
                        <p className="text-[11px] text-slate-400 font-normal line-clamp-1">
                          {doc.biografia || 'Sin biografía'}
                        </p>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-primary-100 dark:bg-primary-950 text-primary-800 dark:text-primary-300">
                        {doc.especialidad?.nombre || 'General'}
                      </span>
                    </td>

                    {/* Cuenta de Usuario vinculada */}
                    <td className="px-6 py-4 text-xs">
                      {doc.usuarioId ? (
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1 font-semibold">
                            <UserCheck className="w-3.5 h-3.5" />
                            {doc.usuario?.email || 'Cuenta Vinculada'}
                          </span>
                          <button
                            onClick={() => handleDesvincular(doc)}
                            title="Desvincular cuenta de usuario"
                            className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors"
                          >
                            <Unlink className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleOpenVincular(doc)}
                          className="px-2.5 py-1 rounded-lg border border-primary-200 dark:border-primary-800 text-primary-600 dark:text-primary-400 hover:bg-primary-50 text-[11px] font-bold flex items-center gap-1 transition-colors"
                        >
                          <LinkIcon className="w-3 h-3" />
                          <span>Vincular Usuario</span>
                        </button>
                      )}
                    </td>

                    <td className="px-6 py-4 text-xs">
                      {doc.horarios && doc.horarios.length > 0 ? (
                        <span className="flex items-center gap-1 text-slate-600 dark:text-slate-400 font-medium">
                          <Calendar className="w-3.5 h-3.5 text-amber-500" />{' '}
                          {doc.horarios.length} turnos configurados
                        </span>
                      ) : (
                        <span className="text-slate-400">Sin horario</span>
                      )}
                    </td>

                    <td className="px-6 py-4">
                      {doc.activo ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                          Activo
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800">
                          Inactivo
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-4 text-right">
                      <button
                        data-testid={`btn-desactivar-doctor-${doc.id}`}
                        onClick={() => handleDeleteDoctor(doc)}
                        className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Desactivar Doctor"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Vincular Usuario a Doctor */}
      <AnimatePresence>
        {vincularModal.open && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 max-w-md w-full p-6 space-y-5"
            >
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                  <LinkIcon className="w-4 h-4 text-primary-600" />
                  Vincular Cuenta a {vincularModal.doctor?.nombre}
                </h3>
                <button
                  onClick={() =>
                    setVincularModal({ open: false, doctor: null, selectedUserId: '' })
                  }
                >
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Selecciona la cuenta de usuario registrada que operará como este doctor. Al vincularla, su rol se actualizará automáticamente a <strong>DOCTOR</strong> para que pueda ingresar al panel <code>/doctor/agenda</code>.
              </p>

              <form onSubmit={handleConfirmVincular} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Seleccionar Usuario
                  </label>
                  <select
                    required
                    value={vincularModal.selectedUserId}
                    onChange={(e) =>
                      setVincularModal((prev) => ({
                        ...prev,
                        selectedUserId: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="">-- Elige un usuario registrado --</option>
                    {usuariosDisponibles
                      .filter((u) => u.rol !== 'ADMIN')
                      .map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.nombre} ({u.email}) [{u.rol}]
                        </option>
                      ))}
                  </select>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      setVincularModal({ open: false, doctor: null, selectedUserId: '' })
                    }
                    className="px-4 py-2 border rounded-xl text-xs font-semibold"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={savingVincular || !vincularModal.selectedUserId}
                    className="px-5 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5"
                  >
                    {savingVincular ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      'Confirmar Vinculación'
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Crear Doctor */}
      <AnimatePresence>
        {showDoctorModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 max-w-md w-full p-6 space-y-6"
            >
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">
                  Registrar Doctor
                </h3>
                <button onClick={() => setShowDoctorModal(false)}>
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              <form onSubmit={handleCreateDoctor} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Nombre
                  </label>
                  <input
                    type="text"
                    required
                    data-testid="input-doctor-nombre"
                    value={nombreDoc}
                    onChange={(e) => setNombreDoc(e.target.value)}
                    placeholder="Ej. Dr. Andrés Caso"
                    className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Especialidad
                  </label>
                  <select
                    data-testid="select-doctor-especialidad"
                    value={especialidadIdDoc}
                    onChange={(e) => setEspecialidadIdDoc(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    {especialidades.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Biografía
                  </label>
                  <textarea
                    data-testid="input-doctor-bio"
                    value={biografiaDoc}
                    onChange={(e) => setBiografiaDoc(e.target.value)}
                    rows={3}
                    className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowDoctorModal(false)}
                    className="px-4 py-2 border rounded-xl text-xs font-semibold"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    data-testid="btn-guardar-doctor"
                    disabled={savingDoc}
                    className="px-5 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold shadow-md"
                  >
                    {savingDoc ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Guardar Doctor'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Crear Especialidad */}
      <AnimatePresence>
        {showEspModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 max-w-md w-full p-6 space-y-6"
            >
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">
                  Nueva Especialidad
                </h3>
                <button onClick={() => setShowEspModal(false)}>
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              <form onSubmit={handleCreateEspecialidad} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Nombre
                  </label>
                  <input
                    type="text"
                    required
                    value={nombreEsp}
                    onChange={(e) => setNombreEsp(e.target.value)}
                    placeholder="Ej. Oftalmología"
                    className="w-full px-4 py-2.5 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Descripción
                  </label>
                  <textarea
                    value={descripcionEsp}
                    onChange={(e) => setDescripcionEsp(e.target.value)}
                    rows={3}
                    className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowEspModal(false)}
                    className="px-4 py-2 border rounded-xl text-xs font-semibold"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={savingEsp}
                    className="px-5 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-bold shadow-md"
                  >
                    {savingEsp ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Crear Especialidad'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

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
