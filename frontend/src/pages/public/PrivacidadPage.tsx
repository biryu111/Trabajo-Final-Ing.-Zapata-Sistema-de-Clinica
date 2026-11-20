import React from 'react';
import { ShieldCheck, Lock, Database, UserCheck, Cloud, Server, AlertCircle } from 'lucide-react';

export const PrivacidadPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
      <div className="space-y-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-bold rounded-full border border-emerald-300 dark:border-emerald-800">
          Ley N.° 29733 — Protección de Datos Personales en el Perú
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Política de Privacidad y Tratamiento de Datos
        </h1>
        <p className="text-xs text-slate-500">
          Compromiso con la privacidad, el principio de minimización y los derechos del usuario.
        </p>
      </div>

      <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
        <p>
          <strong>Garantía de Cero Datos de Tarjeta:</strong> Esta plataforma cumple con el principio de minimización de datos (Ley N.° 29733, art. 6 y 7). La base de datos no contiene ninguna columna para números de tarjeta de crédito, CVV o fechas de caducidad.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 sm:p-10 shadow-sm space-y-8 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Database className="w-5 h-5 text-emerald-500" />
            1. Datos Personales que se Recopilan
          </h2>
          <p>
            Para el funcionamiento del prototipo académico, recopilamos únicamente los datos mínimos indispensables ingresados voluntariamente por el usuario:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Datos de Identificación:</strong> Nombre completo, correo electrónico y número de teléfono celular.</li>
            <li><strong>Datos de Agendamiento:</strong> Especialidad requerida, doctor seleccionado, fecha y hora de la cita simulada.</li>
            <li><strong>Datos de Seguridad y Auditoría:</strong> Dirección IP anonimizada, fecha/hora de inicio de sesión, intentos fallidos y eventos del registro de auditoría.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Lock className="w-5 h-5 text-emerald-500" />
            2. Finalidad del Tratamiento y Base Legal
          </h2>
          <p>
            Los datos son tratados exclusivamente para la demostración académica de un sistema de gestión clínica hospitalaria en la UNSCH. La base jurídica que legitima este tratamiento es el <strong>consentimiento libre, previo, expreso e informado</strong> otorgado al registrarse. Los datos nunca serán comercializados, cedidos ni empleados para fines publicitarios.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Server className="w-5 h-5 text-emerald-500" />
            3. Proveedores Técnicos y Terceros Encargados
          </h2>
          <p>
            El sistema utiliza infraestructura en la nube de proveedores tecnológicos reconocidos internacionalmente bajo estrictos acuerdos de procesamiento seguro:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
              <strong>Vercel Inc.:</strong> Alojamiento y despliegue del frontend cliente.
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
              <strong>Render Services Inc.:</strong> Ejecución del backend API REST en Node.js/NestJS.
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
              <strong>Neon Inc.:</strong> Base de datos PostgreSQL serverless gestionada con cifrado en reposo.
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
              <strong>Upstash Inc.:</strong> Base de datos Redis en memoria para caché distribuida y rate-limiting.
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl sm:col-span-2">
              <strong>Cloudflare Inc.:</strong> Protección de borde DNS, mitigación de ataques DDoS y captcha Cloudflare Turnstile.
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-emerald-500" />
            4. Ejercicio de los Derechos ARCO
          </h2>
          <p>
            De conformidad con la Ley N.° 29733, los titulares de los datos tienen derecho a ejercer sus derechos de <strong>Acceso, Rectificación, Cancelación y Oposición (ARCO)</strong> en cualquier momento:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Acceso:</strong> Consultar qué datos almacena la plataforma desde la sección "Mi Perfil".</li>
            <li><strong>Rectificación:</strong> Actualizar sus nombres, teléfono o credenciales.</li>
            <li><strong>Cancelación y Supresión:</strong> Solicitar la baja lógica de su cuenta con revocación automática de tokens activos.</li>
          </ul>
          <p className="pt-1">
            Para ejercer estos derechos en este entorno académico, puede utilizar las opciones de su panel o comunicarse al correo referencial <code>privacidad.demo@unsch.edu.pe</code>. La Autoridad Nacional de Protección de Datos Personales (ANPD) del Ministerio de Justicia y Derechos Humanos del Perú es la entidad tutelar competente.
          </p>
        </section>
      </div>
    </div>
  );
};
