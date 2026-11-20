import { PrismaClient, EstadoCita, EstadoPago } from '@prisma/client';
import * as crypto from 'crypto';

const prisma = new PrismaClient();

const IS_CLEAN = process.argv.includes('--clean');
const FORCE = process.argv.includes('--yes-i-am-sure');

async function main() {
  const dbUrl = process.env.DATABASE_URL || '';
  const isProd =
    process.env.NODE_ENV === 'production' ||
    dbUrl.includes('neon.tech') ||
    dbUrl.includes('render.com') ||
    dbUrl.includes('prod');

  if (isProd && !FORCE) {
    console.error(
      '⚠️ ERROR DE PROTECCIÓN: Se detectó entorno de producción. Para ejecutar seed demo en producción debe incluir --yes-i-am-sure',
    );
    process.exit(1);
  }

  if (IS_CLEAN) {
    console.log('--- Limpiando únicamente datos demo (esDemo = true) ---');
    const deleted = await prisma.usuario.deleteMany({
      where: { esDemo: true },
    });
    console.log(`✓ Eliminados ${deleted.count} usuarios demo y sus citas/pagos en cascada.`);
    return;
  }

  console.log('--- Generando datos demo (25 pacientes, ~200 citas históricas) ---');

  // 1. Obtener doctores existentes
  const doctores = await prisma.doctor.findMany({
    include: { especialidad: true },
  });

  if (doctores.length === 0) {
    console.warn('⚠️ No se encontraron doctores. Ejecute primero el seed base.');
    return;
  }

  // 2. Crear 25 pacientes ficticios con correos @demo.invalid
  const demoUsers: string[] = [];
  const nombresDemo = [
    'Lucía Quispe Huamán',
    'Mateo Cárdenas Rojas',
    'Camila Alanya Paucar',
    'Sebastián Berrocal Soto',
    'Valentina Palomino Díaz',
    'Diego Tinoco Sulca',
    'Mariana Gamboa Flores',
    'Gabriel Yaranga Mendoza',
    'Renata Añaños Carrillo',
    'Joaquín Ayala Tineo',
    'Valeria Bendezú Rivas',
    'Leonardo Calderón Vega',
    'Fabiana Ccencho Pérez',
    'Rodrigo Condeña Morales',
    'Daniela Curo Huaccachi',
    'Alonso Delgado Guillén',
    'Jimena Enciso Marcatoma',
    'Lucas Galindo Ludeña',
    'Antonella Hinojosa Prado',
    'Álvaro Luján Navarro',
    'Sofía Mallqui Ore',
    'Benjamín Medina Pillaca',
    'Micaela Obregón Romaní',
    'Ignacio Pariona Tenorio',
    'Flavia Ramos Yupanqui',
  ];

  for (let i = 0; i < 25; i++) {
    const num = String(i + 1).padStart(2, '0');
    const email = `demo${num}@demo.invalid`;
    const randomSecret = crypto.randomBytes(32).toString('hex');
    const dummyHash = crypto.createHash('sha256').update(randomSecret).digest('hex');

    const u = await prisma.usuario.upsert({
      where: { email },
      update: { esDemo: true },
      create: {
        nombre: nombresDemo[i] || `Paciente Demo ${num}`,
        email,
        passwordHash: dummyHash,
        telefono: `+51 966${String(100000 + i)}`,
        rol: 'CLIENTE',
        activo: true,
        esDemo: true,
        consultasGratis: 3,
      },
    });
    demoUsers.push(u.id);
  }
  console.log(`✓ 25 pacientes demo listos (@demo.invalid).`);

  // 3. Generar ~200 citas distribuidas en los últimos 12 meses
  const horasPosibles = ['08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '16:00', '17:00'];
  const now = new Date();
  let totalCitasCreadas = 0;

  for (let i = 0; i < 200; i++) {
    const pacienteId = demoUsers[i % demoUsers.length];
    const doctor = doctores[i % doctores.length];

    // Distribución en los últimos 360 días
    const diasAtras = Math.floor(Math.random() * 360);
    const fechaCita = new Date(now.getTime() - diasAtras * 24 * 60 * 60 * 1000);
    // Saltar domingos
    if (fechaCita.getDay() === 0) {
      fechaCita.setDate(fechaCita.getDate() + 1);
    }
    const fechaSolo = new Date(fechaCita.toISOString().split('T')[0] + 'T00:00:00.000Z');
    const horaInicio = horasPosibles[Math.floor(Math.random() * horasPosibles.length)];
    const [h, m] = horaInicio.split(':').map(Number);
    const finM = m + 30;
    const horaFin = `${String(finM >= 60 ? h + 1 : h).padStart(2, '0')}:${String(finM % 60).padStart(2, '0')}`;

    // Estado: mayoría atendidas, algunas canceladas
    const rand = Math.random();
    const estado: EstadoCita = rand < 0.15 ? EstadoCita.CANCELADA : EstadoCita.ATENDIDA;
    const estadoPago: EstadoPago =
      estado === EstadoCita.CANCELADA
        ? rand < 0.08
          ? EstadoPago.REEMBOLSADO
          : EstadoPago.PENDIENTE
        : rand < 0.2
        ? EstadoPago.GRATIS
        : EstadoPago.PAGADO;

    const monto = estadoPago === EstadoPago.GRATIS ? 0 : Number(doctor.especialidad?.precioConsulta ?? 60);

    try {
      const cita = await prisma.cita.create({
        data: {
          pacienteId,
          doctorId: doctor.id,
          fecha: fechaSolo,
          horaInicio,
          horaFin,
          estado,
          monto,
          estadoPago,
          comentarioDoctor:
            estado === EstadoCita.ATENDIDA
              ? 'Control satisfactorio. Se indicaron recomendaciones preventivas.'
              : null,
          creadoEn: new Date(fechaSolo.getTime() - 2 * 24 * 60 * 60 * 1000),
        },
      });

      if (estadoPago === EstadoPago.PAGADO || estadoPago === EstadoPago.REEMBOLSADO) {
        await prisma.pago.create({
          data: {
            citaId: cita.id,
            pacienteId,
            monto,
            metodo: 'DEMO',
            estado: estadoPago,
            creadoEn: new Date(fechaSolo.getTime() - 2 * 24 * 60 * 60 * 1000),
            reembolsadoEn: estadoPago === EstadoPago.REEMBOLSADO ? fechaSolo : null,
          },
        });
      }
      totalCitasCreadas++;
    } catch {
      // Ignorar posibles solapamientos en seed aleatorio
    }
  }

  console.log(`✓ ${totalCitasCreadas} citas históricas y pagos demo generados con éxito.`);
}

main()
  .catch((e) => {
    console.error('Error en seed.demo:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
