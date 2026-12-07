import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { AuditService } from '../audit/audit.service';
import { CambiosTemporalesService } from '../cambios-temporales/cambios-temporales.service';
import { CambiarRolDto, MantenimientoDto } from './admin.dto';
import { Prisma, Rol, EstadoCita } from '@prisma/client';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redisService: RedisService,
    private readonly auditService: AuditService,
    private readonly cambiosTemporalesService: CambiosTemporalesService,
  ) {}

  async getDashboardMetrics() {
    const hoyStr = new Date().toISOString().split('T')[0];
    const inicioHoy = new Date(hoyStr + 'T00:00:00.000Z');
    const finHoy = new Date(hoyStr + 'T23:59:59.999Z');

    const [
      citasHoyCount,
      doctoresActivosCount,
      clientesCount,
      totalCitasCount,
      citasPorEstado,
      doctoresTop,
    ] = await Promise.all([
      this.prisma.cita.count({
        where: { fecha: { gte: inicioHoy, lte: finHoy } },
      }),
      this.prisma.doctor.count({ where: { activo: true } }),
      this.prisma.usuario.count({ where: { rol: 'CLIENTE', eliminadoEn: null } }),
      this.prisma.cita.count(),
      this.prisma.cita.groupBy({
        by: ['estado'],
        _count: { id: true },
      }),
      this.prisma.doctor.findMany({
        take: 5,
        select: {
          id: true,
          nombre: true,
          especialidad: { select: { nombre: true } },
          _count: { select: { citas: true } },
        },
        orderBy: {
          citas: { _count: 'desc' },
        },
      }),
    ]);

    return {
      citasHoy: citasHoyCount,
      doctoresActivos: doctoresActivosCount,
      clientesRegistrados: clientesCount,
      totalCitas: totalCitasCount,
      citasPorEstado: citasPorEstado.map((c) => ({
        estado: c.estado,
        cantidad: c._count.id,
      })),
      doctoresMasSolicitados: doctoresTop.map((d) => ({
        id: d.id,
        nombre: d.nombre,
        especialidad: d.especialidad.nombre,
        totalCitas: d._count.citas,
      })),
    };
  }

  async getUsuarios(
    query?: string,
    rol?: Rol,
    page: number = 1,
    limit: number = 20,
  ) {
    const skip = (page - 1) * limit;
    const where: Prisma.UsuarioWhereInput = { eliminadoEn: null };

    if (query) {
      where.OR = [
        { nombre: { contains: query, mode: 'insensitive' } },
        { email: { contains: query, mode: 'insensitive' } },
      ];
    }

    if (rol) {
      where.rol = rol;
    }

    const [usuarios, total] = await Promise.all([
      this.prisma.usuario.findMany({
        where,
        select: {
          id: true,
          nombre: true,
          email: true,
          telefono: true,
          rol: true,
          activo: true,
          failedAttempts: true,
          lockStage: true,
          lockedUntil: true,
          permanentlyLocked: true,
          twoFactorEnabled: true,
          emailVerificadoEn: true,
          esDemo: true,
          asistenteActivo: true,
          asistenteCupoDiario: true,
          asistenteVenceEn: true,
          eliminadoEn: true,
          avatarKey: true,
          avatarUrl: true,
          creadoEn: true,
          _count: { select: { citas: true } },
        },
        orderBy: { creadoEn: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.usuario.count({ where }),
    ]);

    return {
      data: usuarios,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async toggleEstadoUsuario(targetUserId: string, adminId: string, ip?: string) {
    // Invariante 1: Un admin no puede desactivarse a sí mismo
    if (targetUserId === adminId) {
      throw new BadRequestException('Un administrador no puede desactivar su propia cuenta.');
    }

    const usuario = await this.prisma.usuario.findUnique({ where: { id: targetUserId } });
    if (!usuario || usuario.eliminadoEn) throw new NotFoundException('Usuario no encontrado');

    const nuevoEstado = !usuario.activo;

    // Invariante 2: No se puede desactivar al último ADMIN activo
    if (usuario.rol === 'ADMIN' && !nuevoEstado) {
      const activeAdmins = await this.prisma.usuario.count({
        where: { rol: 'ADMIN', activo: true, eliminadoEn: null },
      });
      if (activeAdmins <= 1) {
        throw new BadRequestException('No se puede desactivar al único administrador activo del sistema.');
      }
    }

    const estadoPrevio = { activo: usuario.activo };
    const estadoNuevo = { activo: nuevoEstado };

    const actualizado = await this.prisma.usuario.update({
      where: { id: targetUserId },
      data: {
        activo: nuevoEstado,
        tokenVersion: { increment: 1 },
      },
    });

    await this.redisService.del(`usuario:auth:${targetUserId}`);

    await this.cambiosTemporalesService.registrarCambio({
      tipo: nuevoEstado ? 'USUARIO_ACTIVADO' : 'USUARIO_DESACTIVADO',
      entidad: 'Usuario',
      entidadId: targetUserId,
      estadoPrevio,
      estadoNuevo,
      descripcion: `${nuevoEstado ? 'Activación' : 'Desactivación'} de cuenta de ${usuario.nombre} (${usuario.email})`,
      adminId,
    });

    await this.auditService.log({
      actorId: adminId,
      accion: nuevoEstado ? 'USUARIO_ACTIVADO' : 'USUARIO_DESACTIVADO',
      entidad: 'Usuario',
      entidadId: targetUserId,
      detalle: { anterior: usuario.activo, nuevo: nuevoEstado },
      ip,
    });

    return actualizado;
  }

  async cambiarRolUsuario(
    targetUserId: string,
    dto: CambiarRolDto,
    adminId: string,
    ip?: string,
  ) {
    // Invariante 1: Un admin no puede cambiar su propio rol
    if (targetUserId === adminId) {
      throw new BadRequestException('Un administrador no puede cambiar su propio rol.');
    }

    const usuario = await this.prisma.usuario.findUnique({ where: { id: targetUserId } });
    if (!usuario || usuario.eliminadoEn) throw new NotFoundException('Usuario no encontrado');

    if (usuario.rol === dto.rol) {
      return usuario;
    }

    // Invariante 2: No se puede degradar al último ADMIN activo
    if (usuario.rol === 'ADMIN' && dto.rol !== 'ADMIN') {
      const activeAdmins = await this.prisma.usuario.count({
        where: { rol: 'ADMIN', activo: true, eliminadoEn: null },
      });
      if (activeAdmins <= 1) {
        throw new BadRequestException('No se puede cambiar el rol del único administrador activo del sistema.');
      }
    }

    // Invariante 3: Promover a ADMIN exige confirmación de contraseña del admin ejecutor
    if (dto.rol === 'ADMIN') {
      const currentAdmin = await this.prisma.usuario.findUnique({ where: { id: adminId } });
      if (!currentAdmin) throw new NotFoundException('Administrador no encontrado');

      if (!dto.confirmPassword) {
        throw new ForbiddenException('Se requiere la contraseña de administrador para elevar privilegios a ADMIN.');
      }

      const isPasswordValid = await bcrypt.compare(dto.confirmPassword, currentAdmin.passwordHash);
      if (!isPasswordValid) {
        throw new ForbiddenException('Contraseña de administrador incorrecta.');
      }
    }

    const estadoPrevio = { rol: usuario.rol };
    const estadoNuevo = { rol: dto.rol };

    const actualizado = await this.prisma.usuario.update({
      where: { id: targetUserId },
      data: {
        rol: dto.rol,
        tokenVersion: { increment: 1 },
      },
    });

    await this.redisService.del(`usuario:auth:${targetUserId}`);

    await this.cambiosTemporalesService.registrarCambio({
      tipo: 'ROL_CAMBIADO',
      entidad: 'Usuario',
      entidadId: targetUserId,
      estadoPrevio,
      estadoNuevo,
      descripcion: `Cambio de rol de ${usuario.rol} a ${dto.rol} para ${usuario.email}`,
      adminId,
    });

    await this.auditService.log({
      actorId: adminId,
      accion: 'ROL_CAMBIADO',
      entidad: 'Usuario',
      entidadId: targetUserId,
      detalle: { anterior: usuario.rol, nuevo: dto.rol },
      ip,
    });

    return actualizado;
  }

  async eliminarUsuario(targetUserId: string, adminId: string, ip?: string) {
    // Invariante 1: Un admin no puede eliminarse a sí mismo
    if (targetUserId === adminId) {
      throw new BadRequestException('Un administrador no puede eliminar su propia cuenta.');
    }

    const usuario = await this.prisma.usuario.findUnique({ where: { id: targetUserId } });
    if (!usuario || usuario.eliminadoEn) throw new NotFoundException('Usuario no encontrado');

    // Invariante 2: No se puede eliminar al último ADMIN activo
    if (usuario.rol === 'ADMIN') {
      const activeAdmins = await this.prisma.usuario.count({
        where: { rol: 'ADMIN', activo: true, eliminadoEn: null },
      });
      if (activeAdmins <= 1) {
        throw new BadRequestException('No se puede eliminar al único administrador activo del sistema.');
      }
    }

    // Invariante 4: Borrado lógico con eliminadoEn y revocación de sesión
    const ahora = new Date();
    const estadoPrevio = { eliminadoEn: null, activo: usuario.activo };
    const estadoNuevo = { eliminadoEn: ahora, activo: false };

    await this.prisma.usuario.update({
      where: { id: targetUserId },
      data: {
        eliminadoEn: ahora,
        activo: false,
        tokenVersion: { increment: 1 },
      },
    });

    await this.redisService.del(`usuario:auth:${targetUserId}`);

    await this.cambiosTemporalesService.registrarCambio({
      tipo: 'USUARIO_ELIMINADO',
      entidad: 'Usuario',
      entidadId: targetUserId,
      estadoPrevio,
      estadoNuevo,
      descripcion: `Borrado lógico de usuario ${usuario.email}`,
      adminId,
    });

    await this.auditService.log({
      actorId: adminId,
      accion: 'USUARIO_ELIMINADO',
      entidad: 'Usuario',
      entidadId: targetUserId,
      ip,
    });

    return { message: 'Usuario eliminado exitosamente (borrado lógico reversible)' };
  }

  async desbloquearUsuario(targetUserId: string, adminId: string, ip?: string) {
    const usuario = await this.prisma.usuario.findUnique({ where: { id: targetUserId } });
    if (!usuario || usuario.eliminadoEn) throw new NotFoundException('Usuario no encontrado');

    const estadoPrevio = {
      failedAttempts: usuario.failedAttempts,
      lockStage: usuario.lockStage,
      lockedUntil: usuario.lockedUntil,
      permanentlyLocked: usuario.permanentlyLocked,
    };

    const estadoNuevo = {
      failedAttempts: 0,
      lockStage: 0,
      lockedUntil: null,
      permanentlyLocked: false,
    };

    await this.prisma.usuario.update({
      where: { id: targetUserId },
      data: {
        ...estadoNuevo,
        tokenVersion: { increment: 1 },
      },
    });

    await this.redisService.del(`usuario:auth:${targetUserId}`);

    await this.cambiosTemporalesService.registrarCambio({
      tipo: 'CUENTA_DESBLOQUEADA',
      entidad: 'Usuario',
      entidadId: targetUserId,
      estadoPrevio,
      estadoNuevo,
      descripcion: `Desbloqueo de cuenta de seguridad para ${usuario.email}`,
      adminId,
    });

    await this.auditService.log({
      actorId: adminId,
      accion: 'CUENTA_DESBLOQUEADA',
      entidad: 'Usuario',
      entidadId: targetUserId,
      detalle: estadoPrevio,
      ip,
    });

    return { message: 'Cuenta desbloqueada exitosamente' };
  }

  async vincularDoctor(doctorId: string, usuarioId: string, adminId: string, ip?: string) {
    const [doctor, usuario] = await Promise.all([
      this.prisma.doctor.findUnique({ where: { id: doctorId } }),
      this.prisma.usuario.findUnique({ where: { id: usuarioId } }),
    ]);

    if (!doctor) throw new NotFoundException('Doctor no encontrado');
    if (!usuario || usuario.eliminadoEn || !usuario.activo) {
      throw new BadRequestException('El usuario seleccionado no existe o está inactivo');
    }

    if (doctor.usuarioId) {
      throw new BadRequestException('Este doctor ya tiene una cuenta de usuario vinculada');
    }

    const doctorConEseUsuario = await this.prisma.doctor.findUnique({ where: { usuarioId } });
    if (doctorConEseUsuario) {
      throw new BadRequestException('El usuario seleccionado ya está vinculado a otro doctor');
    }

    const estadoPrevio = { doctorUsuarioId: null, usuarioRol: usuario.rol };
    const estadoNuevo = { doctorUsuarioId: usuarioId, usuarioRol: 'DOCTOR' };

    await this.prisma.$transaction([
      this.prisma.doctor.update({
        where: { id: doctorId },
        data: { usuarioId },
      }),
      this.prisma.usuario.update({
        where: { id: usuarioId },
        data: { rol: 'DOCTOR', tokenVersion: { increment: 1 } },
      }),
    ]);

    await this.redisService.delByPattern('doctores:*');
    await this.redisService.del(`usuario:auth:${usuarioId}`);

    await this.cambiosTemporalesService.registrarCambio({
      tipo: 'DOCTOR_VINCULADO',
      entidad: 'Doctor',
      entidadId: doctorId,
      estadoPrevio,
      estadoNuevo,
      descripcion: `Vinculación del Dr. ${doctor.nombre} con el usuario ${usuario.email}`,
      adminId,
    });

    await this.auditService.log({
      actorId: adminId,
      accion: 'DOCTOR_VINCULADO',
      entidad: 'Doctor',
      entidadId: doctorId,
      detalle: { doctorId, usuarioId },
      ip,
    });

    return { message: `Doctor ${doctor.nombre} vinculado con éxito a ${usuario.email}` };
  }

  async desvincularDoctor(doctorId: string, adminId: string, ip?: string) {
    const doctor = await this.prisma.doctor.findUnique({ where: { id: doctorId } });
    if (!doctor || !doctor.usuarioId) {
      throw new BadRequestException('El doctor no tiene una cuenta de usuario vinculada');
    }

    const usuarioId = doctor.usuarioId;
    const estadoPrevio = { doctorUsuarioId: usuarioId, usuarioRol: 'DOCTOR' };
    const estadoNuevo = { doctorUsuarioId: null, usuarioRol: 'CLIENTE' };

    await this.prisma.$transaction([
      this.prisma.doctor.update({
        where: { id: doctorId },
        data: { usuarioId: null },
      }),
      this.prisma.usuario.update({
        where: { id: usuarioId },
        data: { rol: 'CLIENTE', tokenVersion: { increment: 1 } },
      }),
    ]);

    await this.redisService.delByPattern('doctores:*');
    await this.redisService.del(`usuario:auth:${usuarioId}`);

    await this.cambiosTemporalesService.registrarCambio({
      tipo: 'DOCTOR_DESVINCULADO',
      entidad: 'Doctor',
      entidadId: doctorId,
      estadoPrevio,
      estadoNuevo,
      descripcion: `Desvinculación del usuario de la cuenta del Dr. ${doctor.nombre}`,
      adminId,
    });

    await this.auditService.log({
      actorId: adminId,
      accion: 'DOCTOR_DESVINCULADO',
      entidad: 'Doctor',
      entidadId: doctorId,
      detalle: { doctorId, usuarioIdAnterior: usuarioId },
      ip,
    });

    return { message: 'Doctor desvinculado con éxito' };
  }

  async getAnalytics(desde?: string, hasta?: string) {
    const cacheKey = `admin:analytics:${desde || 'all'}:${hasta || 'all'}`;
    const cached = await this.redisService.get(cacheKey);
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch {
        // Fallback
      }
    }

    const whereCita: any = {};
    if (desde || hasta) {
      whereCita.fecha = {};
      if (desde) whereCita.fecha.gte = new Date(desde + 'T00:00:00.000Z');
      if (hasta) whereCita.fecha.lte = new Date(hasta + 'T23:59:59.999Z');
    }

    const [
      citas,
      citasPorEstadoRaw,
      especialidades,
      doctoresTopRaw,
      usuariosRegistrados,
      citasHoy,
      doctoresActivos,
      pacientesCount,
    ] = await Promise.all([
      this.prisma.cita.findMany({
        where: whereCita,
        select: { fecha: true, horaInicio: true, doctor: { select: { especialidadId: true } } },
      }),
      this.prisma.cita.groupBy({
        where: whereCita,
        by: ['estado'],
        _count: { id: true },
      }),
      this.prisma.especialidad.findMany({
        select: { id: true, nombre: true, doctores: { select: { _count: { select: { citas: true } } } } },
      }),
      this.prisma.doctor.findMany({
        take: 10,
        select: {
          id: true,
          nombre: true,
          especialidad: { select: { nombre: true } },
          _count: { select: { citas: true } },
        },
        orderBy: { citas: { _count: 'desc' } },
      }),
      this.prisma.usuario.findMany({
        where: { rol: 'CLIENTE', creadoEn: { gte: new Date(Date.now() - 30 * 86400000) } },
        select: { creadoEn: true },
      }),
      this.prisma.cita.count({
        where: {
          fecha: {
            gte: new Date(new Date().toISOString().split('T')[0] + 'T00:00:00.000Z'),
            lte: new Date(new Date().toISOString().split('T')[0] + 'T23:59:59.999Z'),
          },
        },
      }),
      this.prisma.doctor.count({ where: { activo: true } }),
      this.prisma.usuario.count({ where: { rol: 'CLIENTE', eliminadoEn: null } }),
    ]);

    // 1. Citas agrupadas por día
    const citasPorDiaMap = new Map<string, number>();
    for (const c of citas) {
      const fechaKey = c.fecha.toISOString().split('T')[0];
      citasPorDiaMap.set(fechaKey, (citasPorDiaMap.get(fechaKey) || 0) + 1);
    }
    const citasPorDia = Array.from(citasPorDiaMap.entries())
      .map(([fecha, cantidad]) => ({ fecha, cantidad }))
      .sort((a, b) => a.fecha.localeCompare(b.fecha));

    // 2. Horarios más frecuentes (08:00 a 20:00)
    const horariosMap = new Map<string, number>();
    for (let h = 8; h <= 20; h++) {
      horariosMap.set(`${String(h).padStart(2, '0')}:00`, 0);
    }
    for (const c of citas) {
      const hora = c.horaInicio.split(':')[0] + ':00';
      if (horariosMap.has(hora)) {
        horariosMap.set(hora, (horariosMap.get(hora) || 0) + 1);
      }
    }
    const horariosFrecuentes = Array.from(horariosMap.entries()).map(([hora, cantidad]) => ({
      hora,
      cantidad,
    }));

    // 3. Especialidades más y menos solicitadas
    const especialidadesConCitas = especialidades.map((esp) => {
      const total = esp.doctores.reduce((sum, doc) => sum + doc._count.citas, 0);
      return { nombre: esp.nombre, cantidad: total };
    });
    especialidadesConCitas.sort((a, b) => b.cantidad - a.cantidad);
    const especialidadesMasSolicitadas = especialidadesConCitas.slice(0, 5);
    const especialidadesMenosSolicitadas = [...especialidadesConCitas].reverse().slice(0, 5);

    // 4. Nuevos pacientes por semana
    const semanasMap = new Map<string, number>();
    for (const u of usuariosRegistrados) {
      const d = new Date(u.creadoEn);
      const semKey = `Sem ${Math.ceil(d.getDate() / 7)} (${d.toLocaleString('es', { month: 'short' })})`;
      semanasMap.set(semKey, (semanasMap.get(semKey) || 0) + 1);
    }
    const nuevosPacientesPorSemana = Array.from(semanasMap.entries()).map(([semana, cantidad]) => ({
      semana,
      cantidad,
    }));

    const result = {
      citasPorDia,
      citasPorEstado: citasPorEstadoRaw.map((c) => ({
        estado: c.estado,
        cantidad: c._count.id,
      })),
      especialidadesMasSolicitadas,
      especialidadesMenosSolicitadas,
      horariosFrecuentes,
      doctoresTop: doctoresTopRaw.map((d) => ({
        id: d.id,
        nombre: d.nombre,
        especialidad: d.especialidad.nombre,
        totalCitas: d._count.citas,
      })),
      nuevosPacientesPorSemana,
      kpis: {
        citasHoy,
        doctoresActivos,
        pacientesRegistrados: pacientesCount,
      },
    };

    await this.redisService.set(cacheKey, JSON.stringify(result), 300);
    return result;
  }

  async getAuditoria(query: {
    accion?: string;
    actorId?: string;
    desde?: string;
    hasta?: string;
    pagina?: number;
    limite?: number;
  }) {
    const pagina = Math.max(1, Number(query.pagina) || 1);
    const limite = Math.min(100, Math.max(1, Number(query.limite) || 20));
    const skip = (pagina - 1) * limite;

    const where: any = {};
    if (query.accion) where.accion = query.accion;
    if (query.actorId) where.actorId = query.actorId;
    if (query.desde || query.hasta) {
      where.creadoEn = {};
      if (query.desde) where.creadoEn.gte = new Date(query.desde);
      if (query.hasta) where.creadoEn.lte = new Date(query.hasta);
    }

    const [items, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        orderBy: { creadoEn: 'desc' },
        skip,
        take: limite,
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    return {
      data: items,
      meta: {
        total,
        pagina,
        limite,
        totalPaginas: Math.ceil(total / limite),
      },
    };
  }

  async getMantenimiento() {
    const config = await this.prisma.configuracion.findUnique({
      where: { clave: 'mantenimiento' },
    });

    if (!config || typeof config.valor !== 'object') {
      return { activo: false, mensaje: '' };
    }

    return config.valor as { activo: boolean; mensaje?: string };
  }

  async setMantenimiento(dto: MantenimientoDto, adminId: string, ip?: string) {
    const estadoPrevio = await this.getMantenimiento();
    const estadoNuevo = { activo: dto.activo, mensaje: dto.mensaje || '' };

    await this.prisma.configuracion.upsert({
      where: { clave: 'mantenimiento' },
      update: { valor: estadoNuevo },
      create: { clave: 'mantenimiento', valor: estadoNuevo },
    });

    await this.redisService.set('config:mantenimiento', JSON.stringify(estadoNuevo), 300);

    await this.cambiosTemporalesService.registrarCambio({
      tipo: 'MANTENIMIENTO',
      entidad: 'Configuracion',
      entidadId: 'mantenimiento',
      estadoPrevio: { valor: estadoPrevio },
      estadoNuevo: { valor: estadoNuevo },
      descripcion: `Modo mantenimiento cambiado a ${dto.activo ? 'ACTIVO' : 'INACTIVO'}`,
      adminId,
    });

    await this.auditService.log({
      actorId: adminId,
      accion: 'MANTENIMIENTO_MODIFICADO',
      entidad: 'Configuracion',
      entidadId: 'mantenimiento',
      detalle: estadoNuevo,
      ip,
    });

    return estadoNuevo;
  }

  async getGanancias(agrupar: string, desde?: string, hasta?: string) {
    const cacheKey = `admin:ganancias:${agrupar}:${desde || 'all'}:${hasta || 'all'}`;
    const cached = await this.redisService.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const truncMap: Record<string, string> = {
      dia: 'day',
      semana: 'week',
      mes: 'month',
      anio: 'year',
    };
    const trunc = truncMap[agrupar] || 'month';

    const whereConditions: string[] = [`p."estado" = 'PAGADO'`];
    if (desde) whereConditions.push(`p."creadoEn" >= '${desde}T00:00:00.000Z'::timestamp`);
    if (hasta) whereConditions.push(`p."creadoEn" <= '${hasta}T23:59:59.999Z'::timestamp`);
    const whereClause = whereConditions.join(' AND ');

    // Serie temporal agrupada
    const serie: any[] = await this.prisma.$queryRawUnsafe(`
      SELECT
        date_trunc('${trunc}', p."creadoEn" AT TIME ZONE 'America/Lima')::text AS periodo,
        SUM(p."monto")::text AS total
      FROM "Pago" p
      WHERE ${whereClause}
      GROUP BY periodo
      ORDER BY periodo ASC
    `);

    // Total del periodo
    const totalRes: any[] = await this.prisma.$queryRawUnsafe(`
      SELECT COALESCE(SUM(p."monto"), 0)::text AS total
      FROM "Pago" p
      WHERE ${whereClause}
    `);
    const totalPeriodo = totalRes[0]?.total || '0';

    // Comparación con periodo anterior (% variación)
    let comparacionAnterior = 0;
    if (serie.length > 1) {
      const ultimo = parseFloat(serie[serie.length - 1].total) || 0;
      const penultimo = parseFloat(serie[serie.length - 2].total) || 0;
      if (penultimo > 0) {
        comparacionAnterior = Math.round(((ultimo - penultimo) / penultimo) * 100);
      }
    }

    // Desglose por especialidad
    const desglosePorEspecialidad: any[] = await this.prisma.$queryRawUnsafe(`
      SELECT e."nombre", SUM(p."monto")::text AS total
      FROM "Pago" p
      JOIN "Cita" c ON c."id" = p."citaId"
      JOIN "Doctor" d ON d."id" = c."doctorId"
      JOIN "Especialidad" e ON e."id" = d."especialidadId"
      WHERE ${whereClause}
      GROUP BY e."nombre"
      ORDER BY SUM(p."monto") DESC
    `);

    // Desglose por doctor
    const desglosePorDoctor: any[] = await this.prisma.$queryRawUnsafe(`
      SELECT d."nombre", SUM(p."monto")::text AS total
      FROM "Pago" p
      JOIN "Cita" c ON c."id" = p."citaId"
      JOIN "Doctor" d ON d."id" = c."doctorId"
      WHERE ${whereClause}
      GROUP BY d."nombre"
      ORDER BY SUM(p."monto") DESC
      LIMIT 10
    `);

    // Ticket promedio
    const ticketRes: any[] = await this.prisma.$queryRawUnsafe(`
      SELECT COALESCE(AVG(p."monto"), 0)::text AS promedio
      FROM "Pago" p
      WHERE ${whereClause}
    `);
    const ticketPromedio = ticketRes[0]?.promedio || '0';

    const result = {
      serie,
      totalPeriodo,
      comparacionAnterior,
      desglosePorEspecialidad,
      desglosePorDoctor,
      ticketPromedio,
    };

    await this.redisService.set(cacheKey, JSON.stringify(result), 300);
    return result;
  }
}
