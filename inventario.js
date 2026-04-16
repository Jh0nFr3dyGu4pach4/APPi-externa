const API_INV = "https://dummyjson.com/products?limit=100";
let inventario = [];
let inventarioFiltrado = [];

// ===== INICIO =====
window.onload = function () {
    // Restaurar tema
    const temaGuardado = localStorage.getItem("tema");
    if (temaGuardado === "light") {
        document.body.classList.add("light");
        document.querySelector(".btn-tema .icono").textContent = "☀️";
        document.getElementById("textoTema").textContent = "Modo oscuro";
    }
    cargarInventario();
};

// ===== CARGAR INVENTARIO =====
async function cargarInventario() {
    const guardado = localStorage.getItem("inventario");

    if (guardado) {
        inventario = JSON.parse(guardado);
    } else {
        const respuesta = await fetch(API_INV);
        const datos = await respuesta.json();
        // Asignar stock inicial aleatorio entre 5 y 50
        inventario = datos.products.map(p => ({
            id: p.id,
            nombre: p.title,
            precio: p.price,
            categoria: p.category,
            imagen: p.thumbnail,
            stock: Math.floor(Math.random() * 46) + 5
        }));
        localStorage.setItem("inventario", JSON.stringify(inventario));
    }

    cargarCategorias();
    inventarioFiltrado = [...inventario];
    mostrarInventario(inventarioFiltrado);
    actualizarStats();
}

// ===== CATEGORÍAS =====
function cargarCategorias() {
    const categorias = [...new Set(inventario.map(p => p.categoria))].sort();
    const select = document.getElementById("filtroCategoria");
    select.innerHTML = '<option value="">Todas las categorías</option>';
    categorias.forEach(cat => {
        const option = document.createElement("option");
        option.value = cat;
        option.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
        select.appendChild(option);
    });
}

// ===== MOSTRAR INVENTARIO =====
function mostrarInventario(lista) {
    const tbody = document.getElementById("tablaBody");
    document.getElementById("infoResultados").textContent =
        lista.length + " producto(s) encontrado(s)";

    if (lista.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="loading">No se encontraron productos.</td></tr>';
        return;
    }

    tbody.innerHTML = lista.map(p => {
        const estadoClass = p.stock === 0 ? "badge-agotado" : p.stock <= 10 ? "badge-bajo" : "badge-ok";
        const estadoTexto = p.stock === 0 ? "Agotado" : p.stock <= 10 ? "Stock bajo" : "Disponible";
        return `
            <tr class="${p.stock === 0 ? 'fila-agotada' : ''}">
                <td><span class="id-badge">#${p.id}</span></td>
                <td>
                    <div class="tabla-img-wrapper">
                        <img src="${p.imagen}" alt="${p.nombre}">
                    </div>
                </td>
                <td class="nombre-col">${p.nombre}</td>
                <td><span class="producto-categoria">${p.categoria}</span></td>
                <td class="precio-col">$${p.precio.toFixed(2)}</td>
                <td>
                    <div class="stock-control">
                        <button class="stock-btn" onclick="cambiarStock(${p.id}, -1)">−</button>
                        <span class="stock-num ${p.stock <= 10 ? 'stock-bajo' : ''}">${p.stock}</span>
                        <button class="stock-btn" onclick="cambiarStock(${p.id}, 1)">+</button>
                    </div>
                </td>
                <td><span class="badge ${estadoClass}">${estadoTexto}</span></td>
            </tr>
        `;
    }).join("");
}

// ===== FILTRAR =====
function filtrarInventario() {
    const texto = document.getElementById("buscar").value.toLowerCase().trim();
    const categoria = document.getElementById("filtroCategoria").value;
    const orden = document.getElementById("ordenar").value;

    inventarioFiltrado = inventario.filter(p => {
        const coincideTexto = p.nombre.toLowerCase().includes(texto);
        const coincideCategoria = categoria === "" || p.categoria === categoria;
        return coincideTexto && coincideCategoria;
    });

    if (orden === "asc") inventarioFiltrado.sort((a, b) => a.precio - b.precio);
    else if (orden === "desc") inventarioFiltrado.sort((a, b) => b.precio - a.precio);

    mostrarInventario(inventarioFiltrado);
}

// ===== CAMBIAR STOCK MANUAL =====
function cambiarStock(id, delta) {
    const producto = inventario.find(p => p.id === id);
    if (!producto) return;
    producto.stock = Math.max(0, producto.stock + delta);
    localStorage.setItem("inventario", JSON.stringify(inventario));
    filtrarInventario();
    actualizarStats();
}

// ===== RESETEAR STOCK =====
function resetearStock() {
    if (!confirm("¿Resetear el stock de todos los productos?")) return;
    inventario = inventario.map(p => ({ ...p, stock: Math.floor(Math.random() * 46) + 5 }));
    localStorage.setItem("inventario", JSON.stringify(inventario));
    filtrarInventario();
    actualizarStats();
}

// ===== STATS =====
function actualizarStats() {
    document.getElementById("statTotal").textContent = inventario.length;
    document.getElementById("statStock").textContent = inventario.reduce((s, p) => s + p.stock, 0);
    const valor = inventario.reduce((s, p) => s + p.precio * p.stock, 0);
    document.getElementById("statValor").textContent = "$" + valor.toLocaleString("en-US", { maximumFractionDigits: 0 });
}