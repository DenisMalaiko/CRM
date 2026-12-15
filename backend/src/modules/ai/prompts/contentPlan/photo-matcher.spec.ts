import {
  batchPhotoMatcherSystemPrompt,
  batchPhotoMatcherTaskBlock,
} from './photo-matcher';

// ─────────────────────────────────────────────
// batchPhotoMatcherSystemPrompt
// ─────────────────────────────────────────────
describe('batchPhotoMatcherSystemPrompt', () => {
  it('instructs to distribute ALL photos across posts', () => {
    const result = batchPhotoMatcherSystemPrompt();

    expect(result).toContain('distribute ALL photos');
  });

  it('states that every photo must appear in at least one post', () => {
    const result = batchPhotoMatcherSystemPrompt();

    expect(result).toContain('EVERY photo MUST appear');
  });

  it('identifies the first photoId as the PRIMARY photo', () => {
    const result = batchPhotoMatcherSystemPrompt();

    expect(result).toContain('PRIMARY photo');
  });

  it('allows posts to have no photos when fewer photos than posts', () => {
    const result = batchPhotoMatcherSystemPrompt();

    expect(result).toContain("some posts will have no photos — that's OK");
  });

  it('allows posts to receive multiple photos when more photos than posts', () => {
    const result = batchPhotoMatcherSystemPrompt();

    expect(result).toContain('some posts will have multiple photos');
  });

  it('references TOFU / MOFU / BOFU mood alignment', () => {
    const result = batchPhotoMatcherSystemPrompt();

    expect(result).toContain('TOFU');
    expect(result).toContain('MOFU');
    expect(result).toContain('BOFU');
  });

  it('instructs not to explain choices — JSON only', () => {
    const result = batchPhotoMatcherSystemPrompt();

    expect(result).toContain('return only the JSON');
  });
});

// ─────────────────────────────────────────────
// batchPhotoMatcherTaskBlock
// ─────────────────────────────────────────────
describe('batchPhotoMatcherTaskBlock', () => {
  const posts = [
    { day: 1, designReference: 'Bright product shot', format: 'POST' },
    { day: 2, designReference: 'Behind the scenes', format: 'REELS' },
    { day: 3, designReference: 'Testimonial card', format: 'STORIES' },
  ];

  const photos = [
    { id: 'photo-1', description: 'A woman smiling with a coffee cup' },
    { id: 'photo-2', description: 'Office workspace in natural light' },
    { id: 'photo-3', description: 'Product flat lay on white background' },
  ];

  it('includes the total post count in the header', () => {
    const result = batchPhotoMatcherTaskBlock(posts, photos);

    expect(result).toContain('## Posts (3)');
  });

  it('includes the total photo count in the header', () => {
    const result = batchPhotoMatcherTaskBlock(posts, photos);

    expect(result).toContain('## Available Photos (3)');
  });

  it('lists each post day number', () => {
    const result = batchPhotoMatcherTaskBlock(posts, photos);

    expect(result).toContain('Day: 1');
    expect(result).toContain('Day: 2');
    expect(result).toContain('Day: 3');
  });

  it('lists each post format', () => {
    const result = batchPhotoMatcherTaskBlock(posts, photos);

    expect(result).toContain('Format: POST');
    expect(result).toContain('Format: REELS');
    expect(result).toContain('Format: STORIES');
  });

  it('lists each post designReference', () => {
    const result = batchPhotoMatcherTaskBlock(posts, photos);

    expect(result).toContain('Design Reference: Bright product shot');
    expect(result).toContain('Design Reference: Behind the scenes');
    expect(result).toContain('Design Reference: Testimonial card');
  });

  it('lists each photo id', () => {
    const result = batchPhotoMatcherTaskBlock(posts, photos);

    expect(result).toContain('ID: photo-1');
    expect(result).toContain('ID: photo-2');
    expect(result).toContain('ID: photo-3');
  });

  it('lists each photo description', () => {
    const result = batchPhotoMatcherTaskBlock(posts, photos);

    expect(result).toContain('Description: A woman smiling with a coffee cup');
    expect(result).toContain('Description: Office workspace in natural light');
  });

  it('contains the OUTPUT FORMAT header with strict JSON instruction', () => {
    const result = batchPhotoMatcherTaskBlock(posts, photos);

    expect(result).toContain('## OUTPUT FORMAT (STRICT JSON)');
    expect(result).toContain('Return ONLY valid JSON');
  });

  it('shows the assignments example structure in the output', () => {
    const result = batchPhotoMatcherTaskBlock(posts, photos);

    expect(result).toContain('"assignments"');
    expect(result).toContain('"postDay"');
    expect(result).toContain('"photoIds"');
  });

  it('states that every photo id must appear in at least one assignment', () => {
    const result = batchPhotoMatcherTaskBlock(posts, photos);

    expect(result).toContain('Every photo ID from the list above MUST appear');
  });

  it('renders correctly with a single post and single photo', () => {
    const singlePost = [
      { day: 1, designReference: 'Solo shot', format: 'POST' },
    ];
    const singlePhoto = [{ id: 'p-solo', description: 'Solo description' }];

    const result = batchPhotoMatcherTaskBlock(singlePost, singlePhoto);

    expect(result).toContain('## Posts (1)');
    expect(result).toContain('## Available Photos (1)');
    expect(result).toContain('Day: 1');
    expect(result).toContain('ID: p-solo');
  });

  it('handles five photos correctly in the header count', () => {
    const fivePhotos = Array.from({ length: 5 }, (_, i) => ({
      id: `photo-${i + 1}`,
      description: `Photo ${i + 1} description`,
    }));

    const result = batchPhotoMatcherTaskBlock(posts, fivePhotos);

    expect(result).toContain('## Available Photos (5)');
  });
});
