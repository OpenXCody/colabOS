const API_BASE = "/api";

export interface ApiError {
  ok: false;
  error: string;
  details?: unknown;
}

export interface HealthResponse {
  ok: true;
  backend: boolean;
  homeAssistant: boolean;
}

export interface EntityState {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
  last_changed?: string;
  last_updated?: string;
}

export async function getHealth(): Promise<HealthResponse> {
  const res = await fetch(`${API_BASE}/health`);
  if (!res.ok) {
    const err = await res.json();
    throw err;
  }
  return res.json();
}

export async function getEntityState(entityId: string): Promise<EntityState> {
  const res = await fetch(`${API_BASE}/ha/states/${encodeURIComponent(entityId)}`);
  if (!res.ok) {
    const err = await res.json();
    throw err;
  }
  return res.json();
}

export async function callService(
  domain: string,
  service: string,
  payload: Record<string, unknown>
): Promise<unknown> {
  const res = await fetch(`${API_BASE}/ha/services/${encodeURIComponent(domain)}/${encodeURIComponent(service)}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json();
    throw err;
  }
  return res.json();
}

export interface SetupResponse {
  ok: boolean;
  message?: string;
  error?: string;
}

export async function runSetup(): Promise<SetupResponse> {
  const res = await fetch(`${API_BASE}/setup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
  });
  return res.json();
}
