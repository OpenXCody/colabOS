# ColabOS API Contract

This document defines the API endpoints for the ColabOS backend. The backend acts as a proxy to Home Assistant, keeping authentication server-side only.

---

## Authentication

- **HA_TOKEN** is stored server-side only via environment variable
- The browser never receives or stores the Home Assistant token
- All HA API calls are proxied through the backend

---

## Endpoints

### 1. Health Check

```
GET /api/health
```

Returns server health status.

**Response:**
```json
{
  "ok": true
}
```

**Example:**
```bash
curl http://localhost:5000/api/health
```

---

### 2. Get Entity State

```
GET /api/ha/states/:entityId
```

Proxies to Home Assistant `GET /api/states/{entityId}`.

**Parameters:**
- `entityId` (path) - The Home Assistant entity ID (e.g., `climate.colab_hvac`)

**Success Response (200):**
```json
{
  "entity_id": "climate.colab_hvac",
  "state": "heat",
  "attributes": {
    "hvac_modes": ["off", "heat", "cool", "auto"],
    "current_temperature": 21.5,
    "temperature": 22,
    "friendly_name": "COLAB HVAC"
  },
  "last_changed": "2024-01-15T10:30:00.000Z",
  "last_updated": "2024-01-15T10:35:00.000Z"
}
```

**Error Response (4xx/5xx):**
```json
{
  "ok": false,
  "error": "Entity not found",
  "details": {
    "entity_id": "climate.colab_hvac"
  }
}
```

**Example:**
```bash
curl http://localhost:5000/api/ha/states/climate.colab_hvac
```

```bash
curl http://localhost:5000/api/ha/states/light.colab_ceiling
```

---

### 3. Call Service

```
POST /api/ha/services/:domain/:service
```

Proxies to Home Assistant `POST /api/services/{domain}/{service}` with JSON body forwarded.

**Parameters:**
- `domain` (path) - The service domain (e.g., `light`, `climate`, `switch`)
- `service` (path) - The service name (e.g., `turn_on`, `turn_off`, `set_temperature`)

**Request Body:**
```json
{
  "entity_id": "light.colab_ceiling",
  "brightness": 255
}
```

**Success Response (200):**
```json
[
  {
    "entity_id": "light.colab_ceiling",
    "state": "on",
    "attributes": {
      "brightness": 255,
      "friendly_name": "COLAB Ceiling Light"
    }
  }
]
```

**Error Response (4xx/5xx):**
```json
{
  "ok": false,
  "error": "Service not found",
  "details": {
    "domain": "light",
    "service": "invalid_service"
  }
}
```

**Examples:**

Turn on a light:
```bash
curl -X POST http://localhost:5000/api/ha/services/light/turn_on \
  -H "Content-Type: application/json" \
  -d '{"entity_id": "light.colab_ceiling"}'
```

Turn off a light:
```bash
curl -X POST http://localhost:5000/api/ha/services/light/turn_off \
  -H "Content-Type: application/json" \
  -d '{"entity_id": "light.colab_workbench"}'
```

Set light brightness:
```bash
curl -X POST http://localhost:5000/api/ha/services/light/turn_on \
  -H "Content-Type: application/json" \
  -d '{"entity_id": "light.colab_ceiling", "brightness": 128}'
```

Set HVAC temperature:
```bash
curl -X POST http://localhost:5000/api/ha/services/climate/set_temperature \
  -H "Content-Type: application/json" \
  -d '{"entity_id": "climate.colab_hvac", "temperature": 22}'
```

Set HVAC mode:
```bash
curl -X POST http://localhost:5000/api/ha/services/climate/set_hvac_mode \
  -H "Content-Type: application/json" \
  -d '{"entity_id": "climate.colab_hvac", "hvac_mode": "cool"}'
```

---

## Error Handling

The backend passes through Home Assistant status codes. On any error, the response format is:

```json
{
  "ok": false,
  "error": "Human-readable error message",
  "details": {}  // Optional: additional context
}
```

| Status | Meaning |
|--------|---------|
| 200 | Success |
| 400 | Bad request (invalid entity ID or body) |
| 401 | HA token invalid or missing |
| 404 | Entity or service not found |
| 500 | Internal server error |
| 502 | Home Assistant unreachable |
