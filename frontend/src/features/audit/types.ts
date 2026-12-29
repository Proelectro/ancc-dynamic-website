export type JsonValue = null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue };

export type AuditEntry = {
  id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  entity_label: string | null;
  actor: { id: string; name: string; kerberos_id: string } | null;
  before: JsonValue;
  after: JsonValue;
  ip: string | null;
  created_at: string;
};

export type AuditList = { items: AuditEntry[]; total: number; page: number; page_size: number };
export type AuditFilterOptions = { entity_types: string[]; actions: string[] };
export type AuditQuery = {
  page: string;
  page_size: string;
  entity_type: string;
  actor: string;
  action: string;
  from: string;
  to: string;
};
