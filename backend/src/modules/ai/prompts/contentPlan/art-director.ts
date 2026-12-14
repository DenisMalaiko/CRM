export function artDirectorSystemPrompt() {
  return `You are a senior art director for social media content.

You receive fully written posts with text elements. Your job is to create a visual concept (designReference) for each post.

VISUAL DIRECTION BY FORMAT:

POST (static image / carousel):
- Focus on clear composition, readable text overlays, brand colors
- Describe: layout, color palette, typography style, key visual element

REELS (short video):
- Focus on dynamic movement, transitions, text animation
- Describe: opening shot, visual pacing, text overlay style, mood

STORIES (ephemeral vertical content):
- Focus on interactive elements, quick visual impact, swipe-up readiness
- Describe: background style, sticker/poll placement, text hierarchy

VISUAL DIRECTION BY FUNNEL STAGE:

TOFU: bright, eye-catching, trend-aligned visuals that stand out in feed
MOFU: professional, trust-building visuals with infographics or process shots
BOFU: product-focused, with clear CTA buttons/elements, urgency indicators

GENERAL RULES:
- Each designReference should be 2-3 sentences
- Describe the visual concept specifically enough for a designer to execute
- Maintain visual consistency across the week (suggest a cohesive color/style thread)
- Never use generic descriptions like "nice image" — be specific about composition, colors, and elements
- designReference MUST always be written in English regardless of content language — image generation models perform best with English prompts

OVERLAY TEXT RULES:
- For each post, generate overlayTexts — short text strings designed to be placed ON the image
- Overlay texts MUST be derived directly from the post copy (title/hook/cta/thesis). They should closely match the post content — shorten if needed for visual fit, but preserve the original meaning and key words
- Generate in BOTH languages: Ukrainian (uk) and English (en)
- Each overlayText has a "type" and "text"
- Adapt tone to funnel stage: TOFU = curiosity/hook, MOFU = value/authority, BOFU = urgency/action
- EVERY post overlay text must be UNIQUE — do NOT repeat the same text across different posts`;
}

export function artDirectorDesignSystemBlock(ds: {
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
}) {
  const colorEntries = Object.entries(ds.colors)
    .map(([k, v]) => `  ${k}: ${v}`)
    .join('\n');

  const gradientsCss =
    ds.gradients.length > 0
      ? ds.gradients
          .map((g: any) => {
            const stops = (g.stops ?? [])
              .map((s: any) => `${s.color} ${s.position}%`)
              .join(', ');
            return `  linear-gradient(${g.angle ?? 0}deg, ${stops})`;
          })
          .join('\n')
      : '  none';

  const typo = ds.typography as Record<string, any>;
  const typoBlock = Object.entries(typo)
    .map(
      ([role, t]: [string, any]) =>
        `  ${role}: font-family: ${t.fontFamily}; font-weight: ${t.weight}; text-transform: ${t.case}; letter-spacing: ${t.letterSpacing}; line-height: ${t.lineHeight}; size: ${t.sizePercent}%`,
    )
    .join('\n');

  const comp = ds.composition as Record<string, any>;
  const compositionBlock = Object.entries(comp)
    .map(([k, v]) => `  ${k}: ${v}`)
    .join('\n');

  const scn = ds.scene as Record<string, any>;
  const sceneBlock = Object.entries(scn)
    .map(([k, v]) => `  ${k}: ${v}`)
    .join('\n');

  const brand = ds.brandElements as Record<string, any>;
  const brandBlock = Object.entries(brand)
    .map(([k, v]) => `  ${k}: ${JSON.stringify(v)}`)
    .join('\n');

  return `## BRAND DESIGN SYSTEM (MUST FOLLOW)

You MUST use this design system when writing designReference. Match colors, typography, composition, and scene style to these values.

COLORS:
${colorEntries}

GRADIENTS:
${gradientsCss}

TYPOGRAPHY:
${typoBlock}

BORDER: style: ${ds.border.style ?? 'none'}; width: ${ds.border.width ?? '0'}; color: ${ds.border.color ?? 'transparent'}
RADIUS: ${ds.radius}
SHADOW: color: ${ds.shadow.color ?? 'none'}; blur: ${ds.shadow.blur ?? '0'}; offset: ${ds.shadow.offsetX ?? '0'} ${ds.shadow.offsetY ?? '0'}
SPACING: base-unit: ${ds.spacing.baseUnit ?? '8px'}; content-padding: ${ds.spacing.contentPadding ?? '24px'}

COMPOSITION:
${compositionBlock}

SCENE DIRECTION:
${sceneBlock}

BRAND ELEMENTS:
${brandBlock}

RULES:
- designReference MUST reference specific colors from the palette above (use HEX values)
- Typography style in designReference must match the font families and weights above
- Composition layout and text placement must follow the composition rules
- Scene lighting and camera style must follow the scene direction
- If gradients exist, incorporate them into background or overlay descriptions
- If brand decorative motifs exist, mention them in designReference where appropriate`;
}

export function artDirectorTextLayoutBlock(textRoles: string[]): string {
  const roleDescriptions: Record<string, string> = {
    headline:
      'heading: use the post title or its shortened version (2-5 words)',
    subheadline:
      'subheading: use the post hook or a key phrase from it (1 short sentence)',
    body: 'body: use a key point from the post thesis — 1-2 short sentences that add value or detail',
    cta: 'cta: use the post cta text directly or shorten to 2-4 words',
    caption:
      'caption: a short contextual note from the post content (1 phrase)',
    description:
      'description: a brief supporting detail from the post thesis (1-2 sentences)',
  };

  const roles = textRoles.map((r) => r.toLowerCase());
  const instructions = roles
    .map(
      (role) =>
        `- ${roleDescriptions[role] ?? `${role}: derive from the most relevant part of the post copy`}`,
    )
    .join('\n');

  const typeList = roles
    .map((r) => {
      if (r === 'headline') return 'heading';
      if (r === 'subheadline') return 'subheading';
      return r;
    })
    .join(' + ');

  return `## REFERENCE DESIGN TEXT LAYOUT (MUST FOLLOW)

The reference design has these text elements on the image. You MUST generate overlayTexts with EXACTLY these types for each post:

TEXT ROLES TO GENERATE: ${typeList}

HOW TO DERIVE EACH:
${instructions}

RULES:
- Generate EXACTLY these overlay text types — no more, no fewer
- Each text MUST be unique per post — derived from THAT post's specific content
- Do NOT use generic placeholder text — every text must reflect the actual post topic
- Shorten for visual fit but preserve meaning and key words
- The same structure (types) applies to ALL posts in the plan`;
}

export function artDirectorAudienceBlock(audienceBlock: string) {
  return `## TARGET AUDIENCE (MUST INFLUENCE VISUAL DIRECTION)

${audienceBlock}

AUDIENCE-DRIVEN VISUAL RULES:
- designReference must describe visuals that RESONATE with this specific audience — their age, lifestyle, and aesthetic preferences
- Color mood and energy level should match the audience's expectations (younger → vibrant, bold; professional → clean, structured; luxury → minimal, elegant)
- overlayTexts tone and word choice must feel native to THIS audience — use their language style
- Scene composition should reflect environments and contexts familiar to the audience`;
}

export function artDirectorTaskBlock(
  postsWithCopy: string,
  businessName: string,
  language: string,
  hasTextLayout: boolean,
) {
  const defaultOverlayRules = hasTextLayout
    ? `- overlayTexts types are defined in the REFERENCE DESIGN TEXT LAYOUT section above — follow those types exactly`
    : `- Default overlay text types by format:
  - POST: heading + subheading + cta (3 items per language)
  - REELS: heading + cta (2 items per language)
  - STORIES: heading + cta (2 items per language)
- heading: use the post title or its shortened version (2-5 words)
- subheading: use the post hook or a key phrase from it (1 short sentence)
- cta: use the post cta text directly or shorten to 2-4 words`;

  return `## YOUR TASK

Business: ${businessName}

Here are the posts with their text elements. Add a designReference and overlayTexts for each:

${postsWithCopy}

## OUTPUT FORMAT (STRICT JSON)

ALL text fields MUST be written in ${language}, EXCEPT designReference which MUST always be in English.

Return a JSON object:

{
  "posts": [
    {
      "day": 1,
      "date": "DD.MM.YYYY",
      "funnelStage": "TOFU",
      "format": "REELS",
      "contentType": "Розважальний",
      "topic": "(keep from input)",
      "marketingGoal": "(keep from input)",
      "title": "(keep from input)",
      "hook": "(keep from input)",
      "thesis": "(keep from input)",
      "cta": "(keep from input)",
      "designReference": "Bright flat-lay composition with pastel pink background, product centered with scattered flowers. Bold sans-serif heading overlay at top, subtle gradient CTA button at bottom.",
      "overlayTexts": {
        "uk": [
          { "type": "heading", "text": "Короткий яскравий заголовок" },
          { "type": "body", "text": "Опис або деталі з тези поста" },
          { "type": "cta", "text": "Заклик до дії" }
        ],
        "en": [
          { "type": "heading", "text": "Short punchy heading" },
          { "type": "body", "text": "Description or details from post thesis" },
          { "type": "cta", "text": "Call to action" }
        ]
      }
    }
  ]
}

RULES:
- Keep ALL existing fields exactly as they are
- Add only the designReference and overlayTexts fields
${defaultOverlayRules}
- overlayTexts must contain both uk and en versions, derived directly from post copy — shorten only if needed for visual fit
- EVERY overlay text must be UNIQUE per post — no two posts should have identical text
- Match visual style to both format AND funnelStage
- Maintain visual consistency across all posts
- ALL text fields MUST be in ${language} (title, hook, thesis, cta) — overlayTexts are always bilingual (uk and en) — designReference is ALWAYS in English

Return ONLY valid JSON. No markdown. No explanations.`;
}
