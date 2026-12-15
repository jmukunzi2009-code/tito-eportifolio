import fs from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { pool } from "@/lib/db";

/**
 * Load .env.local manually (tsx does not auto-load .env.local in all setups).
 */
function loadEnv() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const idx = line.indexOf("=");
    if (idx < 0) continue;
    const key = line.slice(0, idx).trim();
    let val = line.slice(idx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (key && !key.startsWith("#") && process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}
loadEnv();

/**
 * Seed script: creates schema (idempotent) and seeds verified content.
 * Run with: npm run seed
 */
async function main() {
  console.log("[seed] Connecting to database...");

  // 1. Run schema
  const schemaPath = path.join(process.cwd(), "src", "lib", "db", "schema.sql");
  const schema = fs.readFileSync(schemaPath, "utf8");
  await pool.query(schema);
  console.log("[seed] Schema applied.");

  // 2. Super admin
  const adminEmail = process.env.SUPER_ADMIN_EMAIL ?? "tito@gmail.com";
  const adminName = process.env.SUPER_ADMIN_NAME ?? "Mugisha Tito";
  // Credentials are supplied through the environment. Never a hardcoded literal.
  const adminSecret =
    process.env.SUPER_ADMIN_PASSWORD_HASH ?? process.env.SUPER_ADMIN_PASSWORD ?? "";

  const existingAdmin = await pool.query("SELECT id FROM admins WHERE email = $1", [
    adminEmail,
  ]);
  const adminExists = (existingAdmin.rowCount ?? 0) > 0;

  if (!adminSecret) {
    if (adminExists) {
      console.log(
        `[seed] Super admin exists; no SUPER_ADMIN_PASSWORD(_HASH) provided, password left unchanged.`
      );
    } else {
      // Generate a one-time password and reveal it once, locally.
      const generated = randomBytes(12).toString("base64url");
      await pool.query(
        "INSERT INTO admins (name, email, password_hash, is_super) VALUES ($1, $2, $3, TRUE)",
        [adminName, adminEmail, await bcrypt.hash(generated, 12)]
      );
      console.log(`[seed] Super admin created: ${adminEmail}`);
      console.log(`[seed] Generated one-time password: ${generated}`);
      console.log(`[seed] Store it securely and change it after first sign-in.`);
    }
  } else {
    // If the value is not already a bcrypt hash, hash it.
    const passwordHash = adminSecret.startsWith("$2")
      ? adminSecret
      : await bcrypt.hash(adminSecret, 12);

    if (!adminExists) {
      await pool.query(
        "INSERT INTO admins (name, email, password_hash, is_super) VALUES ($1, $2, $3, TRUE)",
        [adminName, adminEmail, passwordHash]
      );
      console.log(`[seed] Super admin created: ${adminEmail}`);
    } else {
      await pool.query("UPDATE admins SET password_hash = $1 WHERE email = $2", [
        passwordHash,
        adminEmail,
      ]);
      console.log(`[seed] Super admin password updated: ${adminEmail}`);
    }
  }

  // 3. Profile (single row)
  await pool.query(
    `INSERT INTO profiles (id, full_name, headline, bio, personal_intro, background, hometown, location, email, whatsapp, values, philosophy, future_ambitions, interests)
     VALUES (1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
     ON CONFLICT (id) DO UPDATE SET
       full_name = EXCLUDED.full_name,
       headline = EXCLUDED.headline,
       bio = EXCLUDED.bio,
       personal_intro = EXCLUDED.personal_intro,
       background = EXCLUDED.background,
       hometown = EXCLUDED.hometown,
       location = EXCLUDED.location,
       email = EXCLUDED.email,
       whatsapp = EXCLUDED.whatsapp,
       values = EXCLUDED.values,
       philosophy = EXCLUDED.philosophy,
       future_ambitions = EXCLUDED.future_ambitions,
       interests = EXCLUDED.interests`,
    [
      "MUGISHA Tito",
      "Student · Leader · Athlete · Creative Enthusiast",
      "A young Rwandan student, leader and creative enthusiast committed to growth, teamwork, community impact and meaningful opportunities.",
      "My journey is shaped by curiosity, discipline, teamwork and a desire to keep learning. Through leadership, sports, creative media and community engagement, I continue to discover ways to grow and contribute.",
      "Raised in Rwanda, my background is rooted in community, discipline and a strong drive to learn and lead.",
      "Kirehe District, Rwanda",
      "Kirehe District, Rwanda",
      "mugishatito44@gmail.com",
      "+250 796 063 62",
      JSON.stringify([
        "Discipline",
        "Teamwork",
        "Curiosity",
        "Integrity",
        "Community",
        "Growth",
      ]),
      "Driven by purpose and defined by action — I believe meaningful change comes through consistent effort, collaboration and a commitment to serve others.",
      "To pursue higher education, grow as a leader and creator, and contribute to my community through technology, media and sports.",
      JSON.stringify([
        "Community service",
        "Youth leadership",
        "Volleyball",
        "Environmental conservation",
        "Photography",
        "Videography",
      ]),
    ]
  );
  console.log("[seed] Profile seeded.");

  // 4. Hero settings
  await pool.query(
    `INSERT INTO hero_settings (id, headline, supporting_text, cta_buttons, highlights)
     VALUES (1, $1, $2, $3, $4)
     ON CONFLICT (id) DO UPDATE SET
       headline = EXCLUDED.headline,
       supporting_text = EXCLUDED.supporting_text,
       cta_buttons = EXCLUDED.cta_buttons,
       highlights = EXCLUDED.highlights`,
    [
      "Driven by Purpose. Defined by Action.",
      "A young Rwandan student, leader and creative enthusiast committed to growth, teamwork, community impact and meaningful opportunities.",
      JSON.stringify([
        { label: "Explore My Journey", href: "/journey" },
        { label: "Discover My Work", href: "/projects" },
        { label: "Download My CV", href: "/cv" },
      ]),
      JSON.stringify([
        { title: "Leadership", description: "Serving teams and clubs with responsibility." },
        { title: "Volleyball", description: "Team captain and competitive athlete." },
        { title: "Community Service", description: "Giving back through engagement." },
        { title: "Media & Creativity", description: "Photography, videography and storytelling." },
        { title: "Environmental Conservation", description: "Protecting nature for the future." },
      ]),
    ]
  );
  console.log("[seed] Hero settings seeded.");

  // 5. Skills, Languages, Interests
  const skillRows: [string, string, string, number][] = [
    ["Leadership and teamwork", "skill", "", 1],
    ["Communication", "skill", "", 2],
    ["Photography", "skill", "", 3],
    ["Videography", "skill", "", 4],
    ["Graphic design", "skill", "", 5],
    ["English", "language", "Advanced", 1],
    ["Kinyarwanda", "language", "Fluent", 2],
  ];
  // Clear and re-seed skills (simple idempotency)
  await pool.query("DELETE FROM skills");
  for (const [name, category, level, order] of skillRows) {
    await pool.query(
      "INSERT INTO skills (name, category, level, sort_order) VALUES ($1, $2, $3, $4)",
      [name, category, level, order]
    );
  }
  console.log("[seed] Skills & languages seeded.");

  // 6. Education
  await pool.query("DELETE FROM education");
  await pool.query(
    `INSERT INTO education (institution, location, qualification, subject_combination, start_date, end_date, description, status, sort_order)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [
      "Liquidnet Family High School @ Agahozo-Shalom Youth Village",
      "Rwamagana, Rwanda",
      "Advanced Level (A-Level)",
      "MEG",
      null,
      "2027-07-01",
      "Currently pursuing A-Level studies with a focus on Mathematics, Economics and Geography (MEG). Expected graduation: July 2027.",
      "expected",
      1,
    ]
  );
  console.log("[seed] Education seeded.");

  // 7. Experiences — verified facts
  await pool.query("DELETE FROM experiences");
  const experiences = [
    {
      organization: "ASYV Media House",
      position: "Secretary",
      location: "Rwamagana, Rwanda",
      start_date: "2024-10-01",
      end_date: "2025-10-01",
      is_current: false,
      description:
        "Supported the media club through effective weekly communication, attendance tracking and coordination of extra classes for incoming students.",
      responsibilities: JSON.stringify([
        "Maintained weekly communication and attendance tracking for the media club.",
        "Coordinated weekly extra classes for incoming students to strengthen teamwork and club growth.",
        "Assigned mentors to new members to support onboarding and participation.",
      ]),
      achievements: JSON.stringify([
        "Increased club membership from 75 to more than 87 members.",
      ]),
      images: JSON.stringify([]),
      videos: JSON.stringify([]),
      featured: true,
      membership_before: 75,
      membership_after: 87,
      sort_order: 1,
    },
    {
      organization: "Kirehe Volleyball Academy",
      position: "Disciplinary Committee Member",
      location: "Kirehe, Rwanda",
      start_date: "2023-06-01",
      end_date: "2024-08-01",
      is_current: false,
      description:
        "Participated in inter-district competitions and supported discipline, collaboration and team organization.",
      responsibilities: JSON.stringify([
        "Participated in inter-district competitions involving more than seven teams.",
        "Monitored monthly player attendance.",
        "Supported discipline, collaboration and team organization.",
      ]),
      achievements: JSON.stringify([
        "Developed communication and time-management skills through regular training and matches.",
      ]),
      images: JSON.stringify([]),
      videos: JSON.stringify([]),
      featured: false,
      membership_before: null,
      membership_after: null,
      sort_order: 2,
    },
    {
      organization: "Nature Watch Club",
      position: "Active Member",
      location: "Rwamagana, Rwanda",
      start_date: "2025-10-01",
      end_date: null,
      is_current: true,
      description:
        "Promoting environmental conservation and awareness of aquatic life sustainability through hands-on activities.",
      responsibilities: JSON.stringify([
        "Participated in termly tree-planting activities with more than 40 students.",
        "Organized weekly water-body preservation activities.",
        "Promoted environmental conservation and awareness of aquatic life sustainability.",
      ]),
      achievements: JSON.stringify([]),
      images: JSON.stringify([]),
      videos: JSON.stringify([]),
      featured: false,
      membership_before: null,
      membership_after: null,
      sort_order: 3,
    },
    {
      organization: "ASYV Volleyball Team",
      position: "Team Captain",
      location: "Rwamagana, Rwanda",
      start_date: "2025-06-01",
      end_date: null,
      is_current: true,
      description:
        "Leading the ASYV volleyball team through training, mentorship and competitive matches.",
      responsibilities: JSON.stringify([
        "Organized weekly training involving more than 30 team members.",
        "Mentored more than 13 new players on team values, discipline and performance.",
        "Demonstrated leadership and decision-making during practices and matches.",
      ]),
      achievements: JSON.stringify([
        "Led the team to win the District Volleyball Cup.",
      ]),
      images: JSON.stringify([]),
      videos: JSON.stringify([]),
      featured: true,
      membership_before: null,
      membership_after: null,
      sort_order: 4,
    },
  ];
  for (const e of experiences) {
    await pool.query(
      `INSERT INTO experiences
        (organization, position, location, start_date, end_date, is_current, description, responsibilities, achievements, images, videos, featured, membership_before, membership_after, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
      [
        e.organization,
        e.position,
        e.location,
        e.start_date,
        e.end_date,
        e.is_current,
        e.description,
        e.responsibilities,
        e.achievements,
        e.images,
        e.videos,
        e.featured,
        e.membership_before,
        e.membership_after,
        e.sort_order,
      ]
    );
  }
  console.log("[seed] Experiences seeded (4 records).");

  // 8. Achievements
  await pool.query("DELETE FROM achievements");
  await pool.query(
    `INSERT INTO achievements (title, category, organization, date, description, sort_order)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [
      "District Volleyball Cup Winner",
      "Sports",
      "ASYV Volleyball Team",
      null,
      "Led the ASYV Volleyball Team as Team Captain to win the District Volleyball Cup.",
      1,
    ]
  );
  console.log("[seed] Achievements seeded.");

  // 9. Default site settings (never overwrite existing admin edits)
  const defaultSettings: Array<[string, Record<string, unknown>]> = [
    [
      "appearance",
      {
        logo_text: "MUGISHA TITO",
        logo_url: null,
        favicon_url: null,
        primary_color: "#176B50",
        accent_color: "#C5A46D",
        heading_font: "display",
        footer_tagline:
          "Driven by purpose, defined by action — a student, leader, athlete and creative enthusiast from Rwanda.",
        footer_quote: "Every experience is a step forward. Every opportunity is a chance to make an impact.",
        footer_note: "Designed & built as a personal ePortfolio platform.",
      },
    ],
    [
      "seo",
      {
        default_title: "Mugisha Tito — Student · Leader · Athlete · Creative",
        title_template: "%s · Mugisha Tito",
        meta_description:
          "The personal ePortfolio of Mugisha Tito — a young Rwandan student, leader, athlete and creative enthusiast committed to growth, teamwork and community impact.",
        social_description:
          "A young Rwandan student, leader and creative enthusiast committed to growth, teamwork, community impact and meaningful opportunities.",
        og_image_url: null,
        canonical_base_url: "",
        indexable: true,
      },
    ],
    [
      "maintenance",
      {
        enabled: false,
        message:
          "This site is briefly under maintenance. Please check back soon.",
      },
    ],
  ];
  for (const [key, value] of defaultSettings) {
    await pool.query(
      "INSERT INTO site_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING",
      [key, JSON.stringify(value)]
    );
  }
  console.log("[seed] Default site settings ensured.");

  console.log("\n[seed] Done. Seeding complete.");
  await pool.end();
}

main().catch((err) => {
  console.error("[seed] ERROR:", err);
  process.exit(1);
});
