import { NextResponse } from "next/server";
import { getProjects } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const items = await getProjects({
    status: "published",
    category: searchParams.get("category") ?? undefined,
    featured: searchParams.get("featured") === "true" ? true : undefined,
  });
  return NextResponse.json({ items });
}
