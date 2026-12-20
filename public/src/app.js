import { renderRates, renderLogs, setStatus } from "./ui/render.js";

const form = document.getElementById("parking-form");
const submitBtn = document.getElementById("submit-btn");

async function loadRates() {
  try {
    const res = await fetch("/api/vehicle-types");
    const types = await res.json();
    renderRates(types);
  } catch (err) {
    setStatus("Failed to load vehicle rates.");
  }
}

async function loadLogs() {
  try {
    const res = await fetch("/api/logs");
    const logs = await res.json();
    renderLogs(logs, handleEdit, handleDelete);
  } catch (err) {
    setStatus("Failed to load parking logs.");
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const plate = document.getElementById("plate").value.trim().toUpperCase();
  const vehicleType = document.getElementById("vehicle-type").value;
  const hours = Number(document.getElementById("hours").value);

  submitBtn.disabled = true;
  setStatus("Saving ticket to database...");

  try {
    const res = await fetch("/api/logs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plate, vehicleType, hours }),
    });

    const data = await res.json();
    if (!res.ok) {
      setStatus(data.error || "Failed to log ticket.");
      return;
    }

    await loadLogs();
    setStatus(`Ticket logged! Fee: Rp ${data.fee.toLocaleString("id-ID")}`);
    form.reset();
  } catch (err) {
    setStatus("Network error while logging ticket.");
  } finally {
    submitBtn.disabled = false;
  }
});

async function handleEdit(log) {
  const newHoursInput = prompt(`Update hours for ${log.plate} (${log.vehicleType.name}):`, log.hours);
  if (newHoursInput === null) return;

  const newHours = Number(newHoursInput);
  if (isNaN(newHours) || newHours <= 0) {
    setStatus("Invalid hours entered.");
    return;
  }

  setStatus("Updating ticket...");
  try {
    const res = await fetch(`/api/logs/${log.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hours: newHours }),
    });

    if (!res.ok) {
      const data = await res.json();
      setStatus(data.error || "Failed to update ticket.");
      return;
    }

    await loadLogs();
    setStatus("Ticket updated!");
  } catch (err) {
    setStatus("Network error while updating ticket.");
  }
}

async function handleDelete(id) {
  setStatus("Deleting ticket...");
  try {
    const res = await fetch(`/api/logs/${id}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      const data = await res.json();
      setStatus(data.error || "Failed to delete ticket.");
      return;
    }

    await loadLogs();
    setStatus("Ticket deleted!");
  } catch (err) {
    setStatus("Network error while deleting ticket.");
  }
}

loadRates();
loadLogs();