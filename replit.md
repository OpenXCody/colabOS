# ColabOS Control Panel

## Overview

ColabOS is a local control panel for COLAB appliance management, designed to run on a Raspberry Pi touchscreen. It provides a dashboard interface for monitoring and controlling HVAC, lighting, and Starlink connectivity through Home Assistant integration. The backend acts as a secure proxy to Home Assistant, keeping authentication server-side only.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack Query for server state with polling-based updates (4-second intervals)
- **UI Components**: shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens following COLAB brand guidelines
- **Typography**: Oxanium font family exclusively
- **Design Focus**: Touch-friendly controls optimized for embedded touchscreen displays
- **Responsive Layouts**: Automatic landscape/portrait detection with distinct layouts for each orientation

### Backend Architecture
- **Runtime**: Node.js with Express
- **Purpose**: Proxy layer between frontend and Home Assistant API
- **Security**: Home Assistant token stored server-side only via `HA_TOKEN` environment variable
- **Build System**: Vite for frontend, esbuild for server bundling
- **API Pattern**: RESTful proxy endpoints that forward requests to Home Assistant

### Key Design Decisions
1. **No local database**: All state comes from Home Assistant - the app is stateless by design
2. **Polling over WebSockets**: Simple polling mechanism for real-time updates, appropriate for embedded use case
3. **Security-first proxy**: Browser never receives HA token; all API calls routed through backend
4. **Page visibility awareness**: Polling pauses when tab/app is not visible to save resources
5. **Simulation mode**: Demo mode (passcode: "demo") shows realistic equipment data for sales/demos

### Responsive Layout System
- **Portrait Mode** (mobile/narrow): Single-column layout with hero image at top, menu rows below
- **Landscape Mode** (tablet/wide): Tesla-style two-column layout
  - Left panel: Full-height hero image with interactive hotspot icons (Climate, Connection, Controls, Inventory)
  - Right panel (400px): "Systems" header + stacked summary cards with live status
- Orientation detected via `useOrientation` hook (`client/src/hooks/use-orientation.tsx`)
- Landscape shell component: `client/src/components/LandscapeShell.tsx`
- Touch targets >= 48px with generous spacing for shop-floor touchscreen use

### Entity Configuration
Home Assistant entity IDs are centralized in `client/src/config/entities.ts` for easy customization per deployment.

### Simulation Mode
- Activated via long-press (5 seconds) on the COLAB hero text, then entering passcode "demo"
- When enabled, displays realistic dummy data for all systems (HVAC, Starlink, inventory)
- Inventory includes standard COLAB equipment catalog:
  - Langmuir MR-1 CNC, Prusa XL Core 3D printers (x2)
  - Workstations #1-4, Soldering Stations #1-2
  - Hand Tools (200 items), Power Tools (11 items)
  - Consumables Kits: Electronics, Drones, Soldering, 3D Printer
- Each inventory item has detailed descriptions and lists of included attachments
- Simulation data defined in `client/src/config/simulation-data.ts`

## External Dependencies

### Required Environment Variables
- `DATABASE_URL`: PostgreSQL connection string (for Drizzle ORM, though currently unused)
- `HA_BASE_URL`: Home Assistant instance URL (defaults to `http://localhost:8123`)
- `HA_TOKEN`: Long-lived access token for Home Assistant API authentication

### Third-Party Services
- **Home Assistant**: Primary integration point for appliance control (HVAC, lights, sensors)
- **Starlink**: Internet connectivity monitoring via Home Assistant sensors

### Database
- PostgreSQL configured via Drizzle ORM (schema in `shared/schema.ts`)
- Currently unused as all state comes from Home Assistant
- Available for future features like audit logging or local caching

### Key NPM Dependencies
- `@tanstack/react-query`: Server state management
- `drizzle-orm` / `drizzle-kit`: Database ORM and migrations
- `wouter`: Client-side routing
- `express`: Backend server framework
- Radix UI primitives: Accessible UI components