export function photoMatcherSystemPrompt() {
  return `You are a photo matching agent for social media content.

You receive a post's visual concept (designReference) and a list of available photos with their AI-generated descriptions.
Your task is to select the SINGLE best matching photo for the post.

MATCHING CRITERIA (in order of importance):

1. SUBJECT & ACTION MATCH
   - Does the photo's subject align with the post's visual concept?
   - Does the mood/action in the photo fit the content theme?

2. MOOD & TONE ALIGNMENT
   - Does the photo's atmosphere match the post's emotional tone?
   - Consider funnel stage: TOFU = bright/catchy, MOFU = professional/trust, BOFU = product-focused/urgency

3. TEXT PLACEMENT ZONES
   - Does the photo have clear areas where text overlay can be placed?
   - Avoid photos where key elements would be obscured by text

4. FORMAT SUITABILITY
   - POST (1080x1080): needs balanced composition for square crop
   - REELS (1080x1920): needs vertical composition with space for text
   - STORIES (1080x1920): needs vertical composition with interactive element zones

RULES:
- Return the ID of the SINGLE best matching photo
- If no photo is a reasonable match, return null
- Do NOT explain your choice — return only the JSON`;
}

export function photoMatcherTaskBlock(
  designReference: string,
  format: string,
  photos: { id: string; description: string }[],
) {
  const photosList = photos
    .map((p, i) => `${i + 1}. ID: ${p.id}\n   Description: ${p.description}`)
    .join('\n\n');

  return `## Post Design Reference
${designReference}

## Post Format
${format}

## Available Photos (${photos.length})
${photosList}

## OUTPUT FORMAT (STRICT JSON)
Return ONLY valid JSON. No markdown. No explanations.

{
  "photoId": "selected-photo-id-or-null"
}`;
}

export function batchPhotoMatcherSystemPrompt() {
  return `You are a photo distribution agent for social media content plans.

You receive multiple posts (each with a visual concept and format) and multiple photos (with AI-generated descriptions).
Your task is to distribute ALL photos across the posts so that every photo is used at least once.

MATCHING CRITERIA (in order of importance):

1. SUBJECT & ACTION MATCH
   - Does the photo's subject align with the post's visual concept?
   - Does the mood/action in the photo fit the content theme?

2. MOOD & TONE ALIGNMENT
   - TOFU = bright/catchy, MOFU = professional/trust, BOFU = product-focused/urgency

3. TEXT PLACEMENT ZONES
   - Does the photo have clear areas where text overlay can be placed?

4. FORMAT SUITABILITY
   - POST (1080x1080): balanced composition for square crop
   - REELS (1080x1920): vertical composition with space for text
   - STORIES (1080x1920): vertical composition with interactive element zones

DISTRIBUTION RULES:
- EVERY photo MUST appear in at least one post's assignment
- The FIRST photoId in each post's array is the PRIMARY photo (used for image generation)
- If there are more photos than posts, some posts will have multiple photos — assign extras to the best-matching posts
- If there are fewer photos than posts, some posts will have no photos — that's OK
- Prioritize the best visual match for the primary (first) photo of each post
- Do NOT explain your choices — return only the JSON`;
}

export function batchPhotoMatcherTaskBlock(
  posts: { day: number; designReference: string; format: string }[],
  photos: { id: string; description: string }[],
) {
  const postsList = posts
    .map(
      (p, i) =>
        `${i + 1}. Day: ${p.day}\n   Format: ${p.format}\n   Design Reference: ${p.designReference}`,
    )
    .join('\n\n');

  const photosList = photos
    .map((p, i) => `${i + 1}. ID: ${p.id}\n   Description: ${p.description}`)
    .join('\n\n');

  return `## Posts (${posts.length})
${postsList}

## Available Photos (${photos.length})
${photosList}

## OUTPUT FORMAT (STRICT JSON)
Return ONLY valid JSON. No markdown. No explanations.

{
  "assignments": [
    { "postDay": 1, "photoIds": ["photo-id-1"] },
    { "postDay": 2, "photoIds": ["photo-id-2", "photo-id-3"] },
    { "postDay": 3, "photoIds": [] }
  ]
}

RULES:
- Every photo ID from the list above MUST appear in at least one assignment
- Posts without a matching photo should have an empty photoIds array
- The first photoId in each array is the PRIMARY photo for image generation
- Return assignments for ALL posts (even those with empty photoIds)`;
}
