"use client";

import { useMemo, useState } from "react";
import {
  Copy,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  TriangleAlert,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { adminRequest, AdminRequestError } from "@/lib/admin/client";
import type { AdminField, AdminResource } from "@/lib/admin/fields";
import {
  AdminAlert,
  AdminButton,
  AdminCard,
  AdminFieldInput,
  AdminSectionTitle,
} from "@/components/admin/ui";

type Row = Record<string, unknown>;
type FormState = Record<string, unknown>;

/* ---------------------------- helpers ---------------------------- */

/** Convert a Date or ISO string into the value expected by an <input type="date">. */
function dateToInput(value: unknown): string {
  if (value === null || value === undefined || value === "") return "";
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return "";
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, "0");
    const day = String(value.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }
  const text = String(value);
  return /^\d{4}-\d{2}-\d{2}/.test(text) ? text.slice(0, 10) : text;
}

function rowToForm(resource: AdminResource, row: Row): FormState {
  const state: FormState = {};
  for (const field of resource.fields) {
    const value = row[field.name];
    switch (field.type) {
      case "checkbox":
        state[field.name] = Boolean(value);
        break;
      case "list":
        state[field.name] = Array.isArray(value) ? value.join("\n") : "";
        break;
      case "json":
        state[field.name] = JSON.stringify(value ?? [], null, 2);
        break;
      case "date":
        state[field.name] = dateToInput(value);
        break;
      default:
        state[field.name] =
          value === null || value === undefined ? "" : String(value);
    }
  }
  return state;
}

function emptyForm(resource: AdminResource): FormState {
  return rowToForm(resource, {});
}

function isWide(field: AdminField): boolean {
  return field.type === "textarea" || field.type === "list" || field.type === "json";
}

function rowLabel(resource: AdminResource, row: Row): string {
  const primary = row[resource.primaryField];
  if (typeof primary === "string" && primary.trim()) return primary;
  const secondary = resource.secondaryField ? row[resource.secondaryField] : null;
  if (typeof secondary === "string" && secondary.trim()) return secondary;
  return `#${row.id ?? "—"}`;
}

/* ---------------------------- component ---------------------------- */

export function ResourceManager({
  resource,
  initialItems,
}: {
  resource: AdminResource;
  initialItems: Row[];
}) {
  const [items, setItems] = useState<Row[]>(initialItems);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    tone: "error" | "success";
    text: string;
  } | null>(null);
  const [query, setQuery] = useState("");

  const [editing, setEditing] = useState<FormState | null>(() =>
    resource.singleton ? rowToForm(resource, initialItems[0] ?? {}) : null
  );
  const [editingId, setEditingId] = useState<number | null>(() =>
    resource.singleton && initialItems[0] ? Number(initialItems[0].id) : null
  );
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = async () => {
    try {
      const data = await adminRequest<{ items?: Row[]; item?: Row | null }>(
        `/api/admin/${resource.key}`
      );
      if (resource.singleton) {
        const item = data.item ?? null;
        setItems(item ? [item] : []);
        setEditing(item ? rowToForm(resource, item) : emptyForm(resource));
        setEditingId(item ? Number(item.id) : null);
      } else {
        setItems(data.items ?? []);
      }
      setLoadError(null);
    } catch (error) {
      setLoadError(
        error instanceof AdminRequestError ? error.message : "Could not load records."
      );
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

  const filtered = useMemo(() => {
    if (!query.trim()) return items;
    const needle = query.trim().toLowerCase();
    return items.filter((row) =>
      resource.fields.some((field) => {
        const value = row[field.name];
        if (typeof value === "string") return value.toLowerCase().includes(needle);
        if (Array.isArray(value)) {
          return value.some((v) => String(v).toLowerCase().includes(needle));
        }
        return false;
      })
    );
  }, [items, query, resource.fields]);

  const openNew = () => {
    setNotice(null);
    setEditingId(null);
    setEditing(emptyForm(resource));
  };

  const openEdit = (row: Row) => {
    setNotice(null);
    setEditingId(Number(row.id));
    setEditing(rowToForm(resource, row));
  };

  const closeEditor = () => {
    setEditing(null);
    setEditingId(null);
  };

  const updateField = (name: string, value: unknown) => {
    setEditing((prev) => (prev ? { ...prev, [name]: value } : prev));
  };

  const handleSave = async () => {
    if (!editing) return;
    setSaving(true);
    setNotice(null);
    try {
      const isNew = editingId === null;
      const url =
        resource.singleton || isNew
          ? `/api/admin/${resource.key}`
          : `/api/admin/${resource.key}/${editingId}`;
      const method = resource.singleton ? "PUT" : isNew ? "POST" : "PATCH";
      await adminRequest(url, { method, body: editing });
      setNotice({ tone: "success", text: `${resource.singular} saved.` });
      if (!resource.singleton) closeEditor();
      await load();
    } catch (error) {
      setNotice({
        tone: "error",
        text: error instanceof AdminRequestError ? error.message : "Could not save.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (row: Row) => {
    const id = Number(row.id);
    if (!Number.isFinite(id)) return;
    if (!window.confirm(`Delete “${rowLabel(resource, row)}”? This cannot be undone.`)) {
      return;
    }
    setBusyId(id);
    setNotice(null);
    try {
      await adminRequest(`/api/admin/${resource.key}/${id}`, { method: "DELETE" });
      setNotice({ tone: "success", text: `${resource.singular} deleted.` });
      if (editingId === id) closeEditor();
      await load();
    } catch (error) {
      setNotice({
        tone: "error",
        text: error instanceof AdminRequestError ? error.message : "Could not delete.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const toggleFlag = async (row: Row, field: string, next: unknown) => {
    const id = Number(row.id);
    setBusyId(id);
    setNotice(null);
    try {
      await adminRequest(`/api/admin/${resource.key}/${id}`, {
        method: "PATCH",
        body: { [field]: next },
      });
      await load();
    } catch (error) {
      setNotice({
        tone: "error",
        text: error instanceof AdminRequestError ? error.message : "Could not update.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const statusField = resource.fields.find((f) => f.name === "status");
  const publishedField = resource.fields.find((f) => f.name === "published");

  /* ---------------------------- singletons ---------------------------- */

  if (resource.singleton) {
    return (
      <div className="space-y-5">
        {notice ? <AdminAlert tone={notice.tone}>{notice.text}</AdminAlert> : null}
        {loadError ? (
          <AdminAlert tone="error">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
            {loadError}
          </AdminAlert>
        ) : null}

        {editing ? (
          <AdminCard>
            <AdminSectionTitle
              title={resource.title}
              description={resource.description}
              action={
                <AdminButton onClick={handleSave} disabled={saving}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Save changes
                </AdminButton>
              }
            />
            <div className="grid grid-cols-1 gap-5 p-6 md:grid-cols-2">
              {resource.fields.map((field) => (
                <div key={field.name} className={cn(isWide(field) && "md:col-span-2")}>
                  <AdminFieldInput
                    field={field}
                    value={editing[field.name]}
                    onChange={(value) => updateField(field.name, value)}
                    disabled={saving}
                  />
                </div>
              ))}
            </div>
          </AdminCard>
        ) : (
          <AdminCard className="p-8 text-center text-sm text-muted">
            Could not load {resource.title.toLowerCase()}.
          </AdminCard>
        )}
      </div>
    );
  }

  /* ---------------------------- list + editor ---------------------------- */

  return (
    <div className="space-y-5">
      {notice ? <AdminAlert tone={notice.tone}>{notice.text}</AdminAlert> : null}
      {loadError ? (
        <AdminAlert tone="error">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
          {loadError}
        </AdminAlert>
      ) : null}

      <AdminCard>
        <AdminSectionTitle
          title={resource.title}
          description={resource.description}
          action={
            <div className="flex items-center gap-2">
              <AdminButton tone="neutral" onClick={() => void refresh()} title="Refresh">
                <RefreshCw className={cn("h-4 w-4", refreshing && "animate-spin")} />
              </AdminButton>
              <AdminButton onClick={openNew}>
                <Plus className="h-4 w-4" />
                New {resource.singular}
              </AdminButton>
            </div>
          }
        />

        <div className="border-b border-line px-6 py-4">
          <div className="relative max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={`Search ${resource.title.toLowerCase()}…`}
              className="w-full rounded-full border border-line bg-paper py-2.5 pl-9 pr-3 text-sm outline-none focus:border-emerald"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm text-muted">
              {items.length === 0
                ? `No ${resource.title.toLowerCase()} yet.`
                : "No records match your search."}
            </p>
            {items.length === 0 ? (
              <div className="mt-4 flex justify-center">
                <AdminButton onClick={openNew}>
                  <Plus className="h-4 w-4" />
                  Add the first {resource.singular}
                </AdminButton>
              </div>
            ) : null}
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {filtered.map((row) => {
              const id = Number(row.id);
              const secondary = resource.secondaryField
                ? row[resource.secondaryField]
                : null;
              const flagValue = statusField
                ? String(row.status ?? "")
                : publishedField
                  ? Boolean(row.published)
                  : null;
              return (
                <li
                  key={id}
                  className="flex flex-wrap items-center gap-4 px-6 py-4 transition-colors hover:bg-bone/60"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-ink">
                      {rowLabel(resource, row)}
                    </p>
                    {typeof secondary === "string" && secondary ? (
                      <p className="mt-0.5 truncate text-sm text-muted">{secondary}</p>
                    ) : null}
                  </div>

                  {statusField && flagValue !== null ? (
                    <span
                      className={cn(
                        "rounded-full border px-3 py-1 text-xs font-medium",
                        flagValue === "published"
                          ? "border-[#C6E2D5] bg-[#EFF7F2] text-emerald-deep"
                          : flagValue === "draft"
                            ? "border-line bg-bone text-muted"
                            : "border-[#E7D9BE] bg-[#FBF6EC] text-[#8A6A2F]"
                      )}
                    >
                      {flagValue || "—"}
                    </span>
                  ) : null}

                  {publishedField && flagValue !== null ? (
                    <span
                      className={cn(
                        "rounded-full border px-3 py-1 text-xs font-medium",
                        flagValue
                          ? "border-[#C6E2D5] bg-[#EFF7F2] text-emerald-deep"
                          : "border-line bg-bone text-muted"
                      )}
                    >
                      {flagValue ? "published" : "hidden"}
                    </span>
                  ) : null}

                  <div className="flex items-center gap-2">
                    {statusField ? (
                      <AdminButton
                        tone="ghost"
                        className="px-3"
                        disabled={busyId === id}
                        title="Toggle published / draft"
                        onClick={() =>
                          void toggleFlag(
                            row,
                            "status",
                            String(row.status) === "published" ? "draft" : "published"
                          )
                        }
                      >
                        {String(row.status) === "published" ? "Unpublish" : "Publish"}
                      </AdminButton>
                    ) : null}
                    {publishedField ? (
                      <AdminButton
                        tone="ghost"
                        className="px-3"
                        disabled={busyId === id}
                        title="Toggle visibility"
                        onClick={() => void toggleFlag(row, "published", !row.published)}
                      >
                        {row.published ? "Hide" : "Publish"}
                      </AdminButton>
                    ) : null}
                    <AdminButton
                      tone="neutral"
                      className="px-3"
                      onClick={() => openEdit(row)}
                    >
                      <Pencil className="h-4 w-4" />
                      <span className="sr-only">Edit</span>
                    </AdminButton>
                    <AdminButton
                      tone="danger"
                      className="px-3"
                      disabled={busyId === id}
                      onClick={() => void handleDelete(row)}
                    >
                      {busyId === id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                      <span className="sr-only">Delete</span>
                    </AdminButton>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </AdminCard>

      {editing ? (
        <AdminCard>
          <AdminSectionTitle
            title={
              editingId === null ? `New ${resource.singular}` : `Edit ${resource.singular}`
            }
            description={
              editingId === null
                ? "Fill in the details below and save."
                : `Record #${editingId}`
            }
            action={
              <div className="flex items-center gap-2">
                <AdminButton tone="neutral" onClick={closeEditor}>
                  <X className="h-4 w-4" />
                  Cancel
                </AdminButton>
                <AdminButton onClick={handleSave} disabled={saving}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Save
                </AdminButton>
              </div>
            }
          />
          <div className="grid grid-cols-1 gap-5 p-6 md:grid-cols-2">
            {resource.fields.map((field) => (
              <div key={field.name} className={cn(isWide(field) && "md:col-span-2")}>
                {field.readOnly ? (
                  <div>
                    <p className="mb-1.5 text-[13px] font-medium text-ink">
                      {field.label}
                    </p>
                    <div className="flex items-center gap-2 rounded-xl border border-dashed border-line bg-bone/60 px-3.5 py-2.5">
                      <span className="flex-1 truncate font-mono text-[13px] text-muted">
                        {String(editing[field.name] ?? "") || "Generated on save"}
                      </span>
                      <button
                        type="button"
                        className="text-muted transition-colors hover:text-emerald"
                        title="Copy"
                        onClick={() => {
                          const value = String(editing[field.name] ?? "");
                          if (value) void navigator.clipboard.writeText(value);
                        }}
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                    </div>
                    {field.help ? (
                      <p className="mt-1 text-xs text-muted">{field.help}</p>
                    ) : null}
                  </div>
                ) : (
                  <AdminFieldInput
                    field={field}
                    value={editing[field.name]}
                    onChange={(value) => updateField(field.name, value)}
                    disabled={saving}
                  />
                )}
              </div>
            ))}
          </div>
        </AdminCard>
      ) : null}
    </div>
  );
}
