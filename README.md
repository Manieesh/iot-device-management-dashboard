# IoT Device Management Dashboard

A React + Vite frontend for IoT device inventory, valve status, and controller command previews.

## Technology stack

- React 18 and JSX
- Vite 5
- CSS3 responsive styling
- React Hooks for UI state
- Browser LocalStorage for local device inventory
- Fetch API for the optional valve command backend
- Git and GitHub

## Run locally

1. Install Node.js (LTS).
2. Open this project folder in a terminal.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open the local URL printed by Vite (normally `http://localhost:5173`).

Create a production build with `npm run build`; preview it with `npm run preview`.

## Current functionality

- Dashboard summary, device search and status filters.
- Manage Devices with add, edit, delete and view actions.
- Device details and SCADA-style valve status display.
- Controller Management tabs for configuration, alarms, controller actions and firmware update.
- Ten controller SMS command preview functions.
- Local browser persistence through `localStorage`.

## Integration boundaries

- Initial device records are sample data, not live hardware telemetry.
- Inventory changes are stored in the current browser only.
- Controller forms prepare SMS command strings; they do not send SMS.
- Valve OPEN/CLOSE actions call `POST /api/devices/:id/command`. A compatible backend must implement this endpoint and return command-delivery and hardware-acknowledgement fields.
- No backend, database, authentication service, or SMS gateway is included.
- Verify SMS command formats against the actual controller protocol before connecting to hardware.

Never treat a command preview as proof that a command was delivered or executed.
