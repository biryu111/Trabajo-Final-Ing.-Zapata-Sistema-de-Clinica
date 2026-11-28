import { BadRequestException, NotFoundException } from '@nestjs/common';
import { UsersService } from './users.service';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { AuditService } from '../audit/audit.service';

describe('UsersService - Profile & Avatar Photo Upload', () => {
  let service: UsersService;
  let prismaMock: any;
  let redisMock: any;
  let auditMock: any;

  beforeEach(() => {
    prismaMock = {
      usuario: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
    };
    redisMock = {
      del: jest.fn().mockResolvedValue(true),
    };
    auditMock = {
      log: jest.fn().mockResolvedValue(true),
    };

    service = new UsersService(prismaMock as any, redisMock as any, auditMock as any);
  });

  describe('validateImageMagicBytes', () => {
    it('debe rechazar buffers vacíos o demasiado pequeños (<12 bytes)', () => {
      expect(() => service.validateImageMagicBytes(Buffer.from([]))).toThrow(BadRequestException);
      expect(() => service.validateImageMagicBytes(Buffer.from([0x89, 0x50]))).toThrow(
        BadRequestException,
      );
    });

    it('debe rechazar archivos SVG o XML explícitamente', () => {
      const svgBuffer = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><circle r="10"/></svg>');
      expect(() => service.validateImageMagicBytes(svgBuffer)).toThrow(
        /El formato SVG no está permitido/,
      );

      const xmlBuffer = Buffer.from('<?xml version="1.0"?><svg></svg>');
      expect(() => service.validateImageMagicBytes(xmlBuffer)).toThrow(
        /El formato SVG no está permitido/,
      );
    });

    it('debe rechazar archivos que no coincidan con PNG, JPG o WEBP', () => {
      const fakeExe = Buffer.from('MZ\x90\x00\x03\x00\x00\x00\x04\x00\x00\x00\xff\xff\x00\x00');
      expect(() => service.validateImageMagicBytes(fakeExe)).toThrow(
        /Formato de imagen inválido/,
      );
    });

    it('debe validar correctamente magic bytes de PNG', () => {
      const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]);
      expect(service.validateImageMagicBytes(pngHeader)).toBe('png');
    });

    it('debe validar correctamente magic bytes de JPEG', () => {
      const jpgHeader = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01]);
      expect(service.validateImageMagicBytes(jpgHeader)).toBe('jpeg');
    });

    it('debe validar correctamente magic bytes de WEBP', () => {
      const webpHeader = Buffer.from([
        0x52, 0x49, 0x46, 0x46, // RIFF
        0x20, 0x00, 0x00, 0x00, // tamaño
        0x57, 0x45, 0x42, 0x50, // WEBP
      ]);
      expect(service.validateImageMagicBytes(webpHeader)).toBe('webp');
    });
  });

  describe('uploadAvatar', () => {
    it('debe rechazar si no se envía ningún archivo', async () => {
      await expect(service.uploadAvatar('u1', null as any)).rejects.toThrow(BadRequestException);
    });

    it('debe rechazar si la imagen supera los 5 MB', async () => {
      const bigFile = {
        size: 5 * 1024 * 1024 + 1,
        buffer: Buffer.alloc(100),
      } as any;
      await expect(service.uploadAvatar('u1', bigFile)).rejects.toThrow(/excede el límite/);
    });

    it('debe redimensionar con sharp a 256px, convertir a WebP data URI y persistir en BD', async () => {
      // 1x1 PNG válido en base64
      const validPngBuffer = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        'base64',
      );

      const file = {
        size: validPngBuffer.length,
        buffer: validPngBuffer,
      } as Express.Multer.File;

      prismaMock.usuario.update.mockResolvedValue({
        id: 'u1',
        nombre: 'Test User',
        email: 'test@example.com',
        avatarUrl: 'data:image/webp;base64,mocked',
      });

      const result = await service.uploadAvatar('u1', file, '127.0.0.1');

      expect(result.avatarUrl).toMatch(/^data:image\/webp;base64,/);
      expect(prismaMock.usuario.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'u1' },
          data: expect.objectContaining({
            avatarUrl: expect.stringMatching(/^data:image\/webp;base64,/),
            avatarKey: null,
          }),
        }),
      );
      expect(redisMock.del).toHaveBeenCalledWith('usuario:auth:u1');
      expect(auditMock.log).toHaveBeenCalledWith(
        expect.objectContaining({
          actorId: 'u1',
          accion: 'AVATAR_SUBIDO',
        }),
      );
    });
  });

  describe('updateProfile', () => {
    it('debe permitir actualizar avatarUrl con data:image/... y https://', async () => {
      prismaMock.usuario.findUnique.mockResolvedValue({
        id: 'u1',
        passwordHash: 'hash',
      });
      prismaMock.usuario.update.mockResolvedValue({
        id: 'u1',
        nombre: 'Nuevo Nombre',
        avatarUrl: 'data:image/webp;base64,abc123',
      });

      const res = await service.updateProfile('u1', {
        nombre: 'Nuevo Nombre',
        avatarUrl: 'data:image/webp;base64,abc123',
      });

      expect(res.avatarUrl).toBe('data:image/webp;base64,abc123');
    });

    it('debe rechazar esquemas inseguros como http:// o javascript:', async () => {
      prismaMock.usuario.findUnique.mockResolvedValue({
        id: 'u1',
        passwordHash: 'hash',
      });

      await expect(
        service.updateProfile('u1', {
          avatarUrl: 'http://insecure.site/pic.png',
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
