# ColabOS Control Panel Design Guidelines

## Design Approach: Functional Dashboard System
**Rationale**: This is a utility-focused control panel for appliance management, optimized for touchscreen interaction on Raspberry Pi. Design prioritizes clarity, efficiency, and touch-friendly controls over visual marketing elements.

**Core Principle**: Industrial control aesthetic matching COLAB's technical brand identity. Clean, minimal interface where every element serves a functional purpose.

---

## Typography System

**Font Family**: Oxanium (exclusively) - already established in COLAB brand
- **Dashboard Title**: 32px, weight 600, tracking 0.02em
- **Section Headers**: 20px, weight 500, tracking 0.025em  
- **Device Names**: 16px, weight 500, tracking 0.02em
- **Status Text/Values**: 14px, weight 400, tracking 0.025em
- **Metadata/Timestamps**: 12px, weight 400, muted foreground

---

## Layout System

**Spacing Primitives**: Tailwind units of **4, 6, and 8** (p-4, gap-6, m-8)
- Card padding: p-6
- Grid gaps: gap-4 or gap-6
- Section spacing: space-y-8
- Touch target minimum: 48px (h-12 or larger)

**Container Strategy**:
- Full viewport layout with sidebar navigation (collapsible)
- Main content area: max-w-7xl with px-6 py-8
- Responsive grid: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 for device cards

---

## Component Library

### Navigation
- **Sidebar**: Fixed left sidebar (w-64) with COLAB logo at top, collapsible to icon-only on mobile
- **Nav Items**: Large touch targets (h-12), icon + label, active state with subtle elevation
- **Sections**: Devices, Rooms, Automations, Settings

### Device Cards
- **Structure**: Card component with border, rounded corners (var(--radius))
- **Header**: Device name + status indicator (dot: green/yellow/red/gray)
- **Body**: Current state/value in large text, last updated timestamp
- **Controls**: Toggle switches, sliders, or action buttons depending on device type
- **Dimensions**: min-h-[180px], ensures consistent grid alignment

### Control Elements
- **Toggle Switches**: Custom styled using provided theme, minimum 48px touch target
- **Sliders**: Track height of 8px, thumb size 24px for easy touch manipulation
- **Buttons**: Primary actions use primary background, minimum h-12, rounded-md

### Status Indicators
- **Real-time Badges**: Small dot + text, positioned in card header
- **Connection Status**: Global indicator in top-right showing Home Assistant connectivity
- **Loading States**: Subtle skeleton loaders or spinners, never block interaction

### Data Displays
- **Metric Cards**: Large numeric value with unit, change indicator (↑↓), sparkline optional
- **Timeline/History**: Simple list of recent events with timestamps
- **Room Overview**: Grid of device status at-a-glance

---

## Interaction Patterns

- **No hover states**: Design assumes touchscreen, all states must be visible without hover
- **Clear active states**: Use elevation and theme's active-elevate utilities
- **Immediate feedback**: Controls update optimistically, show loading only on failure
- **Pull to refresh**: Optional swipe gesture for manual data refresh
- **Touch gestures**: Swipe to reveal additional controls or delete actions

---

## Visual Treatment

- **Elevation**: Minimal use - cards have subtle border, no heavy shadows (matches COLAB's flat aesthetic)
- **Animations**: NONE except loading spinners and toggle state transitions (100-200ms)
- **Icons**: Lucide React icons exclusively - use for device types, actions, status
- **Backgrounds**: Solid backgrounds only (var(--background), var(--card)), no gradients or images

---

## Kiosk Mode Optimizations

- **Auto-hide navigation**: Sidebar auto-collapses after 30s inactivity, expands on edge swipe
- **Large text mode**: All text sizes scale 1.25x for visibility from distance
- **Screen timeout**: Dim screen after 2 minutes, wake on touch
- **Full-screen layout**: No browser chrome, app fills entire viewport
- **Orientation lock**: Landscape mode forced for Raspberry Pi display

---

## Dashboard Views

1. **Overview**: 3-column grid of most-used devices, quick stats, recent activity
2. **Rooms**: Grouped device cards by physical location
3. **All Devices**: Searchable/filterable list view with sorting options
4. **Automations**: Status of running automations, enable/disable toggles
5. **Settings**: Home Assistant connection, display preferences, system info

---

## Images
**No hero images or decorative imagery** - this is a functional dashboard. Only icons and device-specific imagery if Home Assistant provides entity pictures.

---

## Accessibility
- Minimum 48px touch targets throughout
- WCAG AA contrast ratios maintained (already satisfied by provided theme tokens)
- Clear focus indicators for keyboard navigation (outline-2 outline-ring)
- Screen reader labels on all interactive elements
- Semantic HTML structure (main, nav, section, article)