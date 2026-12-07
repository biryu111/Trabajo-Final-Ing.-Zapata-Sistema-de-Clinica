import { PrismaClient, TipoNoticia } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

const prisma = new PrismaClient();

async function main() {
  console.log('--- Iniciando Seeding Idempotente Seguro (Fase 4) ---');

  // 1. 15 Especialidades Médicas (Upsert idempotente con precios ficticios)
  const especialidadesData = [
    { nombre: 'Medicina General', descripcion: 'Diagnóstico general y chequeos preventivos primarios.', precioConsulta: 50 },
    { nombre: 'Pediatría', descripcion: 'Cuidado integral de la salud de niños y adolescentes.', precioConsulta: 70 },
    { nombre: 'Odontología', descripcion: 'Salud bucal, profilaxis, curaciones y odontología preventiva.', precioConsulta: 60 },
    { nombre: 'Nutrición', descripcion: 'Planes nutricionales, control metabólico y educación alimentaria.', precioConsulta: 55 },
    { nombre: 'Psicología', descripcion: 'Salud mental, bienestar emocional y terapia cognitivo-conductual.', precioConsulta: 70 },
    { nombre: 'Dermatología', descripcion: 'Tratamiento de afecciones cutáneas y rejuvenecimiento dérmico.', precioConsulta: 80 },
    { nombre: 'Gastroenterología', descripcion: 'Prevención y tratamiento de patologías digestivas y gástricas.', precioConsulta: 100 },
    { nombre: 'Neurología', descripcion: 'Diagnóstico de trastornos neurológicos y salud del sistema nervioso.', precioConsulta: 130 },
    { nombre: 'Oftalmología', descripcion: 'Evaluación de agudeza visual, descarte de glaucoma y salud ocular.', precioConsulta: 85 },
    { nombre: 'Ginecología y Obstetricia', descripcion: 'Salud integral de la mujer, control prenatal y ginecología preventiva.', precioConsulta: 90 },
    { nombre: 'Otorrinolaringología', descripcion: 'Atención especializada en oído, nariz y garganta.', precioConsulta: 90 },
    { nombre: 'Urología', descripcion: 'Salud del tracto urinario y sistema reproductor masculino.', precioConsulta: 95 },
    { nombre: 'Traumatología', descripcion: 'Tratamiento de lesiones musculoesqueléticas, fracturas y articulaciones.', precioConsulta: 100 },
    { nombre: 'Endocrinología', descripcion: 'Control de diabetes, tiroides y trastornos hormonales.', precioConsulta: 100 },
    { nombre: 'Cardiología', descripcion: 'Atención especializada en salud cardiovascular y prevención de arritmias.', precioConsulta: 120 },
  ];

  const especialidadesMap: Record<string, string> = {};

  for (const esp of especialidadesData) {
    const record = await prisma.especialidad.upsert({
      where: { nombre: esp.nombre },
      update: { descripcion: esp.descripcion, precioConsulta: esp.precioConsulta },
      create: { nombre: esp.nombre, descripcion: esp.descripcion, precioConsulta: esp.precioConsulta },
    });
    especialidadesMap[record.nombre] = record.id;
  }
  console.log('✓ 15 Especialidades médicas verificadas.');

  // 2. ~28 Doctores Ficticios (Los 4 existentes + 24 nuevos)
  const doctoresList = [
    // 4 originales
    {
      nombre: 'Dr. Roberto Mendoza',
      biografia: 'Cardiólogo senior con 15 años de experiencia. Médico ayacuchano enfocado en prevención cardiovascular.',
      especialidad: 'Cardiología',
      anosExperiencia: 15,
      universidades: 'UNSCH / Universidad Peruana Cayetano Heredia',
      formacion: 'Especialista en Cardiología Clínica y Ecocardiografía',
      idiomas: ['Español', 'Inglés'],
    },
    {
      nombre: 'Dra. Sofía Valdivia',
      biografia: 'Pediatra certificada en atención integral de la infancia con 10 años de trayectoria.',
      especialidad: 'Pediatría',
      anosExperiencia: 10,
      universidades: 'UNSCH / Universidad Nacional Mayor de San Marcos',
      formacion: 'Pediatría Integral y Neonatología Preventiva',
      idiomas: ['Español', 'Quechua'],
    },
    {
      nombre: 'Dr. Alejandro Silva',
      biografia: 'Dermatólogo clínico con maestría en fotodermatología y prevención de lesiones cutáneas.',
      especialidad: 'Dermatología',
      anosExperiencia: 12,
      universidades: 'Universidad Nacional San Luis Gonzaga / UNSCH',
      formacion: 'Dermatología Clínica y Fotodermatología',
      idiomas: ['Español', 'Inglés'],
    },
    {
      nombre: 'Dra. Elena Ramos',
      biografia: 'Médico cirujano general enfocada en atención primaria y medicina familiar integral.',
      especialidad: 'Medicina General',
      anosExperiencia: 8,
      universidades: 'Universidad Nacional de San Cristóbal de Huamanga (UNSCH)',
      formacion: 'Medicina Familiar y Atención Primaria de Salud',
      idiomas: ['Español', 'Quechua'],
    },
    // Nuevos especialistas ficticios
    {
      nombre: 'Dr. Carlos Huamán Tineo',
      biografia: 'Médico general con 8 años atendiendo en consultorios de Huamanga. Atención bilingüe en español y quechua.',
      especialidad: 'Medicina General',
      anosExperiencia: 8,
      universidades: 'UNSCH (Huamanga)',
      formacion: 'Medicina General y Salud Comunitaria',
      idiomas: ['Español', 'Quechua'],
    },
    {
      nombre: 'Dra. Patricia Bendezú Vega',
      biografia: 'Especialista en medicina preventiva comunitaria y chequeos integrales para adultos mayores.',
      especialidad: 'Medicina General',
      anosExperiencia: 7,
      universidades: 'UNSCH / Universidad de San Martín de Porres',
      formacion: 'Atención Integral del Adulto Mayor y Prevención',
      idiomas: ['Español', 'Quechua'],
    },
    {
      nombre: 'Dr. Mateo Sulca Quispe',
      biografia: 'Pediatra neonatólogo con amplia experiencia en control del crecimiento y desarrollo del niño.',
      especialidad: 'Pediatría',
      anosExperiencia: 11,
      universidades: 'UNSCH / Universidad Peruana Cayetano Heredia',
      formacion: 'Especialidad en Pediatría y Cuidados Neonatales',
      idiomas: ['Español', 'Quechua'],
    },
    {
      nombre: 'Dra. Lucía Alanya Prado',
      biografia: 'Odontóloga especialista en rehabilitación oral y estética dental mínimamente invasiva.',
      especialidad: 'Odontología',
      anosExperiencia: 9,
      universidades: 'UNSCH / Universidad Científica del Sur',
      formacion: 'Cirujano Dentista - Diplomado en Estética Dental',
      idiomas: ['Español', 'Inglés'],
    },
    {
      nombre: 'Dr. Javier Cárdenas Soto',
      biografia: 'Cirujano dentista enfocado en endodoncia, ortodoncia preventiva y profilaxis dental.',
      especialidad: 'Odontología',
      anosExperiencia: 6,
      universidades: 'Universidad Nacional de San Cristóbal de Huamanga',
      formacion: 'Endodoncia Clínica y Odontología Preventiva',
      idiomas: ['Español'],
    },
    {
      nombre: 'Lic. Claudia Paucar Yaranga',
      biografia: 'Nutricionista clínica enfocada en terapia nutricional para diabetes, sobrepeso y salud deportiva.',
      especialidad: 'Nutrición',
      anosExperiencia: 7,
      universidades: 'UNSCH / UNMSM',
      formacion: 'Licenciada en Nutrición Humana y Dietética',
      idiomas: ['Español', 'Quechua'],
    },
    {
      nombre: 'Lic. Diego Berrocal Díaz',
      biografia: 'Nutricionista materno-infantil y docente con énfasis en alimentación andina saludable.',
      especialidad: 'Nutrición',
      anosExperiencia: 5,
      universidades: 'Universidad Nacional de San Cristóbal de Huamanga',
      formacion: 'Nutrición Materno-Infantil y Salud Andina',
      idiomas: ['Español', 'Quechua'],
    },
    {
      nombre: 'Psic. Gabriela Palomino Gamboa',
      biografia: 'Psicóloga clínica y terapeuta cognitivo-conductual con 9 años de experiencia en manejo del estrés.',
      especialidad: 'Psicología',
      anosExperiencia: 9,
      universidades: 'UNSCH / Pontificia Universidad Católica del Perú',
      formacion: 'Psicología Clínica y Terapia Cognitivo-Conductual',
      idiomas: ['Español', 'Quechua'],
    },
    {
      nombre: 'Psic. Fernando Añaños Ayala',
      biografia: 'Especialista en psicología de la salud y acompañamiento emocional familiar en Huamanga.',
      especialidad: 'Psicología',
      anosExperiencia: 8,
      universidades: 'UNSCH (Huamanga)',
      formacion: 'Psicología de la Salud y Terapia Familiar',
      idiomas: ['Español', 'Quechua'],
    },
    {
      nombre: 'Dra. Vanessa Carrillo Curo',
      biografia: 'Dermatóloga con enfoque en dermatología pediátrica y tratamiento integral de acné.',
      especialidad: 'Dermatología',
      anosExperiencia: 7,
      universidades: 'UNSCH / Universidad Nacional Federico Villarreal',
      formacion: 'Dermatología Médica y Pediátrica',
      idiomas: ['Español', 'Inglés'],
    },
    {
      nombre: 'Dr. Ricardo Romaní Galindo',
      biografia: 'Gastroenterólogo clínico con entrenamiento en endoscopía diagnóstica y patologías gástricas.',
      especialidad: 'Gastroenterología',
      anosExperiencia: 13,
      universidades: 'UNSCH / UPCH',
      formacion: 'Gastroenterología Clínica y Endoscopía Digestiva',
      idiomas: ['Español', 'Inglés'],
    },
    {
      nombre: 'Dra. Mónica Tenorio Ludeña',
      biografia: 'Especialista en aparato digestivo, síndrome de intestino irritable y salud hepática.',
      especialidad: 'Gastroenterología',
      anosExperiencia: 10,
      universidades: 'UNSCH / UNMSM',
      formacion: 'Hepatología y Enfermedades Digestivas',
      idiomas: ['Español', 'Quechua'],
    },
    {
      nombre: 'Dr. Víctor Hinojosa Luján',
      biografia: 'Neurólogo con 14 años de experiencia en evaluación de cefaleas crónicas, epilepsia y trastornos motores.',
      especialidad: 'Neurología',
      anosExperiencia: 14,
      universidades: 'UNSCH / Instituto Nacional de Ciencias Neurológicas',
      formacion: 'Neurología Clínica y Neurofisiología',
      idiomas: ['Español', 'Inglés'],
    },
    {
      nombre: 'Dra. Andrea Mallqui Pillaca',
      biografia: 'Oftalmóloga certificada en descarte temprano de glaucoma, catarata y salud ocular integral.',
      especialidad: 'Oftalmología',
      anosExperiencia: 9,
      universidades: 'UNSCH / Instituto Nacional de Oftalmología (INO)',
      formacion: 'Oftalmología Clínica y Prevención de Ceguera',
      idiomas: ['Español', 'Quechua'],
    },
    {
      nombre: 'Dr. Jorge Navarro Pariona',
      biografia: 'Cirujano oftalmólogo con experiencia en cirugía refractiva y corrección visual.',
      especialidad: 'Oftalmología',
      anosExperiencia: 11,
      universidades: 'UNSCH / UPCH',
      formacion: 'Cirugía Oftalmológica y Segmento Anterior',
      idiomas: ['Español', 'Inglés'],
    },
    {
      nombre: 'Dra. Carmen Ccencho Yupanqui',
      biografia: 'Ginecóloga obstetra con 12 años acompañando a madres en control prenatal y salud ginecológica.',
      especialidad: 'Ginecología y Obstetricia',
      anosExperiencia: 12,
      universidades: 'UNSCH / Instituto Nacional Materno Perinatal',
      formacion: 'Ginecología Integral y Monitoreo Fetal',
      idiomas: ['Español', 'Quechua'],
    },
    {
      nombre: 'Dr. Hugo Delgado Condeña',
      biografia: 'Médico ginecólogo enfocado en prevención del cáncer de cuello uterino y salud reproductiva.',
      especialidad: 'Ginecología y Obstetricia',
      anosExperiencia: 10,
      universidades: 'UNSCH / UNMSM',
      formacion: 'Colposcopía y Prevención Oncológica Ginecológica',
      idiomas: ['Español'],
    },
    {
      nombre: 'Dr. Luis Enciso Guillén',
      biografia: 'Otorrinolaringólogo especializado en patologías de oído, fosas nasales y cuerdas vocales.',
      especialidad: 'Otorrinolaringología',
      anosExperiencia: 13,
      universidades: 'UNSCH / Hospital Nacional Dos de Mayo',
      formacion: 'Otorrinolaringología Médica y Audiología',
      idiomas: ['Español', 'Inglés'],
    },
    {
      nombre: 'Dr. Manuel Obregón Tinoco',
      biografia: 'Urólogo con amplia trayectoria en salud prostática, litiasis renal y urología preventiva.',
      especialidad: 'Urología',
      anosExperiencia: 16,
      universidades: 'UNSCH / Hospital Nacional Edgardo Rebagliati',
      formacion: 'Urología General, Litotricia y Uro-oncología',
      idiomas: ['Español', 'Inglés'],
    },
    {
      nombre: 'Dr. Daniel Medina Flores',
      biografia: 'Traumatólogo y ortopedista con 11 años tratando lesiones articulares, fracturas y patologías de columna.',
      especialidad: 'Traumatología',
      anosExperiencia: 11,
      universidades: 'UNSCH / Hospital Guillermo Almenara',
      formacion: 'Cirugía Ortopédica y Traumatología Articular',
      idiomas: ['Español'],
    },
    {
      nombre: 'Dra. Rosa Ayala Morales',
      biografia: 'Médico traumatóloga enfocada en medicina física, rehabilitación articular y artrosis.',
      especialidad: 'Traumatología',
      anosExperiencia: 8,
      universidades: 'UNSCH / Universidad Nacional San Agustín',
      formacion: 'Rehabilitación Musculoesquelética y Artrosis',
      idiomas: ['Español', 'Quechua'],
    },
    {
      nombre: 'Dra. Silvia Tinoco Rivas',
      biografia: 'Endocrinóloga clínica experta en control intensivo de diabetes mellitus y trastornos de tiroides.',
      especialidad: 'Endocrinología',
      anosExperiencia: 14,
      universidades: 'UNSCH / UPCH',
      formacion: 'Endocrinología y Metabolismo Clínico',
      idiomas: ['Español', 'Inglés'],
    },
    {
      nombre: 'Dr. César Calderón Marcatoma',
      biografia: 'Cardiólogo clínico con enfoque en hipertensión arterial, ecocardiografía y prevención de infartos.',
      especialidad: 'Cardiología',
      anosExperiencia: 12,
      universidades: 'UNSCH / Instituto Nacional Cardiovascular (INCOR)',
      formacion: 'Cardiología Preventiva y Hemodinamia',
      idiomas: ['Español', 'Quechua'],
    },
    {
      nombre: 'Dra. Beatriz Yaranga Ore',
      biografia: 'Endocrinóloga especializada en metabolismo óseo, síndrome metabólico y nutrición endocrina.',
      especialidad: 'Endocrinología',
      anosExperiencia: 9,
      universidades: 'UNSCH / UNMSM',
      formacion: 'Trastornos de Tiroides y Metabolismo Mineral',
      idiomas: ['Español', 'Quechua'],
    },
  ];

  for (const doc of doctoresList) {
    const especialidadId = especialidadesMap[doc.especialidad];
    if (!especialidadId) continue;

    let doctorRecord = await prisma.doctor.findFirst({
      where: { nombre: doc.nombre },
    });

    if (!doctorRecord) {
      await prisma.doctor.create({
        data: {
          nombre: doc.nombre,
          biografia: doc.biografia,
          especialidadId,
          activo: true,
          anosExperiencia: doc.anosExperiencia || 10,
          universidades: doc.universidades,
          formacion: doc.formacion,
          idiomas: doc.idiomas,
          horarios: {
            create: [
              { diaSemana: 1, horaInicio: '08:30', horaFin: '13:00' },
              { diaSemana: 2, horaInicio: '08:30', horaFin: '13:00' },
              { diaSemana: 3, horaInicio: '14:00', horaFin: '18:00' },
              { diaSemana: 4, horaInicio: '14:00', horaFin: '18:00' },
              { diaSemana: 5, horaInicio: '09:00', horaFin: '14:00' },
            ],
          },
        },
      });
    } else {
      await prisma.doctor.update({
        where: { id: doctorRecord.id },
        data: {
          biografia: doc.biografia,
          especialidadId,
          anosExperiencia: doc.anosExperiencia || 10,
          universidades: doc.universidades,
          formacion: doc.formacion,
          idiomas: doc.idiomas,
        },
      });
    }
  }
  console.log(`✓ ${doctoresList.length} Doctores ficticios verificados e inicializados.`);

  // 3. 7 Noticias Iniciales del Carrusel (Extra/12 Sección 3)
  const noticiasCarrusel = [
    {
      titulo: 'Regístrate y recibe 3 consultas gratis',
      subtitulo: 'Promoción ficticia de bienvenida para pacientes nuevos',
      imagenUrl: '/images/news/promo-bienvenida.webp',
      tipo: TipoNoticia.PROMO,
      ctaTexto: 'Crear cuenta',
      ctaEnlace: '/registro',
      orden: 1,
    },
    {
      titulo: 'Chequeo preventivo integral con 30 % de descuento',
      subtitulo: 'Descuento ficticio válido este mes en Medicina General',
      imagenUrl: '/images/news/chequeo-preventivo.webp',
      tipo: TipoNoticia.OFERTA,
      ctaTexto: 'Ver doctores',
      ctaEnlace: '/cliente/dashboard',
      orden: 2,
    },
    {
      titulo: 'Conoce a nuestro equipo de más de 20 especialistas',
      subtitulo: 'Doctores ficticios de 15 especialidades para tu bienestar',
      imagenUrl: '/images/news/equipo-medico.webp',
      tipo: TipoNoticia.DOCTORES,
      ctaTexto: 'Ver equipo',
      ctaEnlace: '/cliente/dashboard',
      orden: 3,
    },
    {
      titulo: 'Reserva tu cita en segundos, a cualquier hora',
      subtitulo: 'Disponibilidad en tiempo real desde tu celular o computadora',
      imagenUrl: '/images/news/reserva-online.webp',
      tipo: TipoNoticia.INFO,
      ctaTexto: 'Cómo funciona',
      ctaEnlace: '/#como-funciona',
      orden: 4,
    },
    {
      titulo: 'Noviembre: mes de la prevención de la diabetes',
      subtitulo: 'Día Mundial de la Diabetes: 14 de noviembre',
      imagenUrl: '/images/news/prevencion-diabetes.webp',
      tipo: TipoNoticia.CAMPANA,
      ctaTexto: 'Calendario de salud',
      ctaEnlace: '/calendario-salud',
      orden: 5,
    },
    {
      titulo: 'Asistente virtual de salud con IA',
      subtitulo: 'Disponible para usuarios V.I.P. con acceso habilitado por el administrador',
      imagenUrl: '/images/news/asistente-ia.webp',
      tipo: TipoNoticia.NOVEDAD,
      ctaTexto: 'Ver más',
      ctaEnlace: '/asistente-ia',
      orden: 6,
    },
    {
      titulo: 'Visítanos en el corazón de Huamanga',
      subtitulo: 'Dirección referencial ficticia, Jr. Ayacucho 123, Ayacucho',
      imagenUrl: '/images/news/sede-huamanga.webp',
      tipo: TipoNoticia.INFO,
      ctaTexto: 'Cómo llegar',
      ctaEnlace: '/ubicacion',
      orden: 7,
    },
  ];

  for (const n of noticiasCarrusel) {
    const existe = await prisma.noticia.findFirst({
      where: { titulo: n.titulo },
    });
    if (!existe) {
      if (n.titulo === 'Asistente virtual de salud con IA') {
        const noticiaObsoleta = await prisma.noticia.findFirst({
          where: { titulo: 'Muy pronto: Asistente de IA 🔒' },
        });

        if (noticiaObsoleta) {
          await prisma.noticia.update({
            where: { id: noticiaObsoleta.id },
            data: {
              titulo: n.titulo,
              subtitulo: n.subtitulo,
              imagenUrl: n.imagenUrl,
              tipo: n.tipo,
              ctaTexto: n.ctaTexto,
              ctaEnlace: n.ctaEnlace,
              orden: n.orden,
              activa: true,
            },
          });
          continue;
        }
      }

      await prisma.noticia.create({
        data: {
          titulo: n.titulo,
          subtitulo: n.subtitulo,
          imagenUrl: n.imagenUrl,
          tipo: n.tipo,
          ctaTexto: n.ctaTexto,
          ctaEnlace: n.ctaEnlace,
          orden: n.orden,
          activa: true,
        },
      });
    }
  }
  console.log('✓ 7 Noticias del carrusel inicial verificadas.');

  // 4. Calendario de Eventos de Salud (Extra/12 Sección 4)
  const eventosSaludData = [
    {
      titulo: 'Día Mundial contra el Cáncer',
      descripcion: 'Prevención, diagnóstico precoz y promoción de hábitos saludables.',
      fecha: new Date('2026-02-04T00:00:00.000Z'),
      categoria: 'Prevención Oncológica',
      color: '#EC4899',
      esCampanaGratuita: true,
    },
    {
      titulo: 'Día Mundial de la Tuberculosis',
      descripcion: 'Concientización y descarte respiratorio preventivo.',
      fecha: new Date('2026-03-24T00:00:00.000Z'),
      categoria: 'Salud Respiratoria',
      color: '#06B6D4',
      esCampanaGratuita: false,
    },
    {
      titulo: 'Día Mundial de la Salud',
      descripcion: 'Celebración global del acceso universal a la salud de calidad.',
      fecha: new Date('2026-04-07T00:00:00.000Z'),
      categoria: 'Salud Integral',
      color: '#10B981',
      esCampanaGratuita: true,
    },
    {
      titulo: 'Día Mundial de la Hipertensión',
      descripcion: 'Medición de presión arterial y control de factores de riesgo cardiovascular.',
      fecha: new Date('2026-05-17T00:00:00.000Z'),
      categoria: 'Cardiovascular',
      color: '#F43F5E',
      esCampanaGratuita: true,
    },
    {
      titulo: 'Día Mundial sin Tabaco',
      descripcion: 'Promoción de espacios libres de humo y salud pulmonar.',
      fecha: new Date('2026-05-31T00:00:00.000Z'),
      categoria: 'Prevención',
      color: '#F59E0B',
      esCampanaGratuita: false,
    },
    {
      titulo: 'Día Mundial del Corazón',
      descripcion: 'Cuidado miocárdico, electrocardiogramas y actividad física.',
      fecha: new Date('2026-09-29T00:00:00.000Z'),
      categoria: 'Cardiovascular',
      color: '#EF4444',
      esCampanaGratuita: true,
    },
    {
      titulo: 'Día Mundial de la Salud Mental',
      descripcion: 'Sensibilización sobre bienestar emocional y apoyo psicológico.',
      fecha: new Date('2026-10-10T00:00:00.000Z'),
      categoria: 'Salud Mental',
      color: '#8B5CF6',
      esCampanaGratuita: false,
    },
    {
      titulo: 'Día Mundial del Lavado de Manos',
      descripcion: 'Técnicas de higiene básica para prevención de enfermedades infecciosas.',
      fecha: new Date('2026-10-15T00:00:00.000Z'),
      categoria: 'Higiene y Prevención',
      color: '#3B82F6',
      esCampanaGratuita: true,
    },
    {
      titulo: 'Día Mundial de la Alimentación',
      descripcion: 'Nutrición balanceada, seguridad alimentaria y aprovechamiento de recursos locales.',
      fecha: new Date('2026-10-16T00:00:00.000Z'),
      categoria: 'Nutrición',
      color: '#10B981',
      esCampanaGratuita: false,
    },
    {
      titulo: 'Día Mundial de la Diabetes',
      descripcion: 'Tamizaje de glucosa capilar, orientación nutricional y estilo de vida.',
      fecha: new Date('2026-11-14T00:00:00.000Z'),
      categoria: 'Endocrinología',
      color: '#3B82F6',
      esCampanaGratuita: true,
    },
  ];

  for (const ev of eventosSaludData) {
    const existe = await prisma.eventoSalud.findFirst({
      where: { titulo: ev.titulo },
    });
    if (!existe) {
      await prisma.eventoSalud.create({
        data: ev,
      });
    }
  }
  console.log('✓ 10 Eventos del calendario de salud verificados.');

  // 5. Configuración inicial del Asistente Virtual IA (Fase 7 - Extra/14)
  await prisma.configuracion.upsert({
    where: { clave: 'asistente_activo' },
    update: {},
    create: { clave: 'asistente_activo', valor: true },
  });
  await prisma.configuracion.upsert({
    where: { clave: 'asistente_tope_global_diario' },
    update: {},
    create: { clave: 'asistente_tope_global_diario', valor: 200 },
  });
  console.log('✓ Configuración inicial del Asistente IA verificada.');

  console.log('--- Seeding seguro de Fase 4 completado exitosamente ---');
}

main()
  .catch((e) => {
    console.error('Error durante el seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
