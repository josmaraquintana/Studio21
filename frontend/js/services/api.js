import { leerSesion } from './storage.js';
import { cerrarSesion } from '../core/auth-state.js';

const BASE_API = new URL('http://localhost:8080/api/');

// Mientras el equipo migra las demás páginas, estos enlaces abren sus vistas de Spring.
export function conectarEnlacesTienda() {
    for (const enlace of document.querySelectorAll('[data-vista]')) {
        enlace.href = new URL('../' + enlace.dataset.vista, BASE_API);
    }
}

export async function api(ruta, { metodo = 'GET', datos, protegida = false } = {}) {
    const url = new URL(ruta, BASE_API);
    if (url.origin !== BASE_API.origin || !url.pathname.startsWith(BASE_API.pathname)) {
        throw new Error('La ruta debe pertenecer a la API de Studio 21');
    }

    const headers = { Accept: 'application/json' };
    const token = protegida ? leerSesion()?.token : null;
    if (protegida && !token) {
        cerrarSesion();
        throw new Error('Inicia sesión para continuar');
    }
    if (token) headers.Authorization = 'Bearer ' + token;
    if (datos !== undefined) headers['Content-Type'] = 'application/json';

    let respuesta;
    try {
        respuesta = await fetch(url, {
            method: metodo, headers, body: JSON.stringify(datos),
            credentials: 'omit', redirect: 'error', cache: 'no-store'
        });
    } catch {
        throw new Error('No se pudo conectar con Studio 21. Comprueba la conexión y vuelve a intentarlo.');
    }

    if (protegida && respuesta.status === 401 && leerSesion()?.token === token) cerrarSesion();
    if (!respuesta.ok) {
        const error = await respuesta.json().catch(() => null);
        const campos = Object.values(error?.errors ?? {}).join(' ');
        throw new Error(campos || error?.message || `La petición falló (HTTP ${respuesta.status})`);
    }
    if (respuesta.status === 204) return null;
    return respuesta.json();
}
