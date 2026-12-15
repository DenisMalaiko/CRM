import {
  OverlayTextSchema,
  OverlayTextsSchema,
  ContentPlanPostSchema,
  BatchPhotoAssignmentSchema,
  BatchPhotoMatcherResponseSchema,
} from './ai-content-plan.schema';

// ─────────────────────────────────────────────
// OverlayTextSchema
// ─────────────────────────────────────────────
describe('OverlayTextSchema', () => {
  it('parses a valid heading overlay text', () => {
    const result = OverlayTextSchema.parse({
      type: 'heading',
      text: 'Bold Statement',
    });

    expect(result.type).toBe('heading');
    expect(result.text).toBe('Bold Statement');
  });

  it('parses a valid subheading overlay text', () => {
    const result = OverlayTextSchema.parse({
      type: 'subheading',
      text: 'Supporting context here',
    });

    expect(result.type).toBe('subheading');
  });

  it('parses a valid cta overlay text', () => {
    const result = OverlayTextSchema.parse({ type: 'cta', text: 'Buy Now' });

    expect(result.type).toBe('cta');
  });

  it('parses valid body, description, and caption overlay types', () => {
    expect(
      OverlayTextSchema.parse({ type: 'body', text: 'Some text' }).type,
    ).toBe('body');
    expect(
      OverlayTextSchema.parse({ type: 'description', text: 'Desc' }).type,
    ).toBe('description');
    expect(OverlayTextSchema.parse({ type: 'caption', text: 'Cap' }).type).toBe(
      'caption',
    );
  });

  it('fails validation when type is not in the allowed enum', () => {
    expect(() =>
      OverlayTextSchema.parse({ type: 'invalid_type', text: 'Some text' }),
    ).toThrow();
  });

  it('fails validation when type is an empty string', () => {
    expect(() =>
      OverlayTextSchema.parse({ type: '', text: 'Some text' }),
    ).toThrow();
  });

  it('fails validation when text field is missing', () => {
    expect(() => OverlayTextSchema.parse({ type: 'heading' })).toThrow();
  });

  it('fails validation when type field is missing', () => {
    expect(() => OverlayTextSchema.parse({ text: 'Some text' })).toThrow();
  });
});

// ─────────────────────────────────────────────
// OverlayTextsSchema
// ─────────────────────────────────────────────
describe('OverlayTextsSchema', () => {
  const validOverlayTexts = {
    uk: [
      { type: 'heading', text: 'Заголовок' },
      { type: 'cta', text: 'Дізнатись більше' },
    ],
    en: [
      { type: 'heading', text: 'Heading' },
      { type: 'cta', text: 'Learn More' },
    ],
  };

  it('parses a valid bilingual overlayTexts object', () => {
    const result = OverlayTextsSchema.parse(validOverlayTexts);

    expect(result.uk).toHaveLength(2);
    expect(result.en).toHaveLength(2);
  });

  it('parses when both uk and en arrays are empty', () => {
    const result = OverlayTextsSchema.parse({ uk: [], en: [] });

    expect(result.uk).toEqual([]);
    expect(result.en).toEqual([]);
  });

  it('parses when uk has all three text types', () => {
    const result = OverlayTextsSchema.parse({
      uk: [
        { type: 'heading', text: 'Заголовок' },
        { type: 'subheading', text: 'Підзаголовок' },
        { type: 'cta', text: 'Дія' },
      ],
      en: [],
    });

    expect(result.uk).toHaveLength(3);
  });

  it('fails validation when uk field is missing', () => {
    expect(() => OverlayTextsSchema.parse({ en: [] })).toThrow();
  });

  it('fails validation when en field is missing', () => {
    expect(() => OverlayTextsSchema.parse({ uk: [] })).toThrow();
  });

  it('fails validation when a nested item has an invalid type enum', () => {
    expect(() =>
      OverlayTextsSchema.parse({
        uk: [{ type: 'unknown_type', text: 'Invalid type' }],
        en: [],
      }),
    ).toThrow();
  });

  it('fails validation when a nested item is missing the text field', () => {
    expect(() =>
      OverlayTextsSchema.parse({
        uk: [{ type: 'heading' }],
        en: [],
      }),
    ).toThrow();
  });
});

// ─────────────────────────────────────────────
// ContentPlanPostSchema — overlayTexts field
// ─────────────────────────────────────────────
describe('ContentPlanPostSchema — overlayTexts', () => {
  const basePost = {
    day: 1,
    date: '25.11.2026',
    funnelStage: 'TOFU' as const,
    format: 'POST',
    contentType: 'Розважальний',
    topic: 'Brand story',
    marketingGoal: 'Awareness',
    title: 'Title',
    hook: 'Hook',
    thesis: 'Thesis',
    cta: 'CTA',
    designReference: 'Visual concept description here.',
  };

  it('defaults overlayTexts to { uk: [], en: [] } when not provided', () => {
    const result = ContentPlanPostSchema.parse(basePost);

    expect(result.overlayTexts).toEqual({ uk: [], en: [] });
  });

  it('parses overlayTexts when explicitly provided', () => {
    const result = ContentPlanPostSchema.parse({
      ...basePost,
      overlayTexts: {
        uk: [{ type: 'heading', text: 'Заголовок' }],
        en: [{ type: 'heading', text: 'Heading' }],
      },
    });

    expect(result.overlayTexts.uk[0].text).toBe('Заголовок');
    expect(result.overlayTexts.en[0].text).toBe('Heading');
  });

  it('fails when overlayTexts contains an invalid type enum value', () => {
    expect(() =>
      ContentPlanPostSchema.parse({
        ...basePost,
        overlayTexts: {
          uk: [{ type: 'invalid', text: 'Text' }],
          en: [],
        },
      }),
    ).toThrow();
  });

  it('fails when overlayTexts is missing the en key', () => {
    expect(() =>
      ContentPlanPostSchema.parse({
        ...basePost,
        overlayTexts: {
          uk: [],
        },
      }),
    ).toThrow();
  });
});

// ─────────────────────────────────────────────
// BatchPhotoAssignmentSchema
// ─────────────────────────────────────────────
describe('BatchPhotoAssignmentSchema', () => {
  it('parses a valid assignment with one photo', () => {
    const result = BatchPhotoAssignmentSchema.parse({
      postDay: 1,
      photoIds: ['photo-abc'],
    });

    expect(result.postDay).toBe(1);
    expect(result.photoIds).toEqual(['photo-abc']);
  });

  it('parses a valid assignment with multiple photos', () => {
    const result = BatchPhotoAssignmentSchema.parse({
      postDay: 2,
      photoIds: ['photo-1', 'photo-2', 'photo-3'],
    });

    expect(result.photoIds).toHaveLength(3);
  });

  it('parses a valid assignment with empty photoIds array', () => {
    const result = BatchPhotoAssignmentSchema.parse({
      postDay: 3,
      photoIds: [],
    });

    expect(result.postDay).toBe(3);
    expect(result.photoIds).toEqual([]);
  });

  it('fails validation when postDay is missing', () => {
    expect(() =>
      BatchPhotoAssignmentSchema.parse({ photoIds: ['photo-1'] }),
    ).toThrow();
  });

  it('fails validation when photoIds is missing', () => {
    expect(() => BatchPhotoAssignmentSchema.parse({ postDay: 1 })).toThrow();
  });

  it('fails validation when photoIds contains a non-string element', () => {
    expect(() =>
      BatchPhotoAssignmentSchema.parse({ postDay: 1, photoIds: [42] }),
    ).toThrow();
  });

  it('fails validation when postDay is not a number', () => {
    expect(() =>
      BatchPhotoAssignmentSchema.parse({ postDay: 'one', photoIds: [] }),
    ).toThrow();
  });
});

// ─────────────────────────────────────────────
// BatchPhotoMatcherResponseSchema
// ─────────────────────────────────────────────
describe('BatchPhotoMatcherResponseSchema', () => {
  it('parses a valid response with three assignments', () => {
    const result = BatchPhotoMatcherResponseSchema.parse({
      assignments: [
        { postDay: 1, photoIds: ['photo-1'] },
        { postDay: 2, photoIds: ['photo-2', 'photo-3'] },
        { postDay: 3, photoIds: [] },
      ],
    });

    expect(result.assignments).toHaveLength(3);
    expect(result.assignments[0].postDay).toBe(1);
    expect(result.assignments[1].photoIds).toEqual(['photo-2', 'photo-3']);
    expect(result.assignments[2].photoIds).toEqual([]);
  });

  it('parses a valid response with an empty assignments array', () => {
    const result = BatchPhotoMatcherResponseSchema.parse({ assignments: [] });

    expect(result.assignments).toEqual([]);
  });

  it('parses a response where all assignments have empty photoIds', () => {
    const result = BatchPhotoMatcherResponseSchema.parse({
      assignments: [
        { postDay: 1, photoIds: [] },
        { postDay: 2, photoIds: [] },
        { postDay: 3, photoIds: [] },
      ],
    });

    result.assignments.forEach((a) => expect(a.photoIds).toEqual([]));
  });

  it('fails validation when assignments field is missing', () => {
    expect(() =>
      BatchPhotoMatcherResponseSchema.parse({ posts: [] }),
    ).toThrow();
  });

  it('fails validation when an assignment is missing postDay', () => {
    expect(() =>
      BatchPhotoMatcherResponseSchema.parse({
        assignments: [{ photoIds: ['photo-1'] }],
      }),
    ).toThrow();
  });

  it('fails validation when an assignment is missing photoIds', () => {
    expect(() =>
      BatchPhotoMatcherResponseSchema.parse({
        assignments: [{ postDay: 1 }],
      }),
    ).toThrow();
  });

  it('fails validation when assignments is not an array', () => {
    expect(() =>
      BatchPhotoMatcherResponseSchema.parse({
        assignments: { postDay: 1, photoIds: [] },
      }),
    ).toThrow();
  });
});

// ─────────────────────────────────────────────
// ContentPlanPostSchema — generatedImages field
// ─────────────────────────────────────────────
describe('ContentPlanPostSchema — generatedImages', () => {
  const basePost = {
    day: 1,
    date: '25.11.2026',
    funnelStage: 'TOFU' as const,
    format: 'POST',
    contentType: 'Розважальний',
    topic: 'Brand story',
    marketingGoal: 'Awareness',
    title: 'Title',
    hook: 'Hook',
    thesis: 'Thesis',
    cta: 'CTA',
    designReference: 'Visual concept description here.',
  };

  it('defaults generatedImages to [] when not provided', () => {
    const result = ContentPlanPostSchema.parse(basePost);

    expect(result.generatedImages).toEqual([]);
  });

  it('parses a valid generatedImages array of URL strings', () => {
    const result = ContentPlanPostSchema.parse({
      ...basePost,
      generatedImages: [
        'https://cdn.fal.ai/image1.jpg',
        'https://cdn.fal.ai/image2.jpg',
      ],
    });

    expect(result.generatedImages).toHaveLength(2);
    expect(result.generatedImages[0]).toBe('https://cdn.fal.ai/image1.jpg');
  });

  it('fails when generatedImages contains a non-string element', () => {
    expect(() =>
      ContentPlanPostSchema.parse({
        ...basePost,
        generatedImages: [42],
      }),
    ).toThrow();
  });
});
