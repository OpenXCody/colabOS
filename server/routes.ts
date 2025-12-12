import type { Express } from "express";
import type { Server } from "http";
import { HA_BASE_URL, HA_TOKEN } from "./index";

const HA_TIMEOUT_MS = 6000;

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get("/api/health", async (_req, res) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);
    
    let haReachable = false;
    try {
      const response = await fetch(`${HA_BASE_URL}/api/`, {
        headers: {
          "Authorization": `Bearer ${HA_TOKEN}`,
        },
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      haReachable = response.ok;
    } catch {
      clearTimeout(timeoutId);
      haReachable = false;
    }
    
    res.json({ 
      ok: true, 
      backend: true,
      homeAssistant: haReachable,
    });
  });

  app.post("/api/setup", async (_req, res) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
    
    try {
      const response = await fetch(`${HA_BASE_URL}/api/`, {
        headers: {
          "Authorization": `Bearer ${HA_TOKEN}`,
        },
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      
      if (response.ok) {
        res.json({ 
          ok: true, 
          message: "Connection established successfully",
        });
      } else {
        res.status(response.status).json({
          ok: false,
          error: "Controller not responding correctly",
          details: { status: response.status },
        });
      }
    } catch (err) {
      clearTimeout(timeoutId);
      
      if (err instanceof Error && err.name === "AbortError") {
        res.status(504).json({
          ok: false,
          error: "Setup timeout - controller not reachable",
        });
        return;
      }
      
      const message = err instanceof Error ? err.message : "Unknown error";
      res.status(502).json({
        ok: false,
        error: "Failed to establish connection",
        details: { message },
      });
    }
  });

  app.get("/api/ha/states/:entityId", async (req, res) => {
    const { entityId } = req.params;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), HA_TIMEOUT_MS);
    
    try {
      const response = await fetch(`${HA_BASE_URL}/api/states/${entityId}`, {
        headers: {
          "Authorization": `Bearer ${HA_TOKEN}`,
          "Content-Type": "application/json",
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const text = await response.text();
        res.status(response.status).json({
          ok: false,
          error: `Controller error: ${response.statusText}`,
          details: { entity_id: entityId, status: response.status, body: text },
        });
        return;
      }

      const data = await response.json();
      res.json(data);
    } catch (err) {
      clearTimeout(timeoutId);
      
      if (err instanceof Error && err.name === "AbortError") {
        res.status(504).json({
          ok: false,
          error: "Controller timeout",
        });
        return;
      }
      
      const message = err instanceof Error ? err.message : "Unknown error";
      res.status(502).json({
        ok: false,
        error: "Failed to connect to controller",
        details: { message },
      });
    }
  });

  app.post("/api/ha/services/:domain/:service", async (req, res) => {
    const { domain, service } = req.params;
    const body = req.body;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), HA_TIMEOUT_MS);

    try {
      const response = await fetch(`${HA_BASE_URL}/api/services/${domain}/${service}`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${HA_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const text = await response.text();
        res.status(response.status).json({
          ok: false,
          error: `Controller error: ${response.statusText}`,
          details: { domain, service, status: response.status, body: text },
        });
        return;
      }

      const data = await response.json();
      res.json(data);
    } catch (err) {
      clearTimeout(timeoutId);
      
      if (err instanceof Error && err.name === "AbortError") {
        res.status(504).json({
          ok: false,
          error: "Controller timeout",
        });
        return;
      }
      
      const message = err instanceof Error ? err.message : "Unknown error";
      res.status(502).json({
        ok: false,
        error: "Failed to connect to controller",
        details: { message },
      });
    }
  });

  return httpServer;
}
