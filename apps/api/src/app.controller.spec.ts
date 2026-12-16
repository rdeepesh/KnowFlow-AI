import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaService } from './prisma/prisma.service.js';

describe('AppController', () => {
  let appController: AppController;

  const prismaMock = {
    $queryRaw: vi.fn(),
  };

  beforeEach(async () => {
    prismaMock.$queryRaw.mockReset().mockResolvedValue(undefined);
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        {
          provide: AppService,
          useValue: {
            getHealth: vi.fn().mockReturnValue('ok'),
          },
        },
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('should return the health status', () => {
      expect(appController.getHealth()).toBe('ok');
    });
    it('returns connected when the database query succeeds', async () => {
      await expect(appController.checkDatabase()).resolves.toEqual({
        database: 'connected',
      });

      expect(prismaMock.$queryRaw).toHaveBeenCalledOnce();
    });
    it('rejects when the database query fails', async () => {
      prismaMock.$queryRaw.mockRejectedValueOnce(
        new Error('Database unavailable'),
      );

      await expect(appController.checkDatabase()).rejects.toThrow(
        'Database unavailable',
      );
    });
  });
});
