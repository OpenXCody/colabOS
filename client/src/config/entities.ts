/**
 * ColabOS Entity Configuration
 * 
 * Maps logical device names to Home Assistant entity IDs.
 * Edit these values to match your Home Assistant configuration.
 */

export const ENTITIES = {
  // HVAC / Climate Control
  hvac: {
    main: "climate.colab_hvac",
  },

  // Lighting
  lights: {
    ceiling: "light.colab_ceiling",
    workbench: "light.colab_workbench",
  },

  // Starlink / Connectivity
  starlink: {
    ping: "sensor.starlink_ping",
    connected: "binary_sensor.starlink_connected",
  },
} as const;

// Flat list of all entity IDs for batch fetching
export const ALL_ENTITY_IDS = [
  ENTITIES.hvac.main,
  ENTITIES.lights.ceiling,
  ENTITIES.lights.workbench,
  ENTITIES.starlink.ping,
  ENTITIES.starlink.connected,
] as const;

// Type helper for entity IDs
export type EntityId = (typeof ALL_ENTITY_IDS)[number];
