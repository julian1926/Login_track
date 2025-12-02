// js/common.js

// Ajusta el puerto si tu backend usa otro
const API_URL = "http://localhost:8081";

const alertArea = document.getElementById("alertArea");

function renderAlert(message, type = "info") {
  if (!alertArea) return;
  if (!message) {
    alertArea.innerHTML = "";
    return;
  }
  const icons = {
    success: "✅",
    error: "⚠️",
    info: "ℹ️",
  };
  const baseClass =
    type === "success"
      ? "alert-success"
      : type === "error"
      ? "alert-error"
      : "alert-info";

  alertArea.innerHTML = `
    <div class="alert ${baseClass}" role="alert">
      <span class="alert-icon">${icons[type] || "ℹ️"}</span>
      <span>${message}</span>
    </div>
  `;
}

// JWT helpers
function getToken() {
  return localStorage.getItem("jwt");
}

function setToken(token, documento) {
  if (token) {
    localStorage.setItem("jwt", token);
    if (documento) {
      localStorage.setItem("userDocumento", documento);
    }
  } else {
    localStorage.removeItem("jwt");
    localStorage.removeItem("userDocumento");
  }
}

// Fetch helper con JWT
async function apiFetch(path, options = {}) {
  const url = API_URL + path;
  const token = getToken();

  const headers = new Headers(options.headers || {});
  if (!headers.has("Content-Type") && options.body && typeof options.body === "string") {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", "Bearer " + token);
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  let data;
  const contentType = response.headers.get("Content-Type") || "";
  if (contentType.includes("application/json")) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const msg =
      typeof data === "string"
        ? data
        : (data && (data.message || data.error || JSON.stringify(data)));
    throw new Error(msg || "Error en la llamada a la API");
  }

  return data;
}

// Render de tabla genérico
function renderTable(containerId, rows, columns) {
  const container = document.getElementById(containerId);
  if (!container) return;
  if (!Array.isArray(rows) || !rows.length) {
    container.innerHTML = "<p class='section-subtitle'>Sin resultados.</p>";
    return;
  }

  let html = "<table><thead><tr>";
  columns.forEach((col) => {
    html += `<th>${escapeHtml(col)}</th>`;
  });
  html += "</tr></thead><tbody>";

  rows.forEach((row) => {
    html += "<tr>";
    columns.forEach((col) => {
      let value = row[col];
      if (value === null || value === undefined) {
        value = "";
      } else if (typeof value === "object") {
        value = JSON.stringify(value);
      }
      html += `<td>${escapeHtml(String(value))}</td>`;
    });
    html += "</tr>";
  });

  html += "</tbody></table>";
  container.innerHTML = html;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
