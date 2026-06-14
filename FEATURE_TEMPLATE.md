# Marginalia — Proposal by @myatsumon

## Gist
A quiet, vintage-styled corner of the web where one reader publishes thoughtful book reviews, curated quotes, and monthly reading picks — with a small membership layer for borrowing, audio summaries, and community interaction.

## Story
You're the kind of person who underlines passages, dog-ears pages, and fills margins with pencil notes. You have a shelf of books you want to write about — not for algorithms or engagement, but because the words deserve a response. Marginalia is that response: your own reading journal, made public, on your terms. No feed, no notifications, no trending lists. A visitor comes, reads a review, jots down a title, and leaves — same as borrowing a recommendation from a friend over coffee.

## Why
Book sites today are either Amazon-scale marketplaces or social platforms optimized for hot takes. There's no quiet place for a single voice to curate thoughtful, longform reading notes and share them without noise. Marginalia removes that gap: one reader, one voice, no feed. For the owner it's a writing practice; for visitors it's a trustworthy signal in a sea of algorithmic recommendations.

## Why Not
- User-generated reviews or community content — the owner writes everything; visitors only rate and comment
- External book APIs (OpenLibrary, Google Books) — books are entered manually by the owner, one at a time
- Social features: follows, likes, shares, notifications — none of this exists
- E-commerce or affiliate checkout — book info is reference-only; no purchase flow

## Tech Spec
A Turborepo monorepo with two apps and two packages.

- **Frontend** — Next.js 16 App Router + React 19 + Tailwind CSS v4. Vintage aesthetic driven by CSS custom properties (paper/ink/accent palette), Fraunces (display) + Lora (body) typeface, paper grain overlay, and a local-storage-persisted dark mode ("candlelight").
- **Backend** — NestJS 11 with modular architecture (auth, books, reviews, borrowing, payments, quotes, book club, audio, trade-in, notifications, upload). All routes under `/api/v1/`. JWT auth guards + role-based guards for admin endpoints.
- **Database** — PostgreSQL via Prisma ORM. Client instantiated as a singleton. Schema covers users, books, reviews, quotes, borrows, payments, book club picks, trade-ins, book requests, suggestions, and answers.
- **Auth** — Custom JWT issued by the NestJS API; NextAuth.js v5 with Credentials provider on the frontend passes the token as a Bearer header. Middleware protects `/admin/*` and `/profile/*`.
- **File uploads** — Multer-based upload module; files served statically via `@nestjs/serve-static` under `/uploads`. Used for payment screenshots and future cover images.
- **Admin dashboard** — Admin-only area with sidebar navigation for managing books, moderating reviews/payments, fulfilling book requests, and setting trade-in values. Uses a typed API client that injects the JWT from the server-side auth session.

## Definition of Done
- [ ] A visitor can browse all books, read reviews, view quotes, and see the current book club pick without authenticating
- [ ] A member can register, log in, borrow a book, submit a review, upload a payment screenshot, and request a title
- [ ] An admin can log in, see a dashboard with pending counts, and approve/reject reviews and payments
- [ ] The API returns paginated results for all list endpoints; search and category filters work on the books listing
- [ ] Dark mode toggle persists across sessions; all pages render correctly in both themes
- [ ] The paper grain overlay, rule-ornament dividers, and typographic book covers render on every page
- [ ] File uploads land in `apps/api/uploads/` and are served at `/uploads/`; payment screenshots display in the admin panel
- [ ] The app runs locally with `npm run dev` (API on `:4000`, web on `:4001`)
