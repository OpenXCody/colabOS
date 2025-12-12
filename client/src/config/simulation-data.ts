import type { EntityState, HealthResponse } from "@/lib/api";

export const SIMULATION_HEALTH: HealthResponse = {
  ok: true,
  backend: true,
  homeAssistant: true,
};

export const SIMULATION_CLIMATE: EntityState = {
  entity_id: "climate.colab_hvac",
  state: "cool",
  attributes: {
    current_temperature: 72,
    temperature: 70,
    target_temp_high: 74,
    target_temp_low: 68,
    hvac_mode: "cool",
    hvac_modes: ["off", "cool", "heat", "auto"],
    hvac_action: "cooling",
    current_humidity: 45,
    fan_mode: "auto",
    fan_modes: ["auto", "low", "medium", "high"],
    friendly_name: "COLAB HVAC",
  },
  last_changed: new Date().toISOString(),
  last_updated: new Date().toISOString(),
};

export const SIMULATION_CONNECTION: EntityState = {
  entity_id: "binary_sensor.starlink_connected",
  state: "on",
  attributes: {
    friendly_name: "Starlink Connected",
  },
  last_changed: new Date().toISOString(),
  last_updated: new Date().toISOString(),
};

export const SIMULATION_STARLINK_STATS = {
  download_speed: 185.4,
  upload_speed: 22.8,
  latency: 32,
  signal_quality: 98,
  uptime_hours: 2847,
  data_used_gb: 1284.5,
};

export const SIMULATION_CONTROLS = {
  lights: [
    { id: "light.main_bay", name: "Main Bay Lights", state: "on", brightness: 100 },
    { id: "light.office", name: "Office Lights", state: "on", brightness: 80 },
    { id: "light.exterior", name: "Exterior Lights", state: "off", brightness: 0 },
    { id: "light.storage", name: "Storage Bay Lights", state: "off", brightness: 0 },
  ],
  outlets: [
    { id: "switch.outlet_1", name: "Workbench Outlet", state: "on" },
    { id: "switch.outlet_2", name: "Equipment Bay", state: "on" },
    { id: "switch.outlet_3", name: "Office Outlet", state: "on" },
    { id: "switch.outlet_4", name: "Spare Outlet", state: "off" },
  ],
};

export const SIMULATION_INVENTORY = [
  { id: "inv_001", name: "Solar Panels", quantity: 12, location: "Storage Bay A", status: "available" },
  { id: "inv_002", name: "Battery Modules", quantity: 8, location: "Storage Bay A", status: "available" },
  { id: "inv_003", name: "Network Equipment", quantity: 4, location: "Office", status: "in_use" },
  { id: "inv_004", name: "HVAC Filters", quantity: 6, location: "Maintenance", status: "available" },
  { id: "inv_005", name: "Power Inverters", quantity: 2, location: "Equipment Bay", status: "in_use" },
  { id: "inv_006", name: "Cabling Spools", quantity: 15, location: "Storage Bay B", status: "available" },
];
