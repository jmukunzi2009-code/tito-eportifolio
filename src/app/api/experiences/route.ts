import { NextResponse } from "next/server";
import { getExperiences } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ items: await getExperiences() });
}
