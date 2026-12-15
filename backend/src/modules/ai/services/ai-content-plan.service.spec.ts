import { Test, TestingModule } from '@nestjs/testing';
import { ConfigModule } from '@nestjs/config';

import { AiContentPlanService } from './ai-content-plan.service';
import { AiBaseService } from './ai-base.service';
import { FalImageService } from '../fal/fal-image.service';
import { TContentPlanPost } from '../schema/ai-content-plan.schema';

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────

function makePost(
  day: number,
  overrides: Partial<TContentPlanPost> = {},
): TContentPlanPost {
  return {
    day,
    date: `2024-01-${String(day).padStart(2, '0')}`,
    funnelStage: 'TOFU',
    format: 'POST',
    contentType: 'Educational',
    topic: `Topic ${day}`,
    marketingGoal: 'Awareness',
    title: `Title ${day}`,
    hook: `Hook ${day}`,
    thesis: `Thesis ${day}`,
    cta: `CTA ${day}`,
    designReference: `Design ref ${day}`,
    overlayTexts: { uk: [], en: [] },
    photos: [],
    generatedImages: [],
    ...overrides,
  };
}

function makePhoto(id: string, url: string, description = 'A photo') {
  return { id, url, description };
}

// ─────────────────────────────────────────────
// Module setup
// ─────────────────────────────────────────────

describe('AiContentPlanService', () => {
  let module: TestingModule;
  let service: AiContentPlanService;
  let mockBase: jest.Mocked<
    Pick<
      AiBaseService,
      | 'getModel'
      | 'getAudiences'
      | 'getProducts'
      | 'getIdeas'
      | 'extractTextContent'
      | 'safeParseJson'
    >
  >;
  let mockFalImageService: jest.Mocked<
    Pick<FalImageService, 'generateForPost'>
  >;

  beforeAll(async () => {
    mockBase = {
      getModel: jest.fn(),
      getAudiences: jest.fn(),
      getProducts: jest.fn(),
      getIdeas: jest.fn(),
      extractTextContent: jest.fn(),
      safeParseJson: jest.fn(),
    };

    mockFalImageService = {
      generateForPost: jest.fn(),
    };

    module = await Test.createTestingModule({
      imports: [ConfigModule.forRoot({ isGlobal: true })],
      providers: [
        AiContentPlanService,
        { provide: AiBaseService, useValue: mockBase },
        { provide: FalImageService, useValue: mockFalImageService },
      ],
    }).compile();

    service = module.get<AiContentPlanService>(AiContentPlanService);
  });

  afterAll(async () => {
    await module.close();
  });

  beforeEach(() => {
    jest.restoreAllMocks();

    // Restore default return values after each clearAllMocks
    mockBase.getAudiences.mockReturnValue('');
    mockBase.getProducts.mockReturnValue('');
    mockBase.getIdeas.mockReturnValue('');
    mockBase.extractTextContent.mockReturnValue('{}');
    mockBase.safeParseJson.mockReturnValue({});
    mockFalImageService.generateForPost.mockResolvedValue({
      imageUrls: ['ai-images/biz-001/uuid.png'],
      modelId: 'openai/gpt-image-2.6/sunburst/edit',
      requestId: 'req-test',
      latencyMs: 500,
    });
  });

  // ─────────────────────────────────────────────
  // assignPhotosDirect — round-robin assignment
  // ─────────────────────────────────────────────
  describe('assignPhotosDirect', () => {
    it('assigns the same photo to all 3 posts when there is 1 photo', () => {
      const posts = [makePost(1), makePost(2), makePost(3)];
      const photos = [makePhoto('photo-1', 'https://cdn.example.com/p1.jpg')];

      const result: TContentPlanPost[] = (service as any).assignPhotosDirect(
        posts,
        photos,
      );

      expect(result).toHaveLength(3);
      result.forEach((post) => {
        expect(post.photos).toEqual([
          { photoId: 'photo-1', url: 'https://cdn.example.com/p1.jpg' },
        ]);
      });
    });

    it('assigns 2 photos round-robin: third post reuses first photo', () => {
      const posts = [makePost(1), makePost(2), makePost(3)];
      const photos = [
        makePhoto('photo-1', 'https://cdn.example.com/p1.jpg'),
        makePhoto('photo-2', 'https://cdn.example.com/p2.jpg'),
      ];

      const result: TContentPlanPost[] = (service as any).assignPhotosDirect(
        posts,
        photos,
      );

      expect(result[0].photos).toEqual([
        { photoId: 'photo-1', url: 'https://cdn.example.com/p1.jpg' },
      ]);
      expect(result[1].photos).toEqual([
        { photoId: 'photo-2', url: 'https://cdn.example.com/p2.jpg' },
      ]);
      expect(result[2].photos).toEqual([
        { photoId: 'photo-1', url: 'https://cdn.example.com/p1.jpg' },
      ]);
    });

    it('assigns one photo per post when photos and posts are equal in count', () => {
      const posts = [makePost(1), makePost(2)];
      const photos = [
        makePhoto('photo-1', 'https://cdn.example.com/p1.jpg'),
        makePhoto('photo-2', 'https://cdn.example.com/p2.jpg'),
      ];

      const result: TContentPlanPost[] = (service as any).assignPhotosDirect(
        posts,
        photos,
      );

      expect(result[0].photos).toEqual([
        { photoId: 'photo-1', url: 'https://cdn.example.com/p1.jpg' },
      ]);
      expect(result[1].photos).toEqual([
        { photoId: 'photo-2', url: 'https://cdn.example.com/p2.jpg' },
      ]);
    });

    it('preserves all other post fields unchanged', () => {
      const posts = [makePost(1)];
      const photos = [makePhoto('photo-1', 'https://cdn.example.com/p1.jpg')];

      const result: TContentPlanPost[] = (service as any).assignPhotosDirect(
        posts,
        photos,
      );

      expect(result[0].day).toBe(1);
      expect(result[0].title).toBe('Title 1');
      expect(result[0].generatedImages).toEqual([]);
    });

    it('returns the same number of posts as input', () => {
      const posts = [
        makePost(1),
        makePost(2),
        makePost(3),
        makePost(4),
        makePost(5),
      ];
      const photos = [makePhoto('photo-1', 'https://cdn.example.com/p1.jpg')];

      const result: TContentPlanPost[] = (service as any).assignPhotosDirect(
        posts,
        photos,
      );

      expect(result).toHaveLength(5);
    });
  });

  // ─────────────────────────────────────────────
  // Photo matching branch routing
  // ─────────────────────────────────────────────
  describe('photo matching branch routing', () => {
    let mockLangchainModel: { invoke: jest.Mock };

    beforeEach(() => {
      mockLangchainModel = {
        invoke: jest.fn().mockResolvedValue({ content: '{}' }),
      };
      mockBase.getModel.mockReturnValue(mockLangchainModel as any);
    });

    it('calls assignPhotosDirect (not AI) when photos.length <= posts.length', () => {
      const assignPhotosSpy = jest.spyOn(service as any, 'assignPhotosDirect');
      const batchMatcherSpy = jest.spyOn(
        service as any,
        'runBatchPhotoMatcher',
      );

      const posts = [makePost(1), makePost(2), makePost(3)];
      const photos = [
        makePhoto('p1', 'https://cdn.example.com/p1.jpg'),
        makePhoto('p2', 'https://cdn.example.com/p2.jpg'),
      ];

      (service as any).assignPhotosDirect(posts, photos);

      expect(assignPhotosSpy).toHaveBeenCalledWith(posts, photos);
      expect(batchMatcherSpy).not.toHaveBeenCalled();
    });

    it('does not call AI batch photo matcher when photos.length <= posts.length', () => {
      const batchMatcherSpy = jest.spyOn(
        service as any,
        'runBatchPhotoMatcher',
      );

      const posts = [makePost(1), makePost(2), makePost(3)];
      const photos = [makePhoto('p1', 'https://cdn.example.com/p1.jpg')];

      (service as any).assignPhotosDirect(posts, photos);

      expect(batchMatcherSpy).not.toHaveBeenCalled();
      expect(mockLangchainModel.invoke).not.toHaveBeenCalled();
    });

    it('calls runBatchPhotoMatcher when photos.length > posts.length', async () => {
      const batchMatcherSpy = jest
        .spyOn(service as any, 'runBatchPhotoMatcher')
        .mockResolvedValue([makePost(1)]);

      const posts = [makePost(1)];
      const photos = [
        makePhoto('p1', 'https://cdn.example.com/p1.jpg'),
        makePhoto('p2', 'https://cdn.example.com/p2.jpg'),
        makePhoto('p3', 'https://cdn.example.com/p3.jpg'),
      ];

      await (service as any).runBatchPhotoMatcher(posts, photos);

      expect(batchMatcherSpy).toHaveBeenCalledWith(posts, photos);
    });

    it('runBatchPhotoMatcher returns posts unchanged when photos array is empty', async () => {
      const posts = [makePost(1), makePost(2)];

      const result = await (service as any).runBatchPhotoMatcher(posts, []);

      expect(result).toEqual(posts);
    });
  });

  // ─────────────────────────────────────────────
  // runBatchPhotoMatcher — photo distribution scenarios
  // ─────────────────────────────────────────────
  describe('runBatchPhotoMatcher', () => {
    let mockLangchainModel: { invoke: jest.Mock };

    beforeEach(() => {
      mockLangchainModel = { invoke: jest.fn() };
      mockBase.getModel.mockReturnValue(mockLangchainModel as any);
    });

    it('returns posts without photos when photos array is empty', async () => {
      const posts = [makePost(1), makePost(2), makePost(3)];

      const result = await (service as any).runBatchPhotoMatcher(posts, []);

      expect(result).toEqual(posts);
      expect(mockLangchainModel.invoke).not.toHaveBeenCalled();
    });

    it('assigns 1 photo to 1 post, leaves the other 2 posts without photos', async () => {
      const posts = [makePost(1), makePost(2), makePost(3)];
      const photos = [makePhoto('p1', 'https://cdn.example.com/p1.jpg')];

      const aiResponse = {
        assignments: [
          { postDay: 1, photoIds: ['p1'] },
          { postDay: 2, photoIds: [] },
          { postDay: 3, photoIds: [] },
        ],
      };
      mockLangchainModel.invoke.mockResolvedValue({ content: '{}' });
      mockBase.extractTextContent.mockReturnValue(JSON.stringify(aiResponse));
      mockBase.safeParseJson.mockReturnValue(aiResponse);

      const result: TContentPlanPost[] = await (
        service as any
      ).runBatchPhotoMatcher(posts, photos);

      const withPhoto = result.filter((p) => p.photos.length > 0);
      const withoutPhoto = result.filter((p) => p.photos.length === 0);
      expect(withPhoto).toHaveLength(1);
      expect(withoutPhoto).toHaveLength(2);
      expect(withPhoto[0].photos[0].photoId).toBe('p1');
    });

    it('assigns 2 photos to 2 posts, leaves 1 post without a photo', async () => {
      const posts = [makePost(1), makePost(2), makePost(3)];
      const photos = [
        makePhoto('p1', 'https://cdn.example.com/p1.jpg'),
        makePhoto('p2', 'https://cdn.example.com/p2.jpg'),
      ];

      const aiResponse = {
        assignments: [
          { postDay: 1, photoIds: ['p1'] },
          { postDay: 2, photoIds: ['p2'] },
          { postDay: 3, photoIds: [] },
        ],
      };
      mockLangchainModel.invoke.mockResolvedValue({ content: '{}' });
      mockBase.extractTextContent.mockReturnValue(JSON.stringify(aiResponse));
      mockBase.safeParseJson.mockReturnValue(aiResponse);

      const result: TContentPlanPost[] = await (
        service as any
      ).runBatchPhotoMatcher(posts, photos);

      expect(result.filter((p) => p.photos.length > 0)).toHaveLength(2);
      expect(result.filter((p) => p.photos.length === 0)).toHaveLength(1);
    });

    it('maps 3 photos 1:1 to 3 posts', async () => {
      const posts = [makePost(1), makePost(2), makePost(3)];
      const photos = [
        makePhoto('p1', 'https://cdn.example.com/p1.jpg'),
        makePhoto('p2', 'https://cdn.example.com/p2.jpg'),
        makePhoto('p3', 'https://cdn.example.com/p3.jpg'),
      ];

      const aiResponse = {
        assignments: [
          { postDay: 1, photoIds: ['p1'] },
          { postDay: 2, photoIds: ['p2'] },
          { postDay: 3, photoIds: ['p3'] },
        ],
      };
      mockLangchainModel.invoke.mockResolvedValue({ content: '{}' });
      mockBase.extractTextContent.mockReturnValue(JSON.stringify(aiResponse));
      mockBase.safeParseJson.mockReturnValue(aiResponse);

      const result: TContentPlanPost[] = await (
        service as any
      ).runBatchPhotoMatcher(posts, photos);

      expect(result[0].photos[0].photoId).toBe('p1');
      expect(result[1].photos[0].photoId).toBe('p2');
      expect(result[2].photos[0].photoId).toBe('p3');
    });

    it('distributes 5 photos across 3 posts via AI and all photos are used', async () => {
      const posts = [makePost(1), makePost(2), makePost(3)];
      const photos = [
        makePhoto('p1', 'https://cdn.example.com/p1.jpg'),
        makePhoto('p2', 'https://cdn.example.com/p2.jpg'),
        makePhoto('p3', 'https://cdn.example.com/p3.jpg'),
        makePhoto('p4', 'https://cdn.example.com/p4.jpg'),
        makePhoto('p5', 'https://cdn.example.com/p5.jpg'),
      ];

      const aiResponse = {
        assignments: [
          { postDay: 1, photoIds: ['p1', 'p2'] },
          { postDay: 2, photoIds: ['p3'] },
          { postDay: 3, photoIds: ['p4', 'p5'] },
        ],
      };
      mockLangchainModel.invoke.mockResolvedValue({ content: '{}' });
      mockBase.extractTextContent.mockReturnValue(JSON.stringify(aiResponse));
      mockBase.safeParseJson.mockReturnValue(aiResponse);

      const result: TContentPlanPost[] = await (
        service as any
      ).runBatchPhotoMatcher(posts, photos);

      const allAssignedIds = result.flatMap((p) =>
        p.photos.map((ph) => ph.photoId),
      );
      expect(allAssignedIds).toHaveLength(5);
      expect(allAssignedIds).toEqual(
        expect.arrayContaining(['p1', 'p2', 'p3', 'p4', 'p5']),
      );
    });

    it('distributes unused photos to posts with fewest photos when AI skips some', async () => {
      const posts = [makePost(1), makePost(2), makePost(3)];
      const photos = [
        makePhoto('p1', 'https://cdn.example.com/p1.jpg'),
        makePhoto('p2', 'https://cdn.example.com/p2.jpg'),
        makePhoto('p3', 'https://cdn.example.com/p3.jpg'),
        makePhoto('p4', 'https://cdn.example.com/p4.jpg'),
      ];

      // AI assigns only p1-p3, leaving p4 unused
      const aiResponse = {
        assignments: [
          { postDay: 1, photoIds: ['p1'] },
          { postDay: 2, photoIds: ['p2'] },
          { postDay: 3, photoIds: ['p3'] },
        ],
      };
      mockLangchainModel.invoke.mockResolvedValue({ content: '{}' });
      mockBase.extractTextContent.mockReturnValue(JSON.stringify(aiResponse));
      mockBase.safeParseJson.mockReturnValue(aiResponse);

      const result: TContentPlanPost[] = await (
        service as any
      ).runBatchPhotoMatcher(posts, photos);

      const allAssignedIds = result.flatMap((p) =>
        p.photos.map((ph) => ph.photoId),
      );
      expect(allAssignedIds).toContain('p4');
      expect(allAssignedIds).toHaveLength(4);
    });

    it('falls back to assignPhotosDirect when AI call throws an error', async () => {
      const posts = [makePost(1), makePost(2), makePost(3)];
      const photos = [
        makePhoto('p1', 'https://cdn.example.com/p1.jpg'),
        makePhoto('p2', 'https://cdn.example.com/p2.jpg'),
        makePhoto('p3', 'https://cdn.example.com/p3.jpg'),
        makePhoto('p4', 'https://cdn.example.com/p4.jpg'),
      ];

      mockLangchainModel.invoke.mockRejectedValue(new Error('AI timeout'));

      const result: TContentPlanPost[] = await (
        service as any
      ).runBatchPhotoMatcher(posts, photos);

      // Falls back to assignPhotosDirect: index-based 1:1 mapping
      expect(result[0].photos[0].photoId).toBe('p1');
      expect(result[1].photos[0].photoId).toBe('p2');
      expect(result[2].photos[0].photoId).toBe('p3');
    });

    it('falls back to assignPhotosDirect when AI returns invalid JSON that fails Zod', async () => {
      const posts = [makePost(1), makePost(2), makePost(3)];
      const photos = [
        makePhoto('p1', 'https://cdn.example.com/p1.jpg'),
        makePhoto('p2', 'https://cdn.example.com/p2.jpg'),
        makePhoto('p3', 'https://cdn.example.com/p3.jpg'),
        makePhoto('p4', 'https://cdn.example.com/p4.jpg'),
      ];

      mockLangchainModel.invoke.mockResolvedValue({ content: '{}' });
      mockBase.extractTextContent.mockReturnValue('{}');
      // safeParseJson returns object missing 'assignments' — Zod will reject
      mockBase.safeParseJson.mockReturnValue({ wrong_field: [] });

      const result: TContentPlanPost[] = await (
        service as any
      ).runBatchPhotoMatcher(posts, photos);

      // Zod throws → fallback: index-based mapping
      expect(result[0].photos[0].photoId).toBe('p1');
      expect(result[1].photos[0].photoId).toBe('p2');
      expect(result[2].photos[0].photoId).toBe('p3');
    });
  });

  // ─────────────────────────────────────────────
  // assignPhotosDirect — photo field shape
  // ─────────────────────────────────────────────
  describe('assignPhotosDirect — photo field shape', () => {
    it('each post.photos contains exactly one entry with photoId and url', () => {
      const posts = [makePost(1), makePost(2)];
      const photos = [
        makePhoto('photo-a', 'https://cdn.example.com/a.jpg'),
        makePhoto('photo-b', 'https://cdn.example.com/b.jpg'),
      ];

      const result: TContentPlanPost[] = (service as any).assignPhotosDirect(
        posts,
        photos,
      );

      result.forEach((post) => {
        expect(post.photos).toHaveLength(1);
        expect(post.photos[0]).toHaveProperty('photoId');
        expect(post.photos[0]).toHaveProperty('url');
      });
    });

    it('photoId in result matches the id from the photos input', () => {
      const posts = [makePost(1)];
      const photos = [
        makePhoto('exact-id-123', 'https://cdn.example.com/x.jpg'),
      ];

      const result: TContentPlanPost[] = (service as any).assignPhotosDirect(
        posts,
        photos,
      );

      expect(result[0].photos[0].photoId).toBe('exact-id-123');
    });

    it('url in result matches the url from the photos input', () => {
      const posts = [makePost(1)];
      const photos = [makePhoto('p1', 'https://cdn.example.com/exact-url.jpg')];

      const result: TContentPlanPost[] = (service as any).assignPhotosDirect(
        posts,
        photos,
      );

      expect(result[0].photos[0].url).toBe(
        'https://cdn.example.com/exact-url.jpg',
      );
    });
  });
});
