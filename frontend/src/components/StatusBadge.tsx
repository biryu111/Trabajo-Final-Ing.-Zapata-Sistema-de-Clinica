import React from 'react';
import { EstadoCita } from '../types';
import { CheckCircle2, Clock, XCircle, UserCheck } from 'lucide-react';

interface StatusBadgeProps {
  estado: EstadoCita;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ estado, className = '' }) => {
  switch (estado) {
    case 'CONFIRMADA':
      return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300/60 dark:border-emerald-700/60 ${className}`}>
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          Confirmada
        </span>
      );
    case 'PENDIENTE':
      return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300/60 dark:border-amber-700/60 ${className}`}>
          <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          Pendiente
        </span>
      );
    case 'CANCELADA':
      return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-300/60 dark:border-rose-700/60 ${className}`}>
          <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
          Cancelada
        </span>
      );
    case 'ATENDIDA':
      return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-300/60 dark:border-blue-700/60 ${className}`}>
          <UserCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          Atendida
        </span>
      );
    default:
      return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-superficie-elevada text-texto-fuerte border border-borde ${className}`}>
          {estado}
        </span>
      );
  }
};
