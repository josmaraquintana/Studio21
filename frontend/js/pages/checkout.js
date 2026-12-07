import { api, conectarEnlacesTienda } from '../services/api.js';
import { prepararCabecera } from '../core/auth-state.js';
import { alEnviar } from '../core/formulario.js';
import { escapar, formatearPrecio, piezaHTML, sePuedePagar } from '../templates/piezas.js';

const formulario = document.querySelector('#checkout');
const direcciones = document.querySelector('#direcciones');
const mensaje = formulario.querySelector('[role="status"]');

function mostrarDirecciones(lista) {
    if (lista.length === 0) {
        direcciones.innerHTML = `
            <div class="notice warning">
                <p>Aún no tienes direcciones guardadas. Agrega una para continuar.</p>
            </div>`;
        return false;
    }
    // La primera queda marcada.  required obliga a elegir una antes de enviar
    direcciones.innerHTML = lista.map((d, i) => `
        <label class="choice">
            <input type="radio" name="direccionId" value="${d.id}" required ${i === 0 ? 'checked' : ''}>
            <span>
                <strong>${escapar(d.destinatario)}</strong>
                <small>${escapar(d.calle)} ${escapar(d.numeroExterior)} · ${escapar(d.colonia)}</small>
                <small>${escapar(d.ciudad)}, ${escapar(d.estado)}, CP ${escapar(d.codigoPostal)} · ${escapar(d.telefono)}</small>
            </span>
        </label>`).join('');
    return true;
}

function mostrarCarrito(carrito) {
    document.querySelector('#piezas').innerHTML = carrito.items.map(pieza => piezaHTML(pieza, false)).join('');
    document.querySelector('#subtotal').textContent = formatearPrecio(carrito.total);
    document.querySelector('#total').textContent = formatearPrecio(carrito.total);
}

// Después de confirmar, el formulario se cambia por el resumen del pedido creado
function mostrarPedido(pedido) {
    document.querySelector('#contenido').innerHTML = `
        <section class="panel empty">
            <p class="eyebrow">Pedido ${escapar(pedido.numeroPedido)}</p>
            <h1>¡Tus piezas están apartadas!</h1>
            <p>Total: <strong>${formatearPrecio(pedido.total)}</strong> · <span class="pill ${pedido.estado}">Pendiente de pago</span></p>
            <p class="muted">Puedes revisar el estado de tu pedido en cualquier momento.</p>
            <div class="actions">
                <a class="btn" href="pedido.html?id=${pedido.id}">Ver mi pedido</a>
                <a class="btn btn-outline" href="catalogo.html">Seguir explorando</a>
            </div>
        </section>`;
    conectarEnlacesTienda();
}

prepararCabecera();
conectarEnlacesTienda();

alEnviar(formulario, async datos => {
    if (!confirm(`¿Confirmar el pedido por ${document.querySelector('#total').textContent}? Las piezas quedarán apartadas a tu nombre.`)) {
        return '';
    }
    const pedido = await api('pedidos', {
        metodo: 'POST',
        datos: { direccionId: Number(datos.direccionId), metodoPago: datos.metodoPago },
        protegida: true
    });
    mostrarPedido(pedido);
});

try {
    // Las dos peticiones no dependen una de la otra porque se piden al mismo tiempo
    const [carrito, lista] = await Promise.all([
        api('carrito', { protegida: true }),
        api('direcciones', { protegida: true })
    ]);

    // Sin piezas o con alguna no disponible no hay nada que pagar, el carrito dice el motivo
    if (!sePuedePagar(carrito)) {
        location.replace('carrito.html');
    } else {
        mostrarCarrito(carrito);
        formulario.querySelector('fieldset').disabled = !mostrarDirecciones(lista);
    }
} catch (error) {
    mensaje.textContent = error.message;
}
