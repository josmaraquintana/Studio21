export const ESTADOS_PEDIDO = {
    PENDIENTE: 'Pendiente de pago',
    PAGADO: 'Pagado',
    PROCESANDO: 'Procesando',
    ENVIADO: 'Enviado',
    ENTREGADO: 'Entregado',
    CANCELADO: 'Cancelado'
};

export const METODOS_PAGO = {
    TARJETA: 'Tarjeta',
    TRANSFERENCIA: 'Transferencia',
    PAYPAL: 'PayPal'
};

// Orden en que avanza un pedido
export const PASOS = ['PENDIENTE', 'PAGADO', 'PROCESANDO', 'ENVIADO', 'ENTREGADO'];

// "2026-12-07T12:35:00" → "7 de diciembre de 2026"
export function formatearFecha(fecha) {
    if (!fecha) return '';
    return new Date(fecha).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
}