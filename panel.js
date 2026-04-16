// ===== VERIFICAR SESIÓN =====
window.onload = function () {
    const temaGuardado = localStorage.getItem("tema");
    if (temaGuardado === "light") {
        document.body.classList.add("light");
        document.querySelector(".btn-tema .icono").textContent = "☀️";
        document.getElementById("textoTema").textContent = "Modo oscuro";
    }

    const sesion = JSON.parse(localStorage.getItem("sesionActiva"));
    if (!sesion) {
        window.location.href = "login.html";
        return;
    }

    // Mostrar datos del usuario
    const inicial = sesion.nombre.charAt(0).toUpperCase();
    document.getElementById("usuarioAvatar").textContent = inicial;
    document.getElementById("usuarioNombre").textContent = sesion.nombre;
    document.getElementById("nombreBienvenida").textContent = sesion.nombre;
};

function cerrarSesion() {
    if (!confirm("¿Cerrar sesión?")) return;
    localStorage.removeItem("sesionActiva");
    window.location.href = "login.html";
}