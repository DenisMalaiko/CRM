import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';

import { DesignSystemService } from './designSystem.service';
import { PrismaService } from '../../core/prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { S3Service } from '../../core/s3/s3.service';
import { StorageUrlService } from '../../core/storage/storage-url.service';
import { DESIGN_SYSTEM_PRESETS } from './designSystem.presets';

const BUSINESS_ID = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
const OTHER_BUSINESS_ID = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
const AGENCY_ID = 'dddddddd-dddd-dddd-dddd-dddddddddddd';
const RECORD_ID = 'cccccccc-cccc-cccc-cccc-cccccccccccc';

const makeDs = (overrides: Record<string, unknown> = {}) => ({
  id: RECORD_ID,
  name: 'Test System',
  businessId: BUSINESS_ID,
  source: 'MANUAL',
  isPreset: false,
  colors: {},
  gradients: [],
  typography: {},
  radius: '12px',
  border: {},
  shadow: {},
  spacing: {},
  brandElements: {},
  composition: {},
  scene: {},
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

describe('DesignSystemService', () => {
  let module: TestingModule;
  let service: DesignSystemService;
  let prisma: {
    business: { findUnique: jest.Mock };
    designSystem: {
      findMany: jest.Mock;
      findUnique: jest.Mock;
      create: jest.Mock;
      createMany: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
  };

  beforeAll(async () => {
    prisma = {
      business: {
        findUnique: jest.fn().mockResolvedValue({ id: BUSINESS_ID }),
      },
      designSystem: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        createMany: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };

    module = await Test.createTestingModule({
      providers: [
        DesignSystemService,
        { provide: PrismaService, useValue: prisma },
        {
          provide: AiService,
          useValue: {
            analyzePhotoForDesignSystem: jest.fn(),
            describeGalleryPhoto: jest.fn().mockResolvedValue(''),
          },
        },
        { provide: S3Service, useValue: { upload: jest.fn() } },
        {
          provide: StorageUrlService,
          useValue: {
            getPublicUrl: (key: string) => `https://cdn.test/${key}`,
          },
        },
      ],
    }).compile();

    service = module.get<DesignSystemService>(DesignSystemService);
  });

  afterAll(async () => {
    await module.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ─────────────────────────────────────────────
  // getPresets
  // ─────────────────────────────────────────────
  describe('getPresets', () => {
    it('returns existing presets when they are already seeded', async () => {
      const seeded = DESIGN_SYSTEM_PRESETS.slice(0, 2).map((p, i) =>
        makeDs({
          id: `id-${i}`,
          name: p.name,
          isPreset: true,
          businessId: null,
        }),
      );
      prisma.designSystem.findMany.mockResolvedValue(seeded);

      const result = await service.getPresets();

      expect(prisma.designSystem.findMany).toHaveBeenCalledTimes(1);
      expect(prisma.designSystem.createMany).not.toHaveBeenCalled();
      expect(result).toEqual(seeded);
    });

    it('seeds presets and returns them when the table is empty', async () => {
      const afterSeed = DESIGN_SYSTEM_PRESETS.map((p, i) =>
        makeDs({
          id: `id-${i}`,
          name: p.name,
          isPreset: true,
          businessId: null,
        }),
      );

      prisma.designSystem.findMany
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce(afterSeed);
      prisma.designSystem.createMany.mockResolvedValue({
        count: afterSeed.length,
      });

      const result = await service.getPresets();

      expect(prisma.designSystem.createMany).toHaveBeenCalledTimes(1);
      expect(prisma.designSystem.findMany).toHaveBeenCalledTimes(2);
      expect(result).toEqual(afterSeed);
    });

    it('seeds the correct number of preset records', async () => {
      prisma.designSystem.findMany
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([]);
      prisma.designSystem.createMany.mockResolvedValue({
        count: DESIGN_SYSTEM_PRESETS.length,
      });

      await service.getPresets();

      const { data } = prisma.designSystem.createMany.mock.calls[0][0];
      expect(data).toHaveLength(DESIGN_SYSTEM_PRESETS.length);
      data.forEach((row: Record<string, unknown>) => {
        expect(row.isPreset).toBe(true);
        expect(row.businessId).toBeNull();
      });
    });
  });

  // ─────────────────────────────────────────────
  // getByBusinessId
  // ─────────────────────────────────────────────
  describe('getByBusinessId', () => {
    it('returns design systems scoped to the given businessId', async () => {
      const records = [makeDs(), makeDs({ id: 'id-2', name: 'Second' })];
      prisma.designSystem.findMany.mockResolvedValue(records);

      const result = await service.getByBusinessId(BUSINESS_ID, AGENCY_ID);

      expect(prisma.designSystem.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { businessId: BUSINESS_ID } }),
      );
      expect(result).toEqual(records);
    });

    it('returns empty array when the business has no design systems', async () => {
      prisma.designSystem.findMany.mockResolvedValue([]);

      const result = await service.getByBusinessId(
        OTHER_BUSINESS_ID,
        AGENCY_ID,
      );

      expect(result).toEqual([]);
    });

    it('does not return records belonging to a different business', async () => {
      const ownRecord = makeDs();
      prisma.designSystem.findMany.mockImplementation(
        async ({ where }: { where: { businessId: string } }) =>
          where.businessId === BUSINESS_ID ? [ownRecord] : [],
      );

      const ownResult = await service.getByBusinessId(BUSINESS_ID, AGENCY_ID);
      const otherResult = await service.getByBusinessId(
        OTHER_BUSINESS_ID,
        AGENCY_ID,
      );

      expect(ownResult).toHaveLength(1);
      expect(otherResult).toHaveLength(0);
    });
  });

  // ─────────────────────────────────────────────
  // getById
  // ─────────────────────────────────────────────
  describe('getById', () => {
    it('returns the design system when found', async () => {
      const record = makeDs();
      prisma.designSystem.findUnique.mockResolvedValue(record);

      const result = await service.getById(RECORD_ID, AGENCY_ID);

      expect(prisma.designSystem.findUnique).toHaveBeenCalledWith({
        where: { id: RECORD_ID },
      });
      expect(result).toEqual(record);
    });

    it('throws NotFoundException when the record does not exist', async () => {
      prisma.designSystem.findUnique.mockResolvedValue(null);

      await expect(
        service.getById('non-existent-id', AGENCY_ID),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // ─────────────────────────────────────────────
  // duplicate
  // ─────────────────────────────────────────────
  describe('duplicate', () => {
    it('creates a copy with "(Copy)" appended to the name', async () => {
      const source = makeDs({
        name: 'Ocean Blue',
        isPreset: true,
        businessId: null,
      });
      const created = makeDs({
        id: 'new-id',
        name: 'Ocean Blue (Copy)',
        businessId: BUSINESS_ID,
      });

      prisma.designSystem.findUnique.mockResolvedValue(source);
      prisma.designSystem.create.mockResolvedValue(created);

      const result = await service.duplicate(RECORD_ID, BUSINESS_ID, AGENCY_ID);

      const { data } = prisma.designSystem.create.mock.calls[0][0];
      expect(data.name).toBe('Ocean Blue (Copy)');
      expect(result.name).toBe('Ocean Blue (Copy)');
    });

    it('sets isPreset=false and source=MANUAL on the duplicate', async () => {
      const source = makeDs({
        isPreset: true,
        source: 'PRESET',
        businessId: null,
      });
      prisma.designSystem.findUnique.mockResolvedValue(source);
      prisma.designSystem.create.mockResolvedValue(makeDs());

      await service.duplicate(RECORD_ID, BUSINESS_ID, AGENCY_ID);

      const { data } = prisma.designSystem.create.mock.calls[0][0];
      expect(data.isPreset).toBe(false);
      expect(data.source).toBe('MANUAL');
    });

    it('assigns the new businessId to the duplicate', async () => {
      const source = makeDs({ isPreset: true, businessId: null });
      prisma.designSystem.findUnique.mockResolvedValue(source);
      prisma.designSystem.create.mockResolvedValue(
        makeDs({ businessId: BUSINESS_ID }),
      );

      await service.duplicate(RECORD_ID, BUSINESS_ID, AGENCY_ID);

      const { data } = prisma.designSystem.create.mock.calls[0][0];
      expect(data.businessId).toBe(BUSINESS_ID);
    });

    it('throws NotFoundException when the source does not exist', async () => {
      prisma.designSystem.findUnique.mockResolvedValue(null);

      await expect(
        service.duplicate('ghost-id', BUSINESS_ID, AGENCY_ID),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // ─────────────────────────────────────────────
  // create
  // ─────────────────────────────────────────────
  describe('create', () => {
    it('creates a design system with provided name and businessId', async () => {
      const created = makeDs({ name: 'My System' });
      prisma.designSystem.create.mockResolvedValue(created);

      const result = await service.create(
        {
          name: 'My System',
          businessId: BUSINESS_ID,
        },
        AGENCY_ID,
      );

      const { data } = prisma.designSystem.create.mock.calls[0][0];
      expect(data.name).toBe('My System');
      expect(data.businessId).toBe(BUSINESS_ID);
      expect(result).toEqual(created);
    });

    it('always sets isPreset=false and source=MANUAL', async () => {
      prisma.designSystem.create.mockResolvedValue(makeDs());

      await service.create({ name: 'X', businessId: BUSINESS_ID }, AGENCY_ID);

      const { data } = prisma.designSystem.create.mock.calls[0][0];
      expect(data.isPreset).toBe(false);
      expect(data.source).toBe('MANUAL');
    });

    it('applies defaults when optional fields are not provided', async () => {
      prisma.designSystem.create.mockResolvedValue(makeDs());

      await service.create({ name: 'X', businessId: BUSINESS_ID }, AGENCY_ID);

      const { data } = prisma.designSystem.create.mock.calls[0][0];
      expect(data.colors).toEqual({});
      expect(data.gradients).toEqual([]);
      expect(data.radius).toBe('12px');
    });

    it('uses provided optional fields over defaults', async () => {
      const colors: any = { background: '#000', foreground: '#fff' };
      prisma.designSystem.create.mockResolvedValue(makeDs({ colors }));

      await service.create(
        {
          name: 'X',
          businessId: BUSINESS_ID,
          colors,
          radius: '4px',
        },
        AGENCY_ID,
      );

      const { data } = prisma.designSystem.create.mock.calls[0][0];
      expect(data.colors).toEqual(colors);
      expect(data.radius).toBe('4px');
    });
  });

  // ─────────────────────────────────────────────
  // update
  // ─────────────────────────────────────────────
  describe('update', () => {
    it('updates the allowed fields and returns the updated record', async () => {
      const existing = makeDs();
      const updated = makeDs({ name: 'Renamed' });
      prisma.designSystem.findUnique.mockResolvedValue(existing);
      prisma.designSystem.update.mockResolvedValue(updated);

      const result = await service.update(RECORD_ID, BUSINESS_ID, {
        name: 'Renamed',
      });

      expect(prisma.designSystem.update).toHaveBeenCalledWith({
        where: { id: RECORD_ID },
        data: { name: 'Renamed' },
      });
      expect(result).toEqual(updated);
    });

    it('only includes defined fields in the update payload', async () => {
      prisma.designSystem.findUnique.mockResolvedValue(makeDs());
      prisma.designSystem.update.mockResolvedValue(makeDs());

      await service.update(RECORD_ID, BUSINESS_ID, { name: 'New Name' });

      const { data } = prisma.designSystem.update.mock.calls[0][0];
      expect(Object.keys(data)).toEqual(['name']);
    });

    it('throws ForbiddenException when the target is a preset', async () => {
      prisma.designSystem.findUnique.mockResolvedValue(
        makeDs({ isPreset: true, businessId: null }),
      );

      await expect(
        service.update(RECORD_ID, BUSINESS_ID, { name: 'Hack' }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('throws ForbiddenException when businessId does not match', async () => {
      prisma.designSystem.findUnique.mockResolvedValue(
        makeDs({ businessId: OTHER_BUSINESS_ID }),
      );

      await expect(
        service.update(RECORD_ID, BUSINESS_ID, { name: 'Hack' }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('throws NotFoundException when the record does not exist', async () => {
      prisma.designSystem.findUnique.mockResolvedValue(null);

      await expect(
        service.update('ghost-id', BUSINESS_ID, { name: 'X' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // ─────────────────────────────────────────────
  // addReferenceImage
  // ─────────────────────────────────────────────
  describe('addReferenceImage', () => {
    const mockFile = {
      originalname: 'photo.jpg',
      buffer: Buffer.from('data'),
      mimetype: 'image/jpeg',
    } as Express.Multer.File;

    let aiService: {
      analyzePhotoForDesignSystem: jest.Mock;
      describeGalleryPhoto: jest.Mock;
    };
    let s3Service: { upload: jest.Mock };

    beforeEach(() => {
      aiService = module.get(AiService);
      s3Service = module.get(S3Service);
      aiService.describeGalleryPhoto = jest
        .fn()
        .mockResolvedValue('A product on white background');
      s3Service.upload = jest.fn().mockResolvedValue(undefined);
    });

    it('appends a new reference image and returns the updated design system', async () => {
      const existing = makeDs({ referenceImages: [] });
      const updated = makeDs({
        referenceImages: [
          {
            url: 'https://cdn.test/key.jpg',
            description: 'A product on white background',
            addedAt: new Date().toISOString(),
          },
        ],
      });
      prisma.designSystem.findUnique.mockResolvedValue(existing);
      prisma.designSystem.update.mockResolvedValue(updated);

      const result = await service.addReferenceImage(
        RECORD_ID,
        mockFile,
        AGENCY_ID,
      );

      expect(prisma.designSystem.update).toHaveBeenCalledTimes(1);
      expect(result).toEqual(updated);
    });

    it('uploads the file to S3 before saving', async () => {
      prisma.designSystem.findUnique.mockResolvedValue(
        makeDs({ referenceImages: [] }),
      );
      prisma.designSystem.update.mockResolvedValue(
        makeDs({ referenceImages: [] }),
      );

      await service.addReferenceImage(RECORD_ID, mockFile, AGENCY_ID);

      expect(s3Service.upload).toHaveBeenCalledTimes(1);
      const [key, buffer, mime] = s3Service.upload.mock.calls[0];
      expect(key).toMatch(/^design-system-sources\//);
      expect(buffer).toBe(mockFile.buffer);
      expect(mime).toBe(mockFile.mimetype);
    });

    it('calls describeGalleryPhoto to generate image description', async () => {
      prisma.designSystem.findUnique.mockResolvedValue(
        makeDs({ referenceImages: [] }),
      );
      prisma.designSystem.update.mockResolvedValue(
        makeDs({ referenceImages: [] }),
      );

      await service.addReferenceImage(RECORD_ID, mockFile, AGENCY_ID);

      expect(aiService.describeGalleryPhoto).toHaveBeenCalledWith(
        mockFile.buffer,
        mockFile.mimetype,
        'en',
      );
    });

    it('includes the AI description in the saved reference image entry', async () => {
      prisma.designSystem.findUnique.mockResolvedValue(
        makeDs({ referenceImages: [] }),
      );
      prisma.designSystem.update.mockResolvedValue(
        makeDs({ referenceImages: [] }),
      );

      await service.addReferenceImage(RECORD_ID, mockFile, AGENCY_ID);

      const { data } = prisma.designSystem.update.mock.calls[0][0];
      expect(data.referenceImages).toHaveLength(1);
      expect(data.referenceImages[0].description).toBe(
        'A product on white background',
      );
    });

    it('throws NotFoundException when design system does not exist', async () => {
      prisma.designSystem.findUnique.mockResolvedValue(null);

      await expect(
        service.addReferenceImage('ghost-id', mockFile, AGENCY_ID),
      ).rejects.toThrow(NotFoundException);
    });

    it('throws ForbiddenException when the target is a preset', async () => {
      prisma.designSystem.findUnique.mockResolvedValue(
        makeDs({ isPreset: true, businessId: null }),
      );

      await expect(
        service.addReferenceImage(RECORD_ID, mockFile, AGENCY_ID),
      ).rejects.toThrow(ForbiddenException);
    });

    it('throws ForbiddenException when businessId does not belong to the agency', async () => {
      prisma.designSystem.findUnique.mockResolvedValue(
        makeDs({ businessId: OTHER_BUSINESS_ID }),
      );

      await expect(
        service.addReferenceImage(RECORD_ID, mockFile, AGENCY_ID),
      ).rejects.toThrow(ForbiddenException);
    });

    it('throws BadRequestException when the design system already has 10 reference images', async () => {
      const tenImages = Array.from({ length: 10 }, (_, i) => ({
        url: `key-${i}.jpg`,
        description: `Image ${i}`,
        addedAt: new Date().toISOString(),
      }));
      prisma.designSystem.findUnique.mockResolvedValue(
        makeDs({ referenceImages: tenImages }),
      );

      await expect(
        service.addReferenceImage(RECORD_ID, mockFile, AGENCY_ID),
      ).rejects.toThrow(BadRequestException);
    });

    it('does not call S3 upload when guard checks fail', async () => {
      prisma.designSystem.findUnique.mockResolvedValue(null);

      await expect(
        service.addReferenceImage('ghost-id', mockFile, AGENCY_ID),
      ).rejects.toThrow(NotFoundException);

      expect(s3Service.upload).not.toHaveBeenCalled();
    });
  });

  // ─────────────────────────────────────────────
  // removeReferenceImage
  // ─────────────────────────────────────────────
  describe('removeReferenceImage', () => {
    const images = [
      {
        url: 'key-0.jpg',
        description: 'First',
        addedAt: '2024-01-01T00:00:00.000Z',
      },
      {
        url: 'key-1.jpg',
        description: 'Second',
        addedAt: '2024-01-02T00:00:00.000Z',
      },
      {
        url: 'key-2.jpg',
        description: 'Third',
        addedAt: '2024-01-03T00:00:00.000Z',
      },
    ];

    it('removes the image at the specified index and updates the record', async () => {
      prisma.designSystem.findUnique.mockResolvedValue(
        makeDs({ referenceImages: images }),
      );
      prisma.designSystem.update.mockResolvedValue(
        makeDs({ referenceImages: [images[0], images[2]] }),
      );

      await service.removeReferenceImage(RECORD_ID, 1, AGENCY_ID);

      const { data } = prisma.designSystem.update.mock.calls[0][0];
      expect(data.referenceImages).toHaveLength(2);
      expect(data.referenceImages[0].url).toBe('key-0.jpg');
      expect(data.referenceImages[1].url).toBe('key-2.jpg');
    });

    it('removes the first image (index 0) correctly', async () => {
      prisma.designSystem.findUnique.mockResolvedValue(
        makeDs({ referenceImages: images }),
      );
      prisma.designSystem.update.mockResolvedValue(
        makeDs({ referenceImages: [] }),
      );

      await service.removeReferenceImage(RECORD_ID, 0, AGENCY_ID);

      const { data } = prisma.designSystem.update.mock.calls[0][0];
      expect(data.referenceImages[0].url).toBe('key-1.jpg');
    });

    it('removes the last image (index = length - 1) correctly', async () => {
      prisma.designSystem.findUnique.mockResolvedValue(
        makeDs({ referenceImages: images }),
      );
      prisma.designSystem.update.mockResolvedValue(
        makeDs({ referenceImages: [] }),
      );

      await service.removeReferenceImage(RECORD_ID, 2, AGENCY_ID);

      const { data } = prisma.designSystem.update.mock.calls[0][0];
      expect(data.referenceImages).toHaveLength(2);
      expect(data.referenceImages[1].url).toBe('key-1.jpg');
    });

    it('throws NotFoundException when design system does not exist', async () => {
      prisma.designSystem.findUnique.mockResolvedValue(null);

      await expect(
        service.removeReferenceImage('ghost-id', 0, AGENCY_ID),
      ).rejects.toThrow(NotFoundException);
    });

    it('throws ForbiddenException when the target is a preset', async () => {
      prisma.designSystem.findUnique.mockResolvedValue(
        makeDs({ isPreset: true, businessId: null }),
      );

      await expect(
        service.removeReferenceImage(RECORD_ID, 0, AGENCY_ID),
      ).rejects.toThrow(ForbiddenException);
    });

    it('throws ForbiddenException when businessId does not belong to the agency', async () => {
      prisma.designSystem.findUnique.mockResolvedValue(
        makeDs({ businessId: OTHER_BUSINESS_ID }),
      );

      await expect(
        service.removeReferenceImage(RECORD_ID, 0, AGENCY_ID),
      ).rejects.toThrow(ForbiddenException);
    });

    it('throws BadRequestException when imageIndex is negative', async () => {
      prisma.designSystem.findUnique.mockResolvedValue(
        makeDs({ referenceImages: images }),
      );

      await expect(
        service.removeReferenceImage(RECORD_ID, -1, AGENCY_ID),
      ).rejects.toThrow(BadRequestException);
    });

    it('throws BadRequestException when imageIndex equals the array length', async () => {
      prisma.designSystem.findUnique.mockResolvedValue(
        makeDs({ referenceImages: images }),
      );

      await expect(
        service.removeReferenceImage(RECORD_ID, 3, AGENCY_ID),
      ).rejects.toThrow(BadRequestException);
    });

    it('throws BadRequestException when referenceImages is empty and any index is provided', async () => {
      prisma.designSystem.findUnique.mockResolvedValue(
        makeDs({ referenceImages: [] }),
      );

      await expect(
        service.removeReferenceImage(RECORD_ID, 0, AGENCY_ID),
      ).rejects.toThrow(BadRequestException);
    });

    it('does not call update when guard checks fail', async () => {
      prisma.designSystem.findUnique.mockResolvedValue(null);

      await expect(
        service.removeReferenceImage('ghost-id', 0, AGENCY_ID),
      ).rejects.toThrow(NotFoundException);

      expect(prisma.designSystem.update).not.toHaveBeenCalled();
    });
  });

  // ─────────────────────────────────────────────
  // remove
  // ─────────────────────────────────────────────
  describe('remove', () => {
    it('deletes the record and returns the deleted entity', async () => {
      const record = makeDs();
      prisma.designSystem.findUnique.mockResolvedValue(record);
      prisma.designSystem.delete.mockResolvedValue(record);

      const result = await service.remove(RECORD_ID, BUSINESS_ID);

      expect(prisma.designSystem.delete).toHaveBeenCalledWith({
        where: { id: RECORD_ID },
      });
      expect(result).toEqual(record);
    });

    it('throws ForbiddenException when the target is a preset', async () => {
      prisma.designSystem.findUnique.mockResolvedValue(
        makeDs({ isPreset: true, businessId: null }),
      );

      await expect(service.remove(RECORD_ID, BUSINESS_ID)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('throws ForbiddenException when businessId does not match', async () => {
      prisma.designSystem.findUnique.mockResolvedValue(
        makeDs({ businessId: OTHER_BUSINESS_ID }),
      );

      await expect(service.remove(RECORD_ID, BUSINESS_ID)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('throws NotFoundException when the record does not exist', async () => {
      prisma.designSystem.findUnique.mockResolvedValue(null);

      await expect(service.remove('ghost-id', BUSINESS_ID)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('does not call delete when the guard check fails', async () => {
      prisma.designSystem.findUnique.mockResolvedValue(
        makeDs({ isPreset: true, businessId: null }),
      );

      await expect(service.remove(RECORD_ID, BUSINESS_ID)).rejects.toThrow(
        ForbiddenException,
      );

      expect(prisma.designSystem.delete).not.toHaveBeenCalled();
    });
  });
});
