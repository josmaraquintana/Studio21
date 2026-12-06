import { api, conectarEnlacesTienda } from '../services/api.js';
import { prepararCabecera } from '../core/auth-state.js';

//para tomar las imagenes del backend
const BACKEND = 'http://localhost:8080/';
const CAMPOS = ['q', 'categoria', 'artista', 'talla', 'condicion', 'precioMin', 'precioMax', 'sort'];
const ESTADOS = { DISPONIBLE: 'Disponible', APARTADA: 'Apartada', VENDIDA: 'Vendida' };
const CONDICIONES = { NUEVA: 'Nueva', COMO_NUEVA: 'Como nueva', USADA_CON_DETALLES: 'Usada con detalles' };
const precio = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

// Referencias al DOM
const filtros = document.querySelector('#filtros');
const productos = document.querySelector('#productos');
const paginacion = document.querySelector('#paginacion');
const resumen = document.querySelector('#resumen');

let pagina = 0;
let espera;
let ultimaPeticion = 0;

function crear(etiqueta, clase = '', texto = '') {
    const elemento = document.createElement(etiqueta);
    elemento.className = clase;
    elemento.textContent = texto;
    return elemento;
}

function crearTarjeta(producto) {
    const enlace = `producto.html?id=${producto.id}`;
    const estado = ESTADOS[producto.disponibilidad];

    const imagen = crear('a', 'product-image');
    imagen.href = enlace;
    if (producto.imagenUrl) {
        const img = crear('img');
        img.src = new URL(producto.imagenUrl, BACKEND).href;
        img.alt = producto.nombre;
        img.loading = 'lazy';
        imagen.append(img);
    } else {
        imagen.classList.add('sin-imagen');
    }
    imagen.append(crear('span', `pill ${producto.disponibilidad}`, estado));

    const titulo = crear('a', '', producto.nombre);
    titulo.href = enlace;
    const costo = crear('p', 'price');
    costo.append(crear('strong', '', precio.format(producto.precio)), ' ', crear('small', '', 'USD'));

    let accion;
    if (producto.disponibilidad === 'DISPONIBLE') {
        accion = crear('a', 'btn btn-secondary', 'Ver pieza');
        accion.href = enlace;
    } else {
        accion = crear('button', 'btn', estado);
        accion.disabled = true;
    }

    const cuerpo = crear('div', 'product-body');
    cuerpo.append(
        crear('p', 'artist', producto.artista),
        crear('h3'),
        crear('p', 'condition', `${CONDICIONES[producto.condicion]} · ${producto.categoria}`),
        costo,
        accion,
        crear('p', 'product-note', 'Autenticidad verificada'));
    cuerpo.querySelector('h3').append(titulo);

    const tarjeta = crear('article', 'product-card');
    tarjeta.append(imagen, cuerpo);
    return tarjeta;
}

function pintarPaginacion(total) {
    const botones = [];
    if (total > 1) {
        botones.push(botonPagina('Anterior', pagina - 1, pagina === 0));
        for (let i = 0; i < total; i++) {
            const boton = botonPagina(i + 1, i, false);
            if (i === pagina) boton.setAttribute('aria-current', 'page');
            botones.push(boton);
        }
        botones.push(botonPagina('Siguiente', pagina + 1, pagina === total - 1));
    }
    paginacion.replaceChildren(...botones);
}

function botonPagina(texto, destino, deshabilitado) {
    const boton = crear('button', '', texto);
    boton.type = 'button';
    boton.dataset.pagina = destino;
    boton.disabled = deshabilitado;
    return boton;
}

// Filtros del formulario a parámetros de la API. Los vacíos no se mandan.
function leerFiltros() {
    const params = new URLSearchParams();
    for (const [campo, valor] of new FormData(filtros)) {
        if (valor.trim() && valor !== 'recientes') params.set(campo, valor.trim());
    }
    if (pagina > 0) params.set('page', pagina);
    return params;
}

async function cargarProductos() {
    const params = leerFiltros();
    history.replaceState(null, '', params.size ? `?${params}` : location.pathname);
    resumen.textContent = 'Cargando piezas...';
    const peticion = ++ultimaPeticion;
    try {
        const respuesta = await api(`productos?${params}`);
        if (peticion !== ultimaPeticion) return;
        productos.replaceChildren(...respuesta.contenido.map(crearTarjeta));
        if (respuesta.contenido.length === 0) {
            productos.append(crear('p', 'catalogo-vacio', 'No encontramos piezas con esos filtros.'));
        }
        pintarPaginacion(respuesta.totalPaginas);
        resumen.textContent = `${respuesta.totalElementos} piezas · Todas verificadas`;
    } catch (error) {
        if (peticion !== ultimaPeticion) return;
        productos.replaceChildren(crear('p', 'catalogo-vacio', error.message));
        paginacion.replaceChildren();
        resumen.textContent = 'No se pudo cargar el catálogo';
    }
}

function aplicarFiltros() {
    clearTimeout(espera);
    pagina = 0;
    cargarProductos();
}

function prepararEventos() {
    // Buscador y precios: debounce, se busca cuando el usuario deja de escribir.
    filtros.addEventListener('input', e => {
        if (!e.target.matches('input')) return;
        clearTimeout(espera);
        espera = setTimeout(aplicarFiltros, 350);
    });
    filtros.addEventListener('change', e => {
        if (e.target.matches('select')) aplicarFiltros();
    });
    filtros.elements.sort.addEventListener('change', aplicarFiltros);
    filtros.addEventListener('submit', e => {
        e.preventDefault();
        aplicarFiltros();
    });
    filtros.addEventListener('reset', () => setTimeout(aplicarFiltros));

    // Delegación: los botones de página se vuelven a crear en cada búsqueda.
    paginacion.addEventListener('click', e => {
        const boton = e.target.closest('button[data-pagina]');
        if (!boton || boton.disabled) return;
        pagina = Number(boton.dataset.pagina);
        cargarProductos();
        document.querySelector('#catalogo').scrollIntoView({ behavior: 'smooth' });
    });
}

prepararCabecera();
conectarEnlacesTienda();

try {
    const [categorias, artistas] = await Promise.all([api('categorias'), api('artistas')]);
    for (const c of categorias) filtros.elements.categoria.append(new Option(c.nombre, c.id));
    for (const a of artistas) filtros.elements.artista.append(new Option(a.nombre, a.id));
} catch (error) {
    resumen.textContent = error.message;
}

// Filtros que vienen en la URL (por ejemplo al recargar o compartir el enlace).
const url = new URLSearchParams(location.search);
for (const campo of CAMPOS) {
    if (url.has(campo)) filtros.elements[campo].value = url.get(campo);
}
pagina = Math.max(0, Number.parseInt(url.get('page'), 10) || 0);

prepararEventos();
cargarProductos();