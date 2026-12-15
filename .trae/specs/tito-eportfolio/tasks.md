# MUGISHA TITO ePortfolio — Implementation Plan

## Task 1: Install dependencies & base configuration
- **Status**: `pending`
- **Priority**: high
- **Depends On**: None
- **Description**:
  - Install runtime dependencies: `lucide-react`, `framer-motion`, `recharts`, `bcryptjs`, `cloudinary`, `pdfkit`, `clsx`, `tailwind-merge`.
  - Install dev types: `@types/bcryptjs`, `@types/pdfkit`.
  - Verify `next.config.ts` keeps turbopack + tailwind; add `images.remotePatterns` for Cloudinary.
- **Acceptance Criteria Addressed**: AC-1, AC-7
- **Test Requirements**:
  - `rule` TR-1.1: `npm ls <pkg>` confirms each package is installed and resolves; `next.config.ts` includes Cloudinary remote pattern.
  - `rule` TR-1.2: Project still starts (`next dev` boots without import errors after deps added).
- **Notes**: Keep existing working config intact.

## Task 2: Database schema, connection layer & seed
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 1
- **Description**:
  - Create `src/lib/db.ts` singleton `pg.Pool` from `DATABASE_URL`.
  - Create `src/lib/db/schema.sql` with tables: admins, profiles, hero_settings, education, experiences, projects, project_media, media, media_collections, certificates, achievements, skills, contact_messages, site_settings, cv_downloads.
  - Create seed script `src/scripts/seed.ts` that: runs schema (idempotent via IF NOT EXISTS), seeds super admin from env (bcrypt-hashes password if not already a bcrypt hash), seeds verified facts (4 experiences, 1 achievement, skills/languages, profile defaults, project categories).
  - Provide a runnable script (`npm run seed`) executing `tsx src/scripts/seed.ts` (install `tsx`).
- **Acceptance Criteria Addressed**: AC-1, AC-2, AC-5, AC-6, AC-11
- **Test Requirements**:
  - `rule` TR-2.1: Running `npm run seed` creates all tables and inserts the super admin; admin password column is a bcrypt hash (starts with `$2`).
  - `rule` TR-2.2: Verified seed rows exist (4 experiences with correct orgs/dates, District Volleyball Cup achievement, skills/languages).
- **Notes**: Use parameterized queries throughout; never store plaintext passwords.

## Task 3: Authentication system
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 2
- **Description**:
  - `src/lib/auth.ts`: `hashPassword`, `verifyPassword`, `createSession(userId)`, `getSession()`, `destroySession()`, `requireAdmin()`.
  - Sessions stored in DB (`admin_sessions` table) with a signed token in an HTTP-only, Secure, SameSite=Lax cookie.
  - Rate limiting on login (in-memory or DB counter) — max 5 attempts / 15 min.
  - CSRF token generation/validation helper.
  - `src/app/api/auth/login/route.ts`, `.../logout/route.ts`, `.../session/route.ts`.
  - `src/proxy.ts` that redirects unauthenticated requests to `/admin/*` (except `/admin/login`, `/admin/api/*`) to `/admin/login`.
  - Safe first-run setup: seed script handles initial admin (no public registration endpoint).
- **Acceptance Criteria Addressed**: AC-4, AC-10
- **Test Requirements**:
  - `rule` TR-3.1: POST to `/api/auth/login` with correct credentials sets session cookie and returns 200; wrong credentials returns 401.
  - `rule` TR-3.2: Unauthenticated GET `/admin` returns 302 redirect to `/admin/login`; authenticated GET returns 200.
  - `rule` TR-3.3: After 5 failed logins within 15 min, subsequent attempts return 429.
  - `rule` TR-3.4: Logout clears session row and cookie.
- **Notes**: Use Next.js 16 `proxy.ts` (not middleware). Cookie name `admin_session`.

## Task 4: Cloudinary media upload helper
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 1
- **Description**:
  - `src/lib/cloudinary.ts`: v2 config from env; `uploadToCloudinary(fileBuffer, folder, options)` returning `{secure_url, public_id, ...}`; `deleteFromCloudinary(public_id)`.
  - Validate file type/size server-side; surface real errors; never report success on failure.
- **Acceptance Criteria Addressed**: AC-7
- **Test Requirements**:
  - `rule` TR-4.1: Calling upload with a valid buffer returns a secure Cloudinary URL; calling with invalid credentials throws and is caught by caller (no false success).
- **Notes**: Store only URLs/metadata in Neon.

## Task 5: Design system & shared UI primitives
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 1
- **Description**:
  - Rewrite `src/app/globals.css` with Tailwind v4 `@theme` tokens mapping the mandated palette, font variables (Space Grotesk headings, Inter body, Playfair Display accents), spacing, shadows, gold/emerald accent utilities.
  - Fonts loaded via `next/font/google` in layout.
  - Shared primitives in `src/components/ui`: `Button`, `Container`, `SectionHeading`, `Reveal` (framer-motion scroll reveal), `Badge`, `Card`, `Tooltip`, `cn` helper.
- **Acceptance Criteria Addressed**: AC-1, AC-8
- **Test Requirements**:
  - `rule` TR-5.1: CSS variables for all palette colors exist in `globals.css`; font variables defined.
  - `rubric` TR-5.2: Design tokens; scale 1-5; anchors 1=missing tokens, 3=present but inconsistent, 5=complete & consistent palette+typography tokens; threshold >= 4; evidence: inspect globals.css.
- **Notes**: Do not remove Tailwind import.

## Task 6: Public shell — layout, navigation, footer
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 5
- **Description**:
  - `src/app/layout.tsx`: apply fonts, metadata, theme, include Nav + Footer.
  - `src/components/site/Nav.tsx`: desktop nav with wordmark "MUGISHA TITO", links HOME | ABOUT | JOURNEY | LEADERSHIP | PROJECTS | MEDIA | ACHIEVEMENTS | CONTACT, CV download CTA; animated mobile menu.
  - `src/components/site/Footer.tsx`: contact essentials, copyright, social links only where real URLs exist (from DB/site settings).
  - Smooth page transitions via framer-motion template.
- **Acceptance Criteria Addressed**: AC-1, AC-3, AC-8, AC-9
- **Test Requirements**:
  - `rule` TR-6.1: Nav renders on all pages; mobile menu opens/closes without errors; footer shows email and WhatsApp.
- **Notes**: CV download points to `/cv` page initially (PDF route added in Task 17).

## Task 7: Home page
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 6
- **Description**:
  - `src/app/page.tsx`: full-screen cinematic hero with huge "MUGISHA TITO", headline "Driven by Purpose. Defined by Action.", supporting intro, CTA buttons (Explore My Journey, Discover My Work, Download My CV), scroll indicator.
  - Highlights section (Leadership, Volleyball, Community service, Media/creativity, Environmental conservation) — no fake stats.
  - Featured projects + featured media pulled from DB.
  - Hero content sourced from `hero_settings`/`profiles`.
- **Acceptance Criteria Addressed**: AC-3, AC-8
- **Test Requirements**:
  - `rule` TR-7.1: `/` returns 200 and contains the headline and CTAs; featured section renders from DB data.
- **Notes**: Use muted bg video/image with poster + reduced-motion support.

## Task 8: About page
- **Status**: `pending`
- **Priority**: medium
- **Depends On**: Task 6
- **Description**:
  - `src/app/about/page.tsx`: editorial biography — intro, background/hometown, values, education/ambitions, interests, skills, philosophy, future aspirations.
  - Content from `profiles` + `skills` tables.
  - Layout: portrait + text + pull quotes + values grid + philosophy statement.
- **Acceptance Criteria Addressed**: AC-3
- **Test Requirements**:
  - `rule` TR-8.1: `/about` returns 200 with biography content sourced from DB.

## Task 9: Education & Journey page
- **Status**: `pending`
- **Priority**: medium
- **Depends On**: Task 6, Task 2
- **Description**:
  - `src/app/journey/page.tsx`: animated vertical timeline of education records from `education` table.
  - Seed includes Liquidnet Family HS @ ASYV, A-Level MEG, expected July 2027.
  - `src/app/api/education/route.ts` (GET public).
- **Acceptance Criteria Addressed**: AC-3
- **Test Requirements**:
  - `rule` TR-9.1: `/journey` renders the seeded school record with subject MEG and July 2027.

## Task 10: Leadership & Experience page
- **Status**: `pending`
- **Priority**: medium
- **Depends On**: Task 6, Task 2
- **Description**:
  - `src/app/leadership/page.tsx`: 4 verified experiences (ASYV Media House Secretary, Kirehe Volleyball Academy Disciplinary Committee, Nature Watch Club Active Member, ASYV Volleyball Team Captain).
  - Visual comparison 75 → 87+ members for ASYV Media House.
  - Editorial image-text cards, timeline, expandable details.
  - `src/app/api/experiences/route.ts` (GET public).
- **Acceptance Criteria Addressed**: AC-3
- **Test Requirements**:
  - `rule` TR-10.1: `/leadership` renders all 4 experiences and the 75→87+ membership comparison.

## Task 11: Projects list & detail page
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 6, Task 2
- **Description**:
  - `src/app/projects/page.tsx`: grid of published projects with category filter, search, sorting, featured badge.
  - `src/app/projects/[slug]/page.tsx`: full project detail (description, objectives, outcomes, gallery, videos, docs, links, team, dates).
  - `src/app/api/projects/route.ts` (GET list; POST/PATCH/DELETE admin-only), `.../projects/[id]/route.ts`.
  - Draft/unpublished projects not visible publicly.
- **Acceptance Criteria Addressed**: AC-3, AC-6
- **Test Requirements**:
  - `rule` TR-11.1: `/projects` returns 200; an unpublished project does not appear; `/projects/[slug]` for a published project returns 200.
  - `rule` TR-11.2: Category filter and search narrow results client-side.

## Task 12: Media Studio page
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 6, Task 2
- **Description**:
  - `src/app/media/page.tsx`: photography masonry gallery with full-screen lightbox, category filters; video gallery with cinematic thumbnails + player; activity stories; cinematic background video section.
  - `src/app/api/media/route.ts` (GET public list grouped by type/category).
  - All media from `media`/`media_collections`.
- **Acceptance Criteria Addressed**: AC-3, AC-9
- **Test Requirements**:
  - `rule` TR-12.1: `/media` returns 200; lightbox opens on image click; videos have controls and are muted by default.
- **Notes**: Lazy-load media; clearly mark placeholders.

## Task 13: Achievements & Awards page
- **Status**: `pending`
- **Priority**: medium
- **Depends On**: Task 6, Task 2
- **Description**:
  - `src/app/achievements/page.tsx`: premium showcase with gold accents, achievement timeline; seeded District Volleyball Cup.
  - `src/app/api/achievements/route.ts` (GET public).
- **Acceptance Criteria Addressed**: AC-3
- **Test Requirements**:
  - `rule` TR-13.1: `/achievements` returns 200 and shows the District Volleyball Cup achievement.

## Task 14: Certificates page
- **Status**: `pending`
- **Priority**: medium
- **Depends On**: Task 6, Task 2
- **Description**:
  - `src/app/certificates/page.tsx`: certificate gallery with filtering, search, document viewer modal, download button.
  - Empty state when no certificates.
  - `src/app/api/certificates/route.ts` (GET public).
- **Acceptance Criteria Addressed**: AC-3
- **Test Requirements**:
  - `rule` TR-14.1: `/certificates` returns 200; with no seed certificates, shows the empty state.

## Task 15: Skills & Interests page
- **Status**: `pending`
- **Priority**: low
- **Depends On**: Task 6, Task 2
- **Description**:
  - `src/app/skills/page.tsx`: skills (leadership, communication, photography, videography, graphic design), languages (English Advanced, Kinyarwanda Fluent), interests.
  - No proficiency percentages.
- **Acceptance Criteria Addressed**: AC-3
- **Test Requirements**:
  - `rule` TR-15.1: `/skills` returns 200 and lists seeded skills, languages, interests without percentage ratings.

## Task 16: Contact page & contact API
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 6, Task 2
- **Description**:
  - `src/app/contact/page.tsx`: contact intro, info cards (email, WhatsApp +25079606362, Kirehe District), form (name, email, subject, message) with validation, loading, success/error states, honeypot spam protection.
  - `src/lib/mail.ts`: Nodemailer transporter from SMTP env; send contact notification.
  - `src/app/api/contact/route.ts` (POST): validate, insert `contact_messages`, send email via Resend, rate-limit.
- **Acceptance Criteria Addressed**: AC-3, AC-5, AC-10
- **Test Requirements**:
  - `rule` TR-16.1: Valid form POST inserts a `contact_messages` row and returns 200; invalid input returns 400.
  - `rule` TR-16.2: WhatsApp link uses `https://wa.me/25079606362`.
- **Notes**: Never return SMTP creds to client.

## Task 17: CV page & PDF generation
- **Status**: `pending`
- **Priority**: medium
- **Depends On**: Task 6, Task 2
- **Description**:
  - `src/app/cv/page.tsx`: beautifully designed CV compiling profile, education, experience, skills, languages, awards from DB.
  - `src/app/api/cv/pdf/route.ts`: generate PDF with `pdfkit` from DB data; downloadable.
  - `src/app/api/cv/route.ts` (GET JSON for page).
- **Acceptance Criteria Addressed**: AC-3, AC-11
- **Test Requirements**:
  - `rule` TR-17.1: `/cv` returns 200; GET `/api/cv/pdf` returns `application/pdf` with >0 bytes.

## Task 18: Admin login page
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 3
- **Description**:
  - `src/app/admin/login/page.tsx`: login form with email/password, error states, CSRF token, rate-limit messaging.
  - Calls `/api/auth/login`.
- **Acceptance Criteria Addressed**: AC-4
- **Test Requirements**:
  - `rule` TR-18.1: `/admin/login` renders form; successful login redirects to `/admin`.

## Task 19: Admin layout & dashboard overview
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 18
- **Description**:
  - `src/app/admin/layout.tsx`: sidebar nav, top bar with logout, protected (server `requireAdmin()`).
  - `src/app/admin/page.tsx`: overview — welcome, profile completion %, counts (projects/published/media/certs/achievements/messages), recent activity, quick actions. Charts via Recharts only with real data.
  - `src/app/api/admin/stats/route.ts` (GET admin-only).
- **Acceptance Criteria Addressed**: AC-4
- **Test Requirements**:
  - `rule` TR-19.1: Authenticated `/admin` returns 200 with stats; unauthenticated redirects to login.

## Task 20: Admin — Profile editor
- **Status**: `pending`
- **Priority**: medium
- **Depends On**: Task 19
- **Description**:
  - `src/app/admin/profile/page.tsx`: form editing all profile fields; photo upload via Cloudinary; live preview.
  - `src/app/api/admin/profile/route.ts` (GET/PUT admin-only).
- **Acceptance Criteria Addressed**: AC-4
- **Test Requirements**:
  - `rule` TR-20.1: PUT updates `profiles` row; change reflects on `/about`.

## Task 21: Admin — Hero & Homepage editor
- **Status**: `pending`
- **Priority**: medium
- **Depends On**: Task 19
- **Description**:
  - `src/app/admin/hero/page.tsx`: edit headline, supporting text, bg photo/video, profile photo, CTAs, featured projects/achievements selection.
  - `src/app/api/admin/hero/route.ts` (GET/PUT).
- **Acceptance Criteria Addressed**: AC-4
- **Test Requirements**:
  - `rule` TR-21.1: PUT updates `hero_settings`; change reflects on `/`.

## Task 22: Admin — Education CRUD
- **Status**: `pending`
- **Priority**: medium
- **Depends On**: Task 19
- **Description**:
  - `src/app/admin/education/page.tsx` + `[id]/page.tsx`: list, create, edit, delete education records.
  - `src/app/api/admin/education/route.ts` (POST) + `[id]/route.ts` (PUT/DELETE).
- **Acceptance Criteria Addressed**: AC-4
- **Test Requirements**:
  - `rule` TR-22.1: Create/edit/delete persist in `education` table and reflect on `/journey`.

## Task 23: Admin — Experience CRUD
- **Status**: `pending`
- **Priority**: medium
- **Depends On**: Task 19
- **Description**:
  - `src/app/admin/experiences/page.tsx` + `[id]/page.tsx`: full CRUD for experiences (org, position, location, dates, description, responsibilities, achievements, images, videos, featured).
  - `src/app/api/admin/experiences/route.ts` + `[id]/route.ts`.
- **Acceptance Criteria Addressed**: AC-4
- **Test Requirements**:
  - `rule` TR-23.1: CRUD persists and reflects on `/leadership`.

## Task 24: Admin — Projects CRUD
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 19, Task 4
- **Description**:
  - `src/app/admin/projects/page.tsx` + `[id]/page.tsx`: full CRUD incl. cover image, multiple images, videos, objectives, outcomes, documents, links, team, status (draft/published/archived), featured, reorder.
  - `src/app/api/admin/projects/route.ts` + `[id]/route.ts`; media upload handled via Cloudinary helper.
- **Acceptance Criteria Addressed**: AC-4, AC-6, AC-7
- **Test Requirements**:
  - `rule` TR-24.1: Creating a project with media stores Cloudinary URLs in `project_media`; publishing makes it visible on `/projects`.

## Task 25: Admin — Media Studio
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 19, Task 4
- **Description**:
  - `src/app/admin/media/page.tsx`: upload photos/videos/thumbnails with progress, create albums/galleries, captions, descriptions, categorize, assign to projects/activities, feature, reorder, replace, delete safely.
  - `src/app/api/admin/media/route.ts` (POST upload, GET list) + `[id]/route.ts` (PATCH/DELETE).
  - File validation (type/size), clear errors.
- **Acceptance Criteria Addressed**: AC-4, AC-7
- **Test Requirements**:
  - `rule` TR-25.1: Upload stores file in Cloudinary and row in `media`; delete removes DB row and Cloudinary asset.

## Task 26: Admin — Certificates CRUD
- **Status**: `pending`
- **Priority**: medium
- **Depends On**: Task 19, Task 4
- **Description**:
  - `src/app/admin/certificates/page.tsx` + `[id]/page.tsx`: upload certificate image + PDF, edit details, replace files, verification link, publish/hide.
  - `src/app/api/admin/certificates/route.ts` + `[id]/route.ts`.
- **Acceptance Criteria Addressed**: AC-4
- **Test Requirements**:
  - `rule` TR-26.1: Create/edit/delete persist; published certs appear on `/certificates`.

## Task 27: Admin — Achievements CRUD
- **Status**: `pending`
- **Priority**: medium
- **Depends On**: Task 19, Task 4
- **Description**:
  - `src/app/admin/achievements/page.tsx` + `[id]/page.tsx`: CRUD achievements (title, category, org, date, description, photo, documents).
  - `src/app/api/admin/achievements/route.ts` + `[id]/route.ts`.
- **Acceptance Criteria Addressed**: AC-4
- **Test Requirements**:
  - `rule` TR-27.1: New achievement appears on `/achievements` after publish.

## Task 28: Admin — Contact messages inbox
- **Status**: `pending`
- **Priority**: medium
- **Depends On**: Task 19
- **Description**:
  - `src/app/admin/messages/page.tsx`: inbox list, view message, mark read, delete, mailto reply link.
  - `src/app/api/admin/messages/route.ts` (GET) + `[id]/route.ts` (PATCH mark-read, DELETE).
- **Acceptance Criteria Addressed**: AC-4
- **Test Requirements**:
  - `rule` TR-28.1: Submitted contact message appears in admin inbox; mark-read updates the row.

## Task 29: Admin — CV generator & settings
- **Status**: `pending`
- **Priority**: low
- **Depends On**: Task 19
- **Description**:
  - `src/app/admin/cv/page.tsx`: preview CV, regenerate PDF button, optional CV-specific intro text.
  - Reuses `/api/cv/pdf` generation from DB data.
- **Acceptance Criteria Addressed**: AC-11
- **Test Requirements**:
  - `rule` TR-29.1: Regenerate button triggers PDF generation and the downloaded file reflects latest DB content.

## Task 30: Final build, lint & verification
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 1–Task 29
- **Description**:
  - Run `npm run build` and `npm run lint`; fix all errors.
  - Run the seed; verify all public routes and admin flow.
  - Grep client bundles for secret leakage.
- **Acceptance Criteria Addressed**: AC-1, AC-10
- **Test Requirements**:
  - `rule` TR-30.1: `npm run build` exits 0; `npm run lint` exits 0.
  - `rule` TR-30.2: Client bundle grep for `DATABASE_URL`, `AUTH_SECRET`, `SMTP_PASSWORD`, `CLOUDINARY_API_SECRET`, `npg_` returns no matches.
- **Notes**: This is the gate before independent review.
