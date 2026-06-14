# Implementation Plan — User Frontend Pages + Image Upload

## Overview

Build four new user-facing pages (Quotes, Book Club, Audio, Payment Upload) and enhance the existing Books listing page. Add a local image-upload system for payment screenshots.

---

## Files to Create

| File | Purpose |
|---|---|
| `apps/api/src/upload/upload.module.ts` | Upload module — NestJS |
| `apps/api/src/upload/upload.controller.ts` | `POST /upload` endpoint |
| `apps/web/app/quotes/page.tsx` | Quote display page (random quote + browse) |
| `apps/web/app/book-club/page.tsx` | Monthly book club page |
| `apps/web/app/audio/page.tsx` | Audio summaries & YouTube section |
| `apps/web/app/payments/page.tsx` | Payment screenshot upload form + history |

## Files to Modify

| File | Change |
|---|---|
| `apps/api/src/app.module.ts` | Register `UploadModule`, add `ServeStaticModule` |
| `apps/api/src/quotes/quotes.controller.ts` | Add `GET /quotes` (paginated listing) |
| `apps/api/src/quotes/quotes.service.ts` | Add `findAll()` method |
| `apps/web/app/books/page.tsx` | Enhance layout: sort, filters, polish |
| `apps/web/app/components/Header.tsx` | Add nav links for new pages |
| `apps/web/app/components/Footer.tsx` | Add nav links |
| `apps/web/app/layout.tsx` | Add metadata for new pages |

---

## Implementation Order

1. **Backend: Upload module** — file upload endpoint + static serving
2. **Backend: Quotes listing** — paginated `GET /quotes` endpoint
3. **Frontend: Enhanced books listing** — sort controls, polish
4. **Frontend: Quote display page** — random + listing
5. **Frontend: Book club page** — current + upcoming picks
6. **Frontend: Audio section** — summaries + YouTube
7. **Frontend: Payment upload page** — upload form with file picker
8. **Integrate** — header/footer nav, metadata, links
