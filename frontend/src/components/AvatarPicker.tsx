import React, { useState, useRef } from 'react';
import { PRESET_AVATARS, getAvatarDisplay } from '../utils/avatar.util';
import { Check, Link, Sparkles, Upload, Image as ImageIcon, X } from 'lucide-react';

interface AvatarPickerProps {
  selectedKey?: string;
  selectedUrl?: string;
  pendingFile?: File | null;
  onChange: (data: { avatarKey?: string; avatarUrl?: string; file?: File | null }) => void;
}

export const AvatarPicker: React.FC<AvatarPickerProps> = ({
  selectedKey,
  selectedUrl,
  pendingFile,
  onChange,
}) => {
  const [activeTab, setActiveTab] = useState<'presets' | 'upload' | 'url'>(
    pendingFile ? 'upload' : selectedUrl ? (selectedUrl.startsWith('data:image/') ? 'upload' : 'url') : 'presets'
  );
  const [customUrl, setCustomUrl] = useState(selectedUrl && !selectedUrl.startsWith('data:image/') ? selectedUrl : '');
  const [urlError, setUrlError] = useState('');
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSelectPreset = (key: string) => {
    onChange({ avatarKey: key, avatarUrl: undefined, file: null });
    setUploadError('');
    setUrlError('');
  };

  const handleApplyUrl = () => {
    if (!customUrl.trim()) {
      onChange({ avatarKey: selectedKey, avatarUrl: undefined, file: null });
      setUrlError('');
      return;
    }
    if (!customUrl.startsWith('https://')) {
      setUrlError('La URL debe comenzar estrictamente con https://');
      return;
    }
    setUrlError('');
    onChange({ avatarKey: undefined, avatarUrl: customUrl.trim(), file: null });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validación de formato estricto (PNG, JPG, WEBP - rechazar SVG explícitamente)
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    const fileName = file.name.toLowerCase();

    if (fileName.endsWith('.svg') || file.type === 'image/svg+xml') {
      setUploadError('El formato SVG no está permitido por motivos de seguridad.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (!allowedTypes.includes(file.type) && !['.png', '.jpg', '.jpeg', '.webp'].some(ext => fileName.endsWith(ext))) {
      setUploadError('Formato no admitido. Solo se permiten imágenes PNG, JPG o WEBP.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    // Validación de tamaño máx 5 MB
    const MAX_SIZE = 5 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      setUploadError(`La imagen supera el límite de 5 MB (${(file.size / (1024 * 1024)).toFixed(1)} MB).`);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setUploadError('');
    const previewUrl = URL.createObjectURL(file);
    onChange({
      avatarKey: undefined,
      avatarUrl: previewUrl,
      file,
    });
  };

  const handleRemoveFile = () => {
    if (fileInputRef.current) fileInputRef.current.value = '';
    onChange({ avatarKey: selectedKey, avatarUrl: undefined, file: null });
    setUploadError('');
  };

  const currentDisplay = getAvatarDisplay(selectedKey, selectedUrl, 'U');

  return (
    <div className="space-y-4">
      {/* Vista previa del avatar actual */}
      <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
        <div className="relative w-16 h-16 rounded-full overflow-hidden flex items-center justify-center shadow-inner flex-shrink-0">
          {currentDisplay.type === 'url' ? (
            <img
              src={currentDisplay.src}
              alt="Avatar seleccionado"
              className="w-full h-full object-cover"
              onError={() => setUrlError('No se pudo cargar la imagen')}
            />
          ) : currentDisplay.type === 'preset' ? (
            <div
              className={`w-full h-full bg-gradient-to-tr ${currentDisplay.bgGradient} flex items-center justify-center text-2xl shadow-sm`}
            >
              <span>{currentDisplay.emoji}</span>
            </div>
          ) : (
            <div
              className={`w-full h-full bg-gradient-to-tr ${currentDisplay.bgGradient} flex items-center justify-center text-white font-bold text-lg`}
            >
              {currentDisplay.initials}
            </div>
          )}
        </div>
        <div>
          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            Tu Avatar de Perfil
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Sube tu foto personal, elige una ilustración o vincula una imagen por URL.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('presets')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            activeTab === 'presets'
              ? 'bg-primary-50 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          Galería Ilustrada (12)
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('upload')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            activeTab === 'upload'
              ? 'bg-primary-50 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          <Upload className="w-3.5 h-3.5" />
          Subir Foto (PNG, JPG, WEBP)
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('url')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            activeTab === 'url'
              ? 'bg-primary-50 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          <Link className="w-3.5 h-3.5" />
          URL Externa (HTTPS)
        </button>
      </div>

      {/* Contenido según tab */}
      {activeTab === 'presets' && (
        <div className="grid grid-cols-4 sm:grid-cols-6 gap-3 pt-2">
          {PRESET_AVATARS.map((avatar) => {
            const isSelected = selectedKey === avatar.key && !selectedUrl && !pendingFile;
            return (
              <button
                key={avatar.key}
                type="button"
                onClick={() => handleSelectPreset(avatar.key)}
                className={`relative group p-2 rounded-2xl flex flex-col items-center gap-1.5 border transition-all ${
                  isSelected
                    ? 'border-primary-500 bg-primary-50/50 dark:bg-primary-950/30 ring-2 ring-primary-500/30'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-full bg-gradient-to-tr ${avatar.bgGradient} flex items-center justify-center text-xl shadow-sm`}
                >
                  {avatar.emoji}
                </div>
                <span className="text-[10px] font-medium text-slate-700 dark:text-slate-300 text-center truncate w-full">
                  {avatar.name}
                </span>
                {isSelected && (
                  <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-primary-600 text-white flex items-center justify-center shadow">
                    <Check className="w-2.5 h-2.5" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}

      {activeTab === 'upload' && (
        <div className="pt-2 space-y-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            className="hidden"
            id="avatar-file-upload"
          />

          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-primary-500 dark:hover:border-primary-500 rounded-2xl p-6 text-center cursor-pointer transition-colors bg-slate-50/50 dark:bg-slate-800/30 hover:bg-primary-50/30 dark:hover:bg-primary-950/20"
          >
            <div className="w-12 h-12 rounded-full bg-primary-100 dark:bg-primary-900/50 text-primary-600 dark:text-primary-300 mx-auto flex items-center justify-center mb-2">
              <Upload className="w-6 h-6" />
            </div>
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
              Haz clic para seleccionar tu foto de perfil
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              Admite PNG, JPG o WEBP (máx. 5 MB). Se redimensionará automáticamente a 256 px.
            </p>
            <p className="text-[10px] text-rose-500 font-semibold mt-0.5">
              Sin SVG por motivos de seguridad.
            </p>
          </div>

          {pendingFile && (
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2 truncate">
                <ImageIcon className="w-4 h-4 text-primary-600 flex-shrink-0" />
                <span className="truncate font-medium">{pendingFile.name}</span>
                <span className="text-[10px] text-slate-400 flex-shrink-0">
                  ({(pendingFile.size / 1024).toFixed(1)} KB)
                </span>
              </div>
              <button
                type="button"
                onClick={handleRemoveFile}
                className="text-slate-400 hover:text-rose-500 p-1"
                title="Quitar foto"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {uploadError && (
            <p className="text-xs text-rose-500 font-medium">{uploadError}</p>
          )}
        </div>
      )}

      {activeTab === 'url' && (
        <div className="pt-2 space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              URL de imagen HTTPS
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={customUrl}
                onChange={(e) => {
                  setCustomUrl(e.target.value);
                  setUrlError('');
                }}
                placeholder="https://ejemplo.com/mi-foto.jpg"
                className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
              />
              <button
                type="button"
                onClick={handleApplyUrl}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-primary-600 hover:bg-primary-700 text-white transition-colors"
              >
                Aplicar
              </button>
            </div>
            {urlError && <p className="mt-1 text-xs text-rose-500">{urlError}</p>}
          </div>
          <p className="text-[11px] text-slate-400">
            Por seguridad, solo se admiten URLs seguras (HTTPS).
          </p>
        </div>
      )}
    </div>
  );
};
