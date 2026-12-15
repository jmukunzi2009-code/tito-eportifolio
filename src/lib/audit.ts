// Server-only helper for recording administrative actions.
import { getPool } from "@/lib/db";

export interface AuditInput {
  adminId?: number | null;
  adminEmail?: string | null;
  action: string;
  entity: string;
  entityId?: number | null;
  detail?: string | null;
}

/**
 * Append an entry to the audit log.
 * Auditing must never break the primary operation, so failures are swallowed.
 */
export async function recordAudit(input: AuditInput): Promise<void> {
  try {
    await getPool().query(
      `INSERT INTO audit_logs (admin_id, admin_email, action, entity, entity_id, detail)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        input.adminId ?? null,
        input.adminEmail ?? null,
        input.action,
        input.entity,
        input.entityId ?? null,
        input.detail ?? null,
      ]
    );
  } catch (error) {
    console.error("[audit] failed to record entry", error);
  }
}
