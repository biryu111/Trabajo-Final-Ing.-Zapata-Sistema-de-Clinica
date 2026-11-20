import React from 'react';
import { Shield, FileText, AlertTriangle, Scale, Lock, BookOpen } from 'lucide-react';

export const TerminosPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
      <div className="space-y-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-xs font-bold rounded-full border border-amber-300 dark:border-amber-800">
          Documento demostrativo para fines académicos
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Términos y Condiciones de Uso
        </h1>
        <p className="text-xs text-slate-500">Última actualización: Noviembre de 2026</p>
      </div>

      <div className="p-4 bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-2xl text-xs text-amber-900 dark:text-amber-200 leading-relaxed flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
        <p>
          <strong>Aviso de Naturaleza Académica:</strong> El presente sitio web es un proyecto universitario desarrollado con propósitos exclusivamente educativos para la Universidad Nacional de San Cristóbal de Huamanga (UNSCH). No constituye un establecimiento de salud ni presta servicios médicos clínicos vinculantes.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 sm:p-10 shadow-sm space-y-8 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Scale className="w-5 h-5 text-emerald-500" />
            1. Aceptación de los Términos
          </h2>
          <p>
            Al acceder, navegar o utilizar las funcionalidades de este prototipo web (en adelante, la "Plataforma"), el usuario declara haber leído, comprendido y aceptado en su totalidad estos Términos y Condiciones. Si no está de acuerdo con alguno de los puntos, debe abstenerse de usar la plataforma.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Shield className="w-5 h-5 text-emerald-500" />
            2. Inexistencia de Relación Médico-Paciente Real
          </h2>
          <p>
            La información expuesta sobre doctores, especialidades, turnos de atención y precios es de carácter enteramente ficticio y demostrativo. Las citas reservadas a través de la plataforma son simulaciones digitales y no dan derecho a atención médica en ningún centro de salud físico. En caso de una urgencia médica real, acuda de inmediato a un hospital o llame al <strong>106 (SAMU)</strong>.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Lock className="w-5 h-5 text-emerald-500" />
            3. Registro de Cuentas y Seguridad
          </h2>
          <p>
            El usuario es responsable de mantener la confidencialidad de sus credenciales. La plataforma implementa medidas de seguridad técnicas como autenticación de dos factores (2FA), bloqueo progresivo de accesos ante intentos fallidos reiterados y cifrado de contraseñas con bcrypt. Se prohíbe el uso de contraseñas de uso personal bancario o sensible.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-500" />
            4. Pasarela de Pagos Demostrativa
          </h2>
          <p>
            El módulo de pagos disponible en la plataforma es una simulación de interfaz con fines didácticos. No procesa transacciones bancarias, no cobra comisiones ni almacena números de tarjeta de crédito o débito. La plataforma rechaza la introducción de datos financieros reales.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-emerald-500" />
            5. Propiedad Intelectual y Créditos
          </h2>
          <p>
            El código fuente y arquitectura fueron concebidos con fines académicos. Las ilustraciones y fotografías provienen de recursos de código abierto y repositorios con licencia libre (Unsplash/Pexels), cuyos créditos se encuentran documentados.
          </p>
        </section>
      </div>
    </div>
  );
};
