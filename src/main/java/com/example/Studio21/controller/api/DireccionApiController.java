package com.example.Studio21.controller.api;

import com.example.Studio21.dto.DireccionDTO;
import com.example.Studio21.dto.DireccionRequestDTO;
import com.example.Studio21.security.UsuarioActual;
import com.example.Studio21.service.DireccionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Direcciones del cliente (necesita JWT). Las consumen direcciones.html y checkout.html. */
@RestController
@RequestMapping("/api/direcciones")
public class DireccionApiController {

    private final DireccionService direcciones;
    private final UsuarioActualService usuarioActual;

    public DireccionApiController(DireccionService direcciones, UsuarioActualService usuarioActual) {
        this.direcciones = direcciones;
        this.usuarioActual = usuarioActual;
    }

    // direcciones.html (tarjetas) y checkout.html (paso 1, elegir dirección).
    @GetMapping
    public ResponseEntity<List<DireccionResponse> listar(
            @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        Usuario usuario = usuarioActualService.obtenerUsuarioActual(userId);
        return ResponseEntity.ok(direccionService.listarPorUsuario(usuario));
    }

    // direcciones.html: botón "Guardar dirección".
    @PostMapping
    public ResponseEntity<DireccionResponse> crear(
            @RequestHeader(value = "X-User-Id", required = false) Long userId,
            @Valid @RequestBody DireccionRequestDTO request) {

        Usuario usuario = usuarioActualService.obtenerUsuarioActual(userId);
        return ResponseEntity.status(HttpStatus.CREATED).body(direcciones.crear(usuario, request));
    }

    // direcciones.html: botón "Editar dirección".
    @PutMapping("/{id}")
    public DireccionDTO actualizar(
            @RequestHeader(value = "X-User-Id", required = false) Long userId,
            @PathVariable Long id, 
            @Valid @RequestBody DireccionRequest request) {

        Usuario usuario = usuarioActualService.obtenerUsuarioActual(userId);
        return ResponseEntity.ok(direccionService.actualizar(usuario, id, request));
    }

    @PatchMapping("/{id}/predeterminada")
    public ResponseEntity<DireccionResponse> establecerPredeterminada(
            @RequestHeader(value = "X-User-Id", required = false) Long userId,
            @PathVariable Long id) {
        Usuario usuario = usuarioActualService.obtenerUsuarioActual(userId);
        return ResponseEntity.ok(direccionService.marcarPredeterminada(usuario, id));
    }

    // direcciones.html: quitar una dirección guardada.
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(
            @RequestHeader(value = "X-User-Id", required = false) Long userId,
            @PathVariable Long id) {
        Usuario usuario = usuarioActualService.obtenerUsuarioActual(userId);
        direcciones.eliminar(usuario, id);
        return ResponseEntity.noContent().build();
    }
}