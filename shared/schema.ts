import { z } from "zod";

export const DeviceType = z.enum([
  "light",
  "switch", 
  "sensor",
  "climate",
  "fan",
  "cover",
  "lock",
  "media_player",
  "camera",
  "vacuum",
  "binary_sensor"
]);
export type DeviceType = z.infer<typeof DeviceType>;

export const DeviceState = z.enum(["on", "off", "unavailable", "unknown"]);
export type DeviceState = z.infer<typeof DeviceState>;

export const deviceSchema = z.object({
  id: z.string(),
  entityId: z.string(),
  name: z.string(),
  type: DeviceType,
  state: DeviceState,
  attributes: z.record(z.unknown()).optional(),
  roomId: z.string().optional(),
  lastUpdated: z.string().optional(),
  icon: z.string().optional(),
});
export type Device = z.infer<typeof deviceSchema>;

export const roomSchema = z.object({
  id: z.string(),
  name: z.string(),
  icon: z.string().optional(),
  deviceIds: z.array(z.string()),
});
export type Room = z.infer<typeof roomSchema>;

export const automationSchema = z.object({
  id: z.string(),
  entityId: z.string(),
  name: z.string(),
  description: z.string().optional(),
  state: DeviceState,
  lastTriggered: z.string().optional(),
});
export type Automation = z.infer<typeof automationSchema>;

export const systemStatusSchema = z.object({
  homeAssistantConnected: z.boolean(),
  homeAssistantVersion: z.string().optional(),
  lastSync: z.string().optional(),
  deviceCount: z.number(),
  automationCount: z.number(),
});
export type SystemStatus = z.infer<typeof systemStatusSchema>;

export const settingsSchema = z.object({
  homeAssistantUrl: z.string().url().optional(),
  accessToken: z.string().optional(),
  refreshInterval: z.number().default(5000),
  kioskMode: z.boolean().default(false),
  theme: z.enum(["dark", "light", "system"]).default("dark"),
});
export type Settings = z.infer<typeof settingsSchema>;

export const insertSettingsSchema = settingsSchema.partial();
export type InsertSettings = z.infer<typeof insertSettingsSchema>;

export const deviceControlSchema = z.object({
  entityId: z.string(),
  action: z.enum(["turn_on", "turn_off", "toggle", "set_value"]),
  value: z.unknown().optional(),
});
export type DeviceControl = z.infer<typeof deviceControlSchema>;

export const apiResponseSchema = z.object({
  success: z.boolean(),
  message: z.string().optional(),
  data: z.unknown().optional(),
});
export type ApiResponse = z.infer<typeof apiResponseSchema>;
