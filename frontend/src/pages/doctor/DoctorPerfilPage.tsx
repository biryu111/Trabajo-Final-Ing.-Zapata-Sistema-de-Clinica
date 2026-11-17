import React, { useState, useEffect } from 'react';
import { doctorApi } from '../../services/api';
import { Doctor } from '../../types';
import { Stethoscope, Save, Loader2, CheckCircle2, AlertCircle, Award } from 'lucide-react';
import { AvatarPicker } from '../../components/AvatarPicker';
import { getAvatarDisplay } from '../../utils/avatar.util';

export const DoctorPerfilPage: React.FC = () => {
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [biografia, setBiografia] = useState('');
  const [avatarKey, setAvatarKey] = useState<string | undefined>();
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadDoctorProfile = async () => {
    try {
      setLoading(true);
      const data = await doctorApi.getPerfil();
      setDoctor(data);
      setBiografia(data.biografia || '');
      setAvatarKey(data.usuario?.avatarKey);
      setAvatarUrl(data.usuario?.avatarUrl);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDoctorProfile();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const updated = await doctorApi.actualizarPerfil({
        biografia: biografia.trim() || undefined,
        avatarKey,
        avatarUrl,
      });
      setDoctor(updated);
      setFeedback({ type: 'success', text: 'Perfil profesional actualizado correctamente.' });
      setTimeout(() => setFeedback(null), 4000);
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Error al actualizar el perfil profesional',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-12 text-center text-sm text-slate-500">Cargando perfil médico...</div>;
  }

  const avatarDisplay = getAvatarDisplay(avatarKey, avatarUrl, doctor?.nombre);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      {/* Encabezado */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
          <Stethoscope className="w-7 h-7 text-primary-600" />
          Mi Perfil Profesional Médico
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Actualiza tu presentación clínica y avatar visible para los pacientes en la reserva de citas.
        </p>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-2xl text-xs flex items-center gap-2 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
              : 'bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-sm space-y-6">
        {/* Datos fijos del doctor */}
        <div className="flex flex-col sm:flex-row items-center gap-5 p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
          <div className="w-16 h-16 rounded-full overflow-hidden flex items-center justify-center flex-shrink-0 shadow-inner">
            {avatarDisplay.type === 'url' ? (
              <img
                src={avatarDisplay.src}
                alt={doctor?.nombre}
                className="w-full h-full object-cover"
              />
            ) : avatarDisplay.type === 'preset' ? (
              <div
                className={`w-full h-full bg-gradient-to-tr ${avatarDisplay.bgGradient} flex items-center justify-center text-3xl shadow-sm`}
              >
                {avatarDisplay.emoji}
              </div>
            ) : (
              <div
                className={`w-full h-full bg-gradient-to-tr ${avatarDisplay.bgGradient} flex items-center justify-center text-white font-bold text-2xl`}
              >
                {avatarDisplay.initials}
              </div>
            )}
          </div>

          <div className="flex-1 text-center sm:text-left">
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {doctor?.nombre}
            </h3>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-primary-50 dark:bg-primary-950 text-primary-700 dark:text-primary-300 border border-primary-200 dark:border-primary-800 flex items-center gap-1">
                <Award className="w-3.5 h-3.5" />
                {doctor?.especialidad?.nombre || 'Medicina General'}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                (Especialidad administrada por el personal de gestión)
              </span>
            </div>
          </div>
        </div>

        {/* Selector de Avatar */}
        <div className="border-t border-b border-slate-100 dark:border-slate-800 py-6">
          <AvatarPicker
            selectedKey={avatarKey}
            selectedUrl={avatarUrl}
            onChange={(data) => {
              setAvatarKey(data.avatarKey);
              setAvatarUrl(data.avatarUrl);
            }}
          />
        </div>

        {/* Biografía editable */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Biografía y Trayectoria Profesional
              </label>
              <span className="text-[11px] text-slate-400">
                {biografia.length}/1000
              </span>
            </div>
            <textarea
              rows={5}
              maxLength={1000}
              value={biografia}
              onChange={(e) => setBiografia(e.target.value)}
              placeholder="Describe tu formación académica, posgrados, áreas de interés clínico y experiencia profesional para que tus pacientes te conozcan..."
              className="w-full p-4 text-xs rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-primary-500 leading-relaxed"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white font-bold text-sm shadow-lg shadow-primary-500/25 flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
          >
            {saving ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Guardar Cambios de Perfil Médico</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
