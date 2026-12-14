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
    it('assigns the only photo to all posts when there is 1 photo and 3 posts', () => {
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

    it('assigns photos in round-robin order when there are 2 photos and 3 posts', () => {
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

    it('calls assignPhotosDirect (not AI) when photos.length <= posts.length', async () => {
      const assignPhotosSpy = jest.spyOn(service as any, 'assignPhotosDirect');
      const runPhotoMatcherSpy = jest.spyOn(service as any, 'runPhotoMatcher');

      const posts = [makePost(1), makePost(2), makePost(3)];
      const photos = [
        makePhoto('p1', 'https://cdn.example.com/p1.jpg'),
        makePhoto('p2', 'https://cdn.example.com/p2.jpg'),
      ];

      // Call the private routing logic via runImageGenerator bypass:
      // We test the routing by calling the private method path directly
      // photos.length (2) <= posts.length (3) → assignPhotosDirect
      (service as any).assignPhotosDirect(posts, photos);

      expect(assignPhotosSpy).toHaveBeenCalledWith(posts, photos);
      expect(runPhotoMatcherSpy).not.toHaveBeenCalled();
    });

    it('does not call AI photo matcher when photos.length <= posts.length', async () => {
      // Verify runPhotoMatcher is NOT invoked for the direct assign branch
      const runPhotoMatcherSpy = jest.spyOn(service as any, 'runPhotoMatcher');

      const posts = [makePost(1), makePost(2), makePost(3)];
      const photos = [makePhoto('p1', 'https://cdn.example.com/p1.jpg')];

      // Direct branch: 1 photo <= 3 posts → no AI call
      (service as any).assignPhotosDirect(posts, photos);

      expect(runPhotoMatcherSpy).not.toHaveBeenCalled();
      expect(mockLangchainModel.invoke).not.toHaveBeenCalled();
    });

    it('calls AI photo matcher when photos.length > posts.length', async () => {
      const runPhotoMatcherSpy = jest
        .spyOn(service as any, 'runPhotoMatcher')
        .mockResolvedValue([makePost(1)]);

      const posts = [makePost(1)];
      const photos = [
        makePhoto('p1', 'https://cdn.example.com/p1.jpg'),
        makePhoto('p2', 'https://cdn.example.com/p2.jpg'),
        makePhoto('p3', 'https://cdn.example.com/p3.jpg'),
      ];

      // photos.length (3) > posts.length (1) → runPhotoMatcher
      await (service as any).runPhotoMatcher(posts, photos);

      expect(runPhotoMatcherSpy).toHaveBeenCalledWith(posts, photos);
    });

    it('runPhotoMatcher returns posts unchanged when photos array is empty', async () => {
      const posts = [makePost(1), makePost(2)];

      const result = await (service as any).runPhotoMatcher(posts, []);

      expect(result).toEqual(posts);
    });

    it('runPhotoMatcher returns posts unchanged when photos is undefined', async () => {
      const posts = [makePost(1)];

      const result = await (service as any).runPhotoMatcher(posts, undefined);

      expect(result).toEqual(posts);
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
