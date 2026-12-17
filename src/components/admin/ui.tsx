"use client";

import type { ReactNode } from "react";
import { useRef, useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { cn } from "@/lib/utils";
import { adminRequest, AdminRequestError } from "@/lib/admin/client";
import type { AdminField } from "@/lib/admin/fields";

/* ------------------------------------------------------------------ */
/* Layout primitives                                                   */
/* ------------------------------------------------------------------ */

export function AdminCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-line bg-paper shadow-soft",
        className
      )}
    >
      {children}
    </div>
  );
}

export function AdminSectionTitle({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line px-6 py-5">
      <div>
        <h2 className="font-display text-lg font-semibold tracking-tight text-ink">
          {title}
        </h2>
        {description ? (
          <p className="mt-1 max-w-2xl text-sm text-muted">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

export function AdminAlert({
  tone,
  children,
}: {
  tone: "error" | "success" | "info";
  children: ReactNode;
}) {
  const tones = {
    error: "border-[#E7C9C4] bg-[#FBF1EF] text-[#8C2F22]",
    success: "border-[#C6E2D5] bg-[#EFF7F2] text-emerald-deep",
    info: "border-line bg-bone text-ink/80",
  } as const;
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-3 rounded-xl border px-4 py-3 text-sm",
        tones[tone]
      )}
    >
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Buttons                                                             */
/* ------------------------------------------------------------------ */

type ButtonTone = "primary" | "neutral" | "danger" | "ghost";

export function AdminButton({
  children,
  onClick,
  type = "button",
  tone = "primary",
  disabled,
  className,
  title,
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  tone?: ButtonTone;
  disabled?: boolean;
  className?: string;
  title?: string;
}) {
  const tones: Record<ButtonTone, string> = {
    primary:
      "bg-emerald text-white hover:bg-emerald-deep shadow-[0_10px_24px_-14px_rgba(23,107,80,0.9)]",
    neutral: "border border-ink/15 bg-paper text-ink hover:border-ink/40",
    danger: "border border-[#E7C9C4] bg-[#FBF1EF] text-[#8C2F22] hover:bg-[#F6E4E1]",
    ghost: "text-muted hover:text-ink",
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50",
        tones[tone],
        className
      )}
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Inputs                                                              */
/* ------------------------------------------------------------------ */

const inputBase =
  "w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-emerald focus:ring-2 focus:ring-emerald/15";

export function MediaUploadField({
  value,
  onChange,
  mediaType,
  multiple = false,
  disabled,
}: {
  value: string;
  onChange: (value: string) => void;
  mediaType: NonNullable<AdminField["mediaType"]>;
  multiple?: boolean;
  disabled?: boolean;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const accept =
    mediaType === "image"
      ? "image/*"
      : mediaType === "video"
        ? "video/*"
        : mediaType === "document"
          ? ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,application/pdf"
          : "image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt";

  const uploadFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    setError(null);
    try {
      const urls: string[] = [];
      for (const file of Array.from(files)) {
        const form = new FormData();
        form.set("file", file);
        form.set("folder", "tito-portfolio/uploads");
        const result = await adminRequest<{
          asset: { secure_url: string };
        }>("/api/admin/upload", { method: "POST", body: form });
        urls.push(result.asset.secure_url);
      }

      if (multiple) {
        onChange([value.trim(), ...urls].filter(Boolean).join("\n"));
      } else {
        onChange(urls[0]);
      }
    } catch (uploadError) {
      setError(
        uploadError instanceof AdminRequestError
          ? uploadError.message
          : "Upload failed. Please try again."
      );
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  };

  return (
    <div className="mt-2">
      <input
        ref={fileInput}
        type="file"
        accept={accept}
        multiple={multiple}
        hidden
        disabled={disabled || uploading}
        onChange={(event) => void uploadFiles(event.target.files)}
      />
      <button
        type="button"
        onClick={() => fileInput.current?.click()}
        disabled={disabled || uploading}
        className="inline-flex h-9 items-center gap-2 rounded-full border border-line bg-paper px-3.5 text-xs font-medium text-ink transition-colors hover:border-emerald hover:text-emerald disabled:pointer-events-none disabled:opacity-50"
      >
        {uploading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Upload className="h-3.5 w-3.5" />
        )}
        {uploading ? "Uploading…" : "Upload from computer"}
      </button>
      <span className="ml-2 text-xs text-muted">or paste a URL above</span>
      {error ? <p role="alert" className="mt-1.5 text-xs text-[#8C2F22]">{error}</p> : null}
    </div>
  );
}

export function FieldLabel({
  label,
  help,
  required,
}: {
  label: string;
  help?: string;
  required?: boolean;
}) {
  return (
    <div className="mb-1.5">
      <span className="text-[13px] font-medium text-ink">
        {label}
        {required ? <span className="ml-0.5 text-emerald">*</span> : null}
      </span>
      {help ? <p className="mt-0.5 text-xs text-muted">{help}</p> : null}
    </div>
  );
}

export function AdminFieldInput({
  field,
  value,
  onChange,
  disabled,
}: {
  field: AdminField;
  value: unknown;
  onChange: (next: unknown) => void;
  disabled?: boolean;
}) {
  const id = `field-${field.name}`;

  if (field.type === "checkbox") {
    return (
      <label
        htmlFor={id}
        className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-paper px-3.5 py-3"
      >
        <input
          id={id}
          type="checkbox"
          checked={Boolean(value)}
          onChange={(event) => onChange(event.target.checked)}
          disabled={disabled}
          className="h-4 w-4 accent-[#176B50]"
        />
        <span className="text-sm text-ink">{field.label}</span>
      </label>
    );
  }

  return (
    <div>
      <FieldLabel label={field.label} help={field.help} required={field.required} />

      {field.type === "textarea" || field.type === "list" || field.type === "json" ? (
        <>
          <textarea
            id={id}
            value={typeof value === "string" ? value : ""}
            onChange={(event) => onChange(event.target.value)}
            rows={field.rows ?? (field.type === "json" ? 6 : 3)}
            placeholder={field.placeholder}
            disabled={disabled}
            spellCheck={field.type === "json" ? false : undefined}
            className={cn(
              inputBase,
              (field.type === "list" || field.type === "json") &&
                "font-mono text-[13px] leading-relaxed"
            )}
          />
          {field.mediaType ? (
            <MediaUploadField
              value={typeof value === "string" ? value : ""}
              onChange={onChange}
              mediaType={field.mediaType}
              multiple={field.type === "list"}
              disabled={disabled}
            />
          ) : null}
        </>
      ) : field.type === "select" ? (
        <select
          id={id}
          value={typeof value === "string" ? value : ""}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          className={cn(inputBase, "appearance-none")}
        >
          <option value="">— Select —</option>
          {(field.options ?? []).map((option) => {
            const optionValue =
              typeof option === "string" ? option : option.value;
            const optionLabel =
              typeof option === "string" ? option : option.label;
            return (
              <option key={optionValue} value={optionValue}>
                {optionLabel}
              </option>
            );
          })}
        </select>
      ) : (
        <>
          <input
            id={id}
            type={field.type === "number" ? "number" : field.type === "date" ? "date" : "text"}
            value={typeof value === "string" || typeof value === "number" ? String(value) : ""}
            onChange={(event) => onChange(event.target.value)}
            placeholder={field.placeholder}
            disabled={disabled}
            className={inputBase}
          />
          {field.mediaType ? (
            <MediaUploadField
              value={typeof value === "string" ? value : ""}
              onChange={onChange}
              mediaType={field.mediaType}
              disabled={disabled}
            />
          ) : null}
        </>
      )}
    </div>
  );
}
