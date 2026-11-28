import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { AuditService } from '../audit/audit.service';
import { UpdateProfileDto } from './users.dto';
import { validatePasswordPolicy } from '../common/utils/password.util';
import * as bcrypt from 'bcrypt';
const sharp = require('sharp');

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
      if (
        dto.avatarUrl &&
        !dto.avatarUrl.startsWith('https://') &&
        !dto.avatarUrl.startsWith('data:image/')
      ) {
        throw new BadRequestException('La URL del avatar debe comenzar con https:// o ser una imagen válida');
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

  validateImageMagicBytes(buffer: Buffer): 'png' | 'jpeg' | 'webp' {
    if (!buffer || buffer.length < 12) {
      throw new BadRequestException('Archivo de imagen demasiado pequeño o inválido');
    }

    // Comprobar contenido SVG o XML de manera estricta
    const headerStr = buffer.slice(0, 512).toString('utf8').toLowerCase();
    if (
      headerStr.includes('<svg') ||
      headerStr.includes('<?xml') ||
      headerStr.includes('xmlns') ||
      headerStr.includes('<!doctype svg')
    ) {
      throw new BadRequestException('El formato SVG no está permitido por motivos de seguridad');
    }

    // PNG: 89 50 4E 47 0D 0A 1A 0A
    if (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    ) {
      return 'png';
    }

    // JPEG / JPG: FF D8 FF
    if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
      return 'jpeg';
    }

    // WEBP: "RIFF" en 0..3 y "WEBP" en 8..11
    if (
      buffer[0] === 0x52 &&
      buffer[1] === 0x49 &&
      buffer[2] === 0x46 &&
      buffer[3] === 0x46 &&
      buffer[8] === 0x57 &&
      buffer[9] === 0x45 &&
      buffer[10] === 0x42 &&
      buffer[11] === 0x50
    ) {
      return 'webp';
    }

    throw new BadRequestException(
      'Formato de imagen inválido. Solo se admiten archivos PNG, JPG o WEBP reales',
    );
  }

  async uploadAvatar(userId: string, file: Express.Multer.File, ip?: string) {
    if (!file || !file.buffer) {
      throw new BadRequestException('No se ha proporcionado ningún archivo');
    }

    const MAX_SIZE = 5 * 1024 * 1024; // 5 MB
    if (file.size > MAX_SIZE || file.buffer.length > MAX_SIZE) {
      throw new BadRequestException('La imagen excede el límite máximo permitido de 5 MB');
    }

    // Validar tipo real mediante magic bytes y rechazar SVG
    this.validateImageMagicBytes(file.buffer);

    // Redimensionar a 256x256 con sharp y convertir a WEBP
    let resizedBuffer: Buffer;
    try {
      resizedBuffer = await sharp(file.buffer)
        .resize(256, 256, { fit: 'cover' })
        .webp({ quality: 85 })
        .toBuffer();
    } catch (err: any) {
      throw new BadRequestException('Error al procesar y redimensionar la imagen');
    }

    const dataUri = `data:image/webp;base64,${resizedBuffer.toString('base64')}`;

    const updatedUser = await this.prisma.usuario.update({
      where: { id: userId },
      data: {
        avatarUrl: dataUri,
        avatarKey: null,
      },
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

    await this.auditService.log({
      actorId: userId,
      accion: 'AVATAR_SUBIDO',
      entidad: 'Usuario',
      entidadId: userId,
      detalle: { size: file.size, resizedSize: resizedBuffer.length },
      ip,
    });

    return {
      avatarUrl: dataUri,
      user: updatedUser,
    };
  }
}
