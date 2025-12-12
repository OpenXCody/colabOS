/**
 * ColabOS Entity Configuration
 * 
 * Maps logical device names to controller entity IDs.
 * Edit these values to match your controller configuration.
 */

export const ENTITIES = {
  // Climate Control
  climate: {
    main: "climate.colab_hvac",
  },

  // Lighting
  lights: {
    ceiling: "light.colab_ceiling",
    workbench: "light.colab_workbench",
  },

  // Connection / Connectivity
  connection: {
    ping: "sensor.starlink_ping",
    connected: "binary_sensor.starlink_connected",
  },
} as const;

// Flat list of all entity IDs for batch fetching
export const ALL_ENTITY_IDS = [
  ENTITIES.climate.main,
  ENTITIES.lights.ceiling,
  ENTITIES.lights.workbench,
  ENTITIES.connection.ping,
  ENTITIES.connection.connected,
] as const;

// Type helper for entity IDs
export type EntityId = (typeof ALL_ENTITY_IDS)[number];
