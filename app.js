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
