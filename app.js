const data = Array.from({ length: 28 }, (_, i) => ({
  id: i + 1,
  hardwareId: `HW-${String(i + 1).padStart(3, "0")}`,
  sim: `•••• ${2301 + i}`,
  online: ![4, 9, 18, 25].includes(i + 1),
  open: ![3, 6, 10, 13, 17, 21, 25, 28].includes(i + 1),
  lastCommunication: `2026-12-23 ${String(8 + (i % 12)).padStart(2, "0")}:${String((i * 7) % 60).padStart(2, "0")}`
}));

let filter = "all";
let selectedId = null;
let commandInProgress = false;

const root = document.getElementById("devices");
const dashboard = document.getElementById("dashboard");
const devicePage = document.getElementById("devicePage");

function deviceLabel(id) {
  return `Device ${String(id).padStart(2, "0")}`;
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
    `${deviceLabel(d.id)} ${d.sim}`.toLowerCase().includes(q)
  );

  root.innerHTML = list.map(d => `
    <article class="device" tabindex="0" role="button" data-id="${d.id}"
      aria-label="Open ${deviceLabel(d.id)} details">
      <div class="device-top">
        <div class="device-name">${deviceLabel(d.id)}</div>
        <span class="status ${d.online ? "" : "offline"}">${d.online ? "Online" : "Offline"}</span>
      </div>
      <div class="device-sim">SIM <span>${d.sim}</span></div>
      <div class="device-bottom">
        <span class="valve-label">Valve status</span>
        <span class="valve-state ${d.open ? "" : "closed"}">${d.open ? "OPEN" : "CLOSED"}</span>
      </div>
    </article>
  `).join("");

  document.getElementById("totalCount").textContent = data.length;
  document.getElementById("onlineCount").textContent = data.filter(d => d.online).length;
  document.getElementById("offlineCount").textContent = data.filter(d => !d.online).length;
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
          <h1>${deviceLabel(d.id)}</h1>
        </div>
        <div class="connection-status">
          <span class="status ${d.online ? "" : "offline"}">${d.online ? "Online" : "Offline"}</span>
        </div>
      </div>

      <div class="detail-grid">
        <article class="detail-card">
          <h2>Information</h2>
          <dl>
            <div><dt>Hardware ID</dt><dd>${d.hardwareId}</dd></div>
            <div><dt>SIM identifier</dt><dd>${d.sim}</dd></div>
            <div><dt>Connection status</dt><dd>${d.online ? "Online" : "Offline"}</dd></div>
            <div><dt>Last communication</dt><dd>${d.lastCommunication}</dd></div>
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
        <div class="management-heading">
          <div><h2>Controller Management</h2><p>Ten SMS-based controller functions from the Krammer Smart Valve Controller V2.0 manual.</p></div>
          <span class="management-device">${deviceLabel(d.id)}</span>
        </div>
        <div class="feature-grid">
          <article class="feature-card"><div class="feature-title"><span>01</span><h3>Set Serial Number</h3></div><p>Assign the controller serial number.</p><form data-feature="serial"><label>Serial number<input name="serial" type="text" maxlength="10" placeholder="e.g. PMV00004" required></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>02</span><h3>Set Date &amp; Time</h3></div><p>Configure the controller's real-time clock.</p><form data-feature="time" class="feature-fields"><label>Date<input name="date" type="date" required></label><label>Time<input name="time" type="time" step="1" required></label><label>Weekday<select name="weekday" required><option value="">Select day</option><option value="0">Sunday (0)</option><option value="1">Monday (1)</option><option value="2">Tuesday (2)</option><option value="3">Wednesday (3)</option><option value="4">Thursday (4)</option><option value="5">Friday (5)</option><option value="6">Saturday (6)</option></select></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>03</span><h3>Configure Alarm</h3></div><p>Configure one of the controller's six alarms.</p><form data-feature="alarm" class="feature-fields"><label>Alarm number<select name="alarm"><option value="1">Alarm 1</option><option value="2">Alarm 2</option><option value="3">Alarm 3</option><option value="4">Alarm 4</option><option value="5">Alarm 5</option><option value="6">Alarm 6</option></select></label><label>Alarm state<select name="enabled"><option value="1">Enabled</option><option value="0">Disabled</option></select></label><label>Valve state<select name="valve"><option value="1">OPEN</option><option value="0">CLOSE</option></select></label><label>Time<input name="alarmTime" type="time" required></label><label>Weekday scheduling<select name="weekdayEnabled"><option value="0">Disabled</option><option value="1">Enabled</option></select></label><label>Weekday<select name="alarmWeekday"><option value="0">Sunday</option><option value="1">Monday</option><option value="2">Tuesday</option><option value="3">Wednesday</option><option value="4">Thursday</option><option value="5">Friday</option><option value="6">Saturday</option></select></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>04</span><h3>Shutdown Controller</h3></div><p>Enable or disable controller shutdown mode.</p><form data-feature="shutdown"><label>Shutdown mode<select name="shutdown"><option value="1">Enable shutdown</option><option value="0">Disable shutdown</option></select></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>05</span><h3>Clear All Messages</h3></div><p>Clear the SMS messages stored by the controller.</p><form data-feature="clear"><label class="confirm-line"><input name="confirm" type="checkbox" required> I confirm clearing stored messages.</label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>06</span><h3>Add Mobile Number</h3></div><p>Add an authorised controller mobile number.</p><form data-feature="add-user" class="feature-fields"><label>User slot<select name="slot"><option value="1">User 1</option><option value="2">User 2</option><option value="3">User 3</option></select></label><label>Mobile number<input name="mobile" type="tel" inputmode="numeric" pattern="[0-9]{10}" maxlength="10" placeholder="10-digit number" required></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>07</span><h3>Delete Mobile Number</h3></div><p>Remove a registered controller user.</p><form data-feature="delete-user"><label>User slot<select name="slot"><option value="1">User 1</option><option value="2">User 2</option><option value="3">User 3</option></select></label><label class="confirm-line"><input name="confirm" type="checkbox" required> I confirm deleting this user.</label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>08</span><h3>Get Alarm Information</h3></div><p>Request the configured alarm details.</p><form data-feature="alarm-info"><p class="feature-note">Response may contain alarm time, weekday settings and valve state.</p><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>09</span><h3>Get Controller Information</h3></div><p>Retrieve serial number and registered mobile numbers.</p><form data-feature="controller-info"><p class="feature-note">Returned details will appear here after backend integration.</p><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>10</span><h3>FOTA Firmware Update</h3></div><p>Prepare a firmware update request.</p><form data-feature="fota"><label>Firmware URL (if supplied by the device team)<input name="firmwareUrl" type="url" placeholder="https://..."></label><label class="confirm-line"><input name="confirm" type="checkbox" required> I confirm this firmware update request.</label><button class="feature-submit" type="submit">Generate command</button></form></article>
        </div>
        <div class="sms-preview" id="smsPreview-${d.id}"><div><h3>SMS Command Preview</h3><p>Choose a feature and generate its command for this device.</p></div><code class="sms-command-output">No command generated</code><p class="sms-safety-note">Preview only — SMS sending is not connected yet. No command has been sent to the controller.</p></div>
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
              <div><small>Command Processing</small><b>${commandResult.processing}</b></div>
            </div>
            <div class="response-indicator sms-indicator">
              <span class="response-icon sms-icon" aria-hidden="true">SMS</span>
              <div>
                <small>SMS Delivery</small>
                <b>${commandResult.outgoingSms}</b>
                <span class="response-detail">Incoming: ${commandResult.incomingSms}</span>
              </div>
            </div>
            <div class="response-indicator">
              <span class="response-icon ack-icon" aria-hidden="true">✓</span>
              <div><small>Hardware Acknowledgement</small><b>${commandResult.acknowledgement}</b></div>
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
                <time>${d.lastCommunication}</time>
              </div>
            </div>
          </div>
        ` : '<p class="activity-empty">No recent activity data available.</p>'}
      </article>
    </section>
  `;

  document.getElementById("backButton").addEventListener("click", showDashboard);

  devicePage.querySelectorAll(".feature-card form").forEach(form => {
    form.addEventListener("submit", event => {
      event.preventDefault();
      const values = Object.fromEntries(new FormData(form).entries());
      let command = "";
      switch (form.dataset.feature) {
        case "serial": command = `*SL,${values.serial.trim()},const data = Array.from({ length: 28 }, (_, i) => ({
  id: i + 1,
  hardwareId: `HW-${String(i + 1).padStart(3, "0")}`,
  sim: `•••• ${2301 + i}`,
  online: ![4, 9, 18, 25].includes(i + 1),
  open: ![3, 6, 10, 13, 17, 21, 25, 28].includes(i + 1),
  lastCommunication: `2026-12-23 ${String(8 + (i % 12)).padStart(2, "0")}:${String((i * 7) % 60).padStart(2, "0")}`
}));

let filter = "all";
let selectedId = null;
let commandInProgress = false;

const root = document.getElementById("devices");
const dashboard = document.getElementById("dashboard");
const devicePage = document.getElementById("devicePage");

function deviceLabel(id) {
  return `Device ${String(id).padStart(2, "0")}`;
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
    `${deviceLabel(d.id)} ${d.sim}`.toLowerCase().includes(q)
  );

  root.innerHTML = list.map(d => `
    <article class="device" tabindex="0" role="button" data-id="${d.id}"
      aria-label="Open ${deviceLabel(d.id)} details">
      <div class="device-top">
        <div class="device-name">${deviceLabel(d.id)}</div>
        <span class="status ${d.online ? "" : "offline"}">${d.online ? "Online" : "Offline"}</span>
      </div>
      <div class="device-sim">SIM <span>${d.sim}</span></div>
      <div class="device-bottom">
        <span class="valve-label">Valve status</span>
        <span class="valve-state ${d.open ? "" : "closed"}">${d.open ? "OPEN" : "CLOSED"}</span>
      </div>
    </article>
  `).join("");

  document.getElementById("totalCount").textContent = data.length;
  document.getElementById("onlineCount").textContent = data.filter(d => d.online).length;
  document.getElementById("offlineCount").textContent = data.filter(d => !d.online).length;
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
          <h1>${deviceLabel(d.id)}</h1>
        </div>
        <div class="connection-status">
          <span class="status ${d.online ? "" : "offline"}">${d.online ? "Online" : "Offline"}</span>
        </div>
      </div>

      <div class="detail-grid">
        <article class="detail-card">
          <h2>Information</h2>
          <dl>
            <div><dt>Hardware ID</dt><dd>${d.hardwareId}</dd></div>
            <div><dt>SIM identifier</dt><dd>${d.sim}</dd></div>
            <div><dt>Connection status</dt><dd>${d.online ? "Online" : "Offline"}</dd></div>
            <div><dt>Last communication</dt><dd>${d.lastCommunication}</dd></div>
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
        <div class="management-heading">
          <div><h2>Controller Management</h2><p>Ten SMS-based controller functions from the Krammer Smart Valve Controller V2.0 manual.</p></div>
          <span class="management-device">${deviceLabel(d.id)}</span>
        </div>
        <div class="feature-grid">
          <article class="feature-card"><div class="feature-title"><span>01</span><h3>Set Serial Number</h3></div><p>Assign the controller serial number.</p><form data-feature="serial"><label>Serial number<input name="serial" type="text" maxlength="10" placeholder="e.g. PMV00004" required></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>02</span><h3>Set Date &amp; Time</h3></div><p>Configure the controller's real-time clock.</p><form data-feature="time" class="feature-fields"><label>Date<input name="date" type="date" required></label><label>Time<input name="time" type="time" step="1" required></label><label>Weekday<select name="weekday" required><option value="">Select day</option><option value="0">Sunday (0)</option><option value="1">Monday (1)</option><option value="2">Tuesday (2)</option><option value="3">Wednesday (3)</option><option value="4">Thursday (4)</option><option value="5">Friday (5)</option><option value="6">Saturday (6)</option></select></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>03</span><h3>Configure Alarm</h3></div><p>Configure one of the controller's six alarms.</p><form data-feature="alarm" class="feature-fields"><label>Alarm number<select name="alarm"><option value="1">Alarm 1</option><option value="2">Alarm 2</option><option value="3">Alarm 3</option><option value="4">Alarm 4</option><option value="5">Alarm 5</option><option value="6">Alarm 6</option></select></label><label>Alarm state<select name="enabled"><option value="1">Enabled</option><option value="0">Disabled</option></select></label><label>Valve state<select name="valve"><option value="1">OPEN</option><option value="0">CLOSE</option></select></label><label>Time<input name="alarmTime" type="time" required></label><label>Weekday scheduling<select name="weekdayEnabled"><option value="0">Disabled</option><option value="1">Enabled</option></select></label><label>Weekday<select name="alarmWeekday"><option value="0">Sunday</option><option value="1">Monday</option><option value="2">Tuesday</option><option value="3">Wednesday</option><option value="4">Thursday</option><option value="5">Friday</option><option value="6">Saturday</option></select></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>04</span><h3>Shutdown Controller</h3></div><p>Enable or disable controller shutdown mode.</p><form data-feature="shutdown"><label>Shutdown mode<select name="shutdown"><option value="1">Enable shutdown</option><option value="0">Disable shutdown</option></select></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>05</span><h3>Clear All Messages</h3></div><p>Clear the SMS messages stored by the controller.</p><form data-feature="clear"><label class="confirm-line"><input name="confirm" type="checkbox" required> I confirm clearing stored messages.</label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>06</span><h3>Add Mobile Number</h3></div><p>Add an authorised controller mobile number.</p><form data-feature="add-user" class="feature-fields"><label>User slot<select name="slot"><option value="1">User 1</option><option value="2">User 2</option><option value="3">User 3</option></select></label><label>Mobile number<input name="mobile" type="tel" inputmode="numeric" pattern="[0-9]{10}" maxlength="10" placeholder="10-digit number" required></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>07</span><h3>Delete Mobile Number</h3></div><p>Remove a registered controller user.</p><form data-feature="delete-user"><label>User slot<select name="slot"><option value="1">User 1</option><option value="2">User 2</option><option value="3">User 3</option></select></label><label class="confirm-line"><input name="confirm" type="checkbox" required> I confirm deleting this user.</label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>08</span><h3>Get Alarm Information</h3></div><p>Request the configured alarm details.</p><form data-feature="alarm-info"><p class="feature-note">Response may contain alarm time, weekday settings and valve state.</p><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>09</span><h3>Get Controller Information</h3></div><p>Retrieve serial number and registered mobile numbers.</p><form data-feature="controller-info"><p class="feature-note">Returned details will appear here after backend integration.</p><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>10</span><h3>FOTA Firmware Update</h3></div><p>Prepare a firmware update request.</p><form data-feature="fota"><label>Firmware URL (if supplied by the device team)<input name="firmwareUrl" type="url" placeholder="https://..."></label><label class="confirm-line"><input name="confirm" type="checkbox" required> I confirm this firmware update request.</label><button class="feature-submit" type="submit">Generate command</button></form></article>
        </div>
        <div class="sms-preview" id="smsPreview-${d.id}"><div><h3>SMS Command Preview</h3><p>Choose a feature and generate its command for this device.</p></div><code class="sms-command-output">No command generated</code><p class="sms-safety-note">Preview only — SMS sending is not connected yet. No command has been sent to the controller.</p></div>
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
              <div><small>Command Processing</small><b>${commandResult.processing}</b></div>
            </div>
            <div class="response-indicator sms-indicator">
              <span class="response-icon sms-icon" aria-hidden="true">SMS</span>
              <div>
                <small>SMS Delivery</small>
                <b>${commandResult.outgoingSms}</b>
                <span class="response-detail">Incoming: ${commandResult.incomingSms}</span>
              </div>
            </div>
            <div class="response-indicator">
              <span class="response-icon ack-icon" aria-hidden="true">✓</span>
              <div><small>Hardware Acknowledgement</small><b>${commandResult.acknowledgement}</b></div>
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
                <time>${d.lastCommunication}</time>
              </div>
            </div>
          </div>
        ` : '<p class="activity-empty">No recent activity data available.</p>'}
      </article>
    </section>
  `;

  document.getElementById("backButton").addEventListener("click", showDashboard);
; break;
        case "time": {
          const [year, month, day] = values.date.split("-");
          const [hour, minute, second = "00"] = values.time.split(":");
          command = `*SETTIME,${hour},${minute},${second},${day},${month},${year},${values.weekday},const data = Array.from({ length: 28 }, (_, i) => ({
  id: i + 1,
  hardwareId: `HW-${String(i + 1).padStart(3, "0")}`,
  sim: `•••• ${2301 + i}`,
  online: ![4, 9, 18, 25].includes(i + 1),
  open: ![3, 6, 10, 13, 17, 21, 25, 28].includes(i + 1),
  lastCommunication: `2026-12-23 ${String(8 + (i % 12)).padStart(2, "0")}:${String((i * 7) % 60).padStart(2, "0")}`
}));

let filter = "all";
let selectedId = null;
let commandInProgress = false;

const root = document.getElementById("devices");
const dashboard = document.getElementById("dashboard");
const devicePage = document.getElementById("devicePage");

function deviceLabel(id) {
  return `Device ${String(id).padStart(2, "0")}`;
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
    `${deviceLabel(d.id)} ${d.sim}`.toLowerCase().includes(q)
  );

  root.innerHTML = list.map(d => `
    <article class="device" tabindex="0" role="button" data-id="${d.id}"
      aria-label="Open ${deviceLabel(d.id)} details">
      <div class="device-top">
        <div class="device-name">${deviceLabel(d.id)}</div>
        <span class="status ${d.online ? "" : "offline"}">${d.online ? "Online" : "Offline"}</span>
      </div>
      <div class="device-sim">SIM <span>${d.sim}</span></div>
      <div class="device-bottom">
        <span class="valve-label">Valve status</span>
        <span class="valve-state ${d.open ? "" : "closed"}">${d.open ? "OPEN" : "CLOSED"}</span>
      </div>
    </article>
  `).join("");

  document.getElementById("totalCount").textContent = data.length;
  document.getElementById("onlineCount").textContent = data.filter(d => d.online).length;
  document.getElementById("offlineCount").textContent = data.filter(d => !d.online).length;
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
          <h1>${deviceLabel(d.id)}</h1>
        </div>
        <div class="connection-status">
          <span class="status ${d.online ? "" : "offline"}">${d.online ? "Online" : "Offline"}</span>
        </div>
      </div>

      <div class="detail-grid">
        <article class="detail-card">
          <h2>Information</h2>
          <dl>
            <div><dt>Hardware ID</dt><dd>${d.hardwareId}</dd></div>
            <div><dt>SIM identifier</dt><dd>${d.sim}</dd></div>
            <div><dt>Connection status</dt><dd>${d.online ? "Online" : "Offline"}</dd></div>
            <div><dt>Last communication</dt><dd>${d.lastCommunication}</dd></div>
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
        <div class="management-heading">
          <div><h2>Controller Management</h2><p>Ten SMS-based controller functions from the Krammer Smart Valve Controller V2.0 manual.</p></div>
          <span class="management-device">${deviceLabel(d.id)}</span>
        </div>
        <div class="feature-grid">
          <article class="feature-card"><div class="feature-title"><span>01</span><h3>Set Serial Number</h3></div><p>Assign the controller serial number.</p><form data-feature="serial"><label>Serial number<input name="serial" type="text" maxlength="10" placeholder="e.g. PMV00004" required></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>02</span><h3>Set Date &amp; Time</h3></div><p>Configure the controller's real-time clock.</p><form data-feature="time" class="feature-fields"><label>Date<input name="date" type="date" required></label><label>Time<input name="time" type="time" step="1" required></label><label>Weekday<select name="weekday" required><option value="">Select day</option><option value="0">Sunday (0)</option><option value="1">Monday (1)</option><option value="2">Tuesday (2)</option><option value="3">Wednesday (3)</option><option value="4">Thursday (4)</option><option value="5">Friday (5)</option><option value="6">Saturday (6)</option></select></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>03</span><h3>Configure Alarm</h3></div><p>Configure one of the controller's six alarms.</p><form data-feature="alarm" class="feature-fields"><label>Alarm number<select name="alarm"><option value="1">Alarm 1</option><option value="2">Alarm 2</option><option value="3">Alarm 3</option><option value="4">Alarm 4</option><option value="5">Alarm 5</option><option value="6">Alarm 6</option></select></label><label>Alarm state<select name="enabled"><option value="1">Enabled</option><option value="0">Disabled</option></select></label><label>Valve state<select name="valve"><option value="1">OPEN</option><option value="0">CLOSE</option></select></label><label>Time<input name="alarmTime" type="time" required></label><label>Weekday scheduling<select name="weekdayEnabled"><option value="0">Disabled</option><option value="1">Enabled</option></select></label><label>Weekday<select name="alarmWeekday"><option value="0">Sunday</option><option value="1">Monday</option><option value="2">Tuesday</option><option value="3">Wednesday</option><option value="4">Thursday</option><option value="5">Friday</option><option value="6">Saturday</option></select></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>04</span><h3>Shutdown Controller</h3></div><p>Enable or disable controller shutdown mode.</p><form data-feature="shutdown"><label>Shutdown mode<select name="shutdown"><option value="1">Enable shutdown</option><option value="0">Disable shutdown</option></select></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>05</span><h3>Clear All Messages</h3></div><p>Clear the SMS messages stored by the controller.</p><form data-feature="clear"><label class="confirm-line"><input name="confirm" type="checkbox" required> I confirm clearing stored messages.</label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>06</span><h3>Add Mobile Number</h3></div><p>Add an authorised controller mobile number.</p><form data-feature="add-user" class="feature-fields"><label>User slot<select name="slot"><option value="1">User 1</option><option value="2">User 2</option><option value="3">User 3</option></select></label><label>Mobile number<input name="mobile" type="tel" inputmode="numeric" pattern="[0-9]{10}" maxlength="10" placeholder="10-digit number" required></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>07</span><h3>Delete Mobile Number</h3></div><p>Remove a registered controller user.</p><form data-feature="delete-user"><label>User slot<select name="slot"><option value="1">User 1</option><option value="2">User 2</option><option value="3">User 3</option></select></label><label class="confirm-line"><input name="confirm" type="checkbox" required> I confirm deleting this user.</label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>08</span><h3>Get Alarm Information</h3></div><p>Request the configured alarm details.</p><form data-feature="alarm-info"><p class="feature-note">Response may contain alarm time, weekday settings and valve state.</p><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>09</span><h3>Get Controller Information</h3></div><p>Retrieve serial number and registered mobile numbers.</p><form data-feature="controller-info"><p class="feature-note">Returned details will appear here after backend integration.</p><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>10</span><h3>FOTA Firmware Update</h3></div><p>Prepare a firmware update request.</p><form data-feature="fota"><label>Firmware URL (if supplied by the device team)<input name="firmwareUrl" type="url" placeholder="https://..."></label><label class="confirm-line"><input name="confirm" type="checkbox" required> I confirm this firmware update request.</label><button class="feature-submit" type="submit">Generate command</button></form></article>
        </div>
        <div class="sms-preview" id="smsPreview-${d.id}"><div><h3>SMS Command Preview</h3><p>Choose a feature and generate its command for this device.</p></div><code class="sms-command-output">No command generated</code><p class="sms-safety-note">Preview only — SMS sending is not connected yet. No command has been sent to the controller.</p></div>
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
              <div><small>Command Processing</small><b>${commandResult.processing}</b></div>
            </div>
            <div class="response-indicator sms-indicator">
              <span class="response-icon sms-icon" aria-hidden="true">SMS</span>
              <div>
                <small>SMS Delivery</small>
                <b>${commandResult.outgoingSms}</b>
                <span class="response-detail">Incoming: ${commandResult.incomingSms}</span>
              </div>
            </div>
            <div class="response-indicator">
              <span class="response-icon ack-icon" aria-hidden="true">✓</span>
              <div><small>Hardware Acknowledgement</small><b>${commandResult.acknowledgement}</b></div>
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
                <time>${d.lastCommunication}</time>
              </div>
            </div>
          </div>
        ` : '<p class="activity-empty">No recent activity data available.</p>'}
      </article>
    </section>
  `;

  document.getElementById("backButton").addEventListener("click", showDashboard);
;
          break;
        }
        case "alarm": {
          const [hour, minute] = values.alarmTime.split(":");
          command = `*SETALARM,${values.alarm},${values.enabled},${values.valve},${hour},${minute},${values.weekdayEnabled},${values.alarmWeekday},const data = Array.from({ length: 28 }, (_, i) => ({
  id: i + 1,
  hardwareId: `HW-${String(i + 1).padStart(3, "0")}`,
  sim: `•••• ${2301 + i}`,
  online: ![4, 9, 18, 25].includes(i + 1),
  open: ![3, 6, 10, 13, 17, 21, 25, 28].includes(i + 1),
  lastCommunication: `2026-12-23 ${String(8 + (i % 12)).padStart(2, "0")}:${String((i * 7) % 60).padStart(2, "0")}`
}));

let filter = "all";
let selectedId = null;
let commandInProgress = false;

const root = document.getElementById("devices");
const dashboard = document.getElementById("dashboard");
const devicePage = document.getElementById("devicePage");

function deviceLabel(id) {
  return `Device ${String(id).padStart(2, "0")}`;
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
    `${deviceLabel(d.id)} ${d.sim}`.toLowerCase().includes(q)
  );

  root.innerHTML = list.map(d => `
    <article class="device" tabindex="0" role="button" data-id="${d.id}"
      aria-label="Open ${deviceLabel(d.id)} details">
      <div class="device-top">
        <div class="device-name">${deviceLabel(d.id)}</div>
        <span class="status ${d.online ? "" : "offline"}">${d.online ? "Online" : "Offline"}</span>
      </div>
      <div class="device-sim">SIM <span>${d.sim}</span></div>
      <div class="device-bottom">
        <span class="valve-label">Valve status</span>
        <span class="valve-state ${d.open ? "" : "closed"}">${d.open ? "OPEN" : "CLOSED"}</span>
      </div>
    </article>
  `).join("");

  document.getElementById("totalCount").textContent = data.length;
  document.getElementById("onlineCount").textContent = data.filter(d => d.online).length;
  document.getElementById("offlineCount").textContent = data.filter(d => !d.online).length;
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
          <h1>${deviceLabel(d.id)}</h1>
        </div>
        <div class="connection-status">
          <span class="status ${d.online ? "" : "offline"}">${d.online ? "Online" : "Offline"}</span>
        </div>
      </div>

      <div class="detail-grid">
        <article class="detail-card">
          <h2>Information</h2>
          <dl>
            <div><dt>Hardware ID</dt><dd>${d.hardwareId}</dd></div>
            <div><dt>SIM identifier</dt><dd>${d.sim}</dd></div>
            <div><dt>Connection status</dt><dd>${d.online ? "Online" : "Offline"}</dd></div>
            <div><dt>Last communication</dt><dd>${d.lastCommunication}</dd></div>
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
        <div class="management-heading">
          <div><h2>Controller Management</h2><p>Ten SMS-based controller functions from the Krammer Smart Valve Controller V2.0 manual.</p></div>
          <span class="management-device">${deviceLabel(d.id)}</span>
        </div>
        <div class="feature-grid">
          <article class="feature-card"><div class="feature-title"><span>01</span><h3>Set Serial Number</h3></div><p>Assign the controller serial number.</p><form data-feature="serial"><label>Serial number<input name="serial" type="text" maxlength="10" placeholder="e.g. PMV00004" required></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>02</span><h3>Set Date &amp; Time</h3></div><p>Configure the controller's real-time clock.</p><form data-feature="time" class="feature-fields"><label>Date<input name="date" type="date" required></label><label>Time<input name="time" type="time" step="1" required></label><label>Weekday<select name="weekday" required><option value="">Select day</option><option value="0">Sunday (0)</option><option value="1">Monday (1)</option><option value="2">Tuesday (2)</option><option value="3">Wednesday (3)</option><option value="4">Thursday (4)</option><option value="5">Friday (5)</option><option value="6">Saturday (6)</option></select></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>03</span><h3>Configure Alarm</h3></div><p>Configure one of the controller's six alarms.</p><form data-feature="alarm" class="feature-fields"><label>Alarm number<select name="alarm"><option value="1">Alarm 1</option><option value="2">Alarm 2</option><option value="3">Alarm 3</option><option value="4">Alarm 4</option><option value="5">Alarm 5</option><option value="6">Alarm 6</option></select></label><label>Alarm state<select name="enabled"><option value="1">Enabled</option><option value="0">Disabled</option></select></label><label>Valve state<select name="valve"><option value="1">OPEN</option><option value="0">CLOSE</option></select></label><label>Time<input name="alarmTime" type="time" required></label><label>Weekday scheduling<select name="weekdayEnabled"><option value="0">Disabled</option><option value="1">Enabled</option></select></label><label>Weekday<select name="alarmWeekday"><option value="0">Sunday</option><option value="1">Monday</option><option value="2">Tuesday</option><option value="3">Wednesday</option><option value="4">Thursday</option><option value="5">Friday</option><option value="6">Saturday</option></select></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>04</span><h3>Shutdown Controller</h3></div><p>Enable or disable controller shutdown mode.</p><form data-feature="shutdown"><label>Shutdown mode<select name="shutdown"><option value="1">Enable shutdown</option><option value="0">Disable shutdown</option></select></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>05</span><h3>Clear All Messages</h3></div><p>Clear the SMS messages stored by the controller.</p><form data-feature="clear"><label class="confirm-line"><input name="confirm" type="checkbox" required> I confirm clearing stored messages.</label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>06</span><h3>Add Mobile Number</h3></div><p>Add an authorised controller mobile number.</p><form data-feature="add-user" class="feature-fields"><label>User slot<select name="slot"><option value="1">User 1</option><option value="2">User 2</option><option value="3">User 3</option></select></label><label>Mobile number<input name="mobile" type="tel" inputmode="numeric" pattern="[0-9]{10}" maxlength="10" placeholder="10-digit number" required></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>07</span><h3>Delete Mobile Number</h3></div><p>Remove a registered controller user.</p><form data-feature="delete-user"><label>User slot<select name="slot"><option value="1">User 1</option><option value="2">User 2</option><option value="3">User 3</option></select></label><label class="confirm-line"><input name="confirm" type="checkbox" required> I confirm deleting this user.</label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>08</span><h3>Get Alarm Information</h3></div><p>Request the configured alarm details.</p><form data-feature="alarm-info"><p class="feature-note">Response may contain alarm time, weekday settings and valve state.</p><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>09</span><h3>Get Controller Information</h3></div><p>Retrieve serial number and registered mobile numbers.</p><form data-feature="controller-info"><p class="feature-note">Returned details will appear here after backend integration.</p><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>10</span><h3>FOTA Firmware Update</h3></div><p>Prepare a firmware update request.</p><form data-feature="fota"><label>Firmware URL (if supplied by the device team)<input name="firmwareUrl" type="url" placeholder="https://..."></label><label class="confirm-line"><input name="confirm" type="checkbox" required> I confirm this firmware update request.</label><button class="feature-submit" type="submit">Generate command</button></form></article>
        </div>
        <div class="sms-preview" id="smsPreview-${d.id}"><div><h3>SMS Command Preview</h3><p>Choose a feature and generate its command for this device.</p></div><code class="sms-command-output">No command generated</code><p class="sms-safety-note">Preview only — SMS sending is not connected yet. No command has been sent to the controller.</p></div>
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
              <div><small>Command Processing</small><b>${commandResult.processing}</b></div>
            </div>
            <div class="response-indicator sms-indicator">
              <span class="response-icon sms-icon" aria-hidden="true">SMS</span>
              <div>
                <small>SMS Delivery</small>
                <b>${commandResult.outgoingSms}</b>
                <span class="response-detail">Incoming: ${commandResult.incomingSms}</span>
              </div>
            </div>
            <div class="response-indicator">
              <span class="response-icon ack-icon" aria-hidden="true">✓</span>
              <div><small>Hardware Acknowledgement</small><b>${commandResult.acknowledgement}</b></div>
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
                <time>${d.lastCommunication}</time>
              </div>
            </div>
          </div>
        ` : '<p class="activity-empty">No recent activity data available.</p>'}
      </article>
    </section>
  `;

  document.getElementById("backButton").addEventListener("click", showDashboard);
;
          break;
        }
        case "shutdown": command = `*SHUTDOWN,${values.shutdown},const data = Array.from({ length: 28 }, (_, i) => ({
  id: i + 1,
  hardwareId: `HW-${String(i + 1).padStart(3, "0")}`,
  sim: `•••• ${2301 + i}`,
  online: ![4, 9, 18, 25].includes(i + 1),
  open: ![3, 6, 10, 13, 17, 21, 25, 28].includes(i + 1),
  lastCommunication: `2026-12-23 ${String(8 + (i % 12)).padStart(2, "0")}:${String((i * 7) % 60).padStart(2, "0")}`
}));

let filter = "all";
let selectedId = null;
let commandInProgress = false;

const root = document.getElementById("devices");
const dashboard = document.getElementById("dashboard");
const devicePage = document.getElementById("devicePage");

function deviceLabel(id) {
  return `Device ${String(id).padStart(2, "0")}`;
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
    `${deviceLabel(d.id)} ${d.sim}`.toLowerCase().includes(q)
  );

  root.innerHTML = list.map(d => `
    <article class="device" tabindex="0" role="button" data-id="${d.id}"
      aria-label="Open ${deviceLabel(d.id)} details">
      <div class="device-top">
        <div class="device-name">${deviceLabel(d.id)}</div>
        <span class="status ${d.online ? "" : "offline"}">${d.online ? "Online" : "Offline"}</span>
      </div>
      <div class="device-sim">SIM <span>${d.sim}</span></div>
      <div class="device-bottom">
        <span class="valve-label">Valve status</span>
        <span class="valve-state ${d.open ? "" : "closed"}">${d.open ? "OPEN" : "CLOSED"}</span>
      </div>
    </article>
  `).join("");

  document.getElementById("totalCount").textContent = data.length;
  document.getElementById("onlineCount").textContent = data.filter(d => d.online).length;
  document.getElementById("offlineCount").textContent = data.filter(d => !d.online).length;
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
          <h1>${deviceLabel(d.id)}</h1>
        </div>
        <div class="connection-status">
          <span class="status ${d.online ? "" : "offline"}">${d.online ? "Online" : "Offline"}</span>
        </div>
      </div>

      <div class="detail-grid">
        <article class="detail-card">
          <h2>Information</h2>
          <dl>
            <div><dt>Hardware ID</dt><dd>${d.hardwareId}</dd></div>
            <div><dt>SIM identifier</dt><dd>${d.sim}</dd></div>
            <div><dt>Connection status</dt><dd>${d.online ? "Online" : "Offline"}</dd></div>
            <div><dt>Last communication</dt><dd>${d.lastCommunication}</dd></div>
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
        <div class="management-heading">
          <div><h2>Controller Management</h2><p>Ten SMS-based controller functions from the Krammer Smart Valve Controller V2.0 manual.</p></div>
          <span class="management-device">${deviceLabel(d.id)}</span>
        </div>
        <div class="feature-grid">
          <article class="feature-card"><div class="feature-title"><span>01</span><h3>Set Serial Number</h3></div><p>Assign the controller serial number.</p><form data-feature="serial"><label>Serial number<input name="serial" type="text" maxlength="10" placeholder="e.g. PMV00004" required></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>02</span><h3>Set Date &amp; Time</h3></div><p>Configure the controller's real-time clock.</p><form data-feature="time" class="feature-fields"><label>Date<input name="date" type="date" required></label><label>Time<input name="time" type="time" step="1" required></label><label>Weekday<select name="weekday" required><option value="">Select day</option><option value="0">Sunday (0)</option><option value="1">Monday (1)</option><option value="2">Tuesday (2)</option><option value="3">Wednesday (3)</option><option value="4">Thursday (4)</option><option value="5">Friday (5)</option><option value="6">Saturday (6)</option></select></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>03</span><h3>Configure Alarm</h3></div><p>Configure one of the controller's six alarms.</p><form data-feature="alarm" class="feature-fields"><label>Alarm number<select name="alarm"><option value="1">Alarm 1</option><option value="2">Alarm 2</option><option value="3">Alarm 3</option><option value="4">Alarm 4</option><option value="5">Alarm 5</option><option value="6">Alarm 6</option></select></label><label>Alarm state<select name="enabled"><option value="1">Enabled</option><option value="0">Disabled</option></select></label><label>Valve state<select name="valve"><option value="1">OPEN</option><option value="0">CLOSE</option></select></label><label>Time<input name="alarmTime" type="time" required></label><label>Weekday scheduling<select name="weekdayEnabled"><option value="0">Disabled</option><option value="1">Enabled</option></select></label><label>Weekday<select name="alarmWeekday"><option value="0">Sunday</option><option value="1">Monday</option><option value="2">Tuesday</option><option value="3">Wednesday</option><option value="4">Thursday</option><option value="5">Friday</option><option value="6">Saturday</option></select></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>04</span><h3>Shutdown Controller</h3></div><p>Enable or disable controller shutdown mode.</p><form data-feature="shutdown"><label>Shutdown mode<select name="shutdown"><option value="1">Enable shutdown</option><option value="0">Disable shutdown</option></select></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>05</span><h3>Clear All Messages</h3></div><p>Clear the SMS messages stored by the controller.</p><form data-feature="clear"><label class="confirm-line"><input name="confirm" type="checkbox" required> I confirm clearing stored messages.</label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>06</span><h3>Add Mobile Number</h3></div><p>Add an authorised controller mobile number.</p><form data-feature="add-user" class="feature-fields"><label>User slot<select name="slot"><option value="1">User 1</option><option value="2">User 2</option><option value="3">User 3</option></select></label><label>Mobile number<input name="mobile" type="tel" inputmode="numeric" pattern="[0-9]{10}" maxlength="10" placeholder="10-digit number" required></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>07</span><h3>Delete Mobile Number</h3></div><p>Remove a registered controller user.</p><form data-feature="delete-user"><label>User slot<select name="slot"><option value="1">User 1</option><option value="2">User 2</option><option value="3">User 3</option></select></label><label class="confirm-line"><input name="confirm" type="checkbox" required> I confirm deleting this user.</label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>08</span><h3>Get Alarm Information</h3></div><p>Request the configured alarm details.</p><form data-feature="alarm-info"><p class="feature-note">Response may contain alarm time, weekday settings and valve state.</p><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>09</span><h3>Get Controller Information</h3></div><p>Retrieve serial number and registered mobile numbers.</p><form data-feature="controller-info"><p class="feature-note">Returned details will appear here after backend integration.</p><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>10</span><h3>FOTA Firmware Update</h3></div><p>Prepare a firmware update request.</p><form data-feature="fota"><label>Firmware URL (if supplied by the device team)<input name="firmwareUrl" type="url" placeholder="https://..."></label><label class="confirm-line"><input name="confirm" type="checkbox" required> I confirm this firmware update request.</label><button class="feature-submit" type="submit">Generate command</button></form></article>
        </div>
        <div class="sms-preview" id="smsPreview-${d.id}"><div><h3>SMS Command Preview</h3><p>Choose a feature and generate its command for this device.</p></div><code class="sms-command-output">No command generated</code><p class="sms-safety-note">Preview only — SMS sending is not connected yet. No command has been sent to the controller.</p></div>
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
              <div><small>Command Processing</small><b>${commandResult.processing}</b></div>
            </div>
            <div class="response-indicator sms-indicator">
              <span class="response-icon sms-icon" aria-hidden="true">SMS</span>
              <div>
                <small>SMS Delivery</small>
                <b>${commandResult.outgoingSms}</b>
                <span class="response-detail">Incoming: ${commandResult.incomingSms}</span>
              </div>
            </div>
            <div class="response-indicator">
              <span class="response-icon ack-icon" aria-hidden="true">✓</span>
              <div><small>Hardware Acknowledgement</small><b>${commandResult.acknowledgement}</b></div>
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
                <time>${d.lastCommunication}</time>
              </div>
            </div>
          </div>
        ` : '<p class="activity-empty">No recent activity data available.</p>'}
      </article>
    </section>
  `;

  document.getElementById("backButton").addEventListener("click", showDashboard);
; break;
        case "clear": command = "*CLEARMSG$"; break;
        case "add-user": command = `*ADDCTRL,${values.slot},${values.mobile},const data = Array.from({ length: 28 }, (_, i) => ({
  id: i + 1,
  hardwareId: `HW-${String(i + 1).padStart(3, "0")}`,
  sim: `•••• ${2301 + i}`,
  online: ![4, 9, 18, 25].includes(i + 1),
  open: ![3, 6, 10, 13, 17, 21, 25, 28].includes(i + 1),
  lastCommunication: `2026-12-23 ${String(8 + (i % 12)).padStart(2, "0")}:${String((i * 7) % 60).padStart(2, "0")}`
}));

let filter = "all";
let selectedId = null;
let commandInProgress = false;

const root = document.getElementById("devices");
const dashboard = document.getElementById("dashboard");
const devicePage = document.getElementById("devicePage");

function deviceLabel(id) {
  return `Device ${String(id).padStart(2, "0")}`;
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
    `${deviceLabel(d.id)} ${d.sim}`.toLowerCase().includes(q)
  );

  root.innerHTML = list.map(d => `
    <article class="device" tabindex="0" role="button" data-id="${d.id}"
      aria-label="Open ${deviceLabel(d.id)} details">
      <div class="device-top">
        <div class="device-name">${deviceLabel(d.id)}</div>
        <span class="status ${d.online ? "" : "offline"}">${d.online ? "Online" : "Offline"}</span>
      </div>
      <div class="device-sim">SIM <span>${d.sim}</span></div>
      <div class="device-bottom">
        <span class="valve-label">Valve status</span>
        <span class="valve-state ${d.open ? "" : "closed"}">${d.open ? "OPEN" : "CLOSED"}</span>
      </div>
    </article>
  `).join("");

  document.getElementById("totalCount").textContent = data.length;
  document.getElementById("onlineCount").textContent = data.filter(d => d.online).length;
  document.getElementById("offlineCount").textContent = data.filter(d => !d.online).length;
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
          <h1>${deviceLabel(d.id)}</h1>
        </div>
        <div class="connection-status">
          <span class="status ${d.online ? "" : "offline"}">${d.online ? "Online" : "Offline"}</span>
        </div>
      </div>

      <div class="detail-grid">
        <article class="detail-card">
          <h2>Information</h2>
          <dl>
            <div><dt>Hardware ID</dt><dd>${d.hardwareId}</dd></div>
            <div><dt>SIM identifier</dt><dd>${d.sim}</dd></div>
            <div><dt>Connection status</dt><dd>${d.online ? "Online" : "Offline"}</dd></div>
            <div><dt>Last communication</dt><dd>${d.lastCommunication}</dd></div>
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
        <div class="management-heading">
          <div><h2>Controller Management</h2><p>Ten SMS-based controller functions from the Krammer Smart Valve Controller V2.0 manual.</p></div>
          <span class="management-device">${deviceLabel(d.id)}</span>
        </div>
        <div class="feature-grid">
          <article class="feature-card"><div class="feature-title"><span>01</span><h3>Set Serial Number</h3></div><p>Assign the controller serial number.</p><form data-feature="serial"><label>Serial number<input name="serial" type="text" maxlength="10" placeholder="e.g. PMV00004" required></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>02</span><h3>Set Date &amp; Time</h3></div><p>Configure the controller's real-time clock.</p><form data-feature="time" class="feature-fields"><label>Date<input name="date" type="date" required></label><label>Time<input name="time" type="time" step="1" required></label><label>Weekday<select name="weekday" required><option value="">Select day</option><option value="0">Sunday (0)</option><option value="1">Monday (1)</option><option value="2">Tuesday (2)</option><option value="3">Wednesday (3)</option><option value="4">Thursday (4)</option><option value="5">Friday (5)</option><option value="6">Saturday (6)</option></select></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>03</span><h3>Configure Alarm</h3></div><p>Configure one of the controller's six alarms.</p><form data-feature="alarm" class="feature-fields"><label>Alarm number<select name="alarm"><option value="1">Alarm 1</option><option value="2">Alarm 2</option><option value="3">Alarm 3</option><option value="4">Alarm 4</option><option value="5">Alarm 5</option><option value="6">Alarm 6</option></select></label><label>Alarm state<select name="enabled"><option value="1">Enabled</option><option value="0">Disabled</option></select></label><label>Valve state<select name="valve"><option value="1">OPEN</option><option value="0">CLOSE</option></select></label><label>Time<input name="alarmTime" type="time" required></label><label>Weekday scheduling<select name="weekdayEnabled"><option value="0">Disabled</option><option value="1">Enabled</option></select></label><label>Weekday<select name="alarmWeekday"><option value="0">Sunday</option><option value="1">Monday</option><option value="2">Tuesday</option><option value="3">Wednesday</option><option value="4">Thursday</option><option value="5">Friday</option><option value="6">Saturday</option></select></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>04</span><h3>Shutdown Controller</h3></div><p>Enable or disable controller shutdown mode.</p><form data-feature="shutdown"><label>Shutdown mode<select name="shutdown"><option value="1">Enable shutdown</option><option value="0">Disable shutdown</option></select></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>05</span><h3>Clear All Messages</h3></div><p>Clear the SMS messages stored by the controller.</p><form data-feature="clear"><label class="confirm-line"><input name="confirm" type="checkbox" required> I confirm clearing stored messages.</label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>06</span><h3>Add Mobile Number</h3></div><p>Add an authorised controller mobile number.</p><form data-feature="add-user" class="feature-fields"><label>User slot<select name="slot"><option value="1">User 1</option><option value="2">User 2</option><option value="3">User 3</option></select></label><label>Mobile number<input name="mobile" type="tel" inputmode="numeric" pattern="[0-9]{10}" maxlength="10" placeholder="10-digit number" required></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>07</span><h3>Delete Mobile Number</h3></div><p>Remove a registered controller user.</p><form data-feature="delete-user"><label>User slot<select name="slot"><option value="1">User 1</option><option value="2">User 2</option><option value="3">User 3</option></select></label><label class="confirm-line"><input name="confirm" type="checkbox" required> I confirm deleting this user.</label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>08</span><h3>Get Alarm Information</h3></div><p>Request the configured alarm details.</p><form data-feature="alarm-info"><p class="feature-note">Response may contain alarm time, weekday settings and valve state.</p><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>09</span><h3>Get Controller Information</h3></div><p>Retrieve serial number and registered mobile numbers.</p><form data-feature="controller-info"><p class="feature-note">Returned details will appear here after backend integration.</p><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>10</span><h3>FOTA Firmware Update</h3></div><p>Prepare a firmware update request.</p><form data-feature="fota"><label>Firmware URL (if supplied by the device team)<input name="firmwareUrl" type="url" placeholder="https://..."></label><label class="confirm-line"><input name="confirm" type="checkbox" required> I confirm this firmware update request.</label><button class="feature-submit" type="submit">Generate command</button></form></article>
        </div>
        <div class="sms-preview" id="smsPreview-${d.id}"><div><h3>SMS Command Preview</h3><p>Choose a feature and generate its command for this device.</p></div><code class="sms-command-output">No command generated</code><p class="sms-safety-note">Preview only — SMS sending is not connected yet. No command has been sent to the controller.</p></div>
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
              <div><small>Command Processing</small><b>${commandResult.processing}</b></div>
            </div>
            <div class="response-indicator sms-indicator">
              <span class="response-icon sms-icon" aria-hidden="true">SMS</span>
              <div>
                <small>SMS Delivery</small>
                <b>${commandResult.outgoingSms}</b>
                <span class="response-detail">Incoming: ${commandResult.incomingSms}</span>
              </div>
            </div>
            <div class="response-indicator">
              <span class="response-icon ack-icon" aria-hidden="true">✓</span>
              <div><small>Hardware Acknowledgement</small><b>${commandResult.acknowledgement}</b></div>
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
                <time>${d.lastCommunication}</time>
              </div>
            </div>
          </div>
        ` : '<p class="activity-empty">No recent activity data available.</p>'}
      </article>
    </section>
  `;

  document.getElementById("backButton").addEventListener("click", showDashboard);
; break;
        case "delete-user": command = `*DELCTRL,${values.slot},const data = Array.from({ length: 28 }, (_, i) => ({
  id: i + 1,
  hardwareId: `HW-${String(i + 1).padStart(3, "0")}`,
  sim: `•••• ${2301 + i}`,
  online: ![4, 9, 18, 25].includes(i + 1),
  open: ![3, 6, 10, 13, 17, 21, 25, 28].includes(i + 1),
  lastCommunication: `2026-12-23 ${String(8 + (i % 12)).padStart(2, "0")}:${String((i * 7) % 60).padStart(2, "0")}`
}));

let filter = "all";
let selectedId = null;
let commandInProgress = false;

const root = document.getElementById("devices");
const dashboard = document.getElementById("dashboard");
const devicePage = document.getElementById("devicePage");

function deviceLabel(id) {
  return `Device ${String(id).padStart(2, "0")}`;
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
    `${deviceLabel(d.id)} ${d.sim}`.toLowerCase().includes(q)
  );

  root.innerHTML = list.map(d => `
    <article class="device" tabindex="0" role="button" data-id="${d.id}"
      aria-label="Open ${deviceLabel(d.id)} details">
      <div class="device-top">
        <div class="device-name">${deviceLabel(d.id)}</div>
        <span class="status ${d.online ? "" : "offline"}">${d.online ? "Online" : "Offline"}</span>
      </div>
      <div class="device-sim">SIM <span>${d.sim}</span></div>
      <div class="device-bottom">
        <span class="valve-label">Valve status</span>
        <span class="valve-state ${d.open ? "" : "closed"}">${d.open ? "OPEN" : "CLOSED"}</span>
      </div>
    </article>
  `).join("");

  document.getElementById("totalCount").textContent = data.length;
  document.getElementById("onlineCount").textContent = data.filter(d => d.online).length;
  document.getElementById("offlineCount").textContent = data.filter(d => !d.online).length;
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
          <h1>${deviceLabel(d.id)}</h1>
        </div>
        <div class="connection-status">
          <span class="status ${d.online ? "" : "offline"}">${d.online ? "Online" : "Offline"}</span>
        </div>
      </div>

      <div class="detail-grid">
        <article class="detail-card">
          <h2>Information</h2>
          <dl>
            <div><dt>Hardware ID</dt><dd>${d.hardwareId}</dd></div>
            <div><dt>SIM identifier</dt><dd>${d.sim}</dd></div>
            <div><dt>Connection status</dt><dd>${d.online ? "Online" : "Offline"}</dd></div>
            <div><dt>Last communication</dt><dd>${d.lastCommunication}</dd></div>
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
        <div class="management-heading">
          <div><h2>Controller Management</h2><p>Ten SMS-based controller functions from the Krammer Smart Valve Controller V2.0 manual.</p></div>
          <span class="management-device">${deviceLabel(d.id)}</span>
        </div>
        <div class="feature-grid">
          <article class="feature-card"><div class="feature-title"><span>01</span><h3>Set Serial Number</h3></div><p>Assign the controller serial number.</p><form data-feature="serial"><label>Serial number<input name="serial" type="text" maxlength="10" placeholder="e.g. PMV00004" required></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>02</span><h3>Set Date &amp; Time</h3></div><p>Configure the controller's real-time clock.</p><form data-feature="time" class="feature-fields"><label>Date<input name="date" type="date" required></label><label>Time<input name="time" type="time" step="1" required></label><label>Weekday<select name="weekday" required><option value="">Select day</option><option value="0">Sunday (0)</option><option value="1">Monday (1)</option><option value="2">Tuesday (2)</option><option value="3">Wednesday (3)</option><option value="4">Thursday (4)</option><option value="5">Friday (5)</option><option value="6">Saturday (6)</option></select></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>03</span><h3>Configure Alarm</h3></div><p>Configure one of the controller's six alarms.</p><form data-feature="alarm" class="feature-fields"><label>Alarm number<select name="alarm"><option value="1">Alarm 1</option><option value="2">Alarm 2</option><option value="3">Alarm 3</option><option value="4">Alarm 4</option><option value="5">Alarm 5</option><option value="6">Alarm 6</option></select></label><label>Alarm state<select name="enabled"><option value="1">Enabled</option><option value="0">Disabled</option></select></label><label>Valve state<select name="valve"><option value="1">OPEN</option><option value="0">CLOSE</option></select></label><label>Time<input name="alarmTime" type="time" required></label><label>Weekday scheduling<select name="weekdayEnabled"><option value="0">Disabled</option><option value="1">Enabled</option></select></label><label>Weekday<select name="alarmWeekday"><option value="0">Sunday</option><option value="1">Monday</option><option value="2">Tuesday</option><option value="3">Wednesday</option><option value="4">Thursday</option><option value="5">Friday</option><option value="6">Saturday</option></select></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>04</span><h3>Shutdown Controller</h3></div><p>Enable or disable controller shutdown mode.</p><form data-feature="shutdown"><label>Shutdown mode<select name="shutdown"><option value="1">Enable shutdown</option><option value="0">Disable shutdown</option></select></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>05</span><h3>Clear All Messages</h3></div><p>Clear the SMS messages stored by the controller.</p><form data-feature="clear"><label class="confirm-line"><input name="confirm" type="checkbox" required> I confirm clearing stored messages.</label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>06</span><h3>Add Mobile Number</h3></div><p>Add an authorised controller mobile number.</p><form data-feature="add-user" class="feature-fields"><label>User slot<select name="slot"><option value="1">User 1</option><option value="2">User 2</option><option value="3">User 3</option></select></label><label>Mobile number<input name="mobile" type="tel" inputmode="numeric" pattern="[0-9]{10}" maxlength="10" placeholder="10-digit number" required></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>07</span><h3>Delete Mobile Number</h3></div><p>Remove a registered controller user.</p><form data-feature="delete-user"><label>User slot<select name="slot"><option value="1">User 1</option><option value="2">User 2</option><option value="3">User 3</option></select></label><label class="confirm-line"><input name="confirm" type="checkbox" required> I confirm deleting this user.</label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>08</span><h3>Get Alarm Information</h3></div><p>Request the configured alarm details.</p><form data-feature="alarm-info"><p class="feature-note">Response may contain alarm time, weekday settings and valve state.</p><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>09</span><h3>Get Controller Information</h3></div><p>Retrieve serial number and registered mobile numbers.</p><form data-feature="controller-info"><p class="feature-note">Returned details will appear here after backend integration.</p><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>10</span><h3>FOTA Firmware Update</h3></div><p>Prepare a firmware update request.</p><form data-feature="fota"><label>Firmware URL (if supplied by the device team)<input name="firmwareUrl" type="url" placeholder="https://..."></label><label class="confirm-line"><input name="confirm" type="checkbox" required> I confirm this firmware update request.</label><button class="feature-submit" type="submit">Generate command</button></form></article>
        </div>
        <div class="sms-preview" id="smsPreview-${d.id}"><div><h3>SMS Command Preview</h3><p>Choose a feature and generate its command for this device.</p></div><code class="sms-command-output">No command generated</code><p class="sms-safety-note">Preview only — SMS sending is not connected yet. No command has been sent to the controller.</p></div>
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
              <div><small>Command Processing</small><b>${commandResult.processing}</b></div>
            </div>
            <div class="response-indicator sms-indicator">
              <span class="response-icon sms-icon" aria-hidden="true">SMS</span>
              <div>
                <small>SMS Delivery</small>
                <b>${commandResult.outgoingSms}</b>
                <span class="response-detail">Incoming: ${commandResult.incomingSms}</span>
              </div>
            </div>
            <div class="response-indicator">
              <span class="response-icon ack-icon" aria-hidden="true">✓</span>
              <div><small>Hardware Acknowledgement</small><b>${commandResult.acknowledgement}</b></div>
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
                <time>${d.lastCommunication}</time>
              </div>
            </div>
          </div>
        ` : '<p class="activity-empty">No recent activity data available.</p>'}
      </article>
    </section>
  `;

  document.getElementById("backButton").addEventListener("click", showDashboard);
; break;
        case "alarm-info": command = "*ALARMINFO$"; break;
        case "controller-info": command = "*CTRLINFO$"; break;
        case "fota": command = values.firmwareUrl ? `*FOTA_START,${values.firmwareUrl},const data = Array.from({ length: 28 }, (_, i) => ({
  id: i + 1,
  hardwareId: `HW-${String(i + 1).padStart(3, "0")}`,
  sim: `•••• ${2301 + i}`,
  online: ![4, 9, 18, 25].includes(i + 1),
  open: ![3, 6, 10, 13, 17, 21, 25, 28].includes(i + 1),
  lastCommunication: `2026-12-23 ${String(8 + (i % 12)).padStart(2, "0")}:${String((i * 7) % 60).padStart(2, "0")}`
}));

let filter = "all";
let selectedId = null;
let commandInProgress = false;

const root = document.getElementById("devices");
const dashboard = document.getElementById("dashboard");
const devicePage = document.getElementById("devicePage");

function deviceLabel(id) {
  return `Device ${String(id).padStart(2, "0")}`;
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
    `${deviceLabel(d.id)} ${d.sim}`.toLowerCase().includes(q)
  );

  root.innerHTML = list.map(d => `
    <article class="device" tabindex="0" role="button" data-id="${d.id}"
      aria-label="Open ${deviceLabel(d.id)} details">
      <div class="device-top">
        <div class="device-name">${deviceLabel(d.id)}</div>
        <span class="status ${d.online ? "" : "offline"}">${d.online ? "Online" : "Offline"}</span>
      </div>
      <div class="device-sim">SIM <span>${d.sim}</span></div>
      <div class="device-bottom">
        <span class="valve-label">Valve status</span>
        <span class="valve-state ${d.open ? "" : "closed"}">${d.open ? "OPEN" : "CLOSED"}</span>
      </div>
    </article>
  `).join("");

  document.getElementById("totalCount").textContent = data.length;
  document.getElementById("onlineCount").textContent = data.filter(d => d.online).length;
  document.getElementById("offlineCount").textContent = data.filter(d => !d.online).length;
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
          <h1>${deviceLabel(d.id)}</h1>
        </div>
        <div class="connection-status">
          <span class="status ${d.online ? "" : "offline"}">${d.online ? "Online" : "Offline"}</span>
        </div>
      </div>

      <div class="detail-grid">
        <article class="detail-card">
          <h2>Information</h2>
          <dl>
            <div><dt>Hardware ID</dt><dd>${d.hardwareId}</dd></div>
            <div><dt>SIM identifier</dt><dd>${d.sim}</dd></div>
            <div><dt>Connection status</dt><dd>${d.online ? "Online" : "Offline"}</dd></div>
            <div><dt>Last communication</dt><dd>${d.lastCommunication}</dd></div>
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
        <div class="management-heading">
          <div><h2>Controller Management</h2><p>Ten SMS-based controller functions from the Krammer Smart Valve Controller V2.0 manual.</p></div>
          <span class="management-device">${deviceLabel(d.id)}</span>
        </div>
        <div class="feature-grid">
          <article class="feature-card"><div class="feature-title"><span>01</span><h3>Set Serial Number</h3></div><p>Assign the controller serial number.</p><form data-feature="serial"><label>Serial number<input name="serial" type="text" maxlength="10" placeholder="e.g. PMV00004" required></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>02</span><h3>Set Date &amp; Time</h3></div><p>Configure the controller's real-time clock.</p><form data-feature="time" class="feature-fields"><label>Date<input name="date" type="date" required></label><label>Time<input name="time" type="time" step="1" required></label><label>Weekday<select name="weekday" required><option value="">Select day</option><option value="0">Sunday (0)</option><option value="1">Monday (1)</option><option value="2">Tuesday (2)</option><option value="3">Wednesday (3)</option><option value="4">Thursday (4)</option><option value="5">Friday (5)</option><option value="6">Saturday (6)</option></select></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>03</span><h3>Configure Alarm</h3></div><p>Configure one of the controller's six alarms.</p><form data-feature="alarm" class="feature-fields"><label>Alarm number<select name="alarm"><option value="1">Alarm 1</option><option value="2">Alarm 2</option><option value="3">Alarm 3</option><option value="4">Alarm 4</option><option value="5">Alarm 5</option><option value="6">Alarm 6</option></select></label><label>Alarm state<select name="enabled"><option value="1">Enabled</option><option value="0">Disabled</option></select></label><label>Valve state<select name="valve"><option value="1">OPEN</option><option value="0">CLOSE</option></select></label><label>Time<input name="alarmTime" type="time" required></label><label>Weekday scheduling<select name="weekdayEnabled"><option value="0">Disabled</option><option value="1">Enabled</option></select></label><label>Weekday<select name="alarmWeekday"><option value="0">Sunday</option><option value="1">Monday</option><option value="2">Tuesday</option><option value="3">Wednesday</option><option value="4">Thursday</option><option value="5">Friday</option><option value="6">Saturday</option></select></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>04</span><h3>Shutdown Controller</h3></div><p>Enable or disable controller shutdown mode.</p><form data-feature="shutdown"><label>Shutdown mode<select name="shutdown"><option value="1">Enable shutdown</option><option value="0">Disable shutdown</option></select></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>05</span><h3>Clear All Messages</h3></div><p>Clear the SMS messages stored by the controller.</p><form data-feature="clear"><label class="confirm-line"><input name="confirm" type="checkbox" required> I confirm clearing stored messages.</label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>06</span><h3>Add Mobile Number</h3></div><p>Add an authorised controller mobile number.</p><form data-feature="add-user" class="feature-fields"><label>User slot<select name="slot"><option value="1">User 1</option><option value="2">User 2</option><option value="3">User 3</option></select></label><label>Mobile number<input name="mobile" type="tel" inputmode="numeric" pattern="[0-9]{10}" maxlength="10" placeholder="10-digit number" required></label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>07</span><h3>Delete Mobile Number</h3></div><p>Remove a registered controller user.</p><form data-feature="delete-user"><label>User slot<select name="slot"><option value="1">User 1</option><option value="2">User 2</option><option value="3">User 3</option></select></label><label class="confirm-line"><input name="confirm" type="checkbox" required> I confirm deleting this user.</label><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>08</span><h3>Get Alarm Information</h3></div><p>Request the configured alarm details.</p><form data-feature="alarm-info"><p class="feature-note">Response may contain alarm time, weekday settings and valve state.</p><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>09</span><h3>Get Controller Information</h3></div><p>Retrieve serial number and registered mobile numbers.</p><form data-feature="controller-info"><p class="feature-note">Returned details will appear here after backend integration.</p><button class="feature-submit" type="submit">Generate command</button></form></article>
          <article class="feature-card"><div class="feature-title"><span>10</span><h3>FOTA Firmware Update</h3></div><p>Prepare a firmware update request.</p><form data-feature="fota"><label>Firmware URL (if supplied by the device team)<input name="firmwareUrl" type="url" placeholder="https://..."></label><label class="confirm-line"><input name="confirm" type="checkbox" required> I confirm this firmware update request.</label><button class="feature-submit" type="submit">Generate command</button></form></article>
        </div>
        <div class="sms-preview" id="smsPreview-${d.id}"><div><h3>SMS Command Preview</h3><p>Choose a feature and generate its command for this device.</p></div><code class="sms-command-output">No command generated</code><p class="sms-safety-note">Preview only — SMS sending is not connected yet. No command has been sent to the controller.</p></div>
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
              <div><small>Command Processing</small><b>${commandResult.processing}</b></div>
            </div>
            <div class="response-indicator sms-indicator">
              <span class="response-icon sms-icon" aria-hidden="true">SMS</span>
              <div>
                <small>SMS Delivery</small>
                <b>${commandResult.outgoingSms}</b>
                <span class="response-detail">Incoming: ${commandResult.incomingSms}</span>
              </div>
            </div>
            <div class="response-indicator">
              <span class="response-icon ack-icon" aria-hidden="true">✓</span>
              <div><small>Hardware Acknowledgement</small><b>${commandResult.acknowledgement}</b></div>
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
                <time>${d.lastCommunication}</time>
              </div>
            </div>
          </div>
        ` : '<p class="activity-empty">No recent activity data available.</p>'}
      </article>
    </section>
  `;

  document.getElementById("backButton").addEventListener("click", showDashboard);
 : "*FOTA_START$"; break;
      }
      const preview = document.getElementById(`smsPreview-${d.id}`);
      preview.querySelector(".sms-command-output").textContent = command;
      preview.querySelector(".sms-preview > div p").textContent = `Command prepared for ${deviceLabel(d.id)}. Review it before backend integration.`;
      preview.querySelector(".sms-safety-note").textContent = "Preview only — SMS sending is not connected yet. No command has been sent to the controller.";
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
      renderDevice({
        processing: "Completed",
        outgoingSms: result.outgoingSmsStatus || "Delivered",
        incomingSms: result.incomingSmsResponse || "Received",
        acknowledgement: "Acknowledged"
      });
    }
  } catch (error) {
    commandInProgress = false;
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

render();
