import { NextResponse } from "next/server";
import { getCertificates } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    items: await getCertificates({ publishedOnly: true }),
  });
}
