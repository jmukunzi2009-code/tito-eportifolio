import PDFDocument from "pdfkit";
import {
  getAchievements,
  getEducation,
  getExperiences,
  getProfile,
  getSkills,
} from "@/lib/queries";
import { formatFullDate, formatPeriod, toWhatsApp } from "@/lib/utils";
import {
  ADDITIONAL_STUDIES,
  CULINARY_TRAINING,
  HOSPITALITY_PROFILE,
} from "@/lib/career-highlights";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/* Palette — kept in sync with the public design system. */
const INK = "#101010";
const MUTED = "#777777";
const LIGHT = "#4A4A4A";
const EMERALD = "#176B50";
const GOLD = "#C5A46D";
const LINE = "#E6E6E2";

function buildPdf(): Promise<Buffer> {
  return getProfile().then(async (profile) => {
    const [education, experiences, skills, achievements] = await Promise.all([
      getEducation(),
      getExperiences(),
      getSkills(),
      getAchievements(),
    ]);

    const name = profile?.full_name ?? "MUGISHA Tito";
    const headline = "Culinary Student · Aspiring Hospitality Professional";
    const email = profile?.email ?? "mugishatito44@gmail.com";
    const whatsapp = profile?.whatsapp ?? "079606362";
    const location = profile?.location ?? "Kirehe District, Rwanda";
    const profileText = HOSPITALITY_PROFILE;

    const skillList = skills.filter((s) => s.category === "skill");
    const languages = skills.filter((s) => s.category === "language");

    const doc = new PDFDocument({
      size: "A4",
      margins: { top: 54, bottom: 54, left: 54, right: 54 },
      info: {
        Title: `${name} — Curriculum Vitae`,
        Author: name,
        Subject: "Curriculum vitae",
      },
      bufferPages: true,
    });

    const chunks: Buffer[] = [];
    const done = new Promise<Buffer>((resolve, reject) => {
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);
    });

    const left = doc.page.margins.left;
    const right = doc.page.width - doc.page.margins.right;
    const contentWidth = right - left;
    const bottomLimit = doc.page.height - doc.page.margins.bottom;

    const ensure = (space: number) => {
      if (doc.y + space > bottomLimit) doc.addPage();
    };

    const rule = (color = LINE, weight = 0.6) => {
      doc
        .moveTo(left, doc.y)
        .lineTo(right, doc.y)
        .strokeColor(color)
        .lineWidth(weight)
        .stroke();
    };

    const heading = (label: string) => {
      ensure(60);
      doc.moveDown(1.1);
      doc
        .font("Helvetica-Bold")
        .fontSize(8.5)
        .fillColor(EMERALD)
        .text(label.toUpperCase(), { characterSpacing: 1.6 });
      doc.moveDown(0.3);
      rule();
      doc.moveDown(0.6);
    };

    const bullet = (text: string, color = LIGHT) => {
      ensure(24);
      doc
        .font("Helvetica")
        .fontSize(9.5)
        .fillColor(color)
        .text(`—  ${text}`, { indent: 8, lineGap: 1.5, paragraphGap: 2 });
    };

    /* ---------------- Header ---------------- */
    doc
      .font("Helvetica-Bold")
      .fontSize(26)
      .fillColor(INK)
      .text(name, { characterSpacing: -0.3 });
    doc.moveDown(0.25);
    doc.font("Helvetica-Oblique").fontSize(12).fillColor(EMERALD).text(headline);
    doc.moveDown(0.5);
    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor(MUTED)
      .text(
        [email, toWhatsApp(whatsapp) ? whatsapp : null, location]
          .filter(Boolean)
          .join("   ·   ")
      );
    doc.moveDown(0.5);
    doc.moveTo(left, doc.y).lineTo(left + 64, doc.y).strokeColor(GOLD).lineWidth(2).stroke();

    /* ---------------- Profile ---------------- */
    heading("Professional profile");
    doc
      .font("Helvetica")
      .fontSize(10)
      .fillColor(LIGHT)
      .text(profileText, { lineGap: 2, align: "left" });

    /* ---------------- Culinary & hospitality ---------------- */
    heading("Culinary & hospitality training");
    ensure(62);
    doc
      .font("Helvetica-Bold")
      .fontSize(11)
      .fillColor(INK)
      .text(`${CULINARY_TRAINING.title} — ${CULINARY_TRAINING.institution}`);
    doc.moveDown(0.25);
    doc
      .font("Helvetica")
      .fontSize(9.5)
      .fillColor(LIGHT)
      .text(CULINARY_TRAINING.description, { lineGap: 1.5 });
    doc.moveDown(0.2);
    doc
      .font("Helvetica")
      .fontSize(9.5)
      .fillColor(LIGHT)
      .text(CULINARY_TRAINING.goal, { lineGap: 1.5 });

    /* ---------------- Education ---------------- */
    if (education.length) {
      heading("Education");
      education.forEach((item, index) => {
        if (index > 0) doc.moveDown(0.7);
        ensure(48);
        doc.font("Helvetica-Bold").fontSize(11).fillColor(INK).text(item.institution);
        const period = formatPeriod(
          item.start_date,
          item.end_date,
          item.status === "current"
        );
        const sub = [item.qualification, item.location].filter(Boolean).join(" · ");
        doc.moveDown(0.15);
        doc
          .font("Helvetica")
          .fontSize(9)
          .fillColor(MUTED)
          .text([period, sub].filter(Boolean).join("   ·   "));
        if (item.subject_combination) {
          doc.moveDown(0.15);
          doc
            .font("Helvetica")
            .fontSize(9.5)
            .fillColor(LIGHT)
            .text(`Subject combination: ${item.subject_combination}`);
        }
        if (item.description) {
          doc.moveDown(0.25);
          doc
            .font("Helvetica")
            .fontSize(9.5)
            .fillColor(LIGHT)
            .text(item.description, { lineGap: 1.5 });
        }
      });
    }

    /* ---------------- Additional studies ---------------- */
    heading("Additional studies & creative practice");
    ADDITIONAL_STUDIES.forEach((study, index) => {
      if (index > 0) doc.moveDown(0.5);
      ensure(42);
      doc
        .font("Helvetica-Bold")
        .fontSize(10.5)
        .fillColor(INK)
        .text(`${study.title} — ${study.institution}`);
      doc.moveDown(0.15);
      doc
        .font("Helvetica")
        .fontSize(9)
        .fillColor(MUTED)
        .text(study.period);
      doc.moveDown(0.15);
      doc
        .font("Helvetica")
        .fontSize(9.5)
        .fillColor(LIGHT)
        .text(study.description, { lineGap: 1.5 });
    });

    /* ---------------- Experience ---------------- */
    if (experiences.length) {
      heading("Leadership & activities");
      experiences.forEach((exp, index) => {
        if (index > 0) doc.moveDown(0.8);
        ensure(56);
        doc.font("Helvetica-Bold").fontSize(11).fillColor(INK).text(exp.organization);
        doc.moveDown(0.15);
        const period = formatPeriod(exp.start_date, exp.end_date, exp.is_current);
        doc
          .font("Helvetica-Bold")
          .fontSize(9.5)
          .fillColor(EMERALD)
          .text(
            [exp.position, exp.location, period].filter(Boolean).join("   ·   ")
          );
        if (exp.description) {
          doc.moveDown(0.3);
          doc
            .font("Helvetica")
            .fontSize(9.5)
            .fillColor(LIGHT)
            .text(exp.description, { lineGap: 1.5 });
        }
        if (exp.responsibilities.length) {
          doc.moveDown(0.35);
          exp.responsibilities.forEach((r) => bullet(r));
        }
        if (exp.achievements.length) {
          doc.moveDown(0.2);
          exp.achievements.forEach((a) => bullet(a, EMERALD));
        }
      });
    }

    /* ---------------- Skills & languages ---------------- */
    if (skillList.length) {
      heading("Skills");
      doc
        .font("Helvetica")
        .fontSize(10)
        .fillColor(LIGHT)
        .text(skillList.map((s) => s.name).join("   ·   "), { lineGap: 2 });
    }

    if (languages.length) {
      heading("Languages");
      languages.forEach((l, index) => {
        if (index > 0) doc.moveDown(0.35);
        ensure(20);
        doc.font("Helvetica-Bold").fontSize(10).fillColor(INK).text(l.name, {
          continued: Boolean(l.level),
        });
        if (l.level) {
          doc.font("Helvetica").fontSize(9.5).fillColor(MUTED).text(`   ${l.level}`);
        }
      });
    }

    /* ---------------- Awards ---------------- */
    if (achievements.length) {
      heading("Awards & achievements");
      achievements.forEach((a, index) => {
        if (index > 0) doc.moveDown(0.6);
        ensure(46);
        doc.font("Helvetica-Bold").fontSize(10.5).fillColor(INK).text(a.title);
        const meta = [a.organization, a.date ? formatFullDate(a.date) : null, a.category]
          .filter(Boolean)
          .join("   ·   ");
        if (meta) {
          doc.moveDown(0.15);
          doc.font("Helvetica").fontSize(9).fillColor(MUTED).text(meta);
        }
        if (a.description) {
          doc.moveDown(0.25);
          doc
            .font("Helvetica")
            .fontSize(9.5)
            .fillColor(LIGHT)
            .text(a.description, { lineGap: 1.5 });
        }
      });
    }

    /* ---------------- Footer on every page ---------------- */
    const range = doc.bufferedPageRange();
    for (let i = 0; i < range.count; i += 1) {
      doc.switchToPage(range.start + i);
      const footerY = doc.page.height - doc.page.margins.bottom + 18;
      doc
        .font("Helvetica")
        .fontSize(8)
        .fillColor(MUTED)
        .text(`${name} — Curriculum vitae`, left, footerY, {
          width: contentWidth,
          align: "left",
          lineBreak: false,
        });
      doc.text(`${i + 1} / ${range.count}`, left, footerY, {
        width: contentWidth,
        align: "right",
        lineBreak: false,
      });
    }

    doc.end();
    return done;
  });
}

export async function GET() {
  try {
    const buffer = await buildPdf();
    return new Response(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition":
          'attachment; filename="MUGISHA-Tito-CV.pdf"',
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[cv/pdf] generation failed", error);
    return new Response("Unable to generate the CV at this time.", {
      status: 500,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}
