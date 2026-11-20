import React from 'react';
import { HeartHandshake, Shield, Sparkles, Award, Users, Clock, MapPin, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

export const NosotrosPage: React.FC = () => {
  const hitos = [
    {
      anio: '2016',
      titulo: 'Nacimiento en Huamanga',
      descripcion:
        'Un pequeño grupo de médicos ayacuchanos funda la iniciativa con consultorios de medicina general y pediatría para acercar la salud a las familias de la región.',
    },
    {
      anio: '2019',
      titulo: 'Expansión de Especialidades',
      descripcion:
        'Se incorporan cardiología, ginecología y odontología, duplicando la capacidad de atención ambulatoria en la sede de Jr. Ayacucho.',
    },
    {
      anio: '2021',
      titulo: 'Transformación Digital',
      descripcion:
        'Lanzamiento de la plataforma de reserva de turnos en línea y recordatorios digitales para pacientes y doctores.',
    },
    {
      anio: '2026',
      titulo: 'Innovación Académica y Asistente Virtual',
      descripcion:
        'Consolidación del sistema universitario con pasarela demo, analítica clínica y preparación para el asistente virtual de orientación en salud.',
    },
  ];

  const equipo = [
    {
      nombre: 'Dr. Roberto Mendoza',
      cargo: 'Director Médico Ficticio',
      especialidad: 'Cardiología',
      experiencia: '15 años de experiencia',
    },
    {
      nombre: 'Dra. Sofía Valdivia',
      cargo: 'Coordinadora de Pediatría',
      especialidad: 'Pediatría y Desarrollo Infantil',
      experiencia: '10 años de experiencia',
    },
    {
      nombre: 'Dra. Elena Ramos',
      cargo: 'Jefa de Atención Primaria',
      especialidad: 'Medicina General y Familiar',
      experiencia: '12 años de experiencia',
    },
    {
      nombre: 'Dr. Alejandro Silva',
      cargo: 'Especialista Consultor',
      especialidad: 'Dermatología Clínica',
      experiencia: '8 años de experiencia',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 space-y-16">
      {/* Encabezado Principal */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-xs font-bold rounded-full border border-amber-300 dark:border-amber-800">
          Historia ficticia creada con fines académicos
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Cuidado con calidez y vocación en el corazón de Ayacucho
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed">
          Nuestra misión es acercar una atención médica integral y accesible, uniendo la vocación de servicio con soluciones tecnológicas modernas para nuestra comunidad.
        </p>
      </div>

      {/* Misión, Visión y Valores */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-sm space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <HeartHandshake className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Nuestra Misión</h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Brindar atención médica preventiva y curativa con altos estándares de calidad humana, promoviendo el bienestar de las familias ayacuchanas mediante procesos ágiles y confiables.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-sm space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-teal-100 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Nuestra Visión</h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Ser la red médica universitaria referencial del centro-sur del Perú, reconocida por su innovación en salud digital, transparencia y accesibilidad para cada paciente.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-sm space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Shield className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Nuestros Valores</h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Ética profesional, empatía incondicional, innovación continua, compromiso con la comunidad y respeto irrestricto a los derechos del paciente.
          </p>
        </div>
      </div>

      {/* Línea de Tiempo */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 sm:p-12 shadow-sm space-y-8">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
            Nuestra Trayectoria (Ficticia)
          </span>
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            10 años cuidando la salud de la región
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
          {hitos.map((h, idx) => (
            <div key={idx} className="relative space-y-3 p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60">
              <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{h.anio}</span>
              <h4 className="font-bold text-slate-900 dark:text-white text-sm">{h.titulo}</h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{h.descripcion}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Equipo Médico Ficticio */}
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
            Liderazgo Académico
          </span>
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            Equipo Médico Coordinador
          </h2>
          <p className="text-xs text-slate-500">
            Perfiles de demostración académica diseñados con fines universitarios.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {equipo.map((med, idx) => (
            <div
              key={idx}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 text-center shadow-sm space-y-3"
            >
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold text-xl flex items-center justify-center mx-auto">
                {med.nombre.split(' ')[1]?.[0] || 'D'}
              </div>
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">{med.nombre}</h4>
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">{med.cargo}</p>
                <p className="text-xs text-slate-500 mt-1">{med.especialidad}</p>
              </div>
              <span className="inline-block px-3 py-1 bg-slate-100 dark:bg-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-400 rounded-full">
                {med.experiencia}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
