import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import {
  getDashboardStats,
  getProfile,
  getRecentMessages,
} from "@/lib/queries";
import { profileCompletion } from "@/lib/admin/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const [stats, profile, recent] = await Promise.all([
    getDashboardStats(),
    getProfile(),
    getRecentMessages(5),
  ]);

  return NextResponse.json({
    stats: {
      ...stats,
      profileCompletion: profileCompletion(profile as unknown as Record<string, unknown>),
    },
    recent,
  });
}
