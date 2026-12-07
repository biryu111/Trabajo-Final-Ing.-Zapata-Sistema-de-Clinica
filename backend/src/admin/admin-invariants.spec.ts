import { Test, TestingModule } from '@nestjs/testing';
import { AdminService } from './admin.service';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { AuditService } from '../audit/audit.service';
import { CambiosTemporalesService } from '../cambios-temporales/cambios-temporales.service';
import { DoctorService } from '../doctor/doctor.service';
import { AppointmentsService } from '../appointments/appointments.service';
import { MaintenanceGuard } from '../common/guards/maintenance.guard';
import { SugerenciasService } from '../sugerencias/sugerencias.service';
import { NotificationsService } from '../notifications/notifications.service';
import { JwtService } from '@nestjs/jwt';
import {
  BadRequestException,
  ForbiddenException,
  ConflictException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { CategoriaSugerencia } from '@prisma/client';

describe('Fase 2 - Security Invariants & Core Panels Unit Tests', () => {
  let adminService: AdminService;
  let doctorService: DoctorService;
  let appointmentsService: AppointmentsService;
  let cambiosTemporalesService: CambiosTemporalesService;
  let sugerenciasService: SugerenciasService;
  let maintenanceGuard: MaintenanceGuard;

  const adminPasswordHash = bcrypt.hashSync('AdminPassword123!', 10);

  const mockPrisma = {
    usuario: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      update: jest.fn(),
    },
    doctor: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
    },
    cita: {
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      groupBy: jest.fn().mockResolvedValue([]),
    },
    bloqueoHorario: {
      findFirst: jest.fn(),
    },
    sugerencia: {
      count: jest.fn(),
      create: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
    },
    notificacion: {
      create: jest.fn(),
      createMany: jest.fn(),
      findMany: jest.fn(),
    },
    cambioTemporal: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
    },
    configuracion: {
      findUnique: jest.fn(),
      upsert: jest.fn(),
    },
    $transaction: jest.fn(async (cb: any) => (typeof cb === 'function' ? cb(mockPrisma) : cb)),
  };

  const mockRedis = {
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
    delByPattern: jest.fn(),
  };

  const mockAudit = {
    log: jest.fn().mockResolvedValue({ id: 'audit-1' }),
  };

  const mockNotifications = {
    create: jest.fn().mockResolvedValue({ id: 'notif-1' }),
    notifyActivePatients: jest.fn().mockResolvedValue({ count: 1 }),
  };

  const mockJwt = {
    verifyAsync: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminService,
        DoctorService,
        AppointmentsService,
        CambiosTemporalesService,
        SugerenciasService,
        MaintenanceGuard,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: RedisService, useValue: mockRedis },
        { provide: AuditService, useValue: mockAudit },
        { provide: NotificationsService, useValue: mockNotifications },
        { provide: JwtService, useValue: mockJwt },
      ],
    }).compile();

    adminService = module.get(AdminService);
    doctorService = module.get(DoctorService);
    appointmentsService = module.get(AppointmentsService);
    cambiosTemporalesService = module.get(CambiosTemporalesService);
    sugerenciasService = module.get(SugerenciasService);
    maintenanceGuard = module.get(MaintenanceGuard);
  });

  describe('Invariante 1: Un admin no puede cambiar su propio rol, desactivarse ni eliminarse', () => {
    const adminId = 'admin-principal-id';

    it('rechaza que un admin cambie su propio rol con BadRequestException', async () => {
      await expect(
        adminService.cambiarRolUsuario(adminId, { rol: 'CLIENTE' as any }, adminId),
      ).rejects.toThrow(BadRequestException);
    });

    it('rechaza que un admin desactive su propia cuenta con BadRequestException', async () => {
      await expect(
        adminService.toggleEstadoUsuario(adminId, adminId),
      ).rejects.toThrow(BadRequestException);
    });

    it('rechaza que un admin elimine su propia cuenta con BadRequestException', async () => {
      await expect(
        adminService.eliminarUsuario(adminId, adminId),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('Invariante 2: Nunca puede quedar el sistema sin al menos un ADMIN activo', () => {
    const actingAdminId = 'acting-admin-id';
    const targetAdminId = 'target-admin-id';

    beforeEach(() => {
      mockPrisma.usuario.findUnique.mockResolvedValue({
        id: targetAdminId,
        rol: 'ADMIN',
        activo: true,
        eliminadoEn: null,
      });
      // Solo 1 admin activo restante
      mockPrisma.usuario.count.mockResolvedValue(1);
    });

    it('impide degradar al único admin activo a CLIENTE o DOCTOR', async () => {
      await expect(
        adminService.cambiarRolUsuario(targetAdminId, { rol: 'CLIENTE' as any }, actingAdminId),
      ).rejects.toThrow(BadRequestException);
    });

    it('impide desactivar al único admin activo', async () => {
      await expect(
        adminService.toggleEstadoUsuario(targetAdminId, actingAdminId),
      ).rejects.toThrow(BadRequestException);
    });

    it('impide eliminar (soft delete) al único admin activo', async () => {
      await expect(
        adminService.eliminarUsuario(targetAdminId, actingAdminId),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('Invariante 3: Subir a alguien a ADMIN exige confirmación de contraseña del admin', () => {
    const actingAdminId = 'acting-admin-id';
    const targetUserId = 'target-user-id';

    beforeEach(() => {
      mockPrisma.usuario.findUnique.mockImplementation(({ where }: any) => {
        if (where.id === targetUserId) {
          return Promise.resolve({
            id: targetUserId,
            rol: 'CLIENTE',
            activo: true,
            eliminadoEn: null,
          });
        }
        if (where.id === actingAdminId) {
          return Promise.resolve({
            id: actingAdminId,
            rol: 'ADMIN',
            passwordHash: adminPasswordHash,
          });
        }
        return Promise.resolve(null);
      });
    });

    it('rechaza la elevación a ADMIN si no se envía confirmPassword con ForbiddenException', async () => {
      await expect(
        adminService.cambiarRolUsuario(targetUserId, { rol: 'ADMIN' }, actingAdminId),
      ).rejects.toThrow(ForbiddenException);
    });

    it('rechaza la elevación a ADMIN si confirmPassword es errónea con ForbiddenException', async () => {
      await expect(
        adminService.cambiarRolUsuario(
          targetUserId,
          { rol: 'ADMIN', confirmPassword: 'WrongPassword999!' },
          actingAdminId,
        ),
      ).rejects.toThrow(ForbiddenException);
    });

    it('permite la elevación si la contraseña es correcta e incrementa tokenVersion', async () => {
      mockPrisma.usuario.update.mockResolvedValue({
        id: targetUserId,
        rol: 'ADMIN',
        tokenVersion: 2,
      });

      const res = await adminService.cambiarRolUsuario(
        targetUserId,
        { rol: 'ADMIN', confirmPassword: 'AdminPassword123!' },
        actingAdminId,
      );

      expect(res.rol).toBe('ADMIN');
      expect(mockPrisma.usuario.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            rol: 'ADMIN',
            tokenVersion: { increment: 1 },
          }),
        }),
      );
      expect(mockAudit.log).toHaveBeenCalledWith(
        expect.objectContaining({
          actorId: actingAdminId,
          accion: 'ROL_CAMBIADO',
          entidadId: targetUserId,
        }),
      );
    });
  });

  describe('Invariante 4: "Eliminar" una cuenta es borrado lógico (eliminadoEn) + tokenVersion++', () => {
    const actingAdminId = 'acting-admin-id';
    const targetUserId = 'target-user-id';

    it('excluye de la lista normal a los usuarios eliminados lógicamente', async () => {
      mockPrisma.usuario.findMany.mockResolvedValue([]);
      mockPrisma.usuario.count.mockResolvedValue(0);

      await adminService.getUsuarios();

      expect(mockPrisma.usuario.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { eliminadoEn: null } }),
      );
      expect(mockPrisma.usuario.count).toHaveBeenCalledWith({ where: { eliminadoEn: null } });
    });

    it('marca eliminadoEn e incrementa tokenVersion sin destruir datos', async () => {
      mockPrisma.usuario.findUnique.mockResolvedValue({
        id: targetUserId,
        rol: 'CLIENTE',
        activo: true,
        eliminadoEn: null,
      });
      mockPrisma.usuario.update.mockResolvedValue({
        id: targetUserId,
        eliminadoEn: new Date(),
        tokenVersion: 5,
      });

      await adminService.eliminarUsuario(targetUserId, actingAdminId);

      expect(mockPrisma.usuario.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: targetUserId },
          data: expect.objectContaining({
            eliminadoEn: expect.any(Date),
            tokenVersion: { increment: 1 },
          }),
        }),
      );
    });
  });

  describe('Invariante 6: Un DOCTOR solo accede a recursos de su perfil deducido de Doctor.usuarioId', () => {
    it('obtiene el doctor si el usuarioId coincide en la relación', async () => {
      mockPrisma.doctor.findUnique.mockResolvedValue({
        id: 'doc-real-1',
        usuarioId: 'user-doc-1',
        nombre: 'Dr. Roberto Mendoza',
      });

      const doc = await doctorService.getDoctorByUsuarioId('user-doc-1');
      expect(doc.id).toBe('doc-real-1');
    });

    it('lanza ForbiddenException si el usuario autenticado no está vinculado a ningún doctor', async () => {
      mockPrisma.doctor.findUnique.mockResolvedValue(null);

      await expect(
        doctorService.getDoctorByUsuarioId('user-sin-doctor'),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('Invariante 7: Un DOCTOR no puede agendar citas como paciente', () => {
    it('lanza ForbiddenException al intentar reservar si el usuario tiene rol DOCTOR', async () => {
      mockPrisma.usuario.findUnique.mockResolvedValue({
        id: 'doc-user-id',
        rol: 'DOCTOR',
        nombre: 'Dr. Carlos',
      });

      await expect(
        appointmentsService.createCita('doc-user-id', {
          doctorId: 'doc-otro',
          fecha: '2027-01-15',
          horaInicio: '09:00',
          horaFin: '09:30',
        }),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('CambiosTemporalesService: Ventana de reversión de 10 minutos y control de conflictos 409', () => {
    it('consolida borrados lógicos seleccionados sin borrar las cuentas ni su historial', async () => {
      const deletedAt = new Date();
      const changeId = 'cambio-borrado';
      mockPrisma.cambioTemporal.findMany.mockResolvedValue([
        {
          id: changeId,
          entidad: 'Usuario',
          entidadId: 'user-borrado',
          tipo: 'USUARIO_ELIMINADO',
          estadoNuevo: { eliminadoEn: deletedAt.toISOString(), activo: false },
          expiraEn: new Date(Date.now() + 5 * 60 * 1000),
          revertidoEn: null,
        },
      ]);
      mockPrisma.usuario.findUnique.mockResolvedValue({
        id: 'user-borrado',
        eliminadoEn: deletedAt,
        activo: false,
      });
      mockPrisma.cambioTemporal.updateMany.mockResolvedValue({ count: 1 });

      const result = await cambiosTemporalesService.finalizarBorradosUsuarios(
        [changeId],
        'admin-id',
        '127.0.0.1',
      );

      expect(result.count).toBe(1);
      expect(mockPrisma.cambioTemporal.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            id: { in: [changeId] },
            tipo: 'USUARIO_ELIMINADO',
          }),
          data: { expiraEn: expect.any(Date) },
        }),
      );
      expect(mockAudit.log).toHaveBeenCalledWith(
        expect.objectContaining({
          accion: 'USUARIO_ELIMINADO_CONSOLIDADO',
          entidadId: changeId,
        }),
      );
    });

    it('rechaza consolidar si la cuenta ya fue restaurada', async () => {
      const deletedAt = new Date();
      mockPrisma.cambioTemporal.findMany.mockResolvedValue([
        {
          id: 'cambio-borrado',
          entidad: 'Usuario',
          entidadId: 'user-restaurado',
          tipo: 'USUARIO_ELIMINADO',
          estadoNuevo: { eliminadoEn: deletedAt.toISOString(), activo: false },
          expiraEn: new Date(Date.now() + 5 * 60 * 1000),
          revertidoEn: null,
        },
      ]);
      mockPrisma.usuario.findUnique.mockResolvedValue({
        id: 'user-restaurado',
        eliminadoEn: null,
        activo: true,
      });

      await expect(
        cambiosTemporalesService.finalizarBorradosUsuarios(['cambio-borrado'], 'admin-id'),
      ).rejects.toThrow(ConflictException);
      expect(mockPrisma.cambioTemporal.updateMany).not.toHaveBeenCalled();
    });

    it('permite revertir un cambio temporal dentro de los 10 minutos', async () => {
      const now = new Date();
      const future = new Date(now.getTime() + 5 * 60 * 1000); // vence en 5 minutos

      mockPrisma.cambioTemporal.findUnique.mockResolvedValue({
        id: 'cambio-1',
        entidad: 'Usuario',
        entidadId: 'user-1',
        tipo: 'ROL_CAMBIADO',
        estadoPrevio: { rol: 'CLIENTE' },
        estadoNuevo: { rol: 'ADMIN' },
        expiraEn: future,
        revertidoEn: null,
      });

      mockPrisma.usuario.findUnique.mockResolvedValue({
        id: 'user-1',
        rol: 'ADMIN', // está exactamente como lo dejó el cambio
      });

      mockPrisma.usuario.update.mockResolvedValue({ id: 'user-1', rol: 'CLIENTE' });
      mockPrisma.cambioTemporal.update.mockResolvedValue({ id: 'cambio-1', revertidoEn: now });

      const res = await cambiosTemporalesService.deshacer('cambio-1', 'admin-id');
      expect(res.cambio.revertidoEn).toBeDefined();
      expect(mockPrisma.usuario.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'user-1' },
          data: expect.objectContaining({ rol: 'CLIENTE' }),
        }),
      );
    });

    it('revierte un borrado lógico comparando correctamente la fecha serializada', async () => {
      const deletedAt = new Date();
      const future = new Date(Date.now() + 5 * 60 * 1000);

      mockPrisma.cambioTemporal.findUnique.mockResolvedValue({
        id: 'cambio-borrado',
        entidad: 'Usuario',
        entidadId: 'user-borrado',
        tipo: 'USUARIO_ELIMINADO',
        estadoPrevio: { eliminadoEn: null, activo: true },
        estadoNuevo: { eliminadoEn: deletedAt.toISOString(), activo: false },
        expiraEn: future,
        revertidoEn: null,
      });

      mockPrisma.usuario.findUnique.mockResolvedValue({
        id: 'user-borrado',
        eliminadoEn: deletedAt,
        activo: false,
      });
      mockPrisma.usuario.update.mockResolvedValue({
        id: 'user-borrado',
        eliminadoEn: null,
        activo: true,
      });
      mockPrisma.cambioTemporal.update.mockResolvedValue({
        id: 'cambio-borrado',
        revertidoEn: new Date(),
      });

      await cambiosTemporalesService.deshacer('cambio-borrado', 'admin-id');

      expect(mockPrisma.usuario.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'user-borrado' },
          data: expect.objectContaining({
            eliminadoEn: null,
            activo: true,
            tokenVersion: { increment: 1 },
          }),
        }),
      );
    });

    it('lanza 409 ConflictException si la entidad fue alterada posteriormente', async () => {
      const future = new Date(Date.now() + 5 * 60 * 1000);

      mockPrisma.cambioTemporal.findUnique.mockResolvedValue({
        id: 'cambio-2',
        entidad: 'Usuario',
        entidadId: 'user-1',
        tipo: 'ROL_CAMBIADO',
        estadoPrevio: { rol: 'CLIENTE' },
        estadoNuevo: { rol: 'ADMIN' },
        expiraEn: future,
        revertidoEn: null,
      });

      // El usuario fue modificado a DOCTOR en vez de seguir como ADMIN
      mockPrisma.usuario.findUnique.mockResolvedValue({
        id: 'user-1',
        rol: 'DOCTOR',
      });

      await expect(
        cambiosTemporalesService.deshacer('cambio-2', 'admin-id'),
      ).rejects.toThrow(ConflictException);
    });

    it('rechaza revertir un cambio expirado (>10 min) con BadRequestException', async () => {
      const past = new Date(Date.now() - 1000); // ya expiró

      mockPrisma.cambioTemporal.findUnique.mockResolvedValue({
        id: 'cambio-expirado',
        entidad: 'Usuario',
        entidadId: 'user-1',
        expiraEn: past,
        revertidoEn: null,
      });

      await expect(
        cambiosTemporalesService.deshacer('cambio-expirado', 'admin-id'),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('MaintenanceGuard: Modo Mantenimiento 503', () => {
    it('permite el paso sin importar el modo si la ruta es /health, /estado o /auth/*', async () => {
      const context = {
        switchToHttp: () => ({
          getRequest: () => ({ path: '/estado' }),
        }),
      } as any;

      const canPass = await maintenanceGuard.canActivate(context);
      expect(canPass).toBe(true);
    });

    it('bloquea con 503 MANTENIMIENTO a usuarios normales si el mantenimiento está activo', async () => {
      mockRedis.get.mockResolvedValue(JSON.stringify({ activo: true, mensaje: 'Actualizando servidores' }));

      const context = {
        switchToHttp: () => ({
          getRequest: () => ({
            path: '/doctores',
            headers: {},
          }),
        }),
      } as any;

      try {
        await maintenanceGuard.canActivate(context);
        fail('Debería haber lanzado HttpException 503');
      } catch (err: any) {
        expect(err.getStatus()).toBe(HttpStatus.SERVICE_UNAVAILABLE);
        expect(err.getResponse()).toMatchObject({
          error: expect.objectContaining({ code: 'MANTENIMIENTO' }),
        });
      }
    });

    it('permite acceso a usuarios ADMIN autenticados aun con mantenimiento activo', async () => {
      mockRedis.get.mockResolvedValue(JSON.stringify({ activo: true }));
      mockJwt.verifyAsync.mockResolvedValue({ sub: 'admin-1', rol: 'ADMIN' });

      const context = {
        switchToHttp: () => ({
          getRequest: () => ({
            path: '/admin/usuarios',
            headers: { authorization: 'Bearer token-admin' },
          }),
        }),
      } as any;

      const canPass = await maintenanceGuard.canActivate(context);
      expect(canPass).toBe(true);
    });
  });

  describe('SugerenciasService: Rate-limiting diario (máx 5)', () => {
    it('rechaza la 6ta sugerencia del día con BadRequestException', async () => {
      mockPrisma.sugerencia.count.mockResolvedValue(5);

      await expect(
        sugerenciasService.create('user-1', {
          categoria: CategoriaSugerencia.PAGINA,
          mensaje: 'Me encanta este sistema de citas universitarias',
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
