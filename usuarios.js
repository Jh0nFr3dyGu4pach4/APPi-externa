// ===== INICIO =====
window.onload = function () {
    const temaGuardado = localStorage.getItem("tema");
    if (temaGuardado === "light") {
        document.body.classList.add("light");
        document.querySelector(".btn-tema .icono").textContent = "☀️";
        document.getElementById("textoTema").textContent = "Modo oscuro";
    }
    mostrarUsuarios();
};

function guardarUsuario() {
    const id = document.getElementById("idUsuario").value;
    const nombre = document.getElementById("nombre").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const mensaje = document.getElementById("mensajeReg");

    if (!nombre || !email || !password) {
        mostrarMensaje(mensaje, "❌ Todos los campos son obligatorios.", "error");
        return;
    }

    if (password.length < 6) {
        mostrarMensaje(mensaje, "❌ La contraseña debe tener al menos 6 caracteres.", "error");
        return;
    }

    let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];

    if (id === "") {
        // Verificar email duplicado
        if (usuarios.find(u => u.email === email)) {
            mostrarMensaje(mensaje, "❌ Ya existe un usuario con ese correo.", "error");
            return;
        }
        usuarios.push({ id: Date.now(), nombre, email, password });
        mostrarMensaje(mensaje, "✅ Usuario creado correctamente.", "exito");
    } else {
        usuarios = usuarios.map(u =>
            u.id == id ? { id: Number(id), nombre, email, password } : u
        );
        mostrarMensaje(mensaje, "✅ Usuario actualizado correctamente.", "exito");
    }

    localStorage.setItem("usuarios", JSON.stringify(usuarios));
    limpiarFormulario();
    mostrarUsuarios();
}

function mostrarUsuarios() {
    const lista = document.getElementById("listaUsuarios");
    const usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];
    document.getElementById("totalUsuarios").textContent = usuarios.length;

    if (usuarios.length === 0) {
        lista.innerHTML = '<p class="carrito-vacio">No hay usuarios registrados</p>';
        return;
    }

    lista.innerHTML = usuarios.map(u => `
        <div class="usuario-item">
            <div class="usuario-avatar-sm">${u.nombre.charAt(0).toUpperCase()}</div>
            <div class="usuario-item-info">
                <p class="usuario-item-nombre">${u.nombre}</p>
                <p class="usuario-item-email">${u.email}</p>
            </div>
            <div class="usuario-item-acciones">
                <button class="btn btn-secondary" style="font-size:0.75rem; padding:0.3rem 0.7rem"
                    onclick="editarUsuario(${u.id})">✏️</button>
                <button class="btn btn-danger"
                    onclick="eliminarUsuario(${u.id})">✕</button>
            </div>
        </div>
    `).join("");
}

function editarUsuario(id) {
    const usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];
    const u = usuarios.find(u => u.id == id);
    if (!u) return;

    document.getElementById("idUsuario").value = u.id;
    document.getElementById("nombre").value = u.nombre;
    document.getElementById("email").value = u.email;
    document.getElementById("password").value = u.password;
    document.getElementById("formTitulo").textContent = "Editar usuario";
    document.getElementById("formSubtitulo").textContent = "Modifica los datos del usuario";
    document.getElementById("btnGuardar").textContent = "Guardar cambios";
    document.getElementById("btnCancelar").style.display = "block";
    document.getElementById("btnGuardar").classList.remove("btn-full");
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function eliminarUsuario(id) {
    if (!confirm("¿Eliminar este usuario?")) return;
    let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];
    usuarios = usuarios.filter(u => u.id != id);
    localStorage.setItem("usuarios", JSON.stringify(usuarios));
    mostrarUsuarios();
}

function cancelarEdicion() {
    limpiarFormulario();
    document.getElementById("formTitulo").textContent = "Crear cuenta";
    document.getElementById("formSubtitulo").textContent = "Completa los campos para registrarte";
    document.getElementById("btnGuardar").textContent = "Crear cuenta";
    document.getElementById("btnCancelar").style.display = "none";
    document.getElementById("btnGuardar").classList.add("btn-full");
    document.getElementById("mensajeReg").textContent = "";
}

function limpiarFormulario() {
    document.getElementById("idUsuario").value = "";
    document.getElementById("nombre").value = "";
    document.getElementById("email").value = "";
    document.getElementById("password").value = "";
}

function mostrarMensaje(el, texto, tipo) {
    el.textContent = texto;
    el.className = "auth-mensaje " + tipo;
    setTimeout(() => { el.textContent = ""; }, 3000);
}

function togglePasswordReg() {
    const input = document.getElementById("password");
    input.type = input.type === "password" ? "text" : "password";
}