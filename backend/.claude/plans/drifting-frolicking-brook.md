# Reference Images для DesignSystem

## Контекст

Зараз при створенні дизайн-системи з фото (`from-photo`), файл завантажується в S3, але URL **не зберігається** в БД — лише витягнуті JSON-токени. Моделі fal.ai підтримують до 16 reference images, але `referenceUrls` завжди `[]`. Користувач хоче щоб модель **бачила** візуальні приклади стилю бренду, а не тільки читала CSS-числа.

**Мета**: Зберігати reference фото в DesignSystem і передавати їх у fal.ai при генерації контент-плану.

---

## Крок 1 — Prisma-міграція

**Файл**: `prisma/schema.prisma` (рядок ~984, після `scene`)

Додати поле:
```prisma
referenceImages    Json @default("[]")
```

Запустити: `npx prisma migrate dev --name add_reference_images_to_design_system`

---

## Крок 2 — Entity тип

**Файл**: `src/modules/designSystem/entities/designSystem.entity.ts`

Додати:
```typescript
export type TReferenceImage = {
  url: string;         // S3-ключ
  description: string; // опис від Vision
  addedAt: string;     // ISO дата
};
```

Додати `referenceImages: TReferenceImage[]` до `TDesignSystem`.

---

## Крок 3 — Зберігати URL при createFromPhoto

**Файл**: `src/modules/designSystem/designSystem.service.ts` → `createFromPhoto()` (рядок 138-155)

Після S3 upload (рядок 127) і AI-аналізу (рядок 132-136), додати `referenceImages` в `data`:
```typescript
referenceImages: [{ url: s3Key, description: name || 'Source photo', addedAt: new Date().toISOString() }],
```

---

## Крок 4 — Новий endpoint: додати reference image

**Файл**: `src/modules/designSystem/designSystem.controller.ts`

```
POST /:id/reference-image  (multipart file upload, max 10MB)
```

**Файл**: `src/modules/designSystem/designSystem.service.ts`

Новий метод `addReferenceImage(id, file, agencyId)`:
1. Знайти DS, перевірити ownership (не preset)
2. Перевірити `referenceImages.length < 10` → `BadRequestException` якщо ліміт
3. Upload в S3: `design-system-sources/{businessId}/{uuid}.{ext}`
4. Отримати опис через `aiService.describeGalleryPhoto(buffer, mime, 'en')`
5. Append `{ url: s3Key, description, addedAt }` до масиву
6. `prisma.designSystem.update()`

---

## Крок 5 — Endpoint: видалити reference image

**Файл**: `src/modules/designSystem/designSystem.controller.ts`

```
DELETE /:id/reference-image/:imageIndex
```

**Файл**: `src/modules/designSystem/designSystem.service.ts`

Метод `removeReferenceImage(id, imageIndex, agencyId)`:
1. Знайти DS, перевірити ownership
2. Видалити з масиву по індексу
3. `prisma.designSystem.update()`

---

## Крок 6 — Module update

**Файл**: `src/modules/designSystem/designSystem.module.ts`

Імпорт `StorageModule` (потрібен для `StorageUrlService`):
```typescript
imports: [AuthModule, PrismaModule, AiModule, S3Module, StorageModule],
```

Inject `StorageUrlService` в `DesignSystemService` constructor.

---

## Крок 7 — Pipeline: прокинути referenceImages

### 7a. ContentPlanSettings interface
**Файл**: `src/modules/ai/services/ai-content-plan.service.ts` (рядок ~82-93)

Додати до `designSystem?`:
```typescript
referenceImageUrls?: string[];  // повні URL, резолвлені через StorageUrlService
```

### 7b. contentPlan.service.ts
**Файл**: `src/modules/contentPlan/contentPlan.service.ts` (рядки 136-166)

1. Додати `referenceImages: true` до Prisma `select`
2. Резолвити URLs:
```typescript
referenceImageUrls: ((ds.referenceImages as TReferenceImage[]) ?? [])
  .map(img => this.storageUrlService.getPublicUrl(img.url)),
```

### 7c. runImageGenerator
**Файл**: `src/modules/ai/services/ai-content-plan.service.ts` (рядок ~326)

Замінити `referenceUrls: []` на:
```typescript
referenceUrls: designSystem?.referenceImageUrls ?? [],
```

---

## Крок 8 — Duplicate: копіювати referenceImages

**Файл**: `src/modules/designSystem/designSystem.service.ts` → `duplicate()` (рядок 72-89)

Додати `referenceImages: source.referenceImages ?? []` в `data`.

---

## Файли що змінюються

| Файл | Зміна |
|------|-------|
| `prisma/schema.prisma` | Додати поле `referenceImages` |
| `src/modules/designSystem/entities/designSystem.entity.ts` | Тип `TReferenceImage`, оновити `TDesignSystem` |
| `src/modules/designSystem/designSystem.service.ts` | `createFromPhoto`, `addReferenceImage`, `removeReferenceImage`, `duplicate` |
| `src/modules/designSystem/designSystem.controller.ts` | 2 нові endpoints |
| `src/modules/designSystem/designSystem.module.ts` | Імпорт `StorageModule` |
| `src/modules/contentPlan/contentPlan.service.ts` | Prisma select + URL resolve |
| `src/modules/ai/services/ai-content-plan.service.ts` | Interface + referenceUrls передача |

---

## Верифікація

1. `npx tsc --noEmit` — компіляція без помилок
2. `npm run lint` — ESLint pass
3. Створити DS від фото → перевірити що `referenceImages` містить S3-ключ
4. Додати ще фото через `POST /:id/reference-image` → перевірити масив росте
5. Згенерувати контент-план з цим DS → в логах побачити `referenceUrls` з URLs
6. Видалити reference image → перевірити що масив зменшився
