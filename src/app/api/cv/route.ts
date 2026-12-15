import { NextResponse } from "next/server";
import {
  getAchievements,
  getEducation,
  getExperiences,
  getProfile,
  getSkills,
} from "@/lib/queries";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET — the CV content as JSON, sourced from the same records the PDF uses. */
export async function GET() {
  const [profile, education, experiences, skills, achievements] =
    await Promise.all([
      getProfile(),
      getEducation(),
      getExperiences(),
      getSkills(),
      getAchievements(),
    ]);

  return NextResponse.json({
    profile: profile
      ? {
          full_name: profile.full_name,
          headline: profile.headline,
          email: profile.email,
          whatsapp: profile.whatsapp,
          location: profile.location,
          profile: profile.personal_intro ?? profile.bio,
          interests: profile.interests,
        }
      : null,
    education,
    experiences,
    skills: {
      skills: skills.filter((s) => s.category === "skill"),
      languages: skills.filter((s) => s.category === "language"),
      interests: skills.filter((s) => s.category === "interest"),
    },
    achievements,
  });
}
