// Piezas del carrito: el HTML que comparten carrito.html y checkout.html
const SERVIDOR = 'http://localhost:8080';
const ESTADOS = { DISPONIBLE: 'Disponible', APARTADA: 'Apartada', VENDIDA: 'Vendida' };

//Formatear precios
export function formatearPrecio(cantidad) {
    return Number(cantidad).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
}
// Evita que un texto de la base de datos se interprete como HTML
export function escapar(texto) {
    return String(texto ?? '')
        .replaceAll('&', '&amp;').replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}
// Cloudinary manda una URL completa; las imágenes locales, una ruta del backend
function imagen(url) {
    if (!url) return 'img/logo-claro.svg';
    return url.startsWith('http') ? url : SERVIDOR + url;
}
// Solo las piezas DISPONIBLES se pueden comprar
export function sePuedePagar(carrito) {
    return carrito.items.length > 0
        && carrito.items.every(pieza => pieza.estadoDisponibilidad === 'DISPONIBLE');
}

// Renglón de una pieza. En el carrito lleva botón "Quitar", pero en el checkout no
export function piezaHTML(pieza, conBotonQuitar) {
    const estado = pieza.estadoDisponibilidad;
    return `
        <div class="cart-item">
            <img src="${imagen(pieza.imagenUrl)}" alt="${escapar(pieza.nombre)}" width="80" height="95">
            <div>
                <h3>${escapar(pieza.nombre)}</h3>
                <p>Cantidad: ${pieza.cantidad}</p>
                <span class="pill ${estado}">${ESTADOS[estado] ?? estado}</span>
            </div>
            <p class="item-price">${formatearPrecio(pieza.subtotal)}</p>
            ${conBotonQuitar ? `
            <button type="button" class="btn btn-danger btn-quitar" data-producto="${pieza.productoId}">
                Quitar
            </button>` : ''}
        </div>`;
}
