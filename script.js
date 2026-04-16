const API = "https://dummyjson.com/products";
let productos = [];
let productosFiltrados = [];
let carrito = [];

// ===== TEMA =====
function toggleTema() {
    const body = document.body;
    const icono = document.querySelector(".btn-tema .icono");
    const texto = document.getElementById("textoTema");

    body.classList.toggle("light");
    const esClaro = body.classList.contains("light");

    icono.textContent = esClaro ? "☀️" : "🌙";
    texto.textContent = esClaro ? "Modo oscuro" : "Modo claro";
    localStorage.setItem("tema", esClaro ? "light" : "dark");
}

// ===== INICIO =====
window.onload = function () {
    // Restaurar tema guardado
    const temaGuardado = localStorage.getItem("tema");
    if (temaGuardado === "light") {
        document.body.classList.add("light");
        document.querySelector(".btn-tema .icono").textContent = "☀️";
        document.getElementById("textoTema").textContent = "Modo oscuro";
    }

    const carritoGuardado = localStorage.getItem("carrito");
    if (carritoGuardado) {
        carrito = JSON.parse(carritoGuardado);
        actualizarCarrito();
    }
    listarProductos();
};

// ===== API =====
async function listarProductos() {
    document.getElementById("resultado").innerHTML = '<p class="loading">Cargando productos...</p>';
    const respuesta = await fetch(API + "?limit=100");
    const datos = await respuesta.json();
    productos = datos.products;
    productosFiltrados = [...productos];
    cargarCategorias();
    mostrarProductos(productosFiltrados);
}

// ===== CATEGORÍAS =====
function cargarCategorias() {
    const categorias = [...new Set(productos.map(p => p.category))].sort();
    const select = document.getElementById("filtroCategoria");
    categorias.forEach(cat => {
        const option = document.createElement("option");
        option.value = cat;
        option.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
        select.appendChild(option);
    });
}

// ===== MOSTRAR PRODUCTOS =====
function mostrarProductos(lista) {
    const contenedor = document.getElementById("resultado");
    document.getElementById("infoResultados").textContent =
        lista.length + " producto(s) encontrado(s)";

    if (lista.length === 0) {
        contenedor.innerHTML = '<p class="loading">No se encontraron productos.</p>';
        return;
    }

    let html = "";
    lista.forEach(producto => {
        html += `
            <div class="producto-card">
                <div class="producto-img-wrapper">
                    <img src="${producto.thumbnail}" alt="${producto.title}" loading="lazy">
                </div>
                <div class="producto-card-body">
                    <span class="producto-categoria">${producto.category}</span>
                    <h3>${producto.title}</h3>
                    <p class="producto-precio">$${producto.price.toFixed(2)}</p>
                    <button class="btn btn-primary"
                        onclick="agregarCarrito(${producto.id}, ${producto.price}, '${producto.title.replace(/'/g, "\\'")}', this)">
                        + Agregar
                    </button>
                </div>
            </div>
        `;
    });

    contenedor.innerHTML = html;
}

// ===== BUSCAR =====
function buscarProductos() {
    const texto = document.getElementById("buscar").value.toLowerCase().trim();
    const categoria = document.getElementById("filtroCategoria").value;

    productosFiltrados = productos.filter(p => {
        const coincideTexto = p.title.toLowerCase().includes(texto);
        const coincideCategoria = categoria === "" || p.category === categoria;
        return coincideTexto && coincideCategoria;
    });

    mostrarProductos(productosFiltrados);
}

// ===== FILTRAR POR CATEGORÍA =====
function filtrarCategoria() {
    buscarProductos();
}

// ===== ORDENAR =====
function ordenarProductos() {
    const tipo = document.getElementById("ordenar").value;
    let ordenados = [...productosFiltrados];

    if (tipo === "asc") {
        ordenados.sort((a, b) => a.price - b.price);
    } else if (tipo === "desc") {
        ordenados.sort((a, b) => b.price - a.price);
    }

    mostrarProductos(ordenados);
}

// ===== CARRITO =====
function agregarCarrito(id, precio, titulo, btn) {
    carrito.push({ id, precio, titulo });
    actualizarCarrito();

    // Feedback visual rápido
    btn.textContent = "✓ Agregado";
    btn.disabled = true;
    setTimeout(() => {
        btn.textContent = "+ Agregar";
        btn.disabled = false;
    }, 1000);
}

function actualizarCarrito() {
    const contenedor = document.getElementById("carrito");
    const badge = document.getElementById("carritoBadge");
    let total = 0;

    if (carrito.length === 0) {
        contenedor.innerHTML = '<p class="carrito-vacio">El carrito está vacío</p>';
        document.getElementById("total").textContent = "$0.00";
        badge.textContent = "0";
        localStorage.setItem("carrito", JSON.stringify(carrito));
        return;
    }

    let html = "";
    carrito.forEach((item, index) => {
        html += `
            <div class="carrito-item">
                <div class="carrito-item-info">
                    <p class="carrito-item-nombre">${item.titulo}</p>
                    <p class="carrito-item-precio">$${item.precio.toFixed(2)}</p>
                </div>
                <button class="btn btn-danger" onclick="eliminarDelCarrito(${index})">✕</button>
            </div>
        `;
        total += item.precio;
    });

    contenedor.innerHTML = html;
    document.getElementById("total").textContent = "$" + total.toFixed(2);
    badge.textContent = carrito.length;
    localStorage.setItem("carrito", JSON.stringify(carrito));
}

function eliminarDelCarrito(index) {
    carrito.splice(index, 1);
    actualizarCarrito();
}

function vaciarCarrito() {
    carrito = [];
    actualizarCarrito();
}

// ===== PROTECCIÓN DE SESIÓN =====
function verificarSesion() {
    const sesion = JSON.parse(localStorage.getItem("sesionActiva"));
    if (!sesion) {
        window.location.href = "login.html";
        return null;
    }
    return sesion;
}

function mostrarUsuarioHeader(sesion) {
    const avatarEl = document.getElementById("usuarioAvatar");
    const nombreEl = document.getElementById("usuarioNombre");
    if (avatarEl) avatarEl.textContent = sesion.nombre.charAt(0).toUpperCase();
    if (nombreEl) nombreEl.textContent = sesion.nombre;
}

function cerrarSesion() {
    if (!confirm("¿Cerrar sesión?")) return;
    localStorage.removeItem("sesionActiva");
    window.location.href = "login.html";
}