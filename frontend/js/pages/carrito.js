import { api, conectarEnlacesTienda } from '../services/api.js';
import { prepararCabecera } from '../core/auth-state.js';
import { formatearPrecio, piezaHTML, sePuedePagar } from '../templates/piezas.js';

const contenido = document.querySelector('#carrito');
const mensaje = document.querySelector('#mensaje');

function mostrarCarrito(carrito) {
    if (carrito.items.length === 0) {
        contenido.innerHTML = `
            <section class="panel empty">
                <h2>Tu carrito espera una historia</h2>
                <p>Encuentra una pieza de tus artistas favoritos.</p>
                <a class="btn" data-vista="catalogo">Explorar catálogo</a>
            </section>`;
        conectarEnlacesTienda(); // le pone su dirección al enlace del catálogo recién creado
        return;
    }

    const listo = sePuedePagar(carrito);
    contenido.innerHTML = `
        <div class="split">
            <section class="panel stack lista-piezas">
                ${carrito.items.map(pieza => piezaHTML(pieza, true)).join('')}
            </section>
            <aside class="panel summary">
                <h2>Resumen del pedido</h2>
                <dl>
                    <div><dt>Piezas</dt><dd>${carrito.items.length}</dd></div>
                    <div class="total"><dt>Total</dt><dd>${formatearPrecio(carrito.total)}</dd></div>
                </dl>
                ${listo
        ? '<a class="btn btn-block" href="checkout.html">Continuar al pago</a>'
        : `<div class="notice warning">
                           <p>Una pieza ya no está disponible. Quítala para continuar.</p>
                       </div>
                       <button class="btn btn-block" type="button" disabled>Continuar al pago</button>`}
                <p class="muted">Agregar al carrito no aparta la pieza.</p>
            </aside>
        </div>`;
}

// Los botones "Quitar" se crean con innerHTML, así que escuchamos en el contenedor
contenido.addEventListener('click', async event => {
    const boton = event.target.closest('.btn-quitar');
    if (!boton || !confirm('¿Quitar esta pieza del carrito?')) return;

    boton.disabled = true;
    mensaje.textContent = '';
    try {
        mostrarCarrito(await api(`carrito/items/${boton.dataset.producto}`, { metodo: 'DELETE', protegida: true }));
    } catch (error) {
        mensaje.textContent = error.message;
        boton.disabled = false;
    }
});

prepararCabecera();
conectarEnlacesTienda();

try {
    mostrarCarrito(await api('carrito', { protegida: true }));
} catch (error) {
    contenido.innerHTML = '';
    mensaje.textContent = error.message;
}
