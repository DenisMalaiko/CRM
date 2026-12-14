import { buildFalImagePrompt, DesignSystemForPrompt } from './image-generator';

const makeDesignSystem = (
  overrides: Partial<DesignSystemForPrompt> = {},
): DesignSystemForPrompt => ({
  colors: {
    background: '#FFFFFF',
    foreground: '#111111',
    primary: '#1A1A1A',
    primaryForeground: '#FFFFFF',
    secondary: '#111111',
    secondaryForeground: '#111111',
    muted: '#FAFAFA',
    mutedForeground: '#737373',
    accent: '#1A1A1A',
    accentForeground: '#111111',
    destructive: '#1A1A1A',
    border: '#1A1A1A',
    ring: '#1A1A1A',
  },
  gradients: [],
  typography: {
    headline: {
      fontFamily: 'Inter',
      fontClassification: 'sans-serif',
      weight: 600,
      case: 'sentence',
      letterSpacing: '0.02em',
      lineHeight: 1.1,
      sizePercent: 12,
      opacity: 1,
      stroke: { width: '0px', color: 'transparent' },
      textDecoration: 'none',
      textBackground: {
        color: 'transparent',
        padding: '0px',
        borderRadius: '0px',
      },
    },
    subheadline: {
      fontFamily: 'Inter',
      fontClassification: 'sans-serif',
      weight: 400,
      case: 'sentence',
      letterSpacing: '0em',
      lineHeight: 1.3,
      sizePercent: 7,
      opacity: 1,
      stroke: { width: '0px', color: 'transparent' },
      textDecoration: 'none',
      textBackground: {
        color: 'transparent',
        padding: '0px',
        borderRadius: '0px',
      },
    },
    body: {
      fontFamily: 'Inter',
      fontClassification: 'sans-serif',
      weight: 400,
      case: 'sentence',
      letterSpacing: '0em',
      lineHeight: 1.5,
      sizePercent: 5,
      opacity: 1,
      stroke: { width: '0px', color: 'transparent' },
      textDecoration: 'none',
      textBackground: {
        color: 'transparent',
        padding: '0px',
        borderRadius: '0px',
      },
    },
    cta: {
      fontFamily: 'Inter',
      fontClassification: 'sans-serif',
      weight: 600,
      case: 'uppercase',
      letterSpacing: '0.05em',
      lineHeight: 1.2,
      sizePercent: 5,
      opacity: 1,
      stroke: { width: '0px', color: 'transparent' },
      textDecoration: 'none',
      textBackground: {
        color: 'transparent',
        padding: '0px',
        borderRadius: '0px',
      },
    },
  },
  radius: '8px',
  border: { style: 'solid', width: '1px', color: '#E5E5E5' },
  shadow: {
    color: 'rgba(0,0,0,0.05)',
    blur: '6px',
    spread: '0px',
    offsetX: '0px',
    offsetY: '2px',
  },
  spacing: { baseUnit: '8px', contentPadding: '24px' },
  brandElements: {
    logoStyle: 'minimal',
    decorativeMotifs: [],
    graphicElements: [],
  },
  composition: {
    layout: 'full-bleed',
    textPlacement: 'overlay',
    dominantPattern: 'centered',
    negativeSpacePercent: 40,
    visualHierarchy: 'headline-first',
  },
  scene: {
    lighting: 'soft diffused natural light',
    cameraLens: '50mm f/2.8',
    perspective: 'eye-level',
    depthOfField: 'medium f/4',
    colorTemperatureK: 5500,
    environment: 'studio',
  },
  ...overrides,
});

const baseParams = {
  designReference: 'Product on a clean white surface',
  overlayTexts: [],
  hasPhoto: false,
  hasReferenceImages: false,
  format: 'POST',
  language: 'en',
};

// ─────────────────────────────────────────────
// buildFalImagePrompt — structure
// ─────────────────────────────────────────────
describe('buildFalImagePrompt — output structure', () => {
  it('returns a non-empty string', () => {
    const result = buildFalImagePrompt(baseParams);

    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  it('always includes the ROLE section', () => {
    const result = buildFalImagePrompt(baseParams);

    expect(result).toContain('ROLE:');
    expect(result).toContain('professional social media graphic designer');
  });

  it('always includes the SCENE DIRECTION from designReference', () => {
    const result = buildFalImagePrompt({
      ...baseParams,
      designReference: 'Bright summer flat-lay with fruits',
    });

    expect(result).toContain('SCENE DIRECTION:');
    expect(result).toContain('Bright summer flat-lay with fruits');
  });

  it('always includes the CRITICAL RULES section', () => {
    const result = buildFalImagePrompt(baseParams);

    expect(result).toContain('CRITICAL RULES:');
  });

  it('sections are separated by ---', () => {
    const result = buildFalImagePrompt(baseParams);

    expect(result).toContain('---');
  });
});

// ─────────────────────────────────────────────
// buildFalImagePrompt — hasPhoto behavior
// ─────────────────────────────────────────────
describe('buildFalImagePrompt — hasPhoto', () => {
  it('includes REFERENCE PHOTO MODE section when hasPhoto is true', () => {
    const result = buildFalImagePrompt({ ...baseParams, hasPhoto: true });

    expect(result).toContain('REFERENCE PHOTO MODE');
    expect(result).toContain('FIGURE 1 AS THE EXACT BACKGROUND');
  });

  it('instructs not to alter or recolor the photo when hasPhoto is true', () => {
    const result = buildFalImagePrompt({ ...baseParams, hasPhoto: true });

    expect(result).toContain('Do NOT alter, recolor');
  });

  it('includes NO REFERENCE PHOTO section when hasPhoto is false', () => {
    const result = buildFalImagePrompt({ ...baseParams, hasPhoto: false });

    expect(result).toContain('NO REFERENCE PHOTO');
    expect(result).toContain('GENERATE BACKGROUND');
  });

  it('instructs to generate abstract branded background when hasPhoto is false', () => {
    const result = buildFalImagePrompt({ ...baseParams, hasPhoto: false });

    expect(result).toContain('Generate an abstract branded background');
  });
});

// ─────────────────────────────────────────────
// buildFalImagePrompt — format zones
// ─────────────────────────────────────────────
describe('buildFalImagePrompt — format zones', () => {
  it('includes POST format text placement zones for POST format', () => {
    const result = buildFalImagePrompt({ ...baseParams, format: 'POST' });

    expect(result).toContain('Static Post (16:9 landscape)');
  });

  it('includes REELS format text placement zones for REELS format', () => {
    const result = buildFalImagePrompt({ ...baseParams, format: 'REELS' });

    expect(result).toContain('Reels (9:16 vertical video cover)');
  });

  it('includes STORIES format text placement zones for STORIES format', () => {
    const result = buildFalImagePrompt({ ...baseParams, format: 'STORIES' });

    expect(result).toContain('Stories (9:16 vertical)');
  });

  it('falls back to POST format zones for unknown format values', () => {
    const result = buildFalImagePrompt({ ...baseParams, format: 'CAROUSEL' });

    expect(result).toContain('Static Post (16:9 landscape)');
  });
});

// ─────────────────────────────────────────────
// buildFalImagePrompt — without designSystem
// ─────────────────────────────────────────────
describe('buildFalImagePrompt — without designSystem', () => {
  it('does not include the DESIGN SYSTEM block when designSystem is undefined', () => {
    const result = buildFalImagePrompt({
      ...baseParams,
      designSystem: undefined,
    });

    expect(result).not.toContain('DESIGN SYSTEM (use these EXACT values)');
  });

  it('does not include COLOR TOKENS section when designSystem is undefined', () => {
    const result = buildFalImagePrompt({
      ...baseParams,
      designSystem: undefined,
    });

    expect(result).not.toContain('COLOR TOKENS:');
  });
});

// ─────────────────────────────────────────────
// buildFalImagePrompt — with designSystem
// ─────────────────────────────────────────────
describe('buildFalImagePrompt — with designSystem', () => {
  it('includes the DESIGN SYSTEM block when designSystem is provided', () => {
    const result = buildFalImagePrompt({
      ...baseParams,
      designSystem: makeDesignSystem(),
    });

    expect(result).toContain('DESIGN SYSTEM (use these EXACT values)');
  });

  it('includes COLOR TOKENS with the design system color values', () => {
    const result = buildFalImagePrompt({
      ...baseParams,
      designSystem: makeDesignSystem({
        colors: { ...makeDesignSystem().colors, primary: '#FF5733' },
      }),
    });

    expect(result).toContain('COLOR TOKENS:');
    expect(result).toContain('--primary: #FF5733');
  });

  it('includes TYPOGRAPHY section with font family and weight', () => {
    const result = buildFalImagePrompt({
      ...baseParams,
      designSystem: makeDesignSystem(),
    });

    expect(result).toContain('TYPOGRAPHY:');
    expect(result).toContain('"Inter"');
    expect(result).toContain('font-weight: 600');
  });

  it('includes SHAPES & SPACING section with radius', () => {
    const result = buildFalImagePrompt({
      ...baseParams,
      designSystem: makeDesignSystem({ radius: '12px' }),
    });

    expect(result).toContain('border-radius: 12px');
  });

  it('includes COMPOSITION section', () => {
    const result = buildFalImagePrompt({
      ...baseParams,
      designSystem: makeDesignSystem(),
    });

    expect(result).toContain('COMPOSITION:');
    expect(result).toContain('layout: full-bleed');
  });

  it('includes gradient lines when gradients are present in design system', () => {
    const ds = makeDesignSystem({
      gradients: [
        {
          type: 'linear',
          angle: 135,
          stops: [
            { color: '#FF0000', position: 0 },
            { color: '#0000FF', position: 100 },
          ],
        },
      ],
    });
    const result = buildFalImagePrompt({ ...baseParams, designSystem: ds });

    expect(result).toContain('linear-gradient(135deg');
    expect(result).toContain('#FF0000 0%');
    expect(result).toContain('#0000FF 100%');
  });

  it('shows "none" for gradients when gradient array is empty', () => {
    const result = buildFalImagePrompt({
      ...baseParams,
      designSystem: makeDesignSystem({ gradients: [] }),
    });

    expect(result).toContain('GRADIENTS:\n  none');
  });

  it('includes decorative motifs when present in brandElements', () => {
    const ds = makeDesignSystem({
      brandElements: {
        logoStyle: 'minimal',
        decorativeMotifs: ['geometric', 'waves'],
        graphicElements: [],
      },
    });
    const result = buildFalImagePrompt({ ...baseParams, designSystem: ds });

    expect(result).toContain('BRAND DECORATIVE ELEMENTS: geometric, waves');
  });

  it('omits brand decorative elements section when decorativeMotifs is empty', () => {
    const result = buildFalImagePrompt({
      ...baseParams,
      designSystem: makeDesignSystem(),
    });

    expect(result).not.toContain('BRAND DECORATIVE ELEMENTS:');
  });
});

// ─────────────────────────────────────────────
// buildFalImagePrompt — typography extras in design system block
// ─────────────────────────────────────────────
describe('buildFalImagePrompt — typography extras rendered in design system block', () => {
  it('includes opacity rule when typography level has opacity < 1', () => {
    const ds = makeDesignSystem({
      typography: {
        ...makeDesignSystem().typography,
        headline: {
          ...(makeDesignSystem().typography.headline as Record<
            string,
            unknown
          >),
          opacity: 0.7,
        },
      },
    });
    const result = buildFalImagePrompt({ ...baseParams, designSystem: ds });

    expect(result).toContain('opacity: 0.7');
  });

  it('omits opacity rule when typography level has opacity of exactly 1', () => {
    const result = buildFalImagePrompt({
      ...baseParams,
      designSystem: makeDesignSystem(),
    });

    expect(result).not.toContain('opacity: 1');
  });

  it('includes text-stroke rule when stroke width is not 0px', () => {
    const ds = makeDesignSystem({
      typography: {
        ...makeDesignSystem().typography,
        headline: {
          ...(makeDesignSystem().typography.headline as Record<
            string,
            unknown
          >),
          stroke: { width: '2px', color: '#FF0000' },
        },
      },
    });
    const result = buildFalImagePrompt({ ...baseParams, designSystem: ds });

    expect(result).toContain('-webkit-text-stroke: 2px #FF0000');
  });

  it('omits text-stroke rule when stroke width is 0px', () => {
    const result = buildFalImagePrompt({
      ...baseParams,
      designSystem: makeDesignSystem(),
    });

    expect(result).not.toContain('-webkit-text-stroke');
  });

  it('includes text-decoration rule when textDecoration is not none', () => {
    const ds = makeDesignSystem({
      typography: {
        ...makeDesignSystem().typography,
        headline: {
          ...(makeDesignSystem().typography.headline as Record<
            string,
            unknown
          >),
          textDecoration: 'underline',
        },
      },
    });
    const result = buildFalImagePrompt({ ...baseParams, designSystem: ds });

    expect(result).toContain('text-decoration: underline');
  });

  it('omits text-decoration rule when textDecoration is none', () => {
    const result = buildFalImagePrompt({
      ...baseParams,
      designSystem: makeDesignSystem(),
    });

    expect(result).not.toContain('text-decoration:');
  });

  it('includes text background rule when textBackground color is not transparent', () => {
    const ds = makeDesignSystem({
      typography: {
        ...makeDesignSystem().typography,
        headline: {
          ...(makeDesignSystem().typography.headline as Record<
            string,
            unknown
          >),
          textBackground: {
            color: '#FFD700',
            padding: '4px 8px',
            borderRadius: '4px',
          },
        },
      },
    });
    const result = buildFalImagePrompt({ ...baseParams, designSystem: ds });

    expect(result).toContain('background: #FFD700');
    expect(result).toContain('padding: 4px 8px');
    expect(result).toContain('border-radius: 4px');
  });

  it('omits text background rule when textBackground color is transparent', () => {
    const result = buildFalImagePrompt({
      ...baseParams,
      designSystem: makeDesignSystem(),
    });

    expect(result).not.toContain('background: transparent');
  });
});

// ─────────────────────────────────────────────
// buildFalImagePrompt — without overlay texts
// ─────────────────────────────────────────────
describe('buildFalImagePrompt — without overlay texts', () => {
  it('does not include TEXT TO RENDER section when overlayTexts is empty', () => {
    const result = buildFalImagePrompt({ ...baseParams, overlayTexts: [] });

    expect(result).not.toContain('TEXT TO RENDER ON THE IMAGE');
  });
});

// ─────────────────────────────────────────────
// buildFalImagePrompt — with overlay texts
// ─────────────────────────────────────────────
describe('buildFalImagePrompt — with overlay texts', () => {
  it('includes TEXT TO RENDER section when overlayTexts are provided', () => {
    const result = buildFalImagePrompt({
      ...baseParams,
      overlayTexts: [{ type: 'heading', text: 'Bold Statement' }],
    });

    expect(result).toContain('TEXT TO RENDER ON THE IMAGE (MANDATORY):');
    expect(result).toContain('HEADING: "Bold Statement"');
  });

  it('renders each overlay text type in uppercase', () => {
    const result = buildFalImagePrompt({
      ...baseParams,
      overlayTexts: [
        { type: 'heading', text: 'Title' },
        { type: 'subheading', text: 'Subtitle' },
        { type: 'cta', text: 'Buy Now' },
      ],
    });

    expect(result).toContain('HEADING: "Title"');
    expect(result).toContain('SUBHEADING: "Subtitle"');
    expect(result).toContain('CTA: "Buy Now"');
  });

  it('includes typography style details for heading when designSystem is provided', () => {
    const result = buildFalImagePrompt({
      ...baseParams,
      designSystem: makeDesignSystem(),
      overlayTexts: [{ type: 'heading', text: 'Title' }],
    });

    expect(result).toContain('font: "Inter"');
    expect(result).toContain('weight: 600');
  });

  it('renders cta as plain text without button styling', () => {
    const result = buildFalImagePrompt({
      ...baseParams,
      designSystem: makeDesignSystem(),
      overlayTexts: [{ type: 'cta', text: 'Buy Now' }],
    });

    expect(result).toContain('CTA: "Buy Now"');
    expect(result).not.toContain('button-background');
  });

  it('renders Ukrainian language hint when language is ua', () => {
    const result = buildFalImagePrompt({
      ...baseParams,
      language: 'ua',
      overlayTexts: [{ type: 'heading', text: 'Заголовок' }],
    });

    expect(result).toContain('Language: Ukrainian (Cyrillic script)');
  });

  it('renders English language hint when language is en', () => {
    const result = buildFalImagePrompt({
      ...baseParams,
      language: 'en',
      overlayTexts: [{ type: 'heading', text: 'Title' }],
    });

    expect(result).toContain('Language: English');
  });

  it('includes opacity hint when typography opacity is less than 1', () => {
    const ds = makeDesignSystem({
      typography: {
        ...makeDesignSystem().typography,
        headline: {
          ...(makeDesignSystem().typography.headline as Record<
            string,
            unknown
          >),
          opacity: 0.6,
        },
      },
    });
    const result = buildFalImagePrompt({
      ...baseParams,
      designSystem: ds,
      overlayTexts: [{ type: 'heading', text: 'Title' }],
    });

    expect(result).toContain('opacity: 0.6 (semi-transparent text)');
  });

  it('includes text-stroke hint in text block when stroke width is not 0px', () => {
    const ds = makeDesignSystem({
      typography: {
        ...makeDesignSystem().typography,
        headline: {
          ...(makeDesignSystem().typography.headline as Record<
            string,
            unknown
          >),
          stroke: { width: '3px', color: '#000000' },
        },
      },
    });
    const result = buildFalImagePrompt({
      ...baseParams,
      designSystem: ds,
      overlayTexts: [{ type: 'heading', text: 'Title' }],
    });

    expect(result).toContain('text-stroke: 3px #000000');
    expect(result).toContain('outlined/contour letters');
  });

  it('includes text-background hint in text block when textBackground color is not transparent', () => {
    const ds = makeDesignSystem({
      typography: {
        ...makeDesignSystem().typography,
        headline: {
          ...(makeDesignSystem().typography.headline as Record<
            string,
            unknown
          >),
          textBackground: {
            color: '#FFD700',
            padding: '4px',
            borderRadius: '4px',
          },
        },
      },
    });
    const result = buildFalImagePrompt({
      ...baseParams,
      designSystem: ds,
      overlayTexts: [{ type: 'heading', text: 'Title' }],
    });

    expect(result).toContain('text-background: #FFD700');
    expect(result).toContain('colored badge/pill behind this text');
  });

  it('includes text-decoration hint in text block when textDecoration is not none', () => {
    const ds = makeDesignSystem({
      typography: {
        ...makeDesignSystem().typography,
        headline: {
          ...(makeDesignSystem().typography.headline as Record<
            string,
            unknown
          >),
          textDecoration: 'underline',
        },
      },
    });
    const result = buildFalImagePrompt({
      ...baseParams,
      designSystem: ds,
      overlayTexts: [{ type: 'heading', text: 'Title' }],
    });

    expect(result).toContain('text-decoration: underline');
  });
});

// ─────────────────────────────────────────────
// buildFalImagePrompt — visualAnalysis / template replication
// ─────────────────────────────────────────────
describe('buildFalImagePrompt — visualAnalysis template replication', () => {
  const visualAnalysisWithData = {
    decorativeGraphics: [
      {
        elementType: 'stripe',
        color: '#1A1A1A',
        opacity: 0.8,
        orientation: 'diagonal',
        angle: 45,
        boundingBox: {
          xPercent: 0,
          yPercent: 0,
          widthPercent: 100,
          heightPercent: 10,
        },
      },
    ],
    textLayout: [
      {
        role: 'headline',
        textContent: 'Summer Sale',
        fillColor: '#FFFFFF',
        hasStroke: false,
        approximateTextHeightPercentOfImage: 12,
        boundingBox: {
          xPercent: 10,
          yPercent: 20,
          widthPercent: 80,
          heightPercent: 15,
        },
      },
    ],
  };

  const emptyVisualAnalysis = {
    decorativeGraphics: [],
    textLayout: [],
  };

  it('includes TEMPLATE REPLICATION MODE block when hasReferenceImages=true and visualAnalysis has data', () => {
    const result = buildFalImagePrompt({
      ...baseParams,
      hasReferenceImages: true,
      visualAnalysis: visualAnalysisWithData,
    });

    expect(result).toContain('TEMPLATE REPLICATION MODE');
    expect(result).toContain('replicate their EXACT design structure');
  });

  it('does not include TEMPLATE REPLICATION MODE when visualAnalysis has empty arrays', () => {
    const result = buildFalImagePrompt({
      ...baseParams,
      hasReferenceImages: true,
      visualAnalysis: emptyVisualAnalysis,
    });

    expect(result).not.toContain('TEMPLATE REPLICATION MODE');
  });

  it('does not include TEMPLATE REPLICATION MODE when hasReferenceImages is false even if visualAnalysis has data', () => {
    const result = buildFalImagePrompt({
      ...baseParams,
      hasReferenceImages: false,
      visualAnalysis: visualAnalysisWithData,
    });

    expect(result).not.toContain('TEMPLATE REPLICATION MODE');
  });

  it('does not include TEMPLATE REPLICATION MODE when visualAnalysis is undefined', () => {
    const result = buildFalImagePrompt({
      ...baseParams,
      hasReferenceImages: true,
      visualAnalysis: undefined,
    });

    expect(result).not.toContain('TEMPLATE REPLICATION MODE');
  });

  it('template replication block contains bounding box positions for decorative elements', () => {
    const result = buildFalImagePrompt({
      ...baseParams,
      hasReferenceImages: true,
      visualAnalysis: visualAnalysisWithData,
    });

    expect(result).toContain('DECORATIVE ELEMENTS TO REPLICATE:');
    expect(result).toContain('stripe');
    expect(result).toContain('x=0%, y=0%, w=100%, h=10%');
  });

  it('template replication block contains text layout positions', () => {
    const result = buildFalImagePrompt({
      ...baseParams,
      hasReferenceImages: true,
      visualAnalysis: visualAnalysisWithData,
    });

    expect(result).toContain('TEXT LAYOUT TO REPLICATE:');
    expect(result).toContain('HEADLINE');
    expect(result).toContain('x=10%, y=20%, w=80%, h=15%');
  });

  it('template replication block includes element color and opacity', () => {
    const result = buildFalImagePrompt({
      ...baseParams,
      hasReferenceImages: true,
      visualAnalysis: visualAnalysisWithData,
    });

    expect(result).toContain('color #1A1A1A');
    expect(result).toContain('opacity 0.8');
  });

  it('template replication block includes text fill color and stroke status', () => {
    const result = buildFalImagePrompt({
      ...baseParams,
      hasReferenceImages: true,
      visualAnalysis: visualAnalysisWithData,
    });

    expect(result).toContain('Color: #FFFFFF');
    expect(result).toContain('stroke: no');
  });

  it('template replication block includes angle when decorative element has non-zero angle', () => {
    const result = buildFalImagePrompt({
      ...baseParams,
      hasReferenceImages: true,
      visualAnalysis: visualAnalysisWithData,
    });

    expect(result).toContain('45°');
  });

  it('omits angle from decorative element description when angle is 0', () => {
    const vaWithZeroAngle = {
      decorativeGraphics: [
        {
          elementType: 'bar',
          color: '#000000',
          opacity: 1,
          orientation: 'horizontal',
          angle: 0,
          boundingBox: {
            xPercent: 0,
            yPercent: 0,
            widthPercent: 100,
            heightPercent: 5,
          },
        },
      ],
      textLayout: [],
    };

    const result = buildFalImagePrompt({
      ...baseParams,
      hasReferenceImages: true,
      visualAnalysis: vaWithZeroAngle,
    });

    expect(result).toContain('TEMPLATE REPLICATION MODE');
    expect(result).not.toContain('at 0°');
  });

  it('includes text content in template replication when textContent is non-empty', () => {
    const result = buildFalImagePrompt({
      ...baseParams,
      hasReferenceImages: true,
      visualAnalysis: visualAnalysisWithData,
    });

    expect(result).toContain('"Summer Sale"');
  });

  it('omits text content parenthetical when textContent is empty', () => {
    const vaWithEmptyContent = {
      decorativeGraphics: [],
      textLayout: [
        {
          role: 'subheadline',
          textContent: '',
          fillColor: '#333333',
          hasStroke: false,
          approximateTextHeightPercentOfImage: 7,
          boundingBox: {
            xPercent: 10,
            yPercent: 40,
            widthPercent: 80,
            heightPercent: 8,
          },
        },
      ],
    };

    const result = buildFalImagePrompt({
      ...baseParams,
      hasReferenceImages: true,
      visualAnalysis: vaWithEmptyContent,
    });

    expect(result).toContain('SUBHEADLINE');
    expect(result).not.toContain('("")');
  });

  it('includes DECORATIVE ELEMENTS block but not TEXT LAYOUT block when only decorativeGraphics has data', () => {
    const vaOnlyGraphics = {
      decorativeGraphics: [
        {
          elementType: 'circle',
          color: '#FF0000',
          opacity: 0.5,
          orientation: 'horizontal',
          angle: 0,
          boundingBox: {
            xPercent: 80,
            yPercent: 5,
            widthPercent: 15,
            heightPercent: 15,
          },
        },
      ],
      textLayout: [],
    };

    const result = buildFalImagePrompt({
      ...baseParams,
      hasReferenceImages: true,
      visualAnalysis: vaOnlyGraphics,
    });

    expect(result).toContain('DECORATIVE ELEMENTS TO REPLICATE:');
    expect(result).not.toContain('TEXT LAYOUT TO REPLICATE:');
  });

  it('includes TEXT LAYOUT block but not DECORATIVE ELEMENTS block when only textLayout has data', () => {
    const vaOnlyText = {
      decorativeGraphics: [],
      textLayout: [
        {
          role: 'cta',
          textContent: 'Buy Now',
          fillColor: '#FFFFFF',
          hasStroke: true,
          approximateTextHeightPercentOfImage: 6,
          boundingBox: {
            xPercent: 20,
            yPercent: 75,
            widthPercent: 60,
            heightPercent: 8,
          },
        },
      ],
    };

    const result = buildFalImagePrompt({
      ...baseParams,
      hasReferenceImages: true,
      visualAnalysis: vaOnlyText,
    });

    expect(result).not.toContain('DECORATIVE ELEMENTS TO REPLICATE:');
    expect(result).toContain('TEXT LAYOUT TO REPLICATE:');
    expect(result).toContain('stroke: yes');
  });
});

// ─────────────────────────────────────────────
// buildFalImagePrompt — audienceContext
// ─────────────────────────────────────────────
describe('buildFalImagePrompt — audienceContext', () => {
  it('includes TARGET AUDIENCE section when audienceContext is provided', () => {
    const result = buildFalImagePrompt({
      ...baseParams,
      audienceContext: 'Women 25-35, interested in wellness',
    });

    expect(result).toContain('TARGET AUDIENCE');
    expect(result).toContain('Women 25-35, interested in wellness');
  });

  it('omits TARGET AUDIENCE section when audienceContext is not provided', () => {
    const result = buildFalImagePrompt({ ...baseParams });

    expect(result).not.toContain('TARGET AUDIENCE');
  });
});
