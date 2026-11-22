import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { usersApi } from '../../services/api';
import { motion } from 'framer-motion';
import { User, Phone, Lock, Save, Loader2, ShieldCheck, KeyRound, ExternalLink, Eye, EyeOff } from 'lucide-react';
import { AvatarPicker } from '../../components/AvatarPicker';
import { getAvatarDisplay } from '../../utils/avatar.util';
import { Link } from 'react-router-dom';

export const PerfilPage: React.FC = () => {
  const { user, updateUser, showToast } = useAuth();

  const [nombre, setNombre] = useState(user?.nombre || '');
  const [telefono, setTelefono] = useState(user?.telefono || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [password, setPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [avatarKey, setAvatarKey] = useState<string | undefined>(user?.avatarKey);
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(user?.avatarUrl);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password && !currentPassword) {
      showToast('Debes ingresar tu contraseña actual para cambiarla', 'error');
      return;
    }

    setSaving(true);
    try {
      const updated = await usersApi.updateProfile({
        nombre,
        telefono,
        currentPassword: currentPassword || undefined,
        password: password || undefined,
        avatarKey,
        avatarUrl,
      });
      updateUser(updated);
      setPassword('');
      setCurrentPassword('');
      showToast('Perfil actualizado correctamente', 'success');
    } catch (err: any) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error?.message ||
        'Error al actualizar perfil';
      showToast(Array.isArray(msg) ? msg.join(', ') : msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  const avatarDisplay = getAvatarDisplay(user?.avatarKey, user?.avatarUrl, user?.nombre);

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 space-y-6"
      >
        {/* Encabezado con avatar actual */}
        <div className="flex items-center gap-5 border-b border-slate-100 dark:border-slate-800 pb-6">
          <div className="w-18 h-18 rounded-full overflow-hidden shadow-inner flex-shrink-0 flex items-center justify-center">
            {avatarDisplay.type === 'url' ? (
              <img
                src={avatarDisplay.src}
                alt={user?.nombre}
                className="w-16 h-16 rounded-full object-cover"
              />
            ) : avatarDisplay.type === 'preset' ? (
              <div
                className={`w-16 h-16 rounded-full bg-gradient-to-tr ${avatarDisplay.bgGradient} flex items-center justify-center text-3xl shadow-sm`}
              >
                {avatarDisplay.emoji}
              </div>
            ) : (
              <div
                className={`w-16 h-16 rounded-full bg-gradient-to-tr ${avatarDisplay.bgGradient} flex items-center justify-center text-white font-bold text-2xl`}
              >
                {avatarDisplay.initials}
              </div>
            )}
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {user?.nombre}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{user?.email}</p>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 rounded-lg border border-emerald-200 dark:border-emerald-800">
                <ShieldCheck className="w-3.5 h-3.5" /> Rol: {user?.rol}
              </span>
              {user?.twoFactorEnabled ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 bg-blue-50 dark:bg-blue-950/40 px-2.5 py-0.5 rounded-lg border border-blue-200 dark:border-blue-800">
                  <KeyRound className="w-3.5 h-3.5" /> 2FA Activo
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-0.5 rounded-lg border border-amber-200 dark:border-amber-800">
                  <KeyRound className="w-3.5 h-3.5" /> 2FA Inactivo
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Sección de Selección de Avatar */}
        <div className="border-b border-slate-100 dark:border-slate-800 pb-6">
          <AvatarPicker
            selectedKey={avatarKey}
            selectedUrl={avatarUrl}
            onChange={(data) => {
              setAvatarKey(data.avatarKey);
              setAvatarUrl(data.avatarUrl);
            }}
          />
        </div>

        {/* Formulario de Perfil */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
                Nombre Completo
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
                Teléfono Celular
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="tel"
                  placeholder="+51 987654321"
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>
          </div>

          {/* Cambio de Contraseña Seguro */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-primary-600" />
              Cambio de Contraseña
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Contraseña Actual
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPassword ? 'text' : 'password'}
                    placeholder="Obligatoria si vas a cambiarla"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full pl-3.5 pr-10 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 text-xs outline-none focus:ring-2 focus:ring-primary-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword((prev) => !prev)}
                    aria-label={showCurrentPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="absolute right-3 top-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Nueva Contraseña
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    placeholder="Mínimo 8 car., Mayús, Núm, Símbolo"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-3.5 pr-10 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 text-xs outline-none focus:ring-2 focus:ring-primary-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-label={showNewPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="absolute right-3 top-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>
            <p className="text-[11px] text-slate-400">
              Al modificar tu contraseña se cerrarán las demás sesiones activas por seguridad.
            </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white font-bold text-sm shadow-lg shadow-primary-500/25 flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
          >
            {saving ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Guardar Cambios de Perfil</span>
              </>
            )}
          </button>
        </form>

        {/* Acceso a Configuración de Seguridad 2FA */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
              Autenticación de Dos Factores (2FA)
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Protege tu cuenta con Google Authenticator o Microsoft Authenticator.
            </p>
          </div>
          <Link
            to="/seguridad/2fa"
            className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5"
          >
            <span>Administrar 2FA</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </motion.div>
    </div>
  );
};
