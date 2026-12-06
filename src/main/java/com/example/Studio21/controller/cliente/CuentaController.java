package com.example.Studio21.controller.cliente;

import com.example.Studio21.dto.CambioContraseniaRequest;
import com.example.Studio21.dto.CuentaRequest;
import com.example.Studio21.dto.CuentaResponse;
import com.example.Studio21.service.CuentaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Datos del usuario con sesion abierta. Los consume cuenta. ("Mis datos").
 * La URL no lleva id: la cuenta es siempre la del token (necesita JWT).
 */
@RestController
@RequestMapping("/api/cuenta")
public class CuentaController {
    private final UsuarioActualService usuarioActualService;
    private final PedidoRepository pedidoRepository;
    private final DireccionRepository direccionRepository;
    private final NotificacionPedidoRepository notificacionRepository;

    public CuentaController(UsuarioActualService usuarioActualService,
                            PedidoRepository pedidoRepository,
                            DireccionRepository direccionRepository,
                            NotificacionPedidoRepository notificacionRepository) {
        this.usuarioActualService = usuarioActualService;
        this.pedidoRepository = pedidoRepository;
        this.direccionRepository = direccionRepository;
        this.notificacionRepository = notificacionRepository;
    }

    @GetMapping("/metricas")
    public ResponseEntity<MetricasCuentaResponse> obtenerMetricas(
            @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        Usuario u = usuarioActualService.obtenerUsuarioActual(userId);
        return ResponseEntity.ok(new MetricasCuentaResponse(
                u.getId(),
                u.getNombre(),
                u.getCorreo(),
                u.getTelefono(),
                pedidoRepository.calcularTotalGastadoPorUsuario(u),
                pedidoRepository.contarPiezasCompradasPorUsuario(u),
                pedidoRepository.findByUsuarioOrderByFechaCompraDescIdDesc(u).size(),
                direccionRepository.countByUsuario(u),
                notificacionRepository.countByUsuarioAndLeidaFalse(u)
        ));

    @GetMapping
    public CuentaResponse verCuenta() {
        return cuentaService.obtener();
    }

    @PutMapping
    public CuentaResponse actualizarCuenta(@Valid @RequestBody CuentaRequest datos) {
        return cuentaService.actualizar(datos);
    }

    @PutMapping("/contrasenia")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void cambiarContrasenia(@Valid @RequestBody CambioContraseniaRequest datos) {
        cuentaService.cambiarContrasenia(datos);
    }
}
