import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { AuditService } from '../audit/audit.service';
import { UpdateProfileDto } from './users.dto';
import { validatePasswordPolicy } from '../common/utils/password.util';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redisService: RedisService,
    private readonly auditService: AuditService,
  ) {}

  async getProfile(userId: string) {
    const user = await this.prisma.usuario.findUnique({
      where: { id: userId },
      select: {
        id: true,
        nombre: true,
        email: true,
        telefono: true,
        rol: true,
        activo: true,
        avatarKey: true,
        avatarUrl: true,
        twoFactorEnabled: true,
        creadoEn: true,
      },
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    return user;
  }

  async updateProfile(userId: string, dto: UpdateProfileDto, ip?: string) {
    const user = await this.prisma.usuario.findUnique({
      where: { id: userId },
    });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    const dataToUpdate: any = {};
    if (dto.nombre !== undefined) dataToUpdate.nombre = dto.nombre.trim();
    if (dto.telefono !== undefined) dataToUpdate.telefono = dto.telefono ? dto.telefono.trim() : null;
    if (dto.avatarKey !== undefined) dataToUpdate.avatarKey = dto.avatarKey;
    if (dto.avatarUrl !== undefined) {
      if (dto.avatarUrl && !dto.avatarUrl.startsWith('https://')) {
        throw new BadRequestException('La URL del avatar debe comenzar con https://');
      }
      dataToUpdate.avatarUrl = dto.avatarUrl || null;
    }

    if (dto.password) {
      if (!dto.currentPassword) {
        throw new BadRequestException('Debe ingresar su contraseña actual para establecer una nueva contraseña.');
      }
      const isMatch = await bcrypt.compare(dto.currentPassword, user.passwordHash);
      if (!isMatch) {
        throw new BadRequestException('La contraseña actual ingresada es incorrecta.');
      }

      validatePasswordPolicy(dto.password);
      dataToUpdate.passwordHash = await bcrypt.hash(dto.password, 10);
      dataToUpdate.tokenVersion = { increment: 1 }; // Revoca tokens previos
    }

    const updatedUser = await this.prisma.usuario.update({
      where: { id: userId },
      data: dataToUpdate,
      select: {
        id: true,
        nombre: true,
        email: true,
        telefono: true,
        rol: true,
        activo: true,
        avatarKey: true,
        avatarUrl: true,
        twoFactorEnabled: true,
        creadoEn: true,
      },
    });

    await this.redisService.del(`usuario:auth:${userId}`);

    if (dto.password) {
      await this.auditService.log({
        actorId: userId,
        accion: 'PASSWORD_CAMBIADO',
        entidad: 'Usuario',
        entidadId: userId,
        ip,
      });
    }

    return updatedUser;
  }
}
