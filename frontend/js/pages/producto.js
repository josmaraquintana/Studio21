import { api, conectarEnlacesTienda } from '../services/api.js';
import { prepararCabecera } from '../core/auth-state.js';

// Las imágenes "/img/..." viven en el backend, no en el puerto del frontend.
const BACKEND = 'http://localhost:8080/';
const ESTADOS = { DISPONIBLE: 'Disponible', APARTADA: 'Apartada', VENDIDA: 'Vendida' };
const CONDICIONES = { NUEVA: 'Nueva', COMO_NUEVA: 'Como nueva', USADA_CON_DETALLES: 'Usada con detalles' };
const precio = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

// Referencias al DOM
const mensaje = document.querySelector('#mensaje');
const detalle = document.querySelector('#detalle');
const fotoPrincipal = document.querySelector('#foto-principal');
const miniaturas = document.querySelector('#miniaturas');
const botonAgregar = document.querySelector('#agregar');
const mensajeCarrito = document.querySelector('#mensaje-carrito');

function texto(selector, valor) {
    document.querySelector(selector).textContent = valor;
}

function urlImagen(url) {
    return new URL(url, BACKEND).href;
}

// Galería: una foto grande y una miniatura por imagen. Al tocar una miniatura cambia la grande.
function mostrarGaleria(imagenes, nombre) {
    fotoPrincipal.alt = nombre;
    if (imagenes.length === 0) {
        fotoPrincipal.removeAttribute('src');
        miniaturas.replaceChildren();
        return;
    }
    fotoPrincipal.src = urlImagen(imagenes[0]);
    if (imagenes.length === 1) {
        miniaturas.replaceChildren();
        return;
    }
    miniaturas.replaceChildren(...imagenes.map((url, i) => {
        const boton = document.createElement('button');
        boton.type = 'button';
        boton.dataset.url = urlImagen(url);
        boton.setAttribute('aria-label', `Ver foto ${i + 1} de ${imagenes.length}`);
        if (i === 0) boton.setAttribute('aria-current', 'true');
        const img = document.createElement('img');
        img.src = urlImagen(url);
        img.alt = '';
        boton.append(img);
        return boton;
    }));
}

function mostrarProducto(p) {
    const estado = ESTADOS[p.disponibilidad];
    document.title = `${p.nombre} | Studio 21`;
    mostrarGaleria(p.imagenes, p.nombre);

    texto('#artista', p.artista);
    texto('#nombre', p.nombre);
    texto('#precio', precio.format(p.precioReventa));
    texto('#descripcion', p.descripcion);
    texto('#spec-artista', p.artista);
    texto('#spec-categoria', p.categoria);
    texto('#spec-talla', p.talla ?? 'No aplica');
    texto('#spec-condicion', CONDICIONES[p.condicion]);
    texto('#detalle-condicion', p.detalleCondicion ?? 'Sin detalles de uso.');

    // El precio original es opcional.
    document.querySelector('#bloque-original').hidden = p.precioOriginal == null;
    if (p.precioOriginal != null) texto('#precio-original', precio.format(p.precioOriginal));

    const pill = document.querySelector('#estado');
    pill.className = `pill ${p.disponibilidad}`;
    pill.textContent = estado;

    // Apartada o vendida: el botón queda deshabilitado y dice por qué.
    const disponible = p.disponibilidad === 'DISPONIBLE';
    botonAgregar.disabled = !disponible;
    botonAgregar.textContent = disponible ? 'Agregar al carrito' : estado;

    mensaje.hidden = true;
    detalle.hidden = false;
}

prepararCabecera();
conectarEnlacesTienda();

// Delegación: las miniaturas se crean por código.
miniaturas.addEventListener('click', e => {
    const boton = e.target.closest('button[data-url]');
    if (!boton) return;
    fotoPrincipal.src = boton.dataset.url;
    miniaturas.querySelector('[aria-current]')?.removeAttribute('aria-current');
    boton.setAttribute('aria-current', 'true');
});

const id = new URLSearchParams(location.search).get('id');

botonAgregar.addEventListener('click', async () => {
    botonAgregar.disabled = true;
    mensajeCarrito.textContent = '';
    try {
        // protegida: si no hay sesión, api() manda al login.
        await api('carrito/items', { metodo: 'POST', datos: { productoId: Number(id) }, protegida: true });
        mensajeCarrito.textContent = 'La pieza se agregó a tu carrito.';
        botonAgregar.textContent = 'En tu carrito';
    } catch (error) {
        mensajeCarrito.textContent = error.message;
        botonAgregar.disabled = false;
    }
});

try {
    if (!/^\d+$/.test(id ?? '')) throw new Error('No se indicó qué pieza mostrar.');
    mostrarProducto(await api(`productos/${id}`));
} catch (error) {
    mensaje.textContent = error.message;
}