import { api, conectarEnlacesTienda } from '../services/api.js';
import { prepararCabecera } from '../core/auth-state.js';
import { escapar, formatearPrecio } from '../templates/piezas.js';
import { ESTADOS_PEDIDO, METODOS_PAGO, PASOS, formatearFecha } from '../templates/pedidos.js';

// pedido.html?id=5
//   GET   detalle (404 si no existe o es de otro cliente)
//   PATCH cancela un pedido PENDIENTE; las piezas vuelven a estar disponibles

const contenido = document.querySelector('#pedido');
const mensaje = document.querySelector('#mensaje');
const id = new URLSearchParams(location.search).get('id');

//los pasos hasta el estado actual quedan marcados como hechos.
function lineaDeTiempo(estado) {
    if (estado === 'CANCELADO') {
        return '<div class="notice warning"><p>Este pedido se canceló y sus piezas volvieron a estar disponibles.</p></div>';
    }
    const actual = PASOS.indexOf(estado);
    return `
        <ol class="timeline" aria-label="Estado del pedido">
            ${PASOS.map((paso, i) => `
                <li class="${i <= actual ? 'done' : ''}" ${i === actual ? 'aria-current="step"' : ''}>
                    ${ESTADOS_PEDIDO[paso]}
                </li>`).join('')}
        </ol>`;
}

function mostrarPedido(p) {
    const d = p.direccionEnvio;
    document.title = `${p.numeroPedido} | Studio 21`;
    contenido.innerHTML = `
        <div class="page-heading">
            <div>
                <p class="eyebrow">Pedido</p>
                <h1>${escapar(p.numeroPedido)}</h1>
                <p class="muted">${formatearFecha(p.fechaCompra)}</p>
            </div>
            <span class="pill ${p.estado}">${ESTADOS_PEDIDO[p.estado]}</span>
        </div>
        ${lineaDeTiempo(p.estado)}
        <div class="split">
            <div class="stack">
                <section class="panel">
                    <h2>${p.detalles.length === 1 ? 'Pieza del pedido' : 'Piezas del pedido'}</h2>
                    <dl class="lista-detalle">
                        ${p.detalles.map(pieza => `
                            <div>
                                <dt><a href="producto.html?id=${pieza.productoId}">${escapar(pieza.nombre)}</a></dt>
                                <dd>${formatearPrecio(pieza.subtotal)}</dd>
                            </div>`).join('')}
                    </dl>
                </section>
                <section class="panel">
                    <h2>Dirección de este pedido</h2>
                    <p>
                        <strong>${escapar(d.destinatario)}</strong> · ${escapar(d.telefono)}<br>
                        ${escapar(d.calle)} ${escapar(d.numeroExterior)}<br>
                        ${escapar(d.colonia)}, ${escapar(d.ciudad)}, ${escapar(d.estado)}, CP ${escapar(d.codigoPostal)}
                    </p>
                    <p class="muted">Copia guardada al confirmar: si editas tus direcciones, este pedido no cambia.</p>
                </section>
                ${p.paqueteria ? `
                <section class="panel">
                    <h2>Datos de envío</h2>
                    <p>${escapar(p.paqueteria)} · Guía ${escapar(p.numeroGuia)}</p>
                    <p>Fecha de envío: ${formatearFecha(p.fechaEnvio)}</p>
                    ${p.fechaEntrega ? `<p>Fecha de entrega: ${formatearFecha(p.fechaEntrega)}</p>` : ''}
                </section>` : ''}
            </div>
            <aside class="panel summary">
                <h2>Resumen</h2>
                <dl>
                    <div><dt>Método de pago</dt><dd>${METODOS_PAGO[p.metodoPago]}</dd></div>
                    <div class="total"><dt>Total</dt><dd>${formatearPrecio(p.total)}</dd></div>
                </dl>
                ${p.estado === 'PENDIENTE' ? `
                <details class="details-box">
                    <summary>Cancelar pedido</summary>
                    <p>Las piezas volverán a estar disponibles para otros clientes.</p>
                    <button type="button" class="btn btn-danger" id="cancelar">Confirmar cancelación</button>
                </details>` : ''}
            </aside>
        </div>`;
}

//El botón "Confirmar cancelación" se crea con innerHTML, se escucha en el contenedor
contenido.addEventListener('click', async event => {
    const boton = event.target.closest('#cancelar');
    if (!boton) return;
    boton.disabled = true;
    mensaje.textContent = '';
    try {
        mostrarPedido(await api(`pedidos/${id}/cancelacion`, { metodo: 'PATCH', protegida: true }));
    } catch (error) {
        mensaje.textContent = error.message;
        boton.disabled = false;
    }
});

prepararCabecera();
conectarEnlacesTienda();

if (!id) {
    location.replace('pedidos.html');
} else {
    try {
        mostrarPedido(await api(`pedidos/${encodeURIComponent(id)}`, { protegida: true }));
    } catch (error) {
        contenido.innerHTML = '<a class="btn btn-outline" href="pedidos.html">Volver a mis pedidos</a>';
        mensaje.textContent = error.message;
    }
}