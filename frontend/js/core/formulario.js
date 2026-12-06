// La validación HTML ocurre antes de submit. Mantiene el botón bloqueado hasta recibir respuesta.
export function alEnviar(formulario, procesar) {
    const mensaje = formulario.querySelector('[role="status"]');
    const boton = formulario.querySelector('[type="submit"]');
    formulario.addEventListener('submit', async event => {
        event.preventDefault();
        if (boton.disabled) return;
        boton.disabled = true;
        mensaje.textContent = '';
        try {
            const datos = Object.fromEntries(new FormData(formulario));
            mensaje.textContent = await procesar(datos) ?? '';
        } catch (error) {
            mensaje.textContent = error.message;
        } finally {
            boton.disabled = false;
        }
    });
    boton.disabled = false;
}
