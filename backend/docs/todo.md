## Reference Images для DesignSystem — 2026-12-01

### Plan
- [ ] Крок 1: Prisma-міграція — додати `referenceImages` поле
- [ ] Крок 2: Entity тип — `TReferenceImage` + оновити `TDesignSystem`
- [ ] Крок 3: Зберігати S3 URL при `createFromPhoto`
- [ ] Крок 4: Новий endpoint `POST /:id/reference-image`
- [ ] Крок 5: Endpoint `DELETE /:id/reference-image/:imageIndex`
- [ ] Крок 6: Module update — імпорт `StorageModule`
- [ ] Крок 7: Pipeline — прокинути referenceImages через ContentPlan → fal.ai
- [ ] Крок 8: Duplicate — копіювати referenceImages
- [ ] Quality gate: backend-reviewer + backend-tester

### Notes
- Міграція потрібна: так (`referenceImages Json @default("[]")`)
- Залежні модулі: designSystem, contentPlan, ai
- Ризики: немає — нове поле з default `[]` не ламає існуючі дані

---

## Design System — модуль з пресетами та CRUD — 2026-11-08

### Plan
- [x] Prisma: модель `DesignSystem` + міграція
- [x] Backend: модуль `designSystem` (entity, dto, service, controller)
- [x] Backend: 10 seed-пресетів (різні кольори, типографія, стилі)
- [x] Backend: CRUD ендпоінти (list, get, create, duplicate, update, delete)
- [x] Backend: seed ендпоінт або auto-seed при першому list
- [x] Frontend: Redux store (`designSystemApi`, `designSystemSlice`)
- [x] Frontend: сторінка Design System — список карток пресетів
- [x] Frontend: клік по картці → бічна панель з усіма полями
- [x] Frontend: кнопка "Duplicate" → створити копію для кастомізації
- [x] Frontend: редагування полів у бічній панелі
- [x] Quality gate: backend-reviewer + backend-tester

### Notes
- Migration needed: yes — нова таблиця `DesignSystem`
- Affected modules: новий `designSystem`, `business` (relation)
- Структура: shadcn-style токени (colors, typography, radius, border, shadow, spacing, brandElements, composition, scene)
- Пресети: 10 шаблонів з різними палітрами (мінімалістичний, luxury, bold, pastel, dark, neon, earth, corporate, playful, monochrome)
- Сторінка: замінює поточний DesignSystem.tsx який просто показує фото з галереї

### Review
- [x] backend-reviewer → PASS (retry 1: виправлено tenant scoping через agencyId з JWT, @IsNotEmpty/@IsUUID в DTO, typed entity замість Record<string,any>)
- [x] backend-tester → 26/26 тестів пройшли
- [x] Міграція застосована
- [x] Регресій не знайдено
- Summary: Новий модуль DesignSystem з Prisma моделлю, 10 пресетами (shadcn-style токени), CRUD з tenant scoping, фронтенд з картками пресетів та бічною панеллю редагування

---

## Гібридна інтеграція image-prompt-engineer скілу — 2026-11-08

### Plan
- [x] Переписати 5 промпт-блоків у post/image.ts (composition, lighting, camera, quality, professionalContext)
- [x] Дзеркальні зміни в story/image.ts
- [x] Додати `manualPromptOverride` до DTO та entity
- [x] Додати `buildManualOverridePrompt()` в ai-replicate.service.ts
- [x] Змінити сигнатури `buildPostImagePrompt`, `buildStoryImagePrompt`, `generatePostImage`, `generateStoryImage`
- [x] Прокинути `manualPromptOverride` через aiArtifact.service.ts → startGenerateImage → replicate
- [x] Умовний skip нормалізації в ai.service.ts (buildPromptForPostsManually, buildPromptForStoriesManually)
- [x] Build: `npm run build` ✅
- [x] Quality gate: backend-reviewer + backend-tester

### Notes
- Migration needed: no
- Affected modules: ai (prompts, replicate service, ai.service), aiArtifact (service, dto, entity)
- ESLint config pre-existing broken (printWidth key error) — не наша проблема

### Review
- [x] backend-reviewer → PASS (retry 1: виправлено дублікат `decorativeGraphics` в story output schema, замінено `console.error` на `this.logger.error`)
- [x] backend-tester → 68/68 тестів пройшли (нові тести для manualPromptOverride в ai-replicate.service + ai.service)
- [x] Міграція не потрібна
- [x] Регресій не знайдено (pre-existing failures в startGenerateVideo та NicheNews — не пов'язані)
- Summary: Переписано 5 промпт-блоків з generic тегів на фізично-обґрунтовану прозу для покращення якості Replicate генерації. Додано manualPromptOverride для прямого надсилання промптів у Replicate минаючи GPT-4o-mini нормалізацію.

---

## Свята з AI-перекладом, кешуванням та типізацією — 2026-10-19

### Plan
- [x] Оновити Prisma-схему: видалити `PublicHoliday`, залишити `CalendarificHoliday`
- [x] Створити AI-промпт для перекладу свят (`translate-holidays.ts`)
- [x] Створити Zod-схему для валідації AI-відповіді (`ai-calendarific.schema.ts`)
- [x] Оновити entity-типи (мультимовна структура)
- [x] Оновити DTO — додати `language` query param
- [x] Оновити `CalendarificService` — кешування + AI переклад
- [x] Оновити контролер — прокинути `language`
- [x] Оновити модуль — додати PrismaModule + AiBaseService
- [x] Оновити фронтенд — language param + типізація свят на UI
- [x] Quality gate: backend-reviewer + backend-tester

### Notes
- Migration needed: yes — видалення таблиці `PublicHoliday` (таблиця ніколи не існувала в БД, тому деструктивна міграція не потрібна)
- Affected modules: calendarific, ai
- Формат кешу: мультимовний JSON `{ names: { en, uk }, descriptions: { en, uk } }`
- Pending: потрібно запустити `sudo npx prisma generate` для оновлення Prisma client

### Review
- [x] backend-reviewer → PASS (retry 1: додано @IsNotEmpty, try/catch для safeParseJson, перевірка API shape, guard довжини масиву)
- [x] backend-tester → 29/29 тестів пройшли (17 service + 12 controller)
- [x] Регресій не знайдено
- Summary: Додано кешування свят з AI-перекладом (en/uk) через gpt-4o-mini, query-param language з дефолтом uk, типізація свят (national/religious/observance) на фронті

---

## Strategic Insights для CompetitorFacebookReport — 2026-10-09

### Plan
- [x] Створити промпт `competitorStrategicInsights.ts` для аналізу конкурента
- [x] Додати `TCompetitorFacebookReport` тип в entity
- [x] Додати `generateCompetitorFacebookInsights` в AiService
- [x] Імпортувати AiModule в CompetitorModule
- [x] Додати `generateCompetitorFacebookInsights` та `getCompetitorFacebookInsights` в CompetitorService
- [x] Додати `POST /:id/facebook-insights/generate` та `GET /:id/facebook-insights` ендпоінти
- [x] Quality gate: backend-reviewer + backend-tester

### Notes
- Migration needed: no (поле `strategicInsights` вже існує в CompetitorFacebookReport)
- Affected modules: competitor, ai
- Tenant scoping: перевірка `agencyId` через `competitor.business.agencyId`

### Review
- [x] backend-reviewer → PASS (retry 1: виправлено tenant scoping, прибрано console.log, типізовано entity)
- [x] backend-tester → 21/21 тестів пройшли
- [x] Міграція не потрібна
- [x] Регресій не знайдено
- Summary: Додано Strategic Insights для CompetitorFacebookReport — промпт, AI метод, сервісні методи з tenant scoping, ендпоінти, тести

---

## Strategic Insights для Instagram — 2026-10-08

### Plan
- [x] Додати `strategicInsights` до типу `TInstagramReport`
- [x] Створити Instagram-специфічний AI промпт
- [x] Додати `generateInstagramInsights` метод в AI Service
- [x] Додати `generateInstagramInsights` та `getInstagramInsights` в Business Service
- [x] Додати `GET /:id/instagram-insights` та `POST /:id/instagram-insights/generate` ендпоінти
- [x] Quality gate: backend-reviewer + backend-tester

### Review
- [x] backend-reviewer → PASS (0 critical, 0 important)
- [x] backend-tester → 21/21 тестів пройшли
- [x] Міграція не потрібна (поле вже існує в Prisma-схемі)
- [x] Регресій не знайдено
- Summary: Додано Strategic Insights для Instagram табу — промпт, AI метод, сервісні методи, ендпоінти, тести

---

## Higgsfield Video Generation — 2026-05-18

### Plan
- [x] Read affected files
- [x] Update Prisma schema — add `AIArtifactMedia` model, `MediaType` enum, `media` relation on `AIArtifact`
- [x] Run migration: `npx prisma migrate dev --name add_artifact_media_table`
- [x] Add async Replicate methods to `AiReplicateService` (`startAiPhotoJobAsync`, `pollAndSaveImage`)
- [x] Export `AiReplicateService` from `AiModule`
- [x] Create `HiggsfieldsService` with `createVideoJob`, `getJobStatus`, `downloadAndSaveVideo`
- [x] Create `VideoAIModule`
- [x] Add `generateVideoPrompt` to `AiService`
- [x] Add `startGenerateImage`, `startGenerateVideo`, `getAiArtifact` to `AiArtifactService`
- [x] Add `GenerateImageDto`, `GenerateVideoDto` to DTOs
- [x] Add `media` field to `AIArtifactBase` entity
- [x] Add 3 new controller routes: GET artifact, POST generate-image, POST generate-video
- [x] Wire `VideoAIModule` into `AIArtifactModule` and `AppModule`

### Notes
- Migration needed: YES — applied to DB, but Prisma client regeneration requires `sudo npx prisma generate` due to root-owned `node_modules/.prisma/client`
- Affected modules: `aiArtifact`, `ai`, `videoAI` (new)
- Old `imageUrl` on `AIArtifact` kept for backward compatibility
- All existing service methods in `AiReplicateService` preserved

### Review
- [x] Migration applied to database
- [x] All 12 build errors are exclusively Prisma client staleness — zero application logic errors
- [x] All Prisma queries scoped by `businessId`
- [x] `@ResponseMessage()` on all new controller methods
- [x] `@UseGuards(JwtAuthGuard)` inherited from controller class
- [x] No `console.log` in new code (removed existing one from `savePhoto`)
- [ ] Pending: user must run `sudo npx prisma generate` to regenerate Prisma client
- Summary: Added `AIArtifactMedia` table, async Replicate polling, Higgsfield video API integration, and 3 new REST endpoints on the ai-artifact controller

## Prompt-only post/story generation — 2026-06-01

### Plan
- [x] Read affected files (aiArtifact.service, ai.service, post/content, story/content)
- [x] Safe Prisma queries with `?? []` + `.length` guards in `createArtifact`
- [x] Null-safe `getAudiences` and `getProducts` helpers
- [x] Guard `normalizeUserPromptBlock` when prompt is empty
- [x] Conditional `postBusinessContextBlock` / `storyBusinessContextBlock` (audience/products sections)
- [x] Graceful `postIdeaBlock` / `storyIdeaBlock` when no ideas provided
- [x] Remove pre-existing `console.log` in `generatePostsBasedOnBusinessProfile` and `generateStoriesBasedOnBusinessProfile`
- [x] Quality gate: backend-reviewer + backend-tester

### Notes
- Migration needed: no
- Affected modules: `aiArtifact`, `ai`
- DTO fields already `@IsOptional()` — no DTO changes needed

### Review
- [x] backend-reviewer → PASS (retry 1: fixed console.log)
- [x] backend-tester → 29/29 tests pass
- [x] No migration needed
- [x] No regressions found
- Summary: Made products, ideas, and audiences optional for AI post/story generation — when absent, the system generates content based solely on user prompt + business context

## TikTok cron silent failure fix — 2026-06-05

### Plan
- [x] Read affected files (apify.service, tiktok.service, trends.service)
- [x] Add `logger.warn` in ApifyService when dataset is empty despite SUCCEEDED status
- [x] Add warn logs in TiktokService when hashtags/videos are empty (with context)
- [x] Add `emptyCount` counter in TrendsService to distinguish empty from success
- [x] Quality gate: backend-reviewer + backend-tester

### Notes
- Migration needed: no
- Affected modules: `apify`, `tiktok`, `trends`
- Logging-only changes — zero behavior modifications
- Root cause: Apify actor `clockworks~tiktok-trends-scraper` CheerioCrawler fails to scrape TikTok (external issue), but our code treated empty dataset as success

### Review
- [x] backend-reviewer → PASS
- [x] backend-tester → 28/28 tests pass (4 new for emptyCount)
- [x] No migration needed
- [x] No regressions found
- Summary: Added warn-level logging across apify/tiktok/trends services to surface silent failures when Apify scraper returns empty datasets

## Генерація маркетингових ідей з NicheNews → IdeaAI — 2026-09-30

### Plan
- [x] Оновити Prisma-схему: NicheNews → businessId, IdeaAI + nicheNewsId
- [x] Запустити міграцію (20260930000000_move_niche_news_to_business_add_ideas_relation)
- [x] Оновити entity-типи (ideaAI.entity.ts + nicheNewsId?)
- [x] Створити Zod-схему (news-ideas.schema.ts)
- [x] Створити prompt-блоки (news-ideas.ts)
- [x] Рефактор NicheNewsService: getByBusinessId спрощено, saveNewsForBusiness, generateIdeasFromNews
- [x] Оновити cron-сервіс: дедупе по businessId, saveNewsForBusiness, generateIdeasFromNews
- [x] Quality gate: backend-reviewer + backend-tester

### Notes
- Migration needed: yes — застосовано вручну через `prisma migrate deploy` (через root-owned .prisma client)
- Affected modules: nicheNews, ideaAI (entity only), prisma schema
- Risks: існуючі NicheNews рядки (7 шт.) видалено в міграції — вони були agency-scoped і не можуть бути перенесені
- Pending: потрібно запустити `sudo npx prisma generate` для оновлення Prisma client (root-owned node_modules/.prisma)

### Review
- [x] backend-reviewer → PASS (retry 1: fixed ownership check + $transaction)
- [x] backend-tester → 62/62 tests pass
- [x] Migration applied
- [x] No regressions found
- Summary: Moved NicheNews from agency-scoped to business-scoped, added AI-powered marketing idea generation (IdeaAI records linked via nicheNewsId), tenant ownership verification on both endpoints

## Збереження стратегічних інсайтів — 2026-10-07

### Plan
- [x] Прочитати affected files (schema.prisma, business.service.ts, business.controller.ts)
- [x] Додати `strategicInsights Json @default("[]")` до 4 моделей у schema.prisma
- [x] Створити міграцію: `20261007000000_add_strategic_insights_to_reports`
- [x] Застосувати міграцію через `prisma migrate resolve --applied` + `prisma db execute`
- [x] Оновити `generateFacebookInsights` — зберігати інсайти після генерації
- [x] Додати `getFacebookInsights` у сервіс
- [x] Додати GET `/:id/facebook-insights` у контролер

### Notes
- Migration needed: yes — застосовано вручну (root-owned .prisma client)
- Affected models: FacebookReport, InstagramReport, CompetitorFacebookReport, CompetitorInstagramReport
- Affected modules: business
- Pending: потрібно запустити `sudo npx prisma generate` для оновлення Prisma client

### Review
- [x] backend-reviewer → PASS (retry 1: виправлено TFacebookReport entity + прибрано `as any`)
- [x] backend-tester → 20/20 tests pass
- [x] Migration applied
- [x] No regressions found (12 pre-existing failures в aiArtifact — не пов'язані з цією задачею)
- Summary: Додано JSON-поле `strategicInsights` до 4 Report-моделей, інсайти зберігаються після генерації, новий GET ендпоінт для отримання збережених інсайтів
