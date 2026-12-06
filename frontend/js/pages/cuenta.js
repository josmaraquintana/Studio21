import { api, conectarEnlacesTienda } from '../services/api.js';
import { actualizarNombre, prepararCabecera } from '../core/auth-state.js';
import { alEnviar } from '../core/formulario.js';

const perfil = document.querySelector('#perfil');
const clave = document.querySelector('#clave');

function mostrarPerfil(usuario) {
    for (const campo of ['nombre', 'correo', 'telefono']) {
        perfil.elements[campo].value = usuario[campo];
    }
    document.querySelector('#nombre-cliente').textContent = usuario.nombre;
    document.querySelector('.avatar').textContent = usuario.nombre.trim().split(/\s+/)
        .slice(0, 2).map(parte => parte[0]).join('').toUpperCase();
    actualizarNombre(usuario.nombre);
}

prepararCabecera();
conectarEnlacesTienda();
alEnviar(perfil, async datos => {
    mostrarPerfil(await api('cuenta', { metodo: 'PUT', datos, protegida: true }));
    return 'Guardamos tus datos.';
});
alEnviar(clave, async datos => {
    await api('cuenta/contrasenia', { metodo: 'PUT', datos, protegida: true });
    clave.reset();
    return 'Tu contraseña se actualizó.';
});

try {
    mostrarPerfil(await api('cuenta', { protegida: true }));
    perfil.querySelector('fieldset').disabled = false;
    clave.querySelector('fieldset').disabled = false;
} catch (error) {
    perfil.querySelector('[role="status"]').textContent = error.message;
}
