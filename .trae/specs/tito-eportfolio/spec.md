# MUGISHA TITO — Premium Personal ePortfolio Platform — Product Requirements Document

## Overview
- **Summary**: A complete, multi-page personal ePortfolio platform for MUGISHA Tito (Rwandan student, leader, athlete, media enthusiast, community contributor) with a public-facing cinematic website and a secure administrative content management dashboard.
- **Purpose**: Communicate Tito's personality, leadership, ambition, creativity, discipline, achievements, and potential through a premium, memorable, immersive digital identity; allow an authorized administrator to manage all content without editing source code.
- **Target Users**:
  - Visitors: recruiters, mentors, educational institutions, community members, peers, and anyone discovering Tito.
  - Administrator: Tito and authorized delegates who manage content via the dashboard.

## Goals
- Build a visually striking, editorially designed, fully responsive multi-page website that does not look like a generic template or CV site.
- Provide 11 public pages covering biography, education journey, leadership, projects, media gallery, achievements, certificates, skills, contact, and CV.
- Provide a secure, genuine CMS dashboard (not decorative) with full CRUD over profile, hero, education, experience, projects, media, certificates, achievements, contact messages, and CV.
- Persist all content in Neon PostgreSQL via the existing `pg` connection; store media on Cloudinary.
- Send contact-form emails via Nodemailer over Resend SMTP and save messages to the database.
- Implement secure authentication (password hashing, sessions, protected routes, rate limiting, CSRF) with a safe initial admin setup.
- Make the platform expandable for future content additions.

## Non-Goals
- Public self-registration of administrators.
- A blogging/comments system or user accounts for visitors.
- E-commerce, payments, or subscriptions.
- Inventing achievements, statistics, certificates, photographs, or personal history — use clearly identified placeholders until real media/data is uploaded.
- Replacing the existing database, framework, or email service.

## Background & Context
- Repository is a fresh Next.js 16.5.1 project (App Router, React 19, TypeScript, Tailwind CSS v4 via `@tailwindcss/turbopack`) with only the default `page.tsx`.
- Existing dependencies: `pg` (Neon PostgreSQL), `nodemailer` (email). No `lucide-react`, `framer-motion`, `recharts`, `bcrypt`, `cloudinary` yet — these will be added.
- `.env.local` provides: `DATABASE_URL`, `AUTH_SECRET`, `SUPER_ADMIN_NAME/EMAIL/PASSWORD_HASH` (currently plaintext `tito`, must be hashed on first setup), Cloudinary credentials, Resend SMTP credentials.
- Next.js 16 breaking change: `middleware.ts` is deprecated; use `proxy.ts` for request-level logic.
- Color palette mandated: white `#FFFFFF`, primary dark `#101010`, secondary dark `#191919`, light bg `#F5F5F2`, emerald `#176B50`, deep emerald `#0C3529`, warm gold `#C5A46D`, grey `#777777`, borders `#E6E6E2`.
- Typography: Space Grotesk/Manrope for headings, Inter/DM Sans for body, Playfair Display for editorial accents.

## Functional Requirements

### FR-A: Public Website — Navigation & Shell
- FR-A1: A responsive top navigation with wordmark "MUGISHA TITO", links HOME | ABOUT | JOURNEY | LEADERSHIP | PROJECTS | MEDIA | ACHIEVEMENTS | CONTACT, and a prominent CV download button.
- FR-A2: A mobile menu with smooth open/close animation.
- FR-A3: Shared layout includes footer with contact essentials and social links only where real URLs exist.

### FR-B: Home (Cinematic Hero)
- FR-B1: Full-screen hero with large typography "MUGISHA TITO", headline "Driven by Purpose. Defined by Action.", supporting intro, and CTA buttons (Explore My Journey, Discover My Work, Download My CV).
- FR-B2: Scroll indicator; optional muted background video/image with poster fallback and reduced-motion support.
- FR-B3: Highlights section for Leadership, Volleyball, Community service, Media/creativity, Environmental conservation (no fake stats).
- FR-B4: Featured projects/photographs section pulling from database.

### FR-C: About
- FR-C1: Personal introduction, background/hometown, values, education/ambitions, interests, skills/strengths, philosophy, future aspirations.
- FR-C2: Editorial layout combining portrait, quotes, and interactive content; all content editable from dashboard.

### FR-D: Education & Journey
- FR-D1: Timeline showing Liquidnet Family High School @ Agahozo-Shalom Youth Village (Rwamagana), A-Level MEG, expected graduation July 2027.
- FR-D2: Animated timeline with progress indicators; all fields editable.

### FR-E: Leadership & Experience
- FR-E1: Four verified experiences: ASYV Media House (Secretary), Kirehe Volleyball Academy (Disciplinary Committee), Nature Watch Club (Active Member), ASYV Volleyball Team (Team Captain).
- FR-E2: Display ASYV Media House membership growth 75 → 87+ as a visual comparison.
- FR-E3: Editorial image-text compositions, timelines, highlights, expandable details.

### FR-F: Projects
- FR-F1: Project list with category filter, search, featured flag, sorting; categories: Technology, Community, Leadership, Media, Environmental, Sports, Personal.
- FR-F2: Each project has title, short/full description, category, cover, multiple photos, videos, objectives, activities, outcomes, dates, team, links, documents, status.
- FR-F3: Individual project detail page at `/projects/[slug]`.
- FR-F4: Admin can add/edit/delete/publish/unpublish/feature projects (draft/published/archived states).

### FR-G: Media Studio
- FR-G1: Photography gallery — masonry/asymmetric grid, full-screen viewer, captions, category filters, collections, smooth hover/transitions.
- FR-G2: Video gallery — large feature section, cinematic thumbnails, play/pause, full-screen player, descriptions, categories.
- FR-G3: Activity stories organized by activity/project/event/date/category.
- FR-G4: Cinematic background video section (muted autoplay, poster, fallback, reduced-motion).
- FR-G5: Media managed via dashboard; files stored on Cloudinary, metadata in Neon.

### FR-H: Achievements & Awards
- FR-H1: Showcase the verified District Volleyball Cup win with title, category, organization, date, description, photo, documents.
- FR-H2: Premium layout with subtle gold details and achievement timeline; admin can add more.

### FR-I: Certificates
- FR-I1: Certificate records with name, institution, dates, description, image, PDF, verification link, category.
- FR-I2: Document viewer + download; filtering and search; empty state until uploaded.
- FR-I3: Admin CRUD for certificates.

### FR-J: Skills & Interests
- FR-J1: Skills (Leadership/teamwork, Communication, Photography, Videography, Graphic design), Languages (English Advanced, Kinyarwanda Fluent), Interests (Community service, Youth leadership, Volleyball, Environmental conservation).
- FR-J2: No fabricated proficiency percentages.

### FR-K: Contact
- FR-K1: Display email mugishatito44@gmail.com, WhatsApp 079606362 (international format after confirmation), location Kirehe District, Rwanda.
- FR-K2: Functional contact form (name, email, subject, message) with validation, loading/success/error states, spam protection.
- FR-K3: Messages saved to Neon and sent via Resend SMTP through Nodemailer; no credentials exposed to browser.

### FR-L: CV / Resume
- FR-L1: Beautiful CV page compiling profile, education, experience, extracurriculars, skills, languages, awards from database.
- FR-L2: Downloadable PDF generated from the same database content.

### FR-M: Admin Authentication
- FR-M1: Secure login at `/admin/login`; password hashing (bcrypt); session via signed HTTP-only cookie; protected `/admin/*` routes (server-side authorization).
- FR-M2: Logout; password reset; login rate limiting; CSRF protection on state-changing forms; secure cookie settings.
- FR-M3: Safe initial admin setup: on first run, seed the super admin from env, hashing the password if it is not already a bcrypt hash. No public registration.

### FR-N: Admin Dashboard
- FR-N1: Overview with welcome, profile completion, counts (projects, published, media, certificates, achievements, messages), recent activity, quick actions; charts only with real data.
- FR-N2: Profile editor (name, headline, photo, bio, location, email, WhatsApp, intro, interests, skills, languages, philosophy, ambitions) with preview.
- FR-N3: Hero/homepage editor (headline, supporting text, bg photo/video, profile photo, CTAs, featured content/sections, featured projects, selected achievements).
- FR-N4: Education CRUD.
- FR-N5: Experience CRUD (org, position, location, dates, description, responsibilities, achievements, images, videos, featured).
- FR-N6: Project management CRUD with media uploads, documents, links, reordering, draft/published/archived.
- FR-N7: Media management studio (upload photos/videos/thumbnails, albums, galleries, captions, descriptions, categorize, assign to projects/activities, feature, reorder, replace, delete safely; upload progress, previews, validation).
- FR-N8: Certificates management.
- FR-N9: Achievements management.
- FR-N10: Contact messages inbox (view, mark read, reply link, delete).
- FR-N11: CV generation settings + regenerate.

### FR-O: Data & Media
- FR-O1: PostgreSQL schema for all content entities with proper relationships and timestamps.
- FR-O2: Cloudinary upload helper; store secure URLs + metadata in Neon, never binary blobs for large media.
- FR-O3: Seed script for initial admin + optional seed content (verified facts only; placeholders clearly marked).

## Non-Functional Requirements
- NFR-1: Fully responsive (mobile, tablet, desktop) with no horizontal overflow.
- NFR-2: Accessibility: semantic HTML, keyboard-navigable, reduced-motion support, alt text on meaningful images.
- NFR-3: Performance: lazy-load media, optimize images, code-split, no layout shift.
- NFR-4: Security: no secrets in client bundles; parameterized SQL; CSRF; rate limiting; secure cookies; input validation.
- NFR-5: Design quality: editorial cinematic aesthetic, specified palette/typography, varied compositions, smooth animations, no generic card grids everywhere.
- NFR-6: TypeScript strict mode; clean lint; production build passes.
- NFR-7: All dynamic data fetched from database; admin changes reflect on public site (revalidation).

## Constraints
- **Technical**: Next.js 16 App Router, React 19, TypeScript, Tailwind v4, `pg`, Nodemailer, Neon PostgreSQL, Cloudinary, Resend. Use `proxy.ts` (not middleware). Keep existing working config.
- **Business**: Do not invent achievements/stats/media; use clearly marked placeholders. Preserve original facts and dates.
- **Dependencies**: Must install `lucide-react`, `framer-motion`, `recharts`, `bcryptjs`, `cloudinary`. PDF generation for CV (use a server-side approach, e.g. `pdfkit` or HTML-to-PDF via a lightweight lib; pick one that works in Node).

## Assumptions
- The provided `.env.local` credentials are valid and the Neon database is reachable.
- `SUPER_ADMIN_PASSWORD_HASH="tito"` is a plaintext placeholder that must be bcrypt-hashed during first-time setup.
- Cloudinary and Resend credentials are present and functional.
- No pre-existing database tables exist; schema will be created via a setup/migration script.

## Acceptance Criteria

### AC-1: Project builds and lints
- **Type**: `rule`
- **Given**: The implemented codebase is present
- **When**: `npm run build` and `npm run lint` are executed
- **Then**: Both commands complete successfully (exit code 0) with no TypeScript or lint errors
- **Pass Condition**: build exits 0; lint exits 0
- **Evidence**: terminal output of build and lint

### AC-2: Database schema and seed
- **Type**: `rule`
- **Given**: Neon connection is available
- **When**: The database setup script runs
- **Then**: All required tables are created and the super admin record exists with a bcrypt-hashed password
- **Pass Condition**: tables exist; admin row present; password is a bcrypt hash (not plaintext)
- **Evidence**: SQL query results or script output

### AC-3: Public pages render
- **Type**: `rule`
- **Given**: Dev server running
- **When**: Visiting `/`, `/about`, `/journey`, `/leadership`, `/projects`, `/projects/[slug]`, `/media`, `/achievements`, `/certificates`, `/skills`, `/contact`, `/cv`
- **Then**: Each page renders HTTP 200 with meaningful content and no runtime errors
- **Pass Condition**: all listed routes return 200 and contain page-specific headings
- **Evidence**: browser/HTTP check per route

### AC-4: Admin authentication flow
- **Type**: `rule`
- **Given**: An admin account exists
- **When**: A user logs in with correct credentials at `/admin/login`
- **Then**: A session cookie is set and the user is redirected to `/admin`; visiting `/admin` without a session redirects to `/admin/login`; logout clears the session
- **Pass Condition**: login sets cookie; protected route redirects when unauthenticated; logout removes session
- **Evidence**: browser navigation and cookie inspection

### AC-5: Contact form delivers and persists
- **Type**: `rule`
- **Given**: SMTP configured
- **When**: A visitor submits the contact form with valid data
- **Then**: A new `contact_messages` row is inserted and an email is sent via Resend; invalid submissions show validation errors
- **Pass Condition**: message row exists; email send returns success; validation blocks bad input
- **Evidence**: DB row + email log

### AC-6: Project CRUD end-to-end
- **Type**: `rule`
- **Given**: Admin is authenticated
- **When**: Admin creates, edits, publishes, features, unpublishes, and deletes a project
- **Then**: State changes persist and are reflected on the public projects list and detail page (published only)
- **Pass Condition**: CRUD operations persist; public visibility respects published state
- **Evidence**: DB queries + public page checks

### AC-7: Media upload to Cloudinary
- **Type**: `rule`
- **Given**: Cloudinary credentials present and admin authenticated
- **When**: Admin uploads an image through the media studio
- **Then**: The file is uploaded to Cloudinary and a row with its secure URL is stored in Neon; a fake/successful upload is never reported when credentials fail
- **Pass Condition**: Cloudinary URL stored; no false success on failure
- **Evidence**: DB row with cloudinary URL; upload error surfaces when credentials invalid

### AC-8: Visual identity and responsiveness
- **Type**: `rubric`
- **Dimension**: Editorial cinematic design fidelity to the specified palette, typography, and layout variety across viewports
- **Scale**: 1-5
- **Anchors**: 1 = generic template look, palette/typography ignored, layout breaks on mobile; 3 = acceptable but repetitive card grids, minor mobile issues; 5 = distinctive editorial cinematic aesthetic, palette & typography applied consistently, varied compositions, fully responsive
- **Pass Threshold**: >= 4
- **Evidence**: visual review across desktop and mobile widths

### AC-9: Accessibility and motion safety
- **Type**: `rule`
- **Given**: The site is rendered
- **When**: Inspected with keyboard and `prefers-reduced-motion` enabled
- **Then**: Interactive elements are keyboard reachable; autoplay videos are muted and respect reduced-motion; meaningful images have alt text
- **Pass Condition**: no keyboard traps; reduced-motion disables non-essential animation; alt text present
- **Evidence**: keyboard navigation check + reduced-motion behavior

### AC-10: Security — no secret leakage
- **Type**: `rule`
- **Given**: Production build
- **When**: Client bundles are inspected
- **Then**: No database URL, API keys, SMTP password, or auth secret appear in client-side JavaScript
- **Pass Condition**: grep of `.next` client output for secret substrings returns nothing
- **Evidence**: search result

### AC-11: CV generation
- **Type**: `rule`
- **Given**: Profile data exists in the database
- **When**: The CV page is viewed and the download button is clicked
- **Then**: The CV page renders compiled data; a PDF is generated and downloaded containing the same information
- **Pass Condition**: CV page renders; PDF download returns a valid PDF file
- **Evidence**: page render + downloaded file is a valid PDF

## Open Questions
- [ ] WhatsApp number: confirm international format. 079606362 in Rwanda converts to +250 796 063 62 — assumed correct unless user says otherwise.
- [ ] PDF generation library choice: will use `pdfkit` (server-side, no headless browser dependency) unless a different library is preferred.
- [ ] Whether additional administrators (beyond super admin) should be manageable from the dashboard — assumed out of scope for v1, only super admin.
