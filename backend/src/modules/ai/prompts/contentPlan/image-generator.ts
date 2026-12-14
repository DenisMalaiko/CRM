import { TVisualAnalysis } from '../../../designSystem/entities/designSystem.entity';

interface TypographyLevelForPrompt {
  fontFamily: string;
  fontClassification?: string;
  weight: number;
  case: string;
  letterSpacing: string;
  lineHeight: number;
  sizePercent: number;
  opacity?: number;
  stroke?: { width: string; color: string };
  textDecoration?: string;
  textBackground?: { color: string; padding: string; borderRadius: string };
}

export interface DesignSystemForPrompt {
  colors: Record<string, string>;
  gradients: Record<string, unknown>[];
  typography: Record<string, unknown>;
  radius: string;
  border: Record<string, string>;
  shadow: Record<string, string>;
  spacing: Record<string, string>;
  brandElements: Record<string, unknown>;
  composition: Record<string, unknown>;
  scene: Record<string, unknown>;
}

interface OverlayText {
  type: string;
  text: string;
}

interface BuildFalImagePromptParams {
  designReference: string;
  overlayTexts: OverlayText[];
  designSystem?: DesignSystemForPrompt;
  hasPhoto: boolean;
  hasReferenceImages: boolean;
  format: string;
  language: string;
  audienceContext?: string;
  visualAnalysis?: TVisualAnalysis;
}

// Color token → text element mapping (from design system presets)
// Headline uses 2 colors: Word 1 = primary, Word 2 = foreground
// Subheadline uses 2 colors: Word 1 = accentForeground, Word 2 = mutedForeground
// Description = secondary
// CTA text = primaryForeground
// List: background = muted, text = secondaryForeground, bullet = destructive
// Canvas: background = background, accent line = accent
const COLOR_TOKEN_MAP: Record<
  string,
  { word1: string; word2: string } | { single: string }
> = {
  headline: { word1: 'primary', word2: 'foreground' },
  subheadline: { word1: 'accentForeground', word2: 'mutedForeground' },
  body: { single: 'secondary' },
  cta: { single: 'primaryForeground' },
};

const TYPOGRAPHY_ROLE_MAP: Record<string, string> = {
  heading: 'headline',
  subheading: 'subheadline',
  body: 'body',
  description: 'body',
  caption: 'body',
  cta: 'cta',
};

function buildDesignSystemBlock(ds: DesignSystemForPrompt): string {
  const typo = ds.typography as Record<string, TypographyLevelForPrompt>;
  const comp = ds.composition as Record<string, string | number>;
  const brand = ds.brandElements as {
    decorativeMotifs?: string[];
    graphicElements?: unknown[];
  };
  const colors = ds.colors;

  const colorLines = Object.entries(colors)
    .map(([k, v]) => `  --${k}: ${v};`)
    .join('\n');

  const gradientLines =
    ds.gradients.length > 0
      ? ds.gradients
          .map((g: Record<string, unknown>) => {
            const stops = (
              (g.stops as { color: string; position: number }[]) ?? []
            )
              .map((s) => `${s.color} ${s.position}%`)
              .join(', ');
            return `  linear-gradient(${(g.angle as number) ?? 0}deg, ${stops})`;
          })
          .join('\n')
      : '  none';

  const typoLines = Object.entries(typo)
    .map(([role, t]) => {
      const colorMapping = COLOR_TOKEN_MAP[role];
      let colorRule: string;
      if (colorMapping && 'word1' in colorMapping) {
        colorRule = `color: DUAL — first word(s) ${colors[colorMapping.word1] ?? 'inherit'}, remaining words ${colors[colorMapping.word2] ?? 'inherit'};`;
      } else if (colorMapping && 'single' in colorMapping) {
        colorRule = `color: ${colors[colorMapping.single] ?? 'inherit'};`;
      } else {
        colorRule = `color: inherit;`;
      }

      const extraRules: string[] = [];
      if (t.opacity !== undefined && t.opacity < 1) {
        extraRules.push(`    opacity: ${t.opacity};`);
      }
      if (t.stroke?.width && t.stroke.width !== '0px') {
        extraRules.push(
          `    -webkit-text-stroke: ${t.stroke.width} ${t.stroke.color};`,
        );
      }
      if (t.textDecoration && t.textDecoration !== 'none') {
        extraRules.push(`    text-decoration: ${t.textDecoration};`);
      }
      if (t.textBackground?.color && t.textBackground.color !== 'transparent') {
        extraRules.push(
          `    background: ${t.textBackground.color}; padding: ${t.textBackground.padding}; border-radius: ${t.textBackground.borderRadius};`,
        );
      }

      return `  .${role} {
    font-family: "${t.fontFamily}", ${t.fontClassification ?? 'sans-serif'};
    font-weight: ${t.weight};
    text-transform: ${t.case};
    letter-spacing: ${t.letterSpacing};
    line-height: ${t.lineHeight};
    font-size: ${t.sizePercent}% of image height;
    ${colorRule}
${extraRules.length > 0 ? extraRules.join('\n') + '\n' : ''}  }`;
    })
    .join('\n');

  const motifs = brand.decorativeMotifs ?? [];
  const elements = brand.graphicElements ?? [];

  return `DESIGN SYSTEM (use these EXACT values):

COLOR TOKENS:
${colorLines}

COLOR MAPPING FOR TEXT ELEMENTS:
  Headline: first word(s) in ${colors.primary ?? '#000'}, remaining words in ${colors.foreground ?? '#000'} — creates a two-tone heading effect
  Subheadline: first word(s) in ${colors.accentForeground ?? '#000'}, remaining words in ${colors.mutedForeground ?? '#666'}
  Description text: ${colors.secondary ?? '#000'}
  CTA text: ${colors.primaryForeground ?? '#FFF'}
  Canvas background: ${colors.background ?? '#FFF'}
  Accent line/decoration: ${colors.accent ?? '#000'}

GRADIENTS:
${gradientLines}

TYPOGRAPHY:
${typoLines}

SHAPES & SPACING:
  border-radius: ${ds.radius};
  border: ${ds.border.width ?? '0'} ${ds.border.style ?? 'none'} ${ds.border.color ?? 'transparent'};
  box-shadow: ${ds.shadow.offsetX ?? '0'} ${ds.shadow.offsetY ?? '0'} ${ds.shadow.blur ?? '0'} ${ds.shadow.spread ?? '0'} ${ds.shadow.color ?? 'transparent'};
  spacing-base: ${ds.spacing.baseUnit ?? '8px'};
  content-padding: ${ds.spacing.contentPadding ?? '24px'};

COMPOSITION:
  layout: ${comp.layout ?? 'full-bleed'}
  text-placement: ${comp.textPlacement ?? 'overlay'}
  dominant-pattern: ${comp.dominantPattern ?? 'centered'}
  negative-space: ${comp.negativeSpacePercent ?? 30}%
  visual-hierarchy: ${comp.visualHierarchy ?? 'headline-first'}

${motifs.length > 0 ? `BRAND DECORATIVE ELEMENTS: ${motifs.join(', ')}` : ''}
${elements.length > 0 ? `GRAPHIC ACCENTS: ${JSON.stringify(elements)}` : ''}`;
}

function buildTextBlock(
  overlayTexts: OverlayText[],
  ds?: DesignSystemForPrompt,
  language?: string,
): string {
  if (overlayTexts.length === 0) return '';

  const typo = (ds?.typography ?? {}) as Record<
    string,
    TypographyLevelForPrompt
  >;
  const colors = ds?.colors ?? {};

  const textItems = overlayTexts
    .map((ot) => {
      const typoRole = TYPOGRAPHY_ROLE_MAP[ot.type] ?? ot.type;
      const style = typo[typoRole];
      const colorMap = COLOR_TOKEN_MAP[typoRole];

      const lines: string[] = [`  ${ot.type.toUpperCase()}: "${ot.text}"`];

      if (style) {
        lines.push(
          `    font: "${style.fontFamily}", ${style.fontClassification ?? 'sans-serif'}`,
        );
        lines.push(`    weight: ${style.weight}`);
        lines.push(`    case: ${style.case}`);
        lines.push(`    letter-spacing: ${style.letterSpacing}`);
        lines.push(`    line-height: ${style.lineHeight}`);
        lines.push(`    size: ${style.sizePercent}% of image height`);

        if (style.opacity !== undefined && style.opacity < 1) {
          lines.push(`    opacity: ${style.opacity} (semi-transparent text)`);
        }
        if (style.stroke?.width && style.stroke.width !== '0px') {
          lines.push(
            `    text-stroke: ${style.stroke.width} ${style.stroke.color} (outlined/contour letters — text fill may be transparent, only the outline is visible)`,
          );
        }
        if (style.textDecoration && style.textDecoration !== 'none') {
          lines.push(`    text-decoration: ${style.textDecoration}`);
        }
        if (
          style.textBackground?.color &&
          style.textBackground.color !== 'transparent'
        ) {
          lines.push(
            `    text-background: ${style.textBackground.color} with padding ${style.textBackground.padding} and border-radius ${style.textBackground.borderRadius} (colored badge/pill behind this text)`,
          );
        }
      }

      if (colorMap && 'word1' in colorMap) {
        lines.push(
          `    color: TWO-TONE — render the first word(s) in ${colors[colorMap.word1] ?? '#000'}, render the remaining words in ${colors[colorMap.word2] ?? '#000'}`,
        );
      } else if (colorMap && 'single' in colorMap) {
        lines.push(`    color: ${colors[colorMap.single] ?? '#000'}`);
      }

      return lines.join('\n');
    })
    .join('\n\n');

  const langHint =
    language === 'ua' ? 'Ukrainian (Cyrillic script)' : 'English';

  return `TEXT TO RENDER ON THE IMAGE (MANDATORY):
Language: ${langHint}

${textItems}

TEXT RENDERING RULES:
- Render every line of text VERBATIM — exactly as written, no extra characters, no duplicate text, no other text anywhere in the frame
- Each text element MUST use the EXACT typography style specified above (font family, weight, case, letter-spacing, size)
- TWO-TONE HEADINGS: when a heading has two colors specified, split the text — render the first word(s) in color 1 and the remaining words in color 2. This creates a branded two-tone effect
- HEADING: largest text, positioned in the top or center zone depending on composition
- SUBHEADING: smaller supporting text, below the heading, also with two-tone coloring if specified
- CTA: render as plain text with the specified typography — do NOT render as a button unless the reference image explicitly contains a button element
- Text MUST be clearly readable — if the photo background is busy, add a semi-transparent panel (60-80% opacity using ${colors.muted ?? colors.background ?? '#F5F5F5'}) behind the text area
- If gradients exist in the design system, use them as the text background panel instead of solid color
- Maintain proper text hierarchy: heading > subheading > cta in visual weight and size
- OUTLINED TEXT: if text-stroke is specified, render letters with only the outline visible — the fill can be transparent or match the stroke color depending on opacity
- TEXT BACKGROUND: if text-background is specified, render a colored badge/pill/highlight shape BEHIND the text with the given padding and border-radius
- TEXT DECORATION: if underline is specified, draw a visible line under the text using the text color`;
}

function buildTemplateReplicationBlock(va: TVisualAnalysis): string {
  const parts: string[] = [];

  parts.push(`TEMPLATE REPLICATION MODE — MATCH THE REFERENCE DESIGN:

Analyze the reference images carefully and replicate their EXACT design structure.
You must preserve the layout, decorative elements, and text placement from the reference.
Change ONLY the text content — keep everything else identical.`);

  if ((va.decorativeGraphics?.length ?? 0) > 0) {
    const graphicsDesc = va.decorativeGraphics
      .map((g, i) => {
        return `  ${i + 1}. ${g.elementType}: color ${g.color}, opacity ${g.opacity}, ${g.orientation}${g.angle ? ` at ${g.angle}°` : ''}
     Position: x=${g.boundingBox.xPercent}%, y=${g.boundingBox.yPercent}%, w=${g.boundingBox.widthPercent}%, h=${g.boundingBox.heightPercent}%`;
      })
      .join('\n');

    parts.push(`DECORATIVE ELEMENTS TO REPLICATE:
${graphicsDesc}

RULES:
- Each decorative element MUST appear in the SAME position (use the bounding box percentages)
- Do NOT change overlay angles, sizes, or colors
- Do NOT remove or add decorative elements — replicate exactly what is listed`);
  }

  if ((va.textLayout?.length ?? 0) > 0) {
    const layoutDesc = va.textLayout
      .map((t, i) => {
        return `  ${i + 1}. ${t.role.toUpperCase()}${t.textContent ? ` ("${t.textContent}")` : ''}
     Color: ${t.fillColor}, stroke: ${t.hasStroke ? 'yes' : 'no'}, height: ~${t.approximateTextHeightPercentOfImage}% of image
     Position: x=${t.boundingBox.xPercent}%, y=${t.boundingBox.yPercent}%, w=${t.boundingBox.widthPercent}%, h=${t.boundingBox.heightPercent}%`;
      })
      .join('\n');

    parts.push(`TEXT LAYOUT TO REPLICATE:
${layoutDesc}

RULES:
- Place each text element in the SAME zone as specified by the bounding box
- Match the approximate text size (height percentage)
- Use the same text color and stroke style
- Replace the text CONTENT with the new overlay text, but keep the visual style and position`);
  }

  return parts.join('\n\n');
}

function buildPhotoRule(
  hasPhoto: boolean,
  hasReferenceImages: boolean,
): string {
  if (hasPhoto) {
    const figureNote = hasReferenceImages
      ? `The FIRST image (Figure 1) is the background photograph. Any additional images (Figure 2, 3…) are brand DESIGN REFERENCES — analyze their composition, text layout, element placement, and visual hierarchy, then replicate the SAME design approach in your output.`
      : `The FIRST image (Figure 1) is the background photograph.`;

    const referenceRule = hasReferenceImages
      ? `\nREFERENCE IMAGE COMPOSITION RULES:
- Study the reference images (Figure 2, 3…) carefully — they define the DESIGN TEMPLATE
- ONLY include design elements (buttons, badges, decorative shapes, icons) that are VISIBLE in the reference images
- Do NOT invent new UI elements (buttons, cards, frames) that are NOT present in the reference images
- Match the text placement style, sizing proportions, and visual hierarchy from the reference images
- If the reference has no button — do NOT add a button. If it has no badge — do NOT add a badge
- The reference images are the ground truth for what the final design should look like`
      : '';

    return `REFERENCE PHOTO MODE — USE FIGURE 1 AS THE EXACT BACKGROUND:
${figureNote}

YOUR TASK: reproduce Figure 1 as the full-bleed background at its ORIGINAL resolution, then composite text and design elements on top following the style of the reference images.

MANDATORY PRESERVATION RULES FOR FIGURE 1:
- Output the photograph PIXEL-FOR-PIXEL — same colors, same crop, same lighting, same subjects
- Do NOT alter, recolor, crop, zoom, blur, stylize, or reframe the photograph in any way
- Do NOT add new objects, people, scenery, or elements that were not in the original photo
- Do NOT apply artistic filters, style transfer, or color grading to the photo
- The background of the final image must be IDENTICAL to Figure 1
${referenceRule}

WHAT YOU MUST DO:
- Composite text overlay elements ON TOP of the unmodified photograph
- Add a semi-transparent background panel behind text if needed for readability
- The final image should look like a professional social media post with text overlaid on a real photograph`;
  }

  return `NO REFERENCE PHOTO — GENERATE BACKGROUND:
No photo was provided. Generate an abstract branded background based on the design system colors and composition rules.
${hasReferenceImages ? `Use the provided reference images as STYLE INSPIRATION for the background — match their visual aesthetic, mood, and color feel.` : ''}

BACKGROUND GENERATION RULES:
- Use the brand colors from the design system as the primary palette
- If gradients are defined, use them as the main background
- Keep the background clean and simple — it exists to support the text, not compete with it
- If brand decorative elements are specified, incorporate them subtly
- Leave clear zones for text placement with sufficient contrast
- The result should look like a professional branded social media graphic`;
}

function buildFormatZones(format: string): string {
  const zones: Record<string, string> = {
    POST: `FORMAT: Static Post (16:9 landscape)
TEXT PLACEMENT ZONES:
- HEADING: left or center of image, vertically centered
- SUBHEADING: below or beside heading
- BODY: below subheading, within the text area
- CTA: bottom-right or bottom-center
- Use the wider horizontal space — place text on one side, leave the other for the photo subject`,

    REELS: `FORMAT: Reels (9:16 vertical video cover)
TEXT PLACEMENT ZONES:
- HEADING: center of image (40-60% height), large and bold
- CTA: bottom 15%, horizontally centered
- No subheading — vertical format has limited text space
- Avoid top 10% (UI elements) and bottom 5% (swipe area)`,

    STORIES: `FORMAT: Stories (9:16 vertical)
TEXT PLACEMENT ZONES:
- HEADING: upper-center (25-45% height), punchy and minimal
- CTA: bottom 20%, horizontally centered
- No subheading — keep minimal for quick consumption
- Avoid top 15% (username bar) and bottom 10% (reply bar)`,
  };

  return zones[format] ?? zones['POST'];
}

export function buildFalImagePrompt(params: BuildFalImagePromptParams): string {
  const {
    designReference,
    overlayTexts,
    designSystem,
    hasPhoto,
    hasReferenceImages,
    format,
    language,
    audienceContext,
    visualAnalysis,
  } = params;

  const hasTemplateData =
    hasReferenceImages &&
    visualAnalysis != null &&
    ((visualAnalysis.decorativeGraphics?.length ?? 0) > 0 ||
      (visualAnalysis.textLayout?.length ?? 0) > 0);

  const sections = [
    `ROLE: You are a professional social media graphic designer. You create polished, brand-consistent marketing visuals with beautiful typography for Instagram and social platforms.`,

    audienceContext
      ? `TARGET AUDIENCE — design for THESE people:\n${audienceContext}\n\nThe visual style, energy, and mood of the image must feel natural and appealing to this specific audience. Match the aesthetic to their age, lifestyle, and preferences.`
      : '',

    buildPhotoRule(hasPhoto, hasReferenceImages),

    hasTemplateData ? buildTemplateReplicationBlock(visualAnalysis) : '',

    buildFormatZones(format),

    `SCENE DIRECTION:\n${designReference}`,

    designSystem ? buildDesignSystemBlock(designSystem) : '',

    buildTextBlock(overlayTexts, designSystem, language),

    `CRITICAL RULES:
- Do NOT render HEX color codes, opacity values, percentages, bounding boxes, debug labels, or layout measurements on the image
- Do NOT add any text other than what is specified in TEXT TO RENDER — no watermarks, no logos, no extra words
- Do NOT duplicate any text — each line appears exactly ONCE
- The result must look like a professionally designed social media post, not an AI-generated image
- All text must be sharp, properly kerned, and anti-aliased
- If the design system specifies decorative brand elements, add them as subtle accents that complement but don't overshadow the text`,
  ];

  return sections.filter(Boolean).join('\n\n---\n\n');
}
