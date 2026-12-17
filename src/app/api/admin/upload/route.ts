import { NextResponse } from "next/server";
import { requireAdmin, validateCsrfToken } from "@/lib/auth";
import {
  deleteFromCloudinary,
  uploadToCloudinary,
  validateMediaFile,
} from "@/lib/cloudinary";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FOLDER_PATTERN = /^[a-z0-9/_-]+$/i;

/** POST — multipart upload to Cloudinary. Never reports a false success. */
export async function POST(req: Request) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const token = req.headers.get("x-csrf-token") ?? "";
  if (!(await validateCsrfToken(token))) {
    return NextResponse.json(
      { error: "Your session token is invalid. Please sign in again." },
      { status: 403 }
    );
  }

  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    return NextResponse.json(
      {
        error:
          "Cloudinary is not configured. Add your credentials to .env.local to enable uploads.",
      },
      { status: 503 }
    );
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload request." }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file was provided." }, { status: 400 });
  }

  const validation = validateMediaFile({
    name: file.name,
    size: file.size,
    type: file.type,
  });
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const requestedFolder = String(form.get("folder") ?? "tito-portfolio");
  const folder = FOLDER_PATTERN.test(requestedFolder)
    ? requestedFolder
    : "tito-portfolio";

  const extension = file.name.toLowerCase().split(".").pop() ?? "";
  const documentExtensions = new Set([
    "pdf",
    "doc",
    "docx",
    "xls",
    "xlsx",
    "ppt",
    "pptx",
    "txt",
  ]);
  const resourceType = file.type.startsWith("video/")
    ? "video"
    : file.type.startsWith("image/")
      ? "image"
      : documentExtensions.has(extension) ||
          file.type === "application/pdf"
        ? "raw"
        : "auto";

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await uploadToCloudinary(buffer, folder, {
      resource_type: resourceType,
    });
    return NextResponse.json({ asset: result });
  } catch (error) {
    console.error("[admin:upload] Cloudinary upload failed", error);
    return NextResponse.json(
      { error: "The upload failed. Please check your connection and try again." },
      { status: 500 }
    );
  }
}

/** DELETE — remove an asset from Cloudinary by public id. */
export async function DELETE(req: Request) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const token = req.headers.get("x-csrf-token") ?? "";
  if (!(await validateCsrfToken(token))) {
    return NextResponse.json({ error: "Invalid session token." }, { status: 403 });
  }

  const body = (await req.json().catch(() => null)) as
    | { publicId?: string; resourceType?: "image" | "video" | "raw" }
    | null;
  if (!body?.publicId) {
    return NextResponse.json({ error: "A public id is required." }, { status: 400 });
  }

  try {
    await deleteFromCloudinary(body.publicId, body.resourceType ?? "image");
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[admin:upload] Cloudinary delete failed", error);
    return NextResponse.json({ error: "Could not delete the asset." }, { status: 500 });
  }
}
