export function renderRates(vehicleTypes) {
  const rateEl = document.getElementById("rate-info");
  if (!vehicleTypes.length) {
    rateEl.textContent = "No vehicle rates configured.";
    return;
  }

  rateEl.innerHTML = vehicleTypes
    .map(
      (v) =>
        `<div><strong>${v.name.toUpperCase()}</strong>: Base Rp ${v.baseRate.toLocaleString("id-ID")} | Overtime (&gt;12h) Rp ${v.overtimeRate.toLocaleString("id-ID")}/hr</div>`
    )
    .join("");
}

export function renderLogs(logs, onEdit, onDelete) {
  const listEl = document.getElementById("ticket-list");
  const totalEl = document.getElementById("total-revenue");

  listEl.innerHTML = "";
  let totalRevenue = 0;

  for (let i = 0; i < logs.length; i++) {
    const log = logs[i];
    totalRevenue += log.fee;

    const li = document.createElement("li");

    const infoSpan = document.createElement("span");
    infoSpan.textContent = `${log.plate} - ${log.vehicleType.name} [${log.hours}h] - Rp ${log.fee.toLocaleString("id-ID")}`;

    const actionsDiv = document.createElement("div");
    actionsDiv.className = "log-actions";

    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.className = "btn-edit";
    editBtn.addEventListener("click", () => onEdit(log));

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.className = "btn-delete";
    deleteBtn.addEventListener("click", () => onDelete(log.id));

    actionsDiv.appendChild(editBtn);
    actionsDiv.appendChild(deleteBtn);

    li.appendChild(infoSpan);
    li.appendChild(actionsDiv);
    listEl.appendChild(li);
  }

  totalEl.textContent = `Total Revenue: Rp ${totalRevenue.toLocaleString("id-ID")}`;
}

export function setStatus(message) {
  document.getElementById("status-msg").textContent = message;
}