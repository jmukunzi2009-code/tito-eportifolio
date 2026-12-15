import { v2 as cloudinary } from "cloudinary";
import stream from "node:stream";

let configured = false;

function ensureConfig() {
  if (configured) return;
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  configured = true;
}

export interface CloudinaryUploadResult {
  secure_url: string;
  public_id: string;
  format?: string;
  resource_type: string;
  width?: number;
  height?: number;
  duration?: number;
  thumbnail_url?: string;
}

/**
 * Upload a file buffer to Cloudinary.
 * Throws on failure — callers must handle and never report false success.
 */
export async function uploadToCloudinary(
  buffer: Buffer,
  folder: string,
  opts: { resource_type?: "auto" | "image" | "video" } = {}
): Promise<CloudinaryUploadResult> {
  ensureConfig();
  const resource_type = opts.resource_type ?? "auto";

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder, resource_type, overwrite: true },
      (error, result) => {
        if (error || !result) {
          reject(error ?? new Error("Cloudinary upload returned no result"));
          return;
        }
        resolve({
          secure_url: result.secure_url,
          public_id: result.public_id,
          format: result.format,
          resource_type: result.resource_type,
          width: result.width,
          height: result.height,
          duration: result.duration,
          thumbnail_url:
            result.resource_type === "video"
              ? cloudinary.url(result.public_id, {
                  resource_type: "video",
                  format: "jpg",
                })
              : undefined,
        });
      }
    );
    stream.Readable.from(buffer).pipe(uploadStream);
  });
}

export async function deleteFromCloudinary(
  publicId: string,
  resourceType: "image" | "video" = "image"
): Promise<void> {
  ensureConfig();
  await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
}

/** Validate file type and size before upload. */
export function validateMediaFile(file: {
  name: string;
  size: number;
  type: string;
}): { ok: boolean; error?: string } {
  const maxImageBytes = 10 * 1024 * 1024; // 10 MB
  const maxVideoBytes = 100 * 1024 * 1024; // 100 MB
  const isImage = /^image\//.test(file.type);
  const isVideo = /^video\//.test(file.type);
  if (!isImage && !isVideo) {
    return { ok: false, error: "Only image and video files are allowed." };
  }
  const max = isImage ? maxImageBytes : maxVideoBytes;
  if (file.size > max) {
    return { ok: false, error: `File too large. Max ${max / (1024 * 1024)}MB.` };
  }
  return { ok: true };
}
