# IoT Device Management Dashboard

A static, browser-based dashboard prototype for viewing an IoT device fleet, maintaining a local device inventory, and preparing controller SMS command previews.

## Project structure

```text
iot-device-management-dashboard/
├── index.html   # Page structure and dashboard sections
├── styles.css   # Layout, responsive styling and SCADA-inspired visuals
├── app.js       # Device data, rendering, navigation and interactions
└── README.md    # Setup notes and current integration boundaries
```

## Run locally

1. Clone or download this repository.
2. Open the project folder in VS Code.
3. Start `index.html` with the VS Code Live Server extension, or use another local static HTTP server.
4. Open the local URL shown by the server.

No npm install or build step is required for the current static frontend.

## Current functionality

- Dashboard cards, device search and status filters.
- Manage Devices page with add, edit, delete and view actions.
- Device details and valve status display.
- Controller Management tabs for configuration, alarms, controller actions and firmware update.
- SMS command preview generation for the controller forms.
- Browser-local persistence using `localStorage`.

## Important integration boundaries

- The initial device list is sample data. Its connection and valve states are not live hardware readings.
- Device inventory changes are stored in the current browser only. They are not shared with other users or devices.
- Controller forms prepare command strings for review. They do not send SMS messages.
- Valve OPEN/CLOSE actions make a POST request to `/api/devices/:id/command`. A compatible backend must implement this endpoint and return the expected command-delivery and hardware-acknowledgement fields. No backend implementation is included in this repository.
- The SMS command formats shown in the preview must be checked against the actual controller protocol documentation before connecting to hardware.

## Before production use

1. Connect a real device registry and authentication/authorization layer.
2. Implement and secure the command API and SMS gateway integration on the server.
3. Validate incoming SMS messages and controller acknowledgements.
4. Add automated tests for device management, command formatting and API failures.
5. Replace sample device states with verified telemetry from the hardware.

Never treat a generated command preview as proof that a command was delivered or executed.
