import { api, conectarEnlacesTienda } from '../services/api.js';
import { iniciarSesion, prepararCabecera } from '../core/auth-state.js';
import { alEnviar } from '../core/formulario.js';

prepararCabecera();
conectarEnlacesTienda();
alEnviar(document.querySelector('form'), async datos => {
    const sesion = await api('auth/registro', { metodo: 'POST', datos });
    iniciarSesion(sesion);
});
