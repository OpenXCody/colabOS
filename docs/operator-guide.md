# ColabOS Operator Guide

## What is ColabOS?

ColabOS is the control panel for your COLAB appliance. It displays the current status of your equipment and allows you to adjust settings when needed.

The control panel runs on a touchscreen display built into your COLAB unit. It communicates with the Home Assistant system that manages your appliances.

---

## Dashboard Overview

When you turn on your COLAB unit, you will see the main dashboard with several cards showing different systems.

### HVAC Card

This card shows your heating, ventilation, and air conditioning status.

- **Current temperature**: The actual temperature measured by the sensor
- **Target temperature**: The temperature the system is trying to reach
- **Mode**: Shows whether the system is heating, cooling, set to auto, or turned off

### Lights Card

This card shows the status of your workspace lighting.

- **Ceiling light**: Main overhead lighting
- **Workbench light**: Task lighting for your work area
- A green dot means the light is ON
- A gray dot means the light is OFF

### Starlink Card

This card shows your internet connection status.

- **Connection**: Shows whether Starlink is connected or disconnected
- **Ping**: Shows the response time to the internet (lower is better)
- A green dot means you are connected
- A red dot means you are disconnected

---

## Status Banner

At the top of the screen, you will see a colored banner showing the system status:

| Color | Meaning |
|-------|---------|
| **Green** | All systems working normally |
| **Yellow** | Control panel is working, but cannot reach Home Assistant |
| **Red** | Control panel cannot connect to the backend server |

---

## How to Unlock Controls

For safety, all controls are locked by default. You cannot change settings until you unlock them.

**To unlock controls:**

1. Look at the top-right corner of the screen
2. Find the "Unlock Controls" toggle switch
3. Tap the switch to turn it ON
4. The lock icon will change to an unlocked icon
5. Controls will no longer be grayed out

**When unlocked, you can:**

- Turn lights on or off
- Adjust light brightness
- Change HVAC mode (heat, cool, auto, off)
- Adjust target temperature

Controls will remain unlocked until you toggle them off again.

---

## What Does "Not configured" Mean?

If you see "Not configured (set up in Home Assistant)" on any card, it means:

- The sensor or device for that system has not been set up yet
- Home Assistant does not recognize that device
- There may be a wiring or configuration issue

**What to do:**

1. Note which card shows the message
2. Contact your COLAB support technician
3. They will configure the device in Home Assistant

This is NOT an error with the control panel itself.

---

## Troubleshooting

### Yellow Banner: "Home Assistant unreachable"

The control panel is working, but it cannot communicate with Home Assistant.

**Try these steps:**

1. Wait 30 seconds and see if it reconnects automatically
2. Check that the Home Assistant container is running
3. Restart the COLAB unit if the problem persists

### Red Banner: "Backend unreachable"

The control panel cannot connect to its own server.

**Try these steps:**

1. Wait 10 seconds for an automatic retry
2. Refresh the page (if you have a keyboard, press F5)
3. Restart the COLAB unit

### Cards Show "Not configured" for Everything

If all cards show "Not configured":

1. Check the status banner - is it yellow or red?
2. If yellow: Home Assistant is not responding
3. If green but still shows "Not configured": Devices need to be set up in Home Assistant

### Screen is Blank or Frozen

1. Wait 30 seconds - the system may be starting up
2. Tap the screen to wake it if it has gone to sleep
3. If still frozen, restart the COLAB unit

---

## Restarting the COLAB Unit

If you need to restart the system:

1. Locate the power switch on the COLAB unit
2. Turn it OFF
3. Wait 10 seconds
4. Turn it back ON
5. Wait 2-3 minutes for all systems to start

The dashboard will appear automatically once the system is ready.

---

## Getting Help

If you cannot resolve an issue using this guide:

1. Note the exact error message or status you see
2. Note which cards are affected
3. Contact COLAB support with this information
