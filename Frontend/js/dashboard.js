// js/dashboard.js

document.addEventListener("DOMContentLoaded", () => {
    // Si no hay token, redirigir a login
    if (!getToken()) {
      window.location.href = "index.html?auth=required";
      return;
    }
  
    const userChip = document.getElementById("userChip");
    const userChipText = document.getElementById("userChipText");
    const logoutBtn = document.getElementById("logoutBtn");
  
    // Actualizar chip de usuario
    const doc = localStorage.getItem("userDocumento") || "Usuario logueado";
    if (userChip && userChipText) {
      userChipText.textContent = `Conectado: ${doc}`;
      userChip.hidden = false;
    }
    if (logoutBtn) {
      logoutBtn.hidden = false;
      logoutBtn.addEventListener("click", () => {
        setToken(null);
        renderAlert("Sesión cerrada correctamente.", "success");
        setTimeout(() => {
          window.location.href = "index.html";
        }, 500);
      });
    }
  
    // Subtabs del dashboard
    const dashboardSubtabButtons = document.querySelectorAll("[data-subtab]");
    const dashboardSubtabs = {
      bodegas: document.getElementById("subtab-bodegas"),
      productos: document.getElementById("subtab-productos"),
      movimientos: document.getElementById("subtab-movimientos"),
      auditorias: document.getElementById("subtab-auditorias"),
      reportes: document.getElementById("subtab-reportes"),
    };
  
    function showDashboardSubtab(name) {
      Object.entries(dashboardSubtabs).forEach(([key, el]) => {
        if (!el) return;
        el.hidden = key !== name;
      });
      dashboardSubtabButtons.forEach((btn) => {
        const isActive = btn.getAttribute("data-subtab") === name;
        btn.classList.toggle("tab-btn--active", isActive);
      });
      renderAlert("");
    }
  
    dashboardSubtabButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const sub = btn.getAttribute("data-subtab");
        showDashboardSubtab(sub);
      });
    });
  
    // ===== BODEGAS =====
    const bodegaForm = document.getElementById("bodegaForm");
    const btnListBodegas = document.getElementById("btnListBodegas");
  
    if (bodegaForm) {
      bodegaForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const nombre = document.getElementById("bodNombre").value.trim();
        const ubicacion = document.getElementById("bodUbicacion").value.trim();
        const capacidad = Number(
          document.getElementById("bodCapacidad").value
        );
        const encargado = document.getElementById("bodEncargado").value.trim();
  
        try {
          await apiFetch("/bodegas", {
            method: "POST",
            body: JSON.stringify({ nombre, ubicacion, capacidad, encargado }),
          });
          renderAlert("Bodega creada correctamente.", "success");
          bodegaForm.reset();
        } catch (err) {
          renderAlert("Error al crear bodega: " + err.message, "error");
        }
      });
    }
  
    if (btnListBodegas) {
      btnListBodegas.addEventListener("click", async () => {
        try {
          const bodegas = await apiFetch("/bodegas");
          renderTable("bodegasTableWrapper", bodegas, [
            "id",
            "nombre",
            "ubicacion",
            "capacidad",
            "encargado",
          ]);
          renderAlert("Bodegas cargadas correctamente.", "success");
        } catch (err) {
          renderAlert("Error al listar bodegas: " + err.message, "error");
        }
      });
    }
  
    // ===== PRODUCTOS =====
    const productoForm = document.getElementById("productoForm");
    const btnListProductos = document.getElementById("btnListProductos");
    const btnStockBajo = document.getElementById("btnStockBajo");
  
    if (productoForm) {
      productoForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const nombre = document.getElementById("prodNombre").value.trim();
        const categoria = document
          .getElementById("prodCategoria")
          .value.trim();
        const stock = Number(document.getElementById("prodStock").value);
        const precio = Number(document.getElementById("prodPrecio").value);
  
        try {
          await apiFetch("/productos", {
            method: "POST",
            body: JSON.stringify({ nombre, categoria, stock, precio }),
          });
          renderAlert("Producto creado correctamente.", "success");
          productoForm.reset();
        } catch (err) {
          renderAlert("Error al crear producto: " + err.message, "error");
        }
      });
    }
  
    if (btnListProductos) {
      btnListProductos.addEventListener("click", async () => {
        try {
          const productos = await apiFetch("/productos");
          renderTable("productosTableWrapper", productos, [
            "id",
            "nombre",
            "categoria",
            "stock",
            "precio",
          ]);
          renderAlert("Productos cargados correctamente.", "success");
        } catch (err) {
          renderAlert("Error al listar productos: " + err.message, "error");
        }
      });
    }
  
    if (btnStockBajo) {
      btnStockBajo.addEventListener("click", async () => {
        try {
          const productos = await apiFetch("/productos/stock-bajo?limite=10");
          renderTable("productosTableWrapper", productos, [
            "id",
            "nombre",
            "categoria",
            "stock",
            "precio",
          ]);
          renderAlert("Productos con stock bajo cargados.", "success");
        } catch (err) {
          renderAlert(
            "Error al listar productos con stock bajo: " + err.message,
            "error"
          );
        }
      });
    }
  
    // ===== MOVIMIENTOS =====
    const movimientoForm = document.getElementById("movimientoForm");
    const btnListMovimientos = document.getElementById("btnListMovimientos");
    const movimientosFechaForm = document.getElementById(
      "movimientosFechaForm"
    );
  
    if (movimientoForm) {
      movimientoForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const jsonText = document
          .getElementById("movimientoJson")
          .value.trim();
        if (!jsonText) {
          renderAlert("Pegá un JSON válido para el movimiento.", "error");
          return;
        }
        let payload;
        try {
          payload = JSON.parse(jsonText);
        } catch (err) {
          renderAlert(
            "El JSON del movimiento no es válido: " + err.message,
            "error"
          );
          return;
        }
  
        try {
          await apiFetch("/movimientoInventario", {
            method: "POST",
            body: JSON.stringify(payload),
          });
          renderAlert("Movimiento creado correctamente.", "success");
        } catch (err) {
          renderAlert("Error al crear movimiento: " + err.message, "error");
        }
      });
    }
  
    if (btnListMovimientos) {
      btnListMovimientos.addEventListener("click", async () => {
        try {
          const movimientos = await apiFetch("/movimientoInventario");
          renderTable("movimientosTableWrapper", movimientos, [
            "id",
            "fecha",
            "tipoMovimiento",
          ]);
          renderAlert("Movimientos cargados correctamente.", "success");
        } catch (err) {
          renderAlert("Error al listar movimientos: " + err.message, "error");
        }
      });
    }
  
    if (movimientosFechaForm) {
      movimientosFechaForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const desde = document.getElementById("movDesde").value;
        const hasta = document.getElementById("movHasta").value;
  
        if (!desde || !hasta) {
          renderAlert("Elegí ambas fechas para filtrar.", "error");
          return;
        }
  
        try {
          const movimientos = await apiFetch(
            `/movimientoInventario/por-fecha?desde=${encodeURIComponent(
              desde
            )}&hasta=${encodeURIComponent(hasta)}`
          );
          renderTable("movimientosTableWrapper", movimientos, [
            "id",
            "fecha",
            "tipoMovimiento",
          ]);
          renderAlert("Movimientos filtrados correctamente.", "success");
        } catch (err) {
          renderAlert(
            "Error al filtrar movimientos: " + err.message,
            "error"
          );
        }
      });
    }
  
    // ===== AUDITORÍAS =====
    const auditoriaFiltroForm = document.getElementById("auditoriaFiltroForm");
    const btnAudTodas = document.getElementById("btnAudTodas");
  
    if (auditoriaFiltroForm) {
      auditoriaFiltroForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const doc = document.getElementById("audDocumento").value.trim();
        const tipo = document.getElementById("audTipoOperacion").value;
  
        let query = [];
        if (doc) query.push(`documento=${encodeURIComponent(doc)}`);
        if (tipo) query.push(`tipoOperacion=${encodeURIComponent(tipo)}`);
        const qs = query.length ? "?" + query.join("&") : "";
  
        try {
          const auditorias = await apiFetch("/auditorias" + qs);
          renderTable("auditoriasTableWrapper", auditorias, [
            "id",
            "tipoOperacion",
            "fechaHora",
            "entidadAfectada",
          ]);
          renderAlert("Auditorías cargadas correctamente.", "success");
        } catch (err) {
          renderAlert("Error al listar auditorías: " + err.message, "error");
        }
      });
    }
  
    if (btnAudTodas) {
      btnAudTodas.addEventListener("click", async () => {
        try {
          const auditorias = await apiFetch("/auditorias/listar");
          renderTable("auditoriasTableWrapper", auditorias, [
            "id",
            "tipoOperacion",
            "fechaHora",
            "entidadAfectada",
          ]);
          renderAlert("Todas las auditorías cargadas.", "success");
        } catch (err) {
          renderAlert("Error al listar auditorías: " + err.message, "error");
        }
      });
    }
  
    // ===== REPORTES =====
    const btnReporteResumen = document.getElementById("btnReporteResumen");
    const reportesOutput = document.getElementById("reportesOutput");
  
    if (btnReporteResumen && reportesOutput) {
      btnReporteResumen.addEventListener("click", async () => {
        reportesOutput.innerHTML = "";
        try {
          const resumen = await apiFetch("/reportes/resumen");
  
          const stock = resumen.stockPorBodega || [];
          const productos = resumen.productosMasMovidos || [];
  
          let html = "";
  
          html += "<h4>Stock por bodega</h4>";
          if (stock.length) {
            html +=
              "<div class='table-wrapper'><table><thead><tr><th>Bodega</th><th>ID</th><th>Stock total</th></tr></thead><tbody>";
            stock.forEach((b) => {
              html += `<tr><td>${escapeHtml(
                b.bodegaNombre
              )}</td><td>${b.bodegaId}</td><td>${b.stockTotal}</td></tr>`;
            });
            html += "</tbody></table></div>";
          } else {
            html +=
              "<p class='section-subtitle'>No hay datos de stock por bodega.</p>";
          }
  
          html += "<h4 class='mt-2'>Productos más movidos</h4>";
          if (productos.length) {
            html +=
              "<div class='table-wrapper'><table><thead><tr><th>Producto</th><th>ID</th><th>Total movido</th></tr></thead><tbody>";
            productos.forEach((p) => {
              html += `<tr><td>${escapeHtml(
                p.productoNombre
              )}</td><td>${p.productoId}</td><td>${p.totalMovido}</td></tr>`;
            });
            html += "</tbody></table></div>";
          } else {
            html +=
              "<p class='section-subtitle'>No hay datos de productos movidos.</p>";
          }
  
          reportesOutput.innerHTML = html;
          renderAlert("Reporte cargado correctamente.", "success");
        } catch (err) {
          renderAlert("Error al obtener reporte: " + err.message, "error");
        }
      });
    }
  
    // Estado inicial del panel
    showDashboardSubtab("bodegas");
  });
  