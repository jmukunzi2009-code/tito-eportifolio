import { NextResponse } from "next/server";
import { getMedia, getMediaCollections } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const typeParam = searchParams.get("type");
  const type =
    typeParam === "image" || typeParam === "video" || typeParam === "document"
      ? typeParam
      : undefined;

  const [items, collections] = await Promise.all([
    getMedia({
      type,
      category: searchParams.get("category") ?? undefined,
      featured: searchParams.get("featured") === "true" ? true : undefined,
    }),
    getMediaCollections(),
  ]);

  return NextResponse.json({ items, collections });
}
