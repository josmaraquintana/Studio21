import { api, conectarEnlacesTienda } from '../services/api.js';
import { prepararCabecera } from '../core/auth-state.js';
import { alEnviar } from '../core/formulario.js';
import { escapar } from '../templates/piezas.js';

// direcciones.html
//   GET    /api/direcciones para lista de direcciones del cliente
//   POST   /api/direcciones para crear (responde 201 con la dirección)
//   PUT    /api/direcciones/{id} para editar
//   DELETE /api/direcciones/{id} para quitar (responde 204, sin contenido)
// Un mismo formulario sirve para crear y para editar: si hay una dirección en edición, se manda PUT.

const lista = document.querySelector('#direcciones');
const mensaje = document.querySelector('#mensaje');
const caja = document.querySelector('#formulario');
const formulario = caja.querySelector('form');
const tituloFormulario = document.querySelector('#titulo-formulario');
const CAMPOS = ['destinatario', 'telefono', 'calle', 'numeroExterior', 'colonia', 'ciudad', 'estado', 'codigoPostal'];

let direcciones = [];
let enEdicion = null; // id de la dirección que se está editando; null = dirección nueva

function mostrarDirecciones() {
    if (direcciones.length === 0) {
        lista.innerHTML = `
            <section class="panel empty">
                <h2>Aún no tienes direcciones</h2>
                <p>Agrega una para poder confirmar tus pedidos.</p>
            </section>`;
        return;
    }
    lista.innerHTML = `
        <div class="grid-2">
            ${direcciones.map(d => `
                <article class="panel">
                    <h2>${escapar(d.destinatario)}</h2>
                    <p>
                        ${escapar(d.calle)} ${escapar(d.numeroExterior)}<br>
                        ${escapar(d.colonia)}, ${escapar(d.ciudad)}, ${escapar(d.estado)}<br>
                        CP ${escapar(d.codigoPostal)}<br>
                        ${escapar(d.telefono)}
                    </p>
                    <div class="actions">
                        <button type="button" class="btn btn-outline" data-editar="${d.id}">Editar</button>
                        <button type="button" class="btn btn-danger" data-quitar="${d.id}">Quitar</button>
                    </div>
                </article>`).join('')}
        </div>`;
}

async function cargarDirecciones() {
    direcciones = await api('direcciones', { protegida: true });
    mostrarDirecciones();
}

// Pone el formulario en modo "nueva dirección" o en modo "editar" con los datos de una dirección.
function prepararFormulario(direccion) {
    formulario.reset();
    enEdicion = direccion ? direccion.id : null;
    tituloFormulario.textContent = direccion ? 'Editar dirección' : 'Nueva dirección';
    if (direccion) {
        for (const campo of CAMPOS) {
            formulario.elements[campo].value = direccion[campo];
        }
    }
    caja.open = true;
    caja.scrollIntoView({ behavior: 'smooth' });
    formulario.elements.destinatario.focus();
}

// Botones "Editar" y "Quitar" se crean con innerHTML, por eso se escucha en el contenedor.
lista.addEventListener('click', async event => {
    const editar = event.target.closest('[data-editar]');
    const quitar = event.target.closest('[data-quitar]');

    if (editar) {
        prepararFormulario(direcciones.find(d => d.id === Number(editar.dataset.editar)));
    }

    if (quitar && confirm('¿Quitar esta dirección? Los pedidos que ya hiciste no cambian.')) {
        quitar.disabled = true;
        mensaje.textContent = '';
        try {
            await api(`direcciones/${quitar.dataset.quitar}`, { metodo: 'DELETE', protegida: true });
            if (enEdicion === Number(quitar.dataset.quitar)) prepararFormulario(null);
            await cargarDirecciones();
        } catch (error) {
            mensaje.textContent = error.message;
            quitar.disabled = false;
        }
    }
});

document.querySelector('#nueva').addEventListener('click', () => prepararFormulario(null));
document.querySelector('#cancelar').addEventListener('click', () => {
    prepararFormulario(null);
    caja.open = false;
});

prepararCabecera();
conectarEnlacesTienda();

alEnviar(formulario, async datos => {
    if (enEdicion) {
        await api(`direcciones/${enEdicion}`, { metodo: 'PUT', datos, protegida: true });
    } else {
        await api('direcciones', { metodo: 'POST', datos, protegida: true });
    }
    const textoListo = enEdicion ? 'Actualizamos tu dirección.' : 'Guardamos tu dirección.';
    formulario.reset();
    enEdicion = null;
    tituloFormulario.textContent = 'Nueva dirección';
    await cargarDirecciones();
    return textoListo;
});

try {
    await cargarDirecciones();
    formulario.querySelector('fieldset').disabled = false;
    //si se llegó con #formulario, el formulario se abre listo para llenar
    if (location.hash === '#formulario') prepararFormulario(null);
} catch (error) {
    lista.innerHTML = '';
    mensaje.textContent = error.message;
}