// ===== INICIO =====
window.onload = function () {
    const temaGuardado = localStorage.getItem("tema");
    if (temaGuardado === "light") {
        document.body.classList.add("light");
        document.querySelector(".btn-tema .icono").textContent = "☀️";
        document.getElementById("textoTema").textContent = "Modo oscuro";
    }
    // Si ya hay sesión activa, redirigir al panel
    const sesion = localStorage.getItem("sesionActiva");
    if (sesion) window.location.href = "panel.html";
};

function login() {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const mensaje = document.getElementById("mensaje");

    if (!email || !password) {
        mostrarMensaje(mensaje, "Por favor completa todos los campos.", "error");
        return;
    }

    const usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];
    const usuarioEncontrado = usuarios.find(u =>
        u.email === email && u.password === password
    );

    if (usuarioEncontrado) {
        localStorage.setItem("sesionActiva", JSON.stringify(usuarioEncontrado));
        mostrarMensaje(mensaje, "✅ Bienvenido " + usuarioEncontrado.nombre + "! Redirigiendo...", "exito");
        setTimeout(() => window.location.href = "panel.html", 1000);
    } else {
        mostrarMensaje(mensaje, "❌ Correo o contraseña incorrectos.", "error");
    }
}

function mostrarMensaje(el, texto, tipo) {
    el.textContent = texto;
    el.className = "auth-mensaje " + tipo;
}

function togglePassword() {
    const input = document.getElementById("password");
    input.type = input.type === "password" ? "text" : "password";
}