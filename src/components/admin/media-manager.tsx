"use client";

import { useMemo, useRef, useState } from "react";
import {
  Check,
  Film,
  FileText,
  ImageIcon,
  Link2,
  Loader2,
  Pencil,
  RefreshCw,
  Trash2,
  TriangleAlert,
  Upload,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { adminRequest, AdminRequestError } from "@/lib/admin/client";
import { ADMIN_RESOURCES } from "@/lib/admin/fields";
import {
  AdminAlert,
  AdminButton,
  AdminCard,
  AdminFieldInput,
  AdminSectionTitle,
} from "@/components/admin/ui";

export interface MediaRow {
  id: number;
  type: "image" | "video" | "document";
  url: string;
  public_id: string | null;
  thumbnail_url: string | null;
  caption: string | null;
  description: string | null;
  category: string | null;
  collection_id: number | null;
  project_id: number | null;
  featured: boolean;
  sort_order: number;
}

const MEDIA_FIELDS = ADMIN_RESOURCES.media.fields;

function toForm(row: MediaRow): Record<string, unknown> {
  const state: Record<string, unknown> = {};
  for (const field of MEDIA_FIELDS) {
    const value = (row as unknown as Record<string, unknown>)[field.name];
    if (field.type === "checkbox") state[field.name] = Boolean(value);
    else state[field.name] = value === null || value === undefined ? "" : String(value);
  }
  return state;
}

export function MediaManager({ initialItems }: { initialItems: MediaRow[] }) {
  const [items, setItems] = useState<MediaRow[]>(initialItems);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [folder, setFolder] = useState("tito-portfolio/media");
  const fileInput = useRef<HTMLInputElement>(null);

  const [urlForm, setUrlForm] = useState({ url: "", type: "image", caption: "" });
  const [showUrlForm, setShowUrlForm] = useState(false);

  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [filter, setFilter] = useState<"all" | "image" | "video" | "document">("all");

  const load = async () => {
    try {
      const data = await adminRequest<{ items: MediaRow[] }>("/api/admin/media");
      setItems(data.items ?? []);
      setError(null);
    } catch (err) {
      setError(err instanceof AdminRequestError ? err.message : "Could not load media.");
    }
  };

  const refresh = async () => {
    setRefreshing(true);
    try {
      await load();
    } finally {
      setRefreshing(false);
    }
  };

  const visible = useMemo(
    () => (filter === "all" ? items : items.filter((item) => item.type === filter)),
    [items, filter]
  );

  const createRow = async (payload: Record<string, unknown>) => {
    await adminRequest("/api/admin/media", { method: "POST", body: payload });
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setUploadError(null);
    setNotice(null);
    try {
      for (const file of Array.from(files)) {
        const form = new FormData();
        form.set("file", file);
        form.set("folder", folder);
        const uploaded = await adminRequest<{
          asset: { secure_url: string; public_id: string; thumbnail_url?: string };
        }>("/api/admin/upload", { method: "POST", body: form });
        const asset = uploaded.asset;
        await createRow({
          type: file.type.startsWith("video/")
            ? "video"
            : file.type.startsWith("image/")
              ? "image"
              : "document",
          url: asset.secure_url,
          public_id: asset.public_id,
          thumbnail_url: asset.thumbnail_url ?? "",
          caption: file.name.replace(/\.[^.]+$/, ""),
        });
      }
      setNotice(`${files.length} file${files.length === 1 ? "" : "s"} uploaded.`);
      await load();
    } catch (err) {
      setUploadError(
        err instanceof AdminRequestError
          ? err.message
          : "The upload failed. Please try again."
      );
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  };

  const handleAddByUrl = async () => {
    if (!urlForm.url.trim()) {
      setUploadError("Enter a media URL.");
      return;
    }
    setUploading(true);
    setUploadError(null);
    try {
      await createRow({
        type: urlForm.type,
        url: urlForm.url.trim(),
        caption: urlForm.caption.trim(),
      });
      setUrlForm({ url: "", type: "image", caption: "" });
      setShowUrlForm(false);
      setNotice("Media item added.");
      await load();
    } catch (err) {
      setUploadError(err instanceof AdminRequestError ? err.message : "Could not add.");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (row: MediaRow) => {
    if (!window.confirm("Delete this media item? The Cloudinary asset will also be removed."))
      return;
    setBusyId(row.id);
    try {
      if (row.public_id) {
        await adminRequest("/api/admin/upload", {
          method: "DELETE",
          body: {
            publicId: row.public_id,
            resourceType:
              row.type === "video"
                ? "video"
                : row.type === "document"
                  ? "raw"
                  : "image",
          },
        }).catch(() => undefined);
      }
      await adminRequest(`/api/admin/media/${row.id}`, { method: "DELETE" });
      setItems((prev) => prev.filter((item) => item.id !== row.id));
      setNotice("Media item deleted.");
    } catch (err) {
      setError(err instanceof AdminRequestError ? err.message : "Could not delete.");
    } finally {
      setBusyId(null);
    }
  };

  const saveEdit = async () => {
    if (editingId === null || !editing) return;
    setSaving(true);
    try {
      await adminRequest(`/api/admin/media/${editingId}`, {
        method: "PATCH",
        body: editing,
      });
      setNotice("Media details saved.");
      setEditing(null);
      setEditingId(null);
      await load();
    } catch (err) {
      setError(err instanceof AdminRequestError ? err.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  };

  const toggleFeatured = async (row: MediaRow) => {
    setBusyId(row.id);
    try {
      await adminRequest(`/api/admin/media/${row.id}`, {
        method: "PATCH",
        body: { featured: !row.featured },
      });
      setItems((prev) =>
        prev.map((item) =>
          item.id === row.id ? { ...item, featured: !item.featured } : item
        )
      );
    } catch (err) {
      setError(err instanceof AdminRequestError ? err.message : "Could not update.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      {error ? (
        <AdminAlert tone="error">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </AdminAlert>
      ) : null}
      {notice ? <AdminAlert tone="success">{notice}</AdminAlert> : null}

      {/* Upload */}
      <AdminCard>
        <AdminSectionTitle
          title="Upload media"
          description="Photographs and videos are stored on Cloudinary; only metadata is saved to the database."
          action={
            <AdminButton tone="neutral" onClick={() => void refresh()} title="Refresh">
              <RefreshCw className={cn("h-4 w-4", refreshing && "animate-spin")} />
            </AdminButton>
          }
        />
        <div className="space-y-4 p-6">
          {uploadError ? (
            <AdminAlert tone="error">
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
              {uploadError}
            </AdminAlert>
          ) : null}

          <label className="block">
            <span className="mb-1.5 block text-[13px] font-medium text-ink">
              Cloudinary folder
            </span>
            <input
              value={folder}
              onChange={(event) => setFolder(event.target.value)}
              className="w-full max-w-sm rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm outline-none focus:border-emerald"
            />
          </label>

          <div
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              void handleFiles(event.dataTransfer.files);
            }}
            className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-bone/50 px-6 py-12 text-center"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-emerald shadow-soft">
              {uploading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Upload className="h-5 w-5" />
              )}
            </span>
            <p className="mt-4 text-sm font-medium text-ink">
              {uploading ? "Uploading…" : "Drag and drop files here"}
            </p>
            <p className="mt-1 text-xs text-muted">
              Images 10 MB · videos 100 MB · documents 25 MB
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <input
                ref={fileInput}
                type="file"
                accept="image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
                multiple
                hidden
                onChange={(event) => void handleFiles(event.target.files)}
              />
              <AdminButton
                onClick={() => fileInput.current?.click()}
                disabled={uploading}
              >
                Choose files
              </AdminButton>
              <AdminButton
                tone="neutral"
                onClick={() => setShowUrlForm((prev) => !prev)}
              >
                <Link2 className="h-4 w-4" />
                Add by URL
              </AdminButton>
            </div>
          </div>

          {showUrlForm ? (
            <div className="grid gap-4 rounded-2xl border border-line bg-paper p-2 sm:grid-cols-[1fr_auto_auto]">
              <input
                value={urlForm.url}
                onChange={(event) =>
                  setUrlForm((prev) => ({ ...prev, url: event.target.value }))
                }
                placeholder="https://…"
                className="rounded-xl border border-line px-3.5 py-2.5 text-sm outline-none focus:border-emerald"
              />
              <select
                value={urlForm.type}
                onChange={(event) =>
                  setUrlForm((prev) => ({ ...prev, type: event.target.value }))
                }
                className="rounded-xl border border-line px-3.5 py-2.5 text-sm outline-none focus:border-emerald"
              >
                <option value="image">Image</option>
                <option value="video">Video</option>
                <option value="document">Document</option>
              </select>
              <AdminButton onClick={handleAddByUrl} disabled={uploading}>
                Add
              </AdminButton>
            </div>
          ) : null}
        </div>
      </AdminCard>

      {/* Editor */}
      {editing ? (
        <AdminCard>
          <AdminSectionTitle
            title={`Edit media #${editingId}`}
            description="Update captions, categories and relationships."
            action={
              <div className="flex items-center gap-2">
                <AdminButton
                  tone="neutral"
                  onClick={() => {
                    setEditing(null);
                    setEditingId(null);
                  }}
                >
                  <X className="h-4 w-4" /> Cancel
                </AdminButton>
                <AdminButton onClick={saveEdit} disabled={saving}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Save
                </AdminButton>
              </div>
            }
          />
          <div className="grid grid-cols-1 gap-5 p-6 md:grid-cols-2">
            {MEDIA_FIELDS.map((field) => (
              <div
                key={field.name}
                className={cn(
                  (field.type === "textarea" || field.type === "url") && "md:col-span-2"
                )}
              >
                <AdminFieldInput
                  field={field}
                  value={editing[field.name]}
                  onChange={(value) =>
                    setEditing((prev) => (prev ? { ...prev, [field.name]: value } : prev))
                  }
                  disabled={saving}
                />
              </div>
            ))}
          </div>
        </AdminCard>
      ) : null}

      {/* Library */}
      <AdminCard>
        <AdminSectionTitle
          title="Media library"
          description={`${items.length} item${items.length === 1 ? "" : "s"} stored.`}
          action={
            <div className="flex rounded-full border border-line p-0.5">
              {(["all", "image", "video", "document"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setFilter(value)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-colors",
                    filter === value ? "bg-ink text-white" : "text-muted hover:text-ink"
                  )}
                >
                  {value === "all" ? "All" : `${value}s`}
                </button>
              ))}
            </div>
          }
        />

        {visible.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-sm text-muted">
              No media yet. Upload photographs, videos or documents to build your library.
            </p>
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-4 p-6 sm:grid-cols-3 lg:grid-cols-4">
            {visible.map((row) => {
              const preview =
                row.type === "video" ? row.thumbnail_url : row.url;
              return (
                <li
                  key={row.id}
                  className="group overflow-hidden rounded-2xl border border-line bg-paper"
                >
                  <div className="relative aspect-[4/3] bg-bone">
                    {preview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={preview}
                        alt={row.caption ?? ""}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-muted">
                        {row.type === "video" ? (
                          <Film className="h-6 w-6" />
                        ) : row.type === "document" ? (
                          <FileText className="h-6 w-6" />
                        ) : (
                          <ImageIcon className="h-6 w-6" />
                        )}
                      </div>
                    )}
                    <span className="absolute left-2 top-2 rounded-full bg-ink/70 px-2 py-0.5 text-[10px] uppercase tracking-wide text-white">
                      {row.type}
                    </span>
                    {row.featured ? (
                      <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-gold text-ink">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    ) : null}
                  </div>
                  <div className="space-y-2 p-3">
                    <p className="truncate text-xs font-medium text-ink">
                      {row.caption || "Untitled"}
                    </p>
                    <p className="truncate text-[11px] text-muted">
                      {row.category || "Uncategorised"}
                    </p>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(row.id);
                          setEditing(toForm(row));
                        }}
                        className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border border-line text-[11px] text-ink transition-colors hover:border-ink/40"
                      >
                        <Pencil className="h-3 w-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void toggleFeatured(row)}
                        disabled={busyId === row.id}
                        className="inline-flex h-8 items-center justify-center rounded-lg border border-line px-2 text-[11px] text-muted transition-colors hover:border-gold hover:text-gold disabled:opacity-50"
                        title="Toggle featured"
                      >
                        <Check className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(row)}
                        disabled={busyId === row.id}
                        className="inline-flex h-8 items-center justify-center rounded-lg border border-[#E7C9C4] px-2 text-[11px] text-[#8C2F22] transition-colors hover:bg-[#FBF1EF] disabled:opacity-50"
                        title="Delete"
                      >
                        {busyId === row.id ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Trash2 className="h-3 w-3" />
                        )}
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </AdminCard>
    </div>
  );
}
