import { CLAVE_SESION, borrarSesion, guardarSesion, leerSesion } from '../services/storage.js';

const login = new URL('../../login.html', import.meta.url);

export function cerrarSesion() {
    borrarSesion();
    location.replace(login);
}

export function iniciarSesion({ token, usuario }) {
    guardarSesion(token, usuario.nombre);
    location.assign(new URL('../../cuenta.html', import.meta.url));
}

export function actualizarNombre(nombre) {
    const sesion = leerSesion();
    if (sesion) guardarSesion(sesion.token, nombre);
    mostrarCabecera();
}

function mostrarCabecera() {
    const sesion = leerSesion();
    const enlace = document.querySelector('[data-cuenta]');
    enlace.href = sesion ? 'cuenta.html' : 'login.html';
    enlace.querySelector('span').textContent = sesion ? sesion.nombre : 'Iniciar sesión';
    document.querySelector('[data-salir]').hidden = !sesion;
}

export function prepararCabecera() {
    mostrarCabecera();
    document.querySelector('[data-salir]').addEventListener('click', cerrarSesion);
    window.addEventListener('storage', event => {
        if (event.key === CLAVE_SESION || event.key === null) location.reload();
    });
    window.addEventListener('pageshow', event => {
        if (event.persisted) location.reload();
    });
}
