import { z } from 'zod';

export const StrategistPostSchema = z.object({
  day: z.number(),
  date: z.string(),
  funnelStage: z.enum(['TOFU', 'MOFU', 'BOFU']),
  format: z.string(),
  contentType: z.string(),
  topic: z.string(),
  marketingGoal: z.string(),
});

export const StrategistResponseSchema = z.object({
  title: z.string(),
  description: z.string(),
  posts: z.array(StrategistPostSchema).length(3),
});

export const CopywriterPostSchema = StrategistPostSchema.extend({
  title: z.string(),
  hook: z.string(),
  thesis: z.string(),
  cta: z.string(),
});

export const CopywriterResponseSchema = z.object({
  posts: z.array(CopywriterPostSchema).length(3),
});

export const ContentPlanPostPhotoSchema = z.object({
  photoId: z.string(),
  url: z.string(),
});

export const OverlayTextSchema = z.object({
  type: z.enum([
    'heading',
    'subheading',
    'body',
    'description',
    'caption',
    'cta',
  ]),
  text: z.string(),
});

export const OverlayTextsSchema = z.object({
  uk: z.array(OverlayTextSchema),
  en: z.array(OverlayTextSchema),
});

export const ContentPlanPostSchema = CopywriterPostSchema.extend({
  designReference: z.string(),
  overlayTexts: OverlayTextsSchema.default({ uk: [], en: [] }),
  photos: z.array(ContentPlanPostPhotoSchema).default([]),
  generatedImages: z.array(z.string()).default([]),
});

export const ContentPlanResponseSchema = z.object({
  posts: z.array(ContentPlanPostSchema).length(3),
});

export const PhotoMatcherResponseSchema = z.object({
  photoId: z.string().nullable(),
});

export const BatchPhotoAssignmentSchema = z.object({
  postDay: z.number(),
  photoIds: z.array(z.string()),
});

export const BatchPhotoMatcherResponseSchema = z.object({
  assignments: z.array(BatchPhotoAssignmentSchema),
});

export type TContentPlanPostPhoto = z.infer<typeof ContentPlanPostPhotoSchema>;
export type TOverlayText = z.infer<typeof OverlayTextSchema>;
export type TOverlayTexts = z.infer<typeof OverlayTextsSchema>;
export type TContentPlanPost = z.infer<typeof ContentPlanPostSchema>;
export type TBatchPhotoMatcherResponse = z.infer<
  typeof BatchPhotoMatcherResponseSchema
>;
