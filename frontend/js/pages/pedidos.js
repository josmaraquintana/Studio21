import { api, conectarEnlacesTienda } from '../services/api.js';
import { prepararCabecera } from '../core/auth-state.js';
import { escapar, formatearPrecio } from '../templates/piezas.js';
import { ESTADOS_PEDIDO, METODOS_PAGO, formatearFecha } from '../templates/pedidos.js';

const lista = document.querySelector('#pedidos');
const filtros = document.querySelector('#filtros');
const mensaje = document.querySelector('#mensaje');

let pedidos = [];

function mostrarPedidos(estado) {
    const visibles = estado ? pedidos.filter(p => p.estado === estado) : pedidos;

    if (pedidos.length === 0) {
        lista.innerHTML = `
            <section class="panel empty">
                <h2>Aún no tienes pedidos</h2>
                <p>Cuando confirmes una compra, aquí podrás seguir su recorrido.</p>
                <a class="btn" href="catalogo.html">Explorar catálogo</a>
            </section>`;
        return;
    }
    if (visibles.length === 0) {
        lista.innerHTML = '<p class="muted">No tienes pedidos con este estado.</p>';
        return;
    }

    lista.innerHTML = visibles.map(p => `
        <article class="panel order-card">
            <div class="order-head">
                <div>
                    <h2>${escapar(p.numeroPedido)}</h2>
                    <span class="muted">${formatearFecha(p.fechaCompra)}</span>
                </div>
                <span class="pill ${p.estado}">${ESTADOS_PEDIDO[p.estado]}</span>
            </div>
            <p>
                ${p.piezas} ${p.piezas === 1 ? 'pieza' : 'piezas'} · ${METODOS_PAGO[p.metodoPago]} ·
                <strong>${formatearPrecio(p.total)}</strong>
            </p>
            <div class="actions">
                <a class="btn btn-outline" href="pedido.html?id=${p.id}">Ver pedido</a>
            </div>
        </article>`).join('');
}

// Botones de filtro cada uno trae su estado en data-estado ("" = todos).
filtros.addEventListener('click', event => {
    const boton = event.target.closest('button');
    if (!boton) return;
    filtros.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === boton));
    mostrarPedidos(boton.dataset.estado);
});

prepararCabecera();
conectarEnlacesTienda();

try {
    pedidos = await api('pedidos', { protegida: true });
    mostrarPedidos('');
} catch (error) {
    lista.innerHTML = '';
    mensaje.textContent = error.message;
}