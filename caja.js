const API_CAJA = "https://dummyjson.com/products?limit=100";
let productosDisponibles = [];
let productosFiltradosCaja = [];
let ventaActual = [];
let historialVentas = [];

// ===== INICIO =====
window.onload = function () {
    const temaGuardado = localStorage.getItem("tema");
    if (temaGuardado === "light") {
        document.body.classList.add("light");
        document.querySelector(".btn-tema .icono").textContent = "☀️";
        document.getElementById("textoTema").textContent = "Modo oscuro";
    }

    const histGuardado = localStorage.getItem("historialVentas");
    if (histGuardado) {
        historialVentas = JSON.parse(histGuardado);
        renderHistorial();
        actualizarStats();
    }

    cargarProductosCaja();
};

// ===== CARGAR PRODUCTOS DESDE INVENTARIO =====
async function cargarProductosCaja() {
    const invGuardado = localStorage.getItem("inventario");

    if (invGuardado) {
        productosDisponibles = JSON.parse(invGuardado);
    } else {
        const respuesta = await fetch(API_CAJA);
        const datos = await respuesta.json();
        productosDisponibles = datos.products.map(p => ({
            id: p.id,
            nombre: p.title,
            precio: p.price,
            categoria: p.category,
            imagen: p.thumbnail,
            stock: Math.floor(Math.random() * 46) + 5
        }));
        localStorage.setItem("inventario", JSON.stringify(productosDisponibles));
    }

    cargarCategoriasCaja();
    productosFiltradosCaja = [...productosDisponibles];
    renderProductosCaja(productosFiltradosCaja);
}

// ===== CATEGORÍAS =====
function cargarCategoriasCaja() {
    const categorias = [...new Set(productosDisponibles.map(p => p.categoria))].sort();
    const select = document.getElementById("filtroCajaCat");
    select.innerHTML = '<option value="">Todas las categorías</option>';
    categorias.forEach(cat => {
        const opt = document.createElement("option");
        opt.value = cat;
        opt.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
        select.appendChild(opt);
    });
}

// ===== RENDER PRODUCTOS =====
function renderProductosCaja(lista) {
    const contenedor = document.getElementById("productosCaja");

    if (lista.length === 0) {
        contenedor.innerHTML = '<p class="loading">No se encontraron productos.</p>';
        return;
    }

    contenedor.innerHTML = lista.map(p => `
        <div class="producto-caja-card ${p.stock === 0 ? 'agotado' : ''}">
            <div class="producto-caja-img">
                <img src="${p.imagen}" alt="${p.nombre}">
            </div>
            <div class="producto-caja-info">
                <span class="producto-categoria">${p.categoria}</span>
                <p class="producto-caja-nombre">${p.nombre}</p>
                <div class="producto-caja-bottom">
                    <span class="producto-precio">$${p.precio.toFixed(2)}</span>
                    <span class="stock-label ${p.stock <= 10 ? 'stock-bajo' : ''}">
                        Stock: ${p.stock}
                    </span>
                </div>
            </div>
            <button class="btn-agregar-venta ${p.stock === 0 ? 'disabled' : ''}"
                onclick="${p.stock > 0 ? `agregarAVenta(${p.id})` : ''}"
                ${p.stock === 0 ? 'disabled' : ''}>
                ${p.stock === 0 ? 'Agotado' : '+'}
            </button>
        </div>
    `).join("");
}

// ===== FILTRAR =====
function filtrarCaja() {
    const texto = document.getElementById("buscarCaja").value.toLowerCase().trim();
    const categoria = document.getElementById("filtroCajaCat").value;

    productosFiltradosCaja = productosDisponibles.filter(p => {
        const coincideTexto = p.nombre.toLowerCase().includes(texto);
        const coincideCategoria = categoria === "" || p.categoria === categoria;
        return coincideTexto && coincideCategoria;
    });

    renderProductosCaja(productosFiltradosCaja);
}

// ===== AGREGAR A VENTA =====
function agregarAVenta(id) {
    const producto = productosDisponibles.find(p => p.id === id);
    if (!producto || producto.stock === 0) return;

    const enVenta = ventaActual.find(v => v.id === id);
    if (enVenta) {
        if (enVenta.cantidad >= producto.stock) {
            alert(`Solo hay ${producto.stock} unidades disponibles.`);
            return;
        }
        enVenta.cantidad++;
        enVenta.subtotal = enVenta.cantidad * enVenta.precio;
    } else {
        ventaActual.push({
            id: producto.id,
            nombre: producto.nombre,
            precio: producto.precio,
            cantidad: 1,
            subtotal: producto.precio
        });
    }

    renderVentaActual();
}

// ===== RENDER VENTA ACTUAL =====
function renderVentaActual() {
    const contenedor = document.getElementById("ventaItems");
    const badge = document.getElementById("ventaBadge");

    if (ventaActual.length === 0) {
        contenedor.innerHTML = '<p class="carrito-vacio">Selecciona productos</p>';
        document.getElementById("ventaSubtotal").textContent = "$0.00";
        document.getElementById("ventaTotal").textContent = "$0.00";
        badge.textContent = "0";
        return;
    }

    let total = 0;
    contenedor.innerHTML = ventaActual.map((item, i) => {
        total += item.subtotal;
        return `
            <div class="venta-item">
                <div class="venta-item-info">
                    <p class="carrito-item-nombre">${item.nombre}</p>
                    <p class="carrito-item-precio">$${item.precio.toFixed(2)} c/u</p>
                </div>
                <div class="venta-item-cant">
                    <button class="stock-btn" onclick="cambiarCantidad(${i}, -1)">−</button>
                    <span class="stock-num">${item.cantidad}</span>
                    <button class="stock-btn" onclick="cambiarCantidad(${i}, 1)">+</button>
                </div>
                <div class="venta-item-sub">
                    <p>$${item.subtotal.toFixed(2)}</p>
                    <button class="btn btn-danger" onclick="quitarDeVenta(${i})">✕</button>
                </div>
            </div>
        `;
    }).join("");

    document.getElementById("ventaSubtotal").textContent = "$" + total.toFixed(2);
    document.getElementById("ventaTotal").textContent = "$" + total.toFixed(2);
    badge.textContent = ventaActual.reduce((s, i) => s + i.cantidad, 0);
}

// ===== CAMBIAR CANTIDAD =====
function cambiarCantidad(index, delta) {
    const item = ventaActual[index];
    const producto = productosDisponibles.find(p => p.id === item.id);
    const nuevaCant = item.cantidad + delta;

    if (nuevaCant <= 0) {
        quitarDeVenta(index);
        return;
    }

    if (nuevaCant > producto.stock) {
        alert(`Solo hay ${producto.stock} unidades disponibles.`);
        return;
    }

    item.cantidad = nuevaCant;
    item.subtotal = nuevaCant * item.precio;
    renderVentaActual();
}

// ===== QUITAR DE VENTA =====
function quitarDeVenta(index) {
    ventaActual.splice(index, 1);
    renderVentaActual();
}

// ===== CANCELAR VENTA =====
function cancelarVenta() {
    if (ventaActual.length === 0) return;
    if (!confirm("¿Cancelar la venta actual?")) return;
    ventaActual = [];
    renderVentaActual();
}

// ===== CONFIRMAR VENTA =====
function confirmarVenta() {
    if (ventaActual.length === 0) {
        alert("Agrega productos a la venta primero.");
        return;
    }

    // Descontar stock del inventario
    ventaActual.forEach(item => {
        const prod = productosDisponibles.find(p => p.id === item.id);
        if (prod) prod.stock -= item.cantidad;
    });
    localStorage.setItem("inventario", JSON.stringify(productosDisponibles));

    // Crear registro de venta
    const total = ventaActual.reduce((s, i) => s + i.subtotal, 0);
    const venta = {
        id: "V-" + Date.now(),
        fecha: new Date().toLocaleString("es-CO"),
        items: [...ventaActual],
        total: total
    };

    historialVentas.unshift(venta);
    localStorage.setItem("historialVentas", JSON.stringify(historialVentas));

    // Mostrar comprobante
    mostrarComprobante(venta);

    // Limpiar venta actual y actualizar UI
    ventaActual = [];
    renderVentaActual();
    renderProductosCaja(productosFiltradosCaja.map(p => {
        const actualizado = productosDisponibles.find(x => x.id === p.id);
        return actualizado || p;
    }));
    renderHistorial();
    actualizarStats();
}

// ===== COMPROBANTE =====
function mostrarComprobante(venta) {
    const body = document.getElementById("modalBody");
    body.innerHTML = `
        <div class="comprobante">
            <p class="comp-id">Venta ${venta.id}</p>
            <p class="comp-fecha">${venta.fecha}</p>
            <div class="comp-tabla">
                <div class="comp-fila comp-header">
                    <span>Producto</span><span>Cant.</span><span>Precio</span><span>Subtotal</span>
                </div>
                ${venta.items.map(i => `
                    <div class="comp-fila">
                        <span>${i.nombre}</span>
                        <span>${i.cantidad}</span>
                        <span>$${i.precio.toFixed(2)}</span>
                        <span>$${i.subtotal.toFixed(2)}</span>
                    </div>
                `).join("")}
            </div>
            <div class="comp-total">
                <span>TOTAL</span>
                <span>$${venta.total.toFixed(2)}</span>
            </div>
        </div>
    `;
    document.getElementById("modalOverlay").classList.add("activo");
}

function cerrarModal() {
    document.getElementById("modalOverlay").classList.remove("activo");
}

// ===== HISTORIAL =====
function renderHistorial() {
    const tbody = document.getElementById("historialBody");

    if (historialVentas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="loading">Sin ventas registradas</td></tr>';
        return;
    }

    tbody.innerHTML = historialVentas.map(v => `
        <tr>
            <td><span class="id-badge">${v.id}</span></td>
            <td>${v.fecha}</td>
            <td>${v.items.map(i => i.nombre).join(", ").substring(0, 40)}${v.items.map(i => i.nombre).join(", ").length > 40 ? "..." : ""}</td>
            <td>${v.items.reduce((s, i) => s + i.cantidad, 0)}</td>
            <td class="precio-col">$${v.total.toFixed(2)}</td>
            <td>
                <button class="btn btn-secondary" style="font-size:0.75rem; padding:0.25rem 0.625rem;"
                    onclick='verComprobante(${JSON.stringify(v).replace(/'/g, "&#39;")})'>
                    Ver
                </button>
            </td>
        </tr>
    `).join("");
}

function verComprobante(venta) {
    mostrarComprobante(venta);
}

function limpiarHistorial() {
    if (!confirm("¿Limpiar todo el historial de ventas?")) return;
    historialVentas = [];
    localStorage.removeItem("historialVentas");
    renderHistorial();
    actualizarStats();
}

// ===== STATS =====
function actualizarStats() {
    const hoy = new Date().toLocaleDateString("es-CO");
    const ventasHoy = historialVentas.filter(v => v.fecha.startsWith(hoy));
    document.getElementById("statVentas").textContent = ventasHoy.length;
    const ingresos = ventasHoy.reduce((s, v) => s + v.total, 0);
    document.getElementById("statIngresos").textContent = "$" + ingresos.toFixed(2);
    const productos = ventasHoy.reduce((s, v) => s + v.items.reduce((a, i) => a + i.cantidad, 0), 0);
    document.getElementById("statProductos").textContent = productos;
}