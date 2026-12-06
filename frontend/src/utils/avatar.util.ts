export interface AvatarOption {
  key: string;
  name: string;
  bgGradient: string;
  emoji: string;
}

export type AvatarDisplay =
  | { type: 'url'; src: string }
  | { type: 'preset'; key: string; name: string; bgGradient: string; emoji: string }
  | { type: 'initials'; initials: string; bgGradient: string };

export const PRESET_AVATARS: AvatarOption[] = [
  { key: 'avatar-1', name: 'Médico', bgGradient: 'from-blue-500 to-cyan-500', emoji: '👨‍⚕️' },
  { key: 'avatar-2', name: 'Médica', bgGradient: 'from-emerald-500 to-teal-500', emoji: '👩‍⚕️' },
  { key: 'avatar-3', name: 'Estudiante', bgGradient: 'from-purple-500 to-indigo-500', emoji: '🧑‍🎓' },
  { key: 'avatar-4', name: 'Especialista', bgGradient: 'from-rose-500 to-pink-500', emoji: '🩺' },
  { key: 'avatar-5', name: 'Investigador', bgGradient: 'from-amber-500 to-orange-500', emoji: '🔬' },
  { key: 'avatar-6', name: 'Salud Dental', bgGradient: 'from-cyan-500 to-blue-600', emoji: '🦷' },
  { key: 'avatar-7', name: 'Corazón Sano', bgGradient: 'from-red-500 to-rose-600', emoji: '❤️‍🩹' },
  { key: 'avatar-8', name: 'Bienestar', bgGradient: 'from-emerald-400 to-green-600', emoji: '🌿' },
  { key: 'avatar-9', name: 'Paciente Joven', bgGradient: 'from-sky-400 to-indigo-600', emoji: '😊' },
  { key: 'avatar-10', name: 'Paciente Senior', bgGradient: 'from-violet-500 to-purple-700', emoji: '👓' },
  { key: 'avatar-11', name: 'Cuidados', bgGradient: 'from-amber-400 to-yellow-600', emoji: '🌟' },
  { key: 'avatar-12', name: 'Vida Plena', bgGradient: 'from-teal-400 to-emerald-700', emoji: '🧘' },
];

export function getAvatarDisplay(
  avatarKey?: string,
  avatarUrl?: string,
  userName?: string
): AvatarDisplay {
  if (avatarUrl && (avatarUrl.startsWith('https://') || avatarUrl.startsWith('data:image/'))) {
    return { type: 'url', src: avatarUrl };
  }
  if (avatarKey) {
    const found = PRESET_AVATARS.find((a) => a.key === avatarKey);
    if (found) {
      return { type: 'preset', ...found };
    }
  }
  const parts = (userName || '').trim().split(/\s+/).filter(Boolean);
  const initials =
    parts.length > 0
      ? parts
          .map((n) => n[0])
          .slice(0, 2)
          .join('')
          .toUpperCase()
      : 'U';

  return { type: 'initials', initials, bgGradient: 'from-primary-600 to-secondary-600' };
}
