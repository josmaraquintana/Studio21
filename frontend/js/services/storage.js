export const CLAVE_SESION = 'studio21.sesionCliente';

export function leerSesion() {
    try {
        const sesion = JSON.parse(localStorage.getItem(CLAVE_SESION));
        if (typeof sesion?.token === 'string' && sesion.token && typeof sesion.nombre === 'string') {
            return sesion;
        }
    } catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
    }
    return null;
}

export function guardarSesion(token, nombre) {
    localStorage.setItem(CLAVE_SESION, JSON.stringify({ token, nombre }));
}

export function borrarSesion() {
    localStorage.removeItem(CLAVE_SESION);
}
