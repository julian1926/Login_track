// js/dashboard.js

document.addEventListener("DOMContentLoaded", () => {
    // Si no hay token, redirigir a login
    if (!getToken()) {
      window.location.href = "index.html?auth=required";
      return;
    }

    const currentUser = getCurrentUser();
    const role = currentUser?.role || "USER";
    const permissions = currentUser?.permissions || [];

    // mostrar info en el chip de usuario (si lo tienes)
    const userChip = document.getElementById("userChip");
    const userChipText = document.getElementById("userChipText");
    if (userChip && userChipText) {
      userChipText.textContent = `${currentUser?.documento || ""} (${role})`;
      userChip.hidden = false;
    }

    // Ocultar elementos solo para admin si no es admin
    const isAdmin = role === "ADMIN" || permissions.includes("READ_USERS") || permissions.includes("CREATE_USERS");
    if (!isAdmin) {
      document.querySelectorAll("[data-admin-only]").forEach((el) => {
        el.style.display = "none";
        el.setAttribute("aria-hidden", "true");
      });
    }

    // aplicar restricciones de acceso según permisos
    setupDashboardAccess(role, permissions);
  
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
      usuarios: document.getElementById("subtab-usuarios"),
      reportes: document.getElementById("subtab-reportes"),
    };
  
    function showDashboardSubtab(name) {
      // Validar que la sección existe
      if (!dashboardSubtabs[name]) {
        console.warn(`Sección "${name}" no encontrada`);
        return;
      }
      
      // Ocultar todas las secciones primero
      Object.entries(dashboardSubtabs).forEach(([key, el]) => {
        if (!el) return;
        el.hidden = true;
        el.style.display = 'none';
      });
      
      // Mostrar solo la sección seleccionada
      const selectedSection = dashboardSubtabs[name];
      if (selectedSection) {
        selectedSection.hidden = false;
        selectedSection.style.display = 'block';
      }
      
      // Actualizar el estado activo de los botones del navbar
      dashboardSubtabButtons.forEach((btn) => {
        const isActive = btn.getAttribute("data-subtab") === name;
        btn.classList.toggle("tab-btn--active", isActive);
        btn.setAttribute("aria-selected", String(isActive));
      });
      
      // Limpiar alertas
      renderAlert("");
      
      // Hacer scroll suave al inicio del área de contenido (no al inicio de la sección para evitar saltos)
      const contentBody = document.querySelector('.content-body');
      if (contentBody) {
        setTimeout(() => {
          contentBody.scrollTop = 0;
        }, 100);
      }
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
        const capacidad = document.getElementById("bodCapacidad").value;
        const encargadoId = document.getElementById("bodEncargadoId").value;

        if (!nombre || !ubicacion || !capacidad) {
          renderAlert("Nombre, ubicación y capacidad son obligatorios.", "error");
          return;
        }

        const payload = {
          nombre,
          ubicacion,
          capacidad: Number(capacidad)
        };

        if (encargadoId) {
          // Enviamos un objeto Usuario con solo el id
          payload.encargado = { id: Number(encargadoId) };
        }

        try {
          await apiFetch("/bodegas", {
            method: "POST",
            body: JSON.stringify(payload),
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
            "encargado"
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
    const movimientosFechaForm = document.getElementById("movimientosFechaForm");

    if (movimientoForm) {
      movimientoForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const tipoMovimiento = document.getElementById("movTipo").value;
        const bodegaOrigenId = document.getElementById("movBodegaOrigen").value;
        const bodegaDestinoId = document.getElementById("movBodegaDestino").value;
        const productoId = document.getElementById("movProductoId").value;
        const cantidad = document.getElementById("movCantidad").value;

        if (!tipoMovimiento) {
          renderAlert("Selecciona el tipo de movimiento.", "error");
          return;
        }
        if (!productoId || !cantidad) {
          renderAlert("Producto y cantidad son obligatorios.", "error");
          return;
        }

        // Validaciones según tipo
        if (tipoMovimiento === "ENTRADA" && !bodegaDestinoId) {
          renderAlert("Para una ENTRADA necesitás especificar la bodega destino.", "error");
          return;
        }
        if (tipoMovimiento === "SALIDA" && !bodegaOrigenId) {
          renderAlert("Para una SALIDA necesitás especificar la bodega origen.", "error");
          return;
        }
        if (tipoMovimiento === "TRANSFERENCIA" && (!bodegaOrigenId || !bodegaDestinoId)) {
          renderAlert(
            "Para una TRANSFERENCIA necesitás especificar bodega origen y destino.",
            "error"
          );
          return;
        }

        // Armamos el payload esperado por el backend
        const payload = {
          tipoMovimiento: tipoMovimiento,
          detalles: [
            {
              producto: { id: Number(productoId) },
              cantidad: Number(cantidad),
            },
          ],
        };

        if (bodegaOrigenId) {
          payload.bodegaOrigen = { id: Number(bodegaOrigenId) };
        }
        if (bodegaDestinoId) {
          payload.bodegaDestino = { id: Number(bodegaDestinoId) };
        }

        try {
          await apiFetch("/movimientoInventario", {
            method: "POST",
            body: JSON.stringify(payload),
          });
          renderAlert("Movimiento creado correctamente.", "success");
          movimientoForm.reset();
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
          const auditorias = await apiFetch("/auditorias/listar" + qs);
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
          const auditorias = await apiFetch("/auditorias");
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
  
    // ===== USUARIOS =====
    const btnListUsuarios = document.getElementById("btnListUsuarios");
    const cambiarRolForm = document.getElementById("cambiarRolForm");
    const usuariosRolForm = document.getElementById("usuariosRolForm");
    const btnCancelarCambioRol = document.getElementById("btnCancelarCambioRol");

    if (btnListUsuarios) {
      btnListUsuarios.addEventListener("click", async () => {
        try {
          const usuarios = await apiFetch("/api/usuarios");
          
          // Crear una tabla con botones para cambiar rol
          const wrapper = document.getElementById("usuariosTableWrapper");
          if (!wrapper) return;

          wrapper.innerHTML = "";

          if (!Array.isArray(usuarios) || usuarios.length === 0) {
            const emptyMsg = document.createElement("p");
            emptyMsg.className = "section-subtitle";
            emptyMsg.textContent = "No hay usuarios para mostrar.";
            wrapper.appendChild(emptyMsg);
            return;
          }

          const table = document.createElement("table");
          const thead = document.createElement("thead");
          const tbody = document.createElement("tbody");

          // Encabezados
          const trHead = document.createElement("tr");
          ["ID", "Nombre", "Documento", "Rol", "Acciones"].forEach((col) => {
            const th = document.createElement("th");
            th.textContent = col;
            trHead.appendChild(th);
          });
          thead.appendChild(trHead);

          // Filas
          usuarios.forEach((usuario) => {
            const tr = document.createElement("tr");

            // ID
            const tdId = document.createElement("td");
            tdId.textContent = usuario.id;
            tr.appendChild(tdId);

            // Nombre
            const tdNombre = document.createElement("td");
            tdNombre.textContent = usuario.nombre || "";
            tr.appendChild(tdNombre);

            // Documento
            const tdDocumento = document.createElement("td");
            tdDocumento.textContent = usuario.documento || "";
            tr.appendChild(tdDocumento);

            // Rol
            const tdRol = document.createElement("td");
            tdRol.textContent = usuario.role || "";
            tr.appendChild(tdRol);

            // Acciones
            const tdAcciones = document.createElement("td");
            const btnCambiarRol = document.createElement("button");
            btnCambiarRol.className = "btn btn-outline btn-sm";
            btnCambiarRol.textContent = "Cambiar Rol";
            btnCambiarRol.addEventListener("click", () => {
              document.getElementById("usuarioIdRol").value = usuario.id;
              document.getElementById("usuarioNombreRol").value = usuario.nombre || "";
              document.getElementById("usuarioRolActual").value = usuario.role || "";
              document.getElementById("nuevoRol").value = "";
              usuariosRolForm.style.display = "block";
              usuariosRolForm.scrollIntoView({ behavior: "smooth" });
            });
            tdAcciones.appendChild(btnCambiarRol);
            tr.appendChild(tdAcciones);

            tbody.appendChild(tr);
          });

          table.appendChild(thead);
          table.appendChild(tbody);
          wrapper.appendChild(table);
          renderAlert("Usuarios cargados correctamente.", "success");
        } catch (err) {
          renderAlert("Error al listar usuarios: " + err.message, "error");
        }
      });
    }

    if (cambiarRolForm) {
      cambiarRolForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const usuarioId = document.getElementById("usuarioIdRol").value;
        const nuevoRol = document.getElementById("nuevoRol").value;

        if (!usuarioId || !nuevoRol) {
          renderAlert("Completa todos los campos.", "error");
          return;
        }

        try {
          await apiFetch(`/api/usuarios/${usuarioId}/rol`, {
            method: "PATCH",
            body: JSON.stringify({ nuevoRol: nuevoRol }),
          });
          renderAlert("Rol cambiado correctamente. Recarga la lista de usuarios para ver los cambios.", "success");
          cambiarRolForm.reset();
          usuariosRolForm.style.display = "none";
        } catch (err) {
          renderAlert("Error al cambiar rol: " + err.message, "error");
        }
      });
    }

    if (btnCancelarCambioRol) {
      btnCancelarCambioRol.addEventListener("click", () => {
        cambiarRolForm.reset();
        usuariosRolForm.style.display = "none";
      });
    }

    // Estado inicial del panel - asegurar que solo la primera sección esté visible
    // Primero ocultar todas las secciones
    Object.values(dashboardSubtabs).forEach((section) => {
      if (section) {
        section.hidden = true;
        section.style.display = 'none';
      }
    });
    
    // Luego mostrar solo la sección de bodegas (primera)
    const initialSection = dashboardSubtabs.bodegas;
    if (initialSection) {
      initialSection.hidden = false;
      initialSection.style.display = 'block';
    }
    
    // Activar el botón correspondiente
    const initialButton = document.querySelector('[data-subtab="bodegas"]');
    if (initialButton) {
      initialButton.classList.add('tab-btn--active');
      initialButton.setAttribute("aria-selected", "true");
    }
    
    // Llamar a la función para asegurar consistencia
    showDashboardSubtab("bodegas");
  });
  

  function setupDashboardAccess(role, permissions) {
    // Es admin si el rol es ADMIN o si tiene permisos de usuarios
    const isAdmin =
      role === "ADMIN" || permissions.includes("READ_USERS") || permissions.includes("CREATE_USERS");
  
    // permisos relacionados con movimientos
    const movimientoPerms = permissions.filter(p =>
      p.includes("MOVIMIENTO_INVENTARIO")
    );
  
    // Usuario "normal" = tiene solo permisos de movimiento inventario
    const isMovimientoOnly =
      !isAdmin &&
      movimientoPerms.length > 0 &&
      movimientoPerms.length === permissions.length;
  
    // Si es admin → no restringimos nada
    if (isAdmin) {
      return;
    }
  
    // Si es usuario normal con permisos SOLO de movimientos
    if (isMovimientoOnly) {
      // 1. Ocultar tabs de otras secciones
      const tabButtons = document.querySelectorAll(".tab-btn[data-subtab]");
      tabButtons.forEach((btn) => {
        const target = btn.getAttribute("data-subtab"); // ej: "movimientos"
        if (target !== "movimientos") {
          btn.style.display = "none";
        }
      });

      // 2. Ocultar elementos marcados como solo para admin (si ya los tenías)
      const adminOnlyEls = document.querySelectorAll("[data-admin-only]");
      adminOnlyEls.forEach((el) => {
        el.style.display = "none";
        el.setAttribute("aria-hidden", "true");
      });

      // 3. Mostrar solo la sección de movimientos usando el sistema de navegación
      showDashboardSubtab("movimientos");

      // 4. Mensaje informativo
      renderAlert(
        "Estás logueado como usuario con permisos SOLO sobre Movimientos. Las demás secciones están restringidas.",
        "info"
      );
    }
  }
  