const defaultDevices = Array.from({ length: 28 }, (_, i) => ({
  id: i + 1,
  hardwareId: `HW-${String(i + 1).padStart(3, "0")}`,
  sim: `•••• ${2301 + i}`,
  online: ![4, 9, 18, 25].includes(i + 1),
  open: ![3, 6, 10, 13, 17, 21, 25, 28].includes(i + 1),
  lastCommunication: `2026-12-23 ${String(8 + (i % 12)).padStart(2, "0")}:${String((i * 7) % 60).padStart(2, "0")}`
}));

let data = (() => { try { const saved = JSON.parse(localStorage.getItem("iotDashboardDevices")); return Array.isArray(saved) ? saved : defaultDevices; } catch { return defaultDevices; } })();
let editingDeviceId = null;
function persistDevices() {
  try {
    localStorage.setItem("iotDashboardDevices", JSON.stringify(data));
    return true;
  } catch (error) {
    alert("Changes could not be saved in this browser. Check available storage and privacy settings.");
    return false;
  }
}

let filter = "all";
let selectedId = null;
let commandInProgress = false;

const root = document.getElementById("devices");
const dashboard = document.getElementById("dashboard");
const devicePage = document.getElementById("devicePage");

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function deviceLabel(id) {
  const device = data.find(item => item.id === id);
  return device?.name || `Device ${String(id).padStart(2, "0")}`;
}

function render() {
  const q = document.getElementById("search").value.toLowerCase();
  const matchesFilter = d => {
    if (filter === "online") return d.online;
    if (filter === "offline") return !d.online;
    if (filter === "open") return d.open;
    if (filter === "closed") return !d.open;
    return true;
  };
  const list = data.filter(d =>
    matchesFilter(d) &&
    `${escapeHTML(deviceLabel(d.id))} ${escapeHTML(d.hardwareId)} ${escapeHTML(d.sim)}`.toLowerCase().includes(q)
  );

  root.innerHTML = list.map(d => `
    <article class="device" tabindex="0" role="button" data-id="${d.id}"
      aria-label="Open ${escapeHTML(deviceLabel(d.id))} details">
      <div class="device-top">
        <div class="device-name">${escapeHTML(deviceLabel(d.id))}</div>
        <span class="status ${d.online ? "" : "offline"}">${d.online ? "Online" : "Offline"}</span>
      </div>
      <div class="device-sim">SIM <span>${escapeHTML(d.sim)}</span></div>
      <div class="device-bottom">
        <span class="valve-label">Valve status</span>
        <span class="valve-state ${d.open ? "" : "closed"}">${d.open ? "OPEN" : "CLOSED"}</span>
      </div>

    </article>
  `).join("");

  document.getElementById("totalCount").textContent = data.length;
  document.getElementById("onlineCount").textContent = data.filter(d => d.online).length;
  document.getElementById("offlineCount").textContent = data.filter(d => !d.online).length;
  renderManageDevices();
}

function showDashboard() {
  selectedId = null;
  dashboard.hidden = false;
  devicePage.hidden = true;
  render();
}

function showDevice(id) {
  selectedId = id;
  commandInProgress = false;
  dashboard.hidden = true;
  devicePage.hidden = false;
  renderDevice();
  window.scrollTo(0, 0);
}

function renderDevice(commandResult = null) {
  const d = data.find(device => device.id === selectedId);
  if (!d) return;

  devicePage.innerHTML = `
    <section class="detail-page">
      <button class="back-btn" id="backButton"><span aria-hidden="true">←</span> Back to Dashboard</button>
      <div class="detail-header">
        <div class="device-heading">
          <h1>${escapeHTML(deviceLabel(d.id))}</h1>
        </div>
        <div class="connection-status">
          <span class="status ${d.online ? "" : "offline"}">${d.online ? "Online" : "Offline"}</span>
        </div>
      </div>

      <div class="detail-grid">
        <article class="detail-card">
          <h2>Information</h2>
          <dl>
            <div><dt>Hardware ID</dt><dd>${escapeHTML(d.hardwareId)}</dd></div>
            <div><dt>SIM identifier</dt><dd>${escapeHTML(d.sim)}</dd></div>
            <div><dt>Connection status</dt><dd>${d.online ? "Online" : "Offline"}</dd></div>
            <div><dt>Last communication</dt><dd>${escapeHTML(d.lastCommunication)}</dd></div>
          </dl>
        </article>

        <article class="detail-card valve-card">
          <div class="scada-card-heading">
            <div>
              <h2>Industrial Valve Control</h2>
              <p>Valve V${String(d.id).padStart(2, "0")}</p>
            </div>
            <span class="scada-state ${d.open ? "open" : "closed"}">${d.open ? "OPEN" : "CLOSED"}</span>
          </div>

          <div class="pipeline-assembly ${d.open ? "is-open" : "is-closed"}" aria-label="Valve V${String(d.id).padStart(2, "0")} visual">
            <div class="pipeline-label pipeline-in">INLET</div>
            <div class="pipe pipe-left"></div>
            <div class="valve-body">
              <div class="valve-neck"></div>
              <div class="valve-wheel"><span></span></div>
              <div class="valve-bonnet"></div>
            </div>
            <div class="pipe pipe-right"></div>
            <div class="pipeline-label pipeline-out">OUTLET</div>
          </div>

          ${commandInProgress ? '<div class="valve-processing">Processing command...</div>' : ""}
          <div class="control-buttons">
            <button class="command-btn open-command" data-action="open" ${d.online && !commandInProgress ? "" : "disabled"}><span aria-hidden="true">+</span><span>OPEN VALVE</span></button>
            <button class="command-btn close-command" data-action="close" ${d.online && !commandInProgress ? "" : "disabled"}><span aria-hidden="true">×</span><span>CLOSE VALVE</span></button>
          </div>
        </article>
      </div>


      <section class="controller-management">
<div class="management-heading"><div><h2>Controller Management</h2><p>Monitor controller information and manage its configuration.</p></div><span class="management-device">${escapeHTML(deviceLabel(d.id))}</span></div>
<div class="controller-overview">
<div class="controller-illustration" aria-hidden="true"><div class="controller-halo"><div class="controller-unit"><span class="controller-unit-brand">K</span><span class="controller-unit-name">SMART CONTROLLER</span><div class="controller-leds"><i></i><i></i><i></i></div></div></div></div>
<div class="controller-details"><h3>Controller status</h3><dl>
<div><dt>Connection</dt><dd><span class="status ${d.online ? "" : "offline"}">${d.online ? "Online" : "Offline"}</span></dd></div>
<div><dt>Hardware ID</dt><dd>${escapeHTML(d.hardwareId)}</dd></div><div><dt>SIM number</dt><dd>${escapeHTML(d.sim)}</dd></div><div><dt>Last communication</dt><dd>${escapeHTML(d.lastCommunication || "Not available")}</dd></div>
</dl></div>
<div class="controller-metrics"><div><span class="metric-symbol">⌘</span><b>10</b><small>Available functions</small></div><div><span class="metric-symbol">SMS</span><b>Preview</b><small>Command mode</small></div><div><span class="metric-symbol">↔</span><b>${d.open ? "OPEN" : "CLOSED"}</b><small>Valve state</small></div></div>
</div>
<nav class="controller-tabs" aria-label="Controller function categories"><button type="button" class="controller-tab active" data-controller-tab="configuration">⚙ <span>Configuration</span></button><button type="button" class="controller-tab" data-controller-tab="alarms">♧ <span>Alarm Management</span></button><button type="button" class="controller-tab" data-controller-tab="actions">☷ <span>Controller Actions</span></button><button type="button" class="controller-tab" data-controller-tab="firmware">⇧ <span>Firmware Update</span></button></nav>
<section class="controller-panel active" data-controller-panel="configuration" ><div class="panel-heading"><div><h3>Configuration</h3><p>Set the controller identity and internal clock.</p></div></div><div class="feature-grid"><article class="feature-card"><div class="feature-title"><span>01</span><h3>Set Serial Number</h3></div><p>Assign the controller serial number.</p><form data-feature="serial"><label>Serial number<input name="serial" maxlength="10" placeholder="e.g. PMV00004" required></label><button class="feature-submit">Set Serial Number</button></form></article><article class="feature-card"><div class="feature-title"><span>02</span><h3>Set Date &amp; Time</h3></div><p>Configure the controller real-time clock.</p><form data-feature="time" class="feature-fields"><label>Date<input name="date" type="date" required></label><label>Time<input name="time" type="time" step="1" required></label><label>Weekday<select name="weekday"><option value="0">Sunday (0)</option><option value="1">Monday (1)</option><option value="2">Tuesday (2)</option><option value="3">Wednesday (3)</option><option value="4">Thursday (4)</option><option value="5">Friday (5)</option><option value="6">Saturday (6)</option></select></label><button class="feature-submit">Update Clock</button></form></article></div></section>
<section class="controller-panel" data-controller-panel="alarms" hidden><div class="panel-heading"><div><h3>Alarm Management</h3><p>Configure scheduled alarms or review their settings.</p></div></div><div class="feature-grid"><article class="feature-card"><div class="feature-title"><span>03</span><h3>Configure Alarm</h3></div><p>Configure one of the six supported alarms.</p><form data-feature="alarm" class="feature-fields"><label>Alarm number<select name="alarm"><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option><option>6</option></select></label><label>Alarm state<select name="enabled"><option value="1">Enabled</option><option value="0">Disabled</option></select></label><label>Valve state<select name="valve"><option value="1">OPEN</option><option value="0">CLOSE</option></select></label><label>Time<input name="alarmTime" type="time" required></label><label>Weekday scheduling<select name="weekdayEnabled"><option value="0">Disabled</option><option value="1">Enabled</option></select></label><label>Weekday<select name="alarmWeekday"><option value="0">Sunday</option><option value="1">Monday</option><option value="2">Tuesday</option><option value="3">Wednesday</option><option value="4">Thursday</option><option value="5">Friday</option><option value="6">Saturday</option></select></label><button class="feature-submit">Save Alarm</button></form></article><article class="feature-card"><div class="feature-title"><span>08</span><h3>Get Alarm Information</h3></div><p>Request configured alarm details.</p><form data-feature="alarm-info"><p class="feature-note">The controller response will be displayed after backend integration.</p><button class="feature-submit">Request Alarm Details</button></form></article></div></section>
<section class="controller-panel" data-controller-panel="actions" hidden><div class="panel-heading"><div><h3>Controller Actions</h3><p>Manage controller operation and authorised mobile users.</p></div></div><div class="feature-grid"><article class="feature-card"><div class="feature-title"><span>04</span><h3>Shutdown Controller</h3></div><p>Enable or disable shutdown mode.</p><form data-feature="shutdown"><label>Shutdown mode<select name="shutdown"><option value="1">Enable shutdown</option><option value="0">Disable shutdown</option></select></label><button class="feature-submit">Apply Setting</button></form></article><article class="feature-card"><div class="feature-title"><span>05</span><h3>Clear All Messages</h3></div><p>Clear SMS messages stored by the controller.</p><form data-feature="clear"><label class="confirm-line"><input name="confirm" type="checkbox" required> I confirm clearing stored messages.</label><button class="feature-submit">Clear Messages</button></form></article><article class="feature-card"><div class="feature-title"><span>06</span><h3>Add Mobile Number</h3></div><p>Add an authorised controller mobile number.</p><form data-feature="add-user"><label>User slot<select name="slot"><option value="1">User 1</option><option value="2">User 2</option><option value="3">User 3</option></select></label><label>Mobile number<input name="mobile" type="tel" inputmode="numeric" pattern="[0-9]{10}" maxlength="10" placeholder="10-digit number" required></label><button class="feature-submit">Add Number</button></form></article><article class="feature-card"><div class="feature-title"><span>07</span><h3>Delete Mobile Number</h3></div><p>Remove a registered controller user.</p><form data-feature="delete-user"><label>User slot<select name="slot"><option value="1">User 1</option><option value="2">User 2</option><option value="3">User 3</option></select></label><label class="confirm-line"><input name="confirm" type="checkbox" required> I confirm deleting this user.</label><button class="feature-submit">Remove Number</button></form></article><article class="feature-card"><div class="feature-title"><span>09</span><h3>Get Controller Information</h3></div><p>Retrieve serial number and registered mobile numbers.</p><form data-feature="controller-info"><p class="feature-note">The controller response will be displayed after backend integration.</p><button class="feature-submit">Request Controller Details</button></form></article></div></section>
<section class="controller-panel" data-controller-panel="firmware" hidden><div class="panel-heading"><div><h3>Firmware Update</h3><p>Prepare a firmware-over-the-air update request.</p></div></div><div class="feature-grid"><article class="feature-card"><div class="feature-title"><span>10</span><h3>FOTA Firmware Update</h3></div><p>Prepare a firmware update request.</p><form data-feature="fota"><label>Firmware URL<input name="firmwareUrl" type="url" placeholder="https://..."></label><label class="confirm-line"><input name="confirm" type="checkbox" required> I confirm this firmware update request.</label><button class="feature-submit">Prepare Firmware Update</button></form></article></div></section>
<div class="sms-preview" id="smsPreview-${d.id}"><h3>SMS Command Preview</h3><p>Generate a command for this device to preview it here.</p><code class="sms-command-output">No command generated</code><p class="sms-safety-note">Preview only. SMS sending is not connected; no command has been sent.</p></div>
</section>

      <article class="detail-card command-response">
        <div class="response-heading">
          <h2>Command Response</h2>
          ${commandResult ? `<span class="response-tag">Latest command</span>` : ""}
        </div>
        ${commandResult ? `
          <div class="response-grid">
            <div class="response-indicator">
              <span class="response-icon processing-icon" aria-hidden="true">↻</span>
              <div><small>Command Processing</small><b>${escapeHTML(commandResult.processing)}</b></div>
            </div>
            <div class="response-indicator sms-indicator">
              <span class="response-icon sms-icon" aria-hidden="true">SMS</span>
              <div>
                <small>SMS Delivery</small>
                <b>${escapeHTML(commandResult.outgoingSms)}</b>
                <span class="response-detail">Incoming: ${escapeHTML(commandResult.incomingSms)}</span>
              </div>
            </div>
            <div class="response-indicator">
              <span class="response-icon ack-icon" aria-hidden="true">✓</span>
              <div><small>Hardware Acknowledgement</small><b>${escapeHTML(commandResult.acknowledgement)}</b></div>
            </div>
          </div>
        ` : `
          <div class="response-grid">
            <div class="response-indicator neutral">
              <span class="response-icon processing-icon" aria-hidden="true">↻</span>
              <div><small>Command Processing</small><b>Not started</b></div>
            </div>
            <div class="response-indicator neutral sms-indicator">
              <span class="response-icon sms-icon" aria-hidden="true">SMS</span>
              <div>
                <small>SMS Delivery</small>
                <b>No command sent</b>
                <span class="response-detail">Incoming: No response</span>
              </div>
            </div>
            <div class="response-indicator neutral">
              <span class="response-icon ack-icon" aria-hidden="true">✓</span>
              <div><small>Hardware Acknowledgement</small><b>Not received</b></div>
            </div>
          </div>
        `}
      </article>

      <article class="detail-card activity-card">
        <div class="response-heading">
          <h2>Recent Activity</h2>
        </div>
        ${d.lastCommunication ? `
          <div class="activity-timeline">
            <div class="activity-event">
              <span class="activity-marker" aria-hidden="true"></span>
              <div>
                <b>Last communication recorded</b>
                <time>${escapeHTML(d.lastCommunication)}</time>
              </div>
            </div>
          </div>
        ` : '<p class="activity-empty">No recent activity data available.</p>'}
      </article>
    </section>
  `;

  document.getElementById("backButton").addEventListener("click", showDashboard);

  devicePage.querySelectorAll("[data-controller-tab]").forEach(button => {
    button.addEventListener("click", () => {
      const target = button.dataset.controllerTab;
      devicePage.querySelectorAll("[data-controller-tab]").forEach(tab => tab.classList.toggle("active", tab === button));
      devicePage.querySelectorAll("[data-controller-panel]").forEach(panel => {
        const active = panel.dataset.controllerPanel === target;
        panel.hidden = !active;
        panel.classList.toggle("active", active);
      });
    });
  });

  devicePage.querySelectorAll(".feature-card form").forEach(form => {
    form.addEventListener("submit", event => {
      event.preventDefault();
      const v = Object.fromEntries(new FormData(form).entries());
      let command = "";
      switch (form.dataset.feature) {
        case "serial": command = "*SL," + v.serial.trim() + ",$"; break;
        case "time": {
          const date = v.date.split("-");
          const time = v.time.split(":");
          command = "*SETTIME," + time[0] + "," + time[1] + "," + (time[2] || "00") + "," + date[2] + "," + date[1] + "," + date[0] + "," + v.weekday + ",$";
          break;
        }
        case "alarm": {
          const time = v.alarmTime.split(":");
          command = "*SETALARM," + v.alarm + "," + v.enabled + "," + v.valve + "," + time[0] + "," + time[1] + "," + v.weekdayEnabled + "," + v.alarmWeekday + ",$";
          break;
        }
        case "shutdown": command = "*SHUTDOWN," + v.shutdown + ",$"; break;
        case "clear": command = "*CLEARMSG$"; break;
        case "add-user": command = "*ADDCTRL," + v.slot + "," + v.mobile + ",$"; break;
        case "delete-user": command = "*DELCTRL," + v.slot + ",$"; break;
        case "alarm-info": command = "*ALARMINFO$"; break;
        case "controller-info": command = "*CTRLINFO$"; break;
        case "fota": command = v.firmwareUrl ? "*FOTA_START," + v.firmwareUrl + ",$" : "*FOTA_START$"; break;
      }
      const preview = document.getElementById("smsPreview-" + d.id);
      preview.querySelector(".sms-command-output").textContent = command;
      preview.querySelector("p").textContent = "Command prepared for " + deviceLabel(d.id) + ". Review before backend integration.";
      preview.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  });

  devicePage.querySelectorAll("[data-action]").forEach(button => {
    button.addEventListener("click", () => sendCommand(button.dataset.action));
  });
}

async function sendCommand(action) {
  const d = data.find(device => device.id === selectedId);
  if (!d || !d.online || commandInProgress) return;

  commandInProgress = true;
  renderDevice({
    processing: "Processing...",
    outgoingSms: "Pending",
    incomingSms: "Waiting",
    acknowledgement: "Waiting"
  });

  const baseUrl = window.IOT_API_BASE || "";

  try {
    const response = await fetch(`${baseUrl}/api/devices/${d.id}/command`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deviceId: d.id, action })
    });

    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Command failed");
    if (selectedId !== d.id) {
      commandInProgress = false;
      return;
    }

    const acknowledgement = String(result.hardwareAcknowledgement).toLowerCase();
    const hardwareAcknowledged =
      result.hardwareAcknowledgement === true ||
      ["acknowledged", "ack", "success", "successful", "true"].includes(acknowledgement);

    commandInProgress = false;
    renderDevice({
      processing: hardwareAcknowledged ? "Completed" : "Failed",
      outgoingSms: result.outgoingSmsStatus || "Unknown",
      incomingSms: result.incomingSmsResponse || "No response",
      acknowledgement: hardwareAcknowledged ? "Acknowledged" : "Not acknowledged"
    });

    if (hardwareAcknowledged && result.success !== false) {
      d.open = String(result.valveStatus || action).toLowerCase() === "open";
      d.lastCommunication = new Date().toISOString().slice(0, 16).replace("T", " ");
      persistDevices();
      renderDevice({
        processing: "Completed",
        outgoingSms: result.outgoingSmsStatus || "Delivered",
        incomingSms: result.incomingSmsResponse || "Received",
        acknowledgement: "Acknowledged"
      });
    }
  } catch (error) {
    commandInProgress = false;
    if (selectedId !== d.id) return;
    renderDevice({
      processing: "Failed",
      outgoingSms: "Not delivered",
      incomingSms: error.message || "No response",
      acknowledgement: "Not acknowledged"
    });
  }
}

document.getElementById("search").addEventListener("input", render);

document.querySelectorAll(".filter-btn").forEach(button => {
  button.addEventListener("click", () => {
    filter = button.dataset.filter;
    document.querySelectorAll(".filter-btn").forEach(item => {
      item.classList.toggle("active", item === button);
    });
    render();
  });
});

root.addEventListener("click", event => {
  const card = event.target.closest("[data-id]");
  if (card) showDevice(Number(card.dataset.id));
});

root.addEventListener("keydown", event => {
  if (event.key !== "Enter" && event.key !== " ") return;
  const card = event.target.closest("[data-id]");
  if (card) {
    event.preventDefault();
    showDevice(Number(card.dataset.id));
  }
});


const managePage = document.getElementById("manageDevicesPage");
function renderManageDevices() {
  const rows = document.getElementById("manageDeviceRows");
  if (!rows) return;
  const query = (document.getElementById("manageSearch")?.value || "").toLowerCase();
  const filtered = data.filter(d => `${escapeHTML(deviceLabel(d.id))} ${escapeHTML(d.hardwareId)} ${escapeHTML(d.sim)}`.toLowerCase().includes(query));
  document.getElementById("manageDeviceCount").textContent = `${filtered.length} of ${data.length} registered devices`;
  rows.innerHTML = filtered.map(d => `<tr><td><strong>${escapeHTML(deviceLabel(d.id))}</strong></td><td>${escapeHTML(d.hardwareId)}</td><td>${escapeHTML(d.sim)}</td><td><span class="status ${d.online ? "" : "offline"}">${d.online ? "Online" : "Offline"}</span></td><td><span class="valve-state ${d.open ? "" : "closed"}">${d.open ? "OPEN" : "CLOSED"}</span></td><td><button class="table-action" data-manage-edit="${d.id}" type="button">Edit</button><button class="table-action danger" data-manage-delete="${d.id}" type="button">Delete</button><button class="table-action" data-manage-open="${d.id}" type="button">View</button></td></tr>`).join("") || '<tr><td colspan="6" class="empty-row">No devices match your search.</td></tr>';
}
function showPage(page) {
  dashboard.hidden = page !== "dashboard";
  managePage.hidden = page !== "manage-devices";
  devicePage.hidden = true;
  document.querySelectorAll(".side-navigation a").forEach(link => link.classList.toggle("active", link.dataset.page === page));
  if (page === "manage-devices") renderManageDevices();
}
document.querySelectorAll(".side-navigation a").forEach(link => link.addEventListener("click", event => { event.preventDefault(); selectedId = null; showPage(link.dataset.page); }));
const deviceDialog = document.getElementById("deviceDialog");
function openDeviceForm(id = null) {
  editingDeviceId = id;
  const d = data.find(item => item.id === id);
  document.getElementById("deviceDialogTitle").textContent = d ? "Edit Device" : "Add Device";
  document.getElementById("formDeviceName").value = d?.name || "";
  document.getElementById("formHardwareId").value = d?.hardwareId || "";
  document.getElementById("formSim").value = d?.sim || "";
  document.getElementById("formOnline").value = String(d?.online ?? false);
  document.getElementById("formValve").value = String(d?.open ?? false);
  deviceDialog.showModal();
}
function deleteManagedDevice(id) {
  const d = data.find(item => item.id === id);
  if (!d || !confirm(`Delete ${deviceLabel(id)} from this browser's device inventory?`)) return;
  data = data.filter(item => item.id !== id);
  persistDevices(); render(); renderManageDevices();
}
// Add Device is available only from the Manage Devices page.
document.getElementById("manageAddDeviceButton").addEventListener("click", () => openDeviceForm());
document.getElementById("closeDeviceDialog").addEventListener("click", () => deviceDialog.close());
document.getElementById("cancelDeviceDialog").addEventListener("click", () => deviceDialog.close());
document.getElementById("deviceForm").addEventListener("submit", event => {
  event.preventDefault();
  const name = document.getElementById("formDeviceName").value.trim();
  const hardwareId = document.getElementById("formHardwareId").value.trim();
  const sim = document.getElementById("formSim").value.trim();
  if (!name || !hardwareId || !sim) {
    alert("Please complete all device fields before saving.");
    [document.getElementById("formDeviceName"), document.getElementById("formHardwareId"), document.getElementById("formSim")].find(input => !input.value.trim())?.focus();
    return;
  }
  const duplicate = data.some(d => d.id !== editingDeviceId && (String(d.hardwareId).trim().toLowerCase() === hardwareId.toLowerCase() || String(d.sim).trim().toLowerCase() === sim.toLowerCase()));
  if (duplicate) { alert("A device with this Hardware ID or SIM number already exists."); return; }
  if (editingDeviceId !== null) {
    const d = data.find(item => item.id === editingDeviceId);
    Object.assign(d, { name, hardwareId, sim, online: document.getElementById("formOnline").value === "true", open: document.getElementById("formValve").value === "true" });
  } else {
    const id = Math.max(0, ...data.map(d => d.id)) + 1;
    data.push({ id, name, hardwareId, sim, online: document.getElementById("formOnline").value === "true", open: document.getElementById("formValve").value === "true", lastCommunication: "Not yet communicated" });
  }
  persistDevices(); deviceDialog.close(); render(); renderManageDevices();
});
document.getElementById("manageDeviceRows").addEventListener("click", event => {
  const edit = event.target.closest("[data-manage-edit]");
  const del = event.target.closest("[data-manage-delete]");
  const view = event.target.closest("[data-manage-open]");
  if (edit) openDeviceForm(Number(edit.dataset.manageEdit));
  if (del) deleteManagedDevice(Number(del.dataset.manageDelete));
  if (view) showDevice(Number(view.dataset.manageOpen));
});
document.getElementById("manageSearch").addEventListener("input", renderManageDevices);

render();
