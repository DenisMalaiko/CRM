import { DesignSystemFromPhotoSchema } from './designSystem-from-photo.schema';

// ─────────────────────────────────────────────
// DesignSystemFromPhotoSchema — empty input (all defaults)
// ─────────────────────────────────────────────
describe('DesignSystemFromPhotoSchema — empty input', () => {
  it('parses an empty object and applies all defaults', () => {
    const result = DesignSystemFromPhotoSchema.parse({});

    expect(result).toBeDefined();
  });

  it('applies default radius of 8px when not provided', () => {
    const result = DesignSystemFromPhotoSchema.parse({});

    expect(result.radius).toBe('8px');
  });

  it('applies default empty gradients array when not provided', () => {
    const result = DesignSystemFromPhotoSchema.parse({});

    expect(result.gradients).toEqual([]);
  });

  it('applies default color tokens when colors not provided', () => {
    const result = DesignSystemFromPhotoSchema.parse({});

    expect(result.colors.background).toBe('#FFFFFF');
    expect(result.colors.foreground).toBe('#111111');
    expect(result.colors.primary).toBe('#1A1A1A');
    expect(result.colors.primaryForeground).toBe('#FFFFFF');
  });

  it('applies default border values when not provided', () => {
    const result = DesignSystemFromPhotoSchema.parse({});

    expect(result.border.style).toBe('solid');
    expect(result.border.width).toBe('1px');
    expect(result.border.color).toBe('#E5E5E5');
  });

  it('applies default shadow values when not provided', () => {
    const result = DesignSystemFromPhotoSchema.parse({});

    expect(result.shadow.blur).toBe('6px');
    expect(result.shadow.spread).toBe('0px');
    expect(result.shadow.offsetY).toBe('2px');
  });

  it('applies default spacing values when not provided', () => {
    const result = DesignSystemFromPhotoSchema.parse({});

    expect(result.spacing.baseUnit).toBe('8px');
    expect(result.spacing.contentPadding).toBe('24px');
  });

  it('applies default composition values when not provided', () => {
    const result = DesignSystemFromPhotoSchema.parse({});

    expect(result.composition.layout).toBe('full-bleed');
    expect(result.composition.textPlacement).toBe('overlay');
    expect(result.composition.negativeSpacePercent).toBe(40);
  });

  it('applies default scene values when not provided', () => {
    const result = DesignSystemFromPhotoSchema.parse({});

    expect(result.scene.cameraLens).toBe('50mm f/2.8');
    expect(result.scene.perspective).toBe('eye-level');
    expect(result.scene.colorTemperatureK).toBe(5500);
    expect(result.scene.environment).toBe('studio');
  });
});

// ─────────────────────────────────────────────
// DesignSystemFromPhotoSchema — typography defaults
// ─────────────────────────────────────────────
describe('DesignSystemFromPhotoSchema — typography level defaults', () => {
  it('headline defaults to weight 600 and sizePercent 12', () => {
    const result = DesignSystemFromPhotoSchema.parse({});

    expect(result.typography.headline.weight).toBe(600);
    expect(result.typography.headline.sizePercent).toBe(12);
    expect(result.typography.headline.fontFamily).toBe('Inter');
  });

  it('subheadline defaults to weight 400 and sizePercent 7', () => {
    const result = DesignSystemFromPhotoSchema.parse({});

    expect(result.typography.subheadline.weight).toBe(400);
    expect(result.typography.subheadline.sizePercent).toBe(7);
  });

  it('body defaults to lineHeight 1.5 and sizePercent 5', () => {
    const result = DesignSystemFromPhotoSchema.parse({});

    expect(result.typography.body.lineHeight).toBe(1.5);
    expect(result.typography.body.sizePercent).toBe(5);
  });

  it('cta defaults to uppercase case and letterSpacing 0.05em', () => {
    const result = DesignSystemFromPhotoSchema.parse({});

    expect(result.typography.cta.case).toBe('uppercase');
    expect(result.typography.cta.letterSpacing).toBe('0.05em');
  });
});

// ─────────────────────────────────────────────
// DesignSystemFromPhotoSchema — new typography extras (opacity, stroke, textDecoration, textBackground)
// ─────────────────────────────────────────────
describe('DesignSystemFromPhotoSchema — new typography extras with defaults', () => {
  it('applies default opacity of 1 to all typography levels', () => {
    const result = DesignSystemFromPhotoSchema.parse({});

    expect(result.typography.headline.opacity).toBe(1);
    expect(result.typography.subheadline.opacity).toBe(1);
    expect(result.typography.body.opacity).toBe(1);
    expect(result.typography.cta.opacity).toBe(1);
  });

  it('applies default stroke of 0px transparent to all typography levels', () => {
    const result = DesignSystemFromPhotoSchema.parse({});

    expect(result.typography.headline.stroke).toEqual({
      width: '0px',
      color: 'transparent',
    });
    expect(result.typography.cta.stroke).toEqual({
      width: '0px',
      color: 'transparent',
    });
  });

  it('applies default textDecoration of none to all typography levels', () => {
    const result = DesignSystemFromPhotoSchema.parse({});

    expect(result.typography.headline.textDecoration).toBe('none');
    expect(result.typography.body.textDecoration).toBe('none');
  });

  it('applies default textBackground with transparent color to all typography levels', () => {
    const result = DesignSystemFromPhotoSchema.parse({});

    expect(result.typography.headline.textBackground).toEqual({
      color: 'transparent',
      padding: '0px',
      borderRadius: '0px',
    });
    expect(result.typography.subheadline.textBackground).toEqual({
      color: 'transparent',
      padding: '0px',
      borderRadius: '0px',
    });
  });

  it('parses partial typography level and fills in missing extras with defaults', () => {
    const result = DesignSystemFromPhotoSchema.parse({
      typography: {
        headline: {
          fontFamily: 'Playfair Display',
          weight: 700,
          sizePercent: 14,
        },
      },
    });

    expect(result.typography.headline.fontFamily).toBe('Playfair Display');
    expect(result.typography.headline.weight).toBe(700);
    expect(result.typography.headline.opacity).toBe(1);
    expect(result.typography.headline.stroke).toEqual({
      width: '0px',
      color: 'transparent',
    });
    expect(result.typography.headline.textDecoration).toBe('none');
    expect(result.typography.headline.textBackground).toEqual({
      color: 'transparent',
      padding: '0px',
      borderRadius: '0px',
    });
  });

  it('preserves provided opacity when explicitly set', () => {
    const result = DesignSystemFromPhotoSchema.parse({
      typography: {
        headline: { opacity: 0.8 },
      },
    });

    expect(result.typography.headline.opacity).toBe(0.8);
  });

  it('preserves provided stroke when explicitly set', () => {
    const result = DesignSystemFromPhotoSchema.parse({
      typography: {
        headline: { stroke: { width: '2px', color: '#FF0000' } },
      },
    });

    expect(result.typography.headline.stroke).toEqual({
      width: '2px',
      color: '#FF0000',
    });
  });

  it('preserves partial stroke and fills missing sub-fields with defaults', () => {
    const result = DesignSystemFromPhotoSchema.parse({
      typography: {
        headline: { stroke: { width: '1px' } },
      },
    });

    expect(result.typography.headline.stroke.width).toBe('1px');
    expect(result.typography.headline.stroke.color).toBe('transparent');
  });

  it('preserves provided textDecoration when explicitly set', () => {
    const result = DesignSystemFromPhotoSchema.parse({
      typography: {
        headline: { textDecoration: 'underline' },
      },
    });

    expect(result.typography.headline.textDecoration).toBe('underline');
  });

  it('preserves provided textBackground when explicitly set', () => {
    const result = DesignSystemFromPhotoSchema.parse({
      typography: {
        headline: {
          textBackground: {
            color: '#FFD700',
            padding: '4px 8px',
            borderRadius: '4px',
          },
        },
      },
    });

    expect(result.typography.headline.textBackground).toEqual({
      color: '#FFD700',
      padding: '4px 8px',
      borderRadius: '4px',
    });
  });

  it('fills missing textBackground sub-fields with defaults when partially provided', () => {
    const result = DesignSystemFromPhotoSchema.parse({
      typography: {
        headline: { textBackground: { color: '#FFD700' } },
      },
    });

    expect(result.typography.headline.textBackground.color).toBe('#FFD700');
    expect(result.typography.headline.textBackground.padding).toBe('0px');
    expect(result.typography.headline.textBackground.borderRadius).toBe('0px');
  });
});

// ─────────────────────────────────────────────
// BoundingBoxSchema — defaults
// ─────────────────────────────────────────────
describe('BoundingBoxSchema — defaults', () => {
  it('defaults all fields to 0 when input is empty object', () => {
    const result = DesignSystemFromPhotoSchema.parse({
      visualAnalysis: {
        decorativeGraphics: [{}],
        textLayout: [],
      },
    });

    const box = result.visualAnalysis.decorativeGraphics[0].boundingBox;
    expect(box.xPercent).toBe(0);
    expect(box.yPercent).toBe(0);
    expect(box.widthPercent).toBe(0);
    expect(box.heightPercent).toBe(0);
  });

  it('preserves provided bounding box values when explicitly set', () => {
    const result = DesignSystemFromPhotoSchema.parse({
      visualAnalysis: {
        decorativeGraphics: [
          {
            boundingBox: {
              xPercent: 10,
              yPercent: 20,
              widthPercent: 30,
              heightPercent: 40,
            },
          },
        ],
        textLayout: [],
      },
    });

    const box = result.visualAnalysis.decorativeGraphics[0].boundingBox;
    expect(box.xPercent).toBe(10);
    expect(box.yPercent).toBe(20);
    expect(box.widthPercent).toBe(30);
    expect(box.heightPercent).toBe(40);
  });
});

// ─────────────────────────────────────────────
// DecorativeGraphicSchema — parsing and defaults
// ─────────────────────────────────────────────
describe('DecorativeGraphicSchema — parsing and defaults', () => {
  it('defaults elementType to "shape" when not provided', () => {
    const result = DesignSystemFromPhotoSchema.parse({
      visualAnalysis: {
        decorativeGraphics: [{}],
        textLayout: [],
      },
    });

    expect(result.visualAnalysis.decorativeGraphics[0].elementType).toBe(
      'shape',
    );
  });

  it('defaults color to "#000000", opacity to 1, orientation to "horizontal", angle to 0', () => {
    const result = DesignSystemFromPhotoSchema.parse({
      visualAnalysis: {
        decorativeGraphics: [{}],
        textLayout: [],
      },
    });

    const g = result.visualAnalysis.decorativeGraphics[0];
    expect(g.color).toBe('#000000');
    expect(g.opacity).toBe(1);
    expect(g.orientation).toBe('horizontal');
    expect(g.angle).toBe(0);
  });

  it('preserves provided values when explicitly set', () => {
    const result = DesignSystemFromPhotoSchema.parse({
      visualAnalysis: {
        decorativeGraphics: [
          {
            elementType: 'circle',
            color: '#FF5733',
            opacity: 0.5,
            orientation: 'diagonal',
            angle: 45,
            boundingBox: {
              xPercent: 5,
              yPercent: 5,
              widthPercent: 20,
              heightPercent: 20,
            },
          },
        ],
        textLayout: [],
      },
    });

    const g = result.visualAnalysis.decorativeGraphics[0];
    expect(g.elementType).toBe('circle');
    expect(g.color).toBe('#FF5733');
    expect(g.opacity).toBe(0.5);
    expect(g.orientation).toBe('diagonal');
    expect(g.angle).toBe(45);
  });
});

// ─────────────────────────────────────────────
// TextLayoutBlockSchema — parsing and defaults
// ─────────────────────────────────────────────
describe('TextLayoutBlockSchema — parsing and defaults', () => {
  it('defaults role to "headline", textContent to "", fillColor to "#000000"', () => {
    const result = DesignSystemFromPhotoSchema.parse({
      visualAnalysis: {
        decorativeGraphics: [],
        textLayout: [{}],
      },
    });

    const t = result.visualAnalysis.textLayout[0];
    expect(t.role).toBe('headline');
    expect(t.textContent).toBe('');
    expect(t.fillColor).toBe('#000000');
  });

  it('defaults hasStroke to false and approximateTextHeightPercentOfImage to 5', () => {
    const result = DesignSystemFromPhotoSchema.parse({
      visualAnalysis: {
        decorativeGraphics: [],
        textLayout: [{}],
      },
    });

    const t = result.visualAnalysis.textLayout[0];
    expect(t.hasStroke).toBe(false);
    expect(t.approximateTextHeightPercentOfImage).toBe(5);
  });

  it('preserves provided values when explicitly set', () => {
    const result = DesignSystemFromPhotoSchema.parse({
      visualAnalysis: {
        decorativeGraphics: [],
        textLayout: [
          {
            role: 'cta',
            textContent: 'Buy Now',
            fillColor: '#FFFFFF',
            hasStroke: true,
            approximateTextHeightPercentOfImage: 8,
            boundingBox: {
              xPercent: 15,
              yPercent: 80,
              widthPercent: 70,
              heightPercent: 10,
            },
          },
        ],
      },
    });

    const t = result.visualAnalysis.textLayout[0];
    expect(t.role).toBe('cta');
    expect(t.textContent).toBe('Buy Now');
    expect(t.fillColor).toBe('#FFFFFF');
    expect(t.hasStroke).toBe(true);
    expect(t.approximateTextHeightPercentOfImage).toBe(8);
    expect(t.boundingBox.yPercent).toBe(80);
  });
});

// ─────────────────────────────────────────────
// VisualAnalysisSchema — defaults and null handling
// ─────────────────────────────────────────────
describe('VisualAnalysisSchema — defaults and null handling', () => {
  it('parses valid input with decorativeGraphics and textLayout arrays', () => {
    const result = DesignSystemFromPhotoSchema.parse({
      visualAnalysis: {
        decorativeGraphics: [
          {
            elementType: 'stripe',
            color: '#1A1A1A',
            opacity: 0.8,
            orientation: 'vertical',
            angle: 90,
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
      },
    });

    expect(result.visualAnalysis.decorativeGraphics).toHaveLength(1);
    expect(result.visualAnalysis.decorativeGraphics[0].elementType).toBe(
      'stripe',
    );
    expect(result.visualAnalysis.textLayout).toHaveLength(1);
    expect(result.visualAnalysis.textLayout[0].textContent).toBe('Summer Sale');
  });

  it('defaults to empty arrays when visualAnalysis is an empty object', () => {
    const result = DesignSystemFromPhotoSchema.parse({
      visualAnalysis: {},
    });

    expect(result.visualAnalysis.decorativeGraphics).toEqual([]);
    expect(result.visualAnalysis.textLayout).toEqual([]);
  });

  it('defaults to empty arrays when visualAnalysis is undefined', () => {
    const result = DesignSystemFromPhotoSchema.parse({});

    expect(result.visualAnalysis.decorativeGraphics).toEqual([]);
    expect(result.visualAnalysis.textLayout).toEqual([]);
  });

  it('defaults to empty arrays when visualAnalysis is null (nullToUndefined preprocessing)', () => {
    const result = DesignSystemFromPhotoSchema.parse({
      visualAnalysis: null,
    });

    expect(result.visualAnalysis.decorativeGraphics).toEqual([]);
    expect(result.visualAnalysis.textLayout).toEqual([]);
  });

  it('applies defaults to individual decorativeGraphic items missing sub-fields', () => {
    const result = DesignSystemFromPhotoSchema.parse({
      visualAnalysis: {
        decorativeGraphics: [{ elementType: 'triangle' }],
        textLayout: [],
      },
    });

    const g = result.visualAnalysis.decorativeGraphics[0];
    expect(g.elementType).toBe('triangle');
    expect(g.boundingBox.xPercent).toBe(0);
    expect(g.boundingBox.widthPercent).toBe(0);
  });
});

// ─────────────────────────────────────────────
// DesignSystemFromPhotoSchema — full valid input
// ─────────────────────────────────────────────
describe('DesignSystemFromPhotoSchema — full valid input', () => {
  it('parses a complete design system object without losing any values', () => {
    const input = {
      colors: {
        background: '#000000',
        foreground: '#FFFFFF',
        primary: '#FF5733',
        primaryForeground: '#FFFFFF',
        secondary: '#C70039',
        secondaryForeground: '#FFFFFF',
        muted: '#1A1A1A',
        mutedForeground: '#888888',
        accent: '#FF5733',
        accentForeground: '#FFFFFF',
        destructive: '#FF0000',
        border: '#333333',
        ring: '#FF5733',
      },
      gradients: [
        {
          type: 'linear' as const,
          angle: 45,
          stops: [
            { color: '#FF0000', position: 0 },
            { color: '#0000FF', position: 100 },
          ],
        },
      ],
      typography: {
        headline: {
          fontFamily: 'Playfair Display',
          fontClassification: 'serif',
          weight: 800,
          case: 'uppercase',
          letterSpacing: '0.05em',
          lineHeight: 1.0,
          sizePercent: 15,
          opacity: 0.9,
          stroke: { width: '1px', color: '#FFFFFF' },
          textDecoration: 'underline',
          textBackground: {
            color: '#FF5733',
            padding: '4px',
            borderRadius: '2px',
          },
        },
        subheadline: {
          fontFamily: 'Lato',
          fontClassification: 'sans-serif',
          weight: 300,
          case: 'sentence',
          letterSpacing: '0.01em',
          lineHeight: 1.4,
          sizePercent: 8,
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
          fontFamily: 'Lato',
          fontClassification: 'sans-serif',
          weight: 400,
          case: 'sentence',
          letterSpacing: '0em',
          lineHeight: 1.6,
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
          fontFamily: 'Playfair Display',
          fontClassification: 'serif',
          weight: 700,
          case: 'uppercase',
          letterSpacing: '0.08em',
          lineHeight: 1.2,
          sizePercent: 6,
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
      radius: '4px',
      border: { style: 'dashed', width: '2px', color: '#FF5733' },
      shadow: {
        color: 'rgba(255,0,0,0.2)',
        blur: '10px',
        spread: '2px',
        offsetX: '0px',
        offsetY: '4px',
      },
      spacing: { baseUnit: '4px', contentPadding: '16px' },
      brandElements: {
        logoStyle: 'bold',
        decorativeMotifs: ['geometric'],
        graphicElements: [],
      },
      composition: {
        layout: 'split',
        textPlacement: 'left',
        dominantPattern: 'rule-of-thirds',
        negativeSpacePercent: 30,
        visualHierarchy: 'image-first',
      },
      scene: {
        lighting: 'dramatic',
        cameraLens: '85mm f/1.8',
        perspective: 'low-angle',
        depthOfField: 'shallow f/1.8',
        colorTemperatureK: 3200,
        environment: 'outdoor',
      },
    };

    const result = DesignSystemFromPhotoSchema.parse(input);

    expect(result.colors.primary).toBe('#FF5733');
    expect(result.typography.headline.fontFamily).toBe('Playfair Display');
    expect(result.typography.headline.opacity).toBe(0.9);
    expect(result.typography.headline.stroke).toEqual({
      width: '1px',
      color: '#FFFFFF',
    });
    expect(result.typography.headline.textDecoration).toBe('underline');
    expect(result.typography.headline.textBackground).toEqual({
      color: '#FF5733',
      padding: '4px',
      borderRadius: '2px',
    });
    expect(result.radius).toBe('4px');
    expect(result.gradients).toHaveLength(1);
    expect(result.scene.colorTemperatureK).toBe(3200);
  });
});
