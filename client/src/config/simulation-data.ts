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

export interface InventoryAttachment {
  id: string;
  name: string;
  description?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  location: string;
  status: "available" | "in_use" | "maintenance";
  description: string;
  category: "equipment" | "workstation" | "tools" | "consumables";
  image?: string;
  attachments?: InventoryAttachment[];
}

export const SIMULATION_INVENTORY: InventoryItem[] = [
  {
    id: "inv_001",
    name: "Langmuir MR-1 CNC",
    quantity: 1,
    location: "Main Bay",
    status: "available",
    category: "equipment",
    description: "Precision CNC gantry mill for metal and wood machining. 18\" x 12\" x 5\" travel with closed-loop stepper motors.",
    attachments: [
      { id: "att_001", name: "Spindle Assembly", description: "1.5kW ER20 spindle" },
      { id: "att_002", name: "Tool Kit", description: "Collets and wrenches" },
      { id: "att_003", name: "Coolant System", description: "Mist coolant with reservoir" },
    ],
  },
  {
    id: "inv_002",
    name: "Prusa XL Core",
    quantity: 1,
    location: "3D Print Station",
    status: "available",
    category: "equipment",
    description: "Large-format CoreXY 3D printer with 360x360x360mm build volume. Multi-tool capability for multi-material prints.",
    attachments: [
      { id: "att_004", name: "Tool Head #1", description: "0.4mm nozzle, PLA/PETG" },
      { id: "att_005", name: "Build Plate", description: "Textured PEI spring steel" },
    ],
  },
  {
    id: "inv_003",
    name: "Prusa XL Core",
    quantity: 1,
    location: "3D Print Station",
    status: "in_use",
    category: "equipment",
    description: "Large-format CoreXY 3D printer with 360x360x360mm build volume. Multi-tool capability for multi-material prints.",
    attachments: [
      { id: "att_006", name: "Tool Head #1", description: "0.4mm nozzle, PLA/PETG" },
      { id: "att_007", name: "Build Plate", description: "Smooth PEI spring steel" },
    ],
  },
  {
    id: "inv_004",
    name: "Workstation #1",
    quantity: 1,
    location: "Office Area",
    status: "available",
    category: "workstation",
    description: "High-performance workstation for CAD/CAM and design work. Dual monitor setup with ergonomic peripherals.",
  },
  {
    id: "inv_005",
    name: "Workstation #2",
    quantity: 1,
    location: "Office Area",
    status: "in_use",
    category: "workstation",
    description: "High-performance workstation for CAD/CAM and design work. Dual monitor setup with ergonomic peripherals.",
  },
  {
    id: "inv_006",
    name: "Workstation #3",
    quantity: 1,
    location: "Main Bay",
    status: "available",
    category: "workstation",
    description: "Rugged workstation for shop floor use. Touchscreen interface with industrial-rated components.",
  },
  {
    id: "inv_007",
    name: "Workstation #4",
    quantity: 1,
    location: "Main Bay",
    status: "available",
    category: "workstation",
    description: "Rugged workstation for shop floor use. Touchscreen interface with industrial-rated components.",
  },
  {
    id: "inv_008",
    name: "Soldering Station #1",
    quantity: 1,
    location: "Electronics Bench",
    status: "available",
    category: "equipment",
    description: "Professional soldering and rework station with adjustable temperature control and fume extraction.",
    attachments: [
      { id: "att_008", name: "Soldering Iron", description: "T12 compatible tips" },
      { id: "att_009", name: "Hot Air Gun", description: "SMD rework capable" },
      { id: "att_010", name: "Fume Extractor", description: "Carbon filter system" },
    ],
  },
  {
    id: "inv_009",
    name: "Soldering Station #2",
    quantity: 1,
    location: "Electronics Bench",
    status: "available",
    category: "equipment",
    description: "Professional soldering and rework station with adjustable temperature control and fume extraction.",
    attachments: [
      { id: "att_011", name: "Soldering Iron", description: "T12 compatible tips" },
      { id: "att_012", name: "Hot Air Gun", description: "SMD rework capable" },
    ],
  },
  {
    id: "inv_010",
    name: "Hand Tools",
    quantity: 200,
    location: "Tool Cabinets",
    status: "available",
    category: "tools",
    description: "Complete hand tool collection for fabrication, assembly, and maintenance operations.",
    attachments: [
      { id: "att_013", name: "Screwdriver Sets", description: "Phillips, flat, Torx, hex" },
      { id: "att_014", name: "Wrenches", description: "Metric and SAE sets" },
      { id: "att_015", name: "Pliers & Cutters", description: "Needle nose, diagonal, lineman" },
      { id: "att_016", name: "Measuring Tools", description: "Calipers, tape measures, squares" },
      { id: "att_017", name: "Hammers & Mallets", description: "Ball peen, rubber, dead blow" },
      { id: "att_018", name: "Files & Rasps", description: "Metal and wood finishing" },
    ],
  },
  {
    id: "inv_011",
    name: "Power Tools",
    quantity: 11,
    location: "Tool Cabinets",
    status: "available",
    category: "tools",
    description: "Cordless and corded power tools for cutting, drilling, grinding, and finishing operations.",
    attachments: [
      { id: "att_019", name: "Cordless Drill", description: "20V brushless" },
      { id: "att_020", name: "Impact Driver", description: "20V brushless" },
      { id: "att_021", name: "Circular Saw", description: "7-1/4\" blade" },
      { id: "att_022", name: "Jigsaw", description: "Variable speed" },
      { id: "att_023", name: "Angle Grinder", description: "4-1/2\" disc" },
      { id: "att_024", name: "Orbital Sander", description: "5\" random orbit" },
      { id: "att_025", name: "Reciprocating Saw", description: "Variable speed" },
      { id: "att_026", name: "Heat Gun", description: "Dual temperature" },
      { id: "att_027", name: "Rotary Tool", description: "Variable speed with accessories" },
      { id: "att_028", name: "Oscillating Tool", description: "Multi-function" },
      { id: "att_029", name: "Router", description: "1-3/4 HP plunge router" },
    ],
  },
  {
    id: "inv_012",
    name: "Consumables Kit: Electronics",
    quantity: 1,
    location: "Storage Bay A",
    status: "available",
    category: "consumables",
    description: "Electronic components and supplies for prototyping and repair work.",
    attachments: [
      { id: "att_030", name: "Solder Wire", description: "Lead-free, various gauges" },
      { id: "att_031", name: "Flux", description: "No-clean and rosin types" },
      { id: "att_032", name: "Heat Shrink", description: "Assorted sizes" },
      { id: "att_033", name: "Wire Assortment", description: "22-30 AWG solid and stranded" },
      { id: "att_034", name: "Connectors", description: "JST, Dupont, terminal blocks" },
    ],
  },
  {
    id: "inv_013",
    name: "Consumables Kit: Drones",
    quantity: 1,
    location: "Storage Bay A",
    status: "available",
    category: "consumables",
    description: "Drone building and repair supplies including motors, ESCs, and frame components.",
    attachments: [
      { id: "att_035", name: "Propellers", description: "Various sizes and pitches" },
      { id: "att_036", name: "Motors", description: "Brushless outrunners" },
      { id: "att_037", name: "ESCs", description: "30A-50A rated" },
      { id: "att_038", name: "Flight Controllers", description: "F4/F7 based" },
      { id: "att_039", name: "Carbon Fiber", description: "Sheets and tubes" },
    ],
  },
  {
    id: "inv_014",
    name: "Consumables Kit: Soldering",
    quantity: 1,
    location: "Electronics Bench",
    status: "available",
    category: "consumables",
    description: "Soldering supplies and consumables for electronics work.",
    attachments: [
      { id: "att_040", name: "Soldering Tips", description: "T12 compatible assortment" },
      { id: "att_041", name: "Solder Wick", description: "Desoldering braid" },
      { id: "att_042", name: "Tip Tinner", description: "Tip cleaning compound" },
      { id: "att_043", name: "Cleaning Sponges", description: "Brass wool and cellulose" },
    ],
  },
  {
    id: "inv_015",
    name: "Consumables Kit: 3D Printer",
    quantity: 1,
    location: "3D Print Station",
    status: "available",
    category: "consumables",
    description: "3D printing filaments and maintenance supplies.",
    attachments: [
      { id: "att_044", name: "PLA Filament", description: "1.75mm, various colors" },
      { id: "att_045", name: "PETG Filament", description: "1.75mm, various colors" },
      { id: "att_046", name: "Nozzles", description: "0.4mm and 0.6mm brass" },
      { id: "att_047", name: "Build Surface", description: "PEI sheets and glue sticks" },
      { id: "att_048", name: "Lubricants", description: "PTFE grease and oil" },
    ],
  },
];
