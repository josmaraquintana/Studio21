package com.example.Studio21.service;

import com.example.Studio21.dto.CambioContraseniaRequest;
import com.example.Studio21.dto.CuentaRequest;
import com.example.Studio21.dto.CuentaResponse;
import com.example.Studio21.exception.ConflictException;
import com.example.Studio21.model.Usuario;
import com.example.Studio21.repository.UsuarioRepository;
import com.example.Studio21.security.UsuarioActual;
import java.nio.charset.StandardCharsets;
import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CuentaService {
    private final UsuarioActual usuarioActual;
    private final UsuarioRepository usuarios;

    private final PasswordEncoder encoder;

    public CuentaService(UsuarioActual usuarioActual, UsuarioRepository usuarios, PasswordEncoder encoder) {
        this.encoder = encoder;
        this.usuarioActual = usuarioActual;
        this.usuarios = usuarios;
    }

    @Transactional(readOnly = true)
    public CuentaResponse obtener() {
        return CuentaResponse.de(usuarioActual.obtener());
    }

    @Transactional
    public CuentaResponse actualizar(CuentaRequest datos) {
        Usuario usuario = bloquearCuenta();
        String correo = AuthService.normalizarCorreo(datos.correo());
        if (usuarios.existsByCorreoAndIdNot(correo, usuario.getId())) {
            throw new ConflictException("Ya existe una cuenta con ese correo");
        }
        usuario.setNombre(datos.nombre().trim());
        usuario.setTelefono(datos.telefono().trim());
        usuario.setCorreo(correo);
        return CuentaResponse.de(usuarios.save(usuario));
    }

    @Transactional
    public void cambiarContrasenia(CambioContraseniaRequest datos) {
        Usuario usuario = bloquearCuenta();
        if (!encoder.matches(datos.actual(), usuario.getContraseniaHash())) {
            throw new IllegalArgumentException("La contraseña actual es incorrecta");
        }
        if (datos.nueva().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new IllegalArgumentException("La contraseña nueva supera el máximo de 72 bytes");
        }
        if (datos.nueva().equals(datos.actual())) {
            throw new IllegalArgumentException("Elige una contraseña distinta de la actual");
        }
        usuario.setContraseniaHash(encoder.encode(datos.nueva()));
    }

    private Usuario bloquearCuenta() {
        return usuarios.buscarParaActualizar(usuarioActual.id()).orElseThrow(
                () -> new AuthenticationCredentialsNotFoundException("La cuenta de este token ya no existe"));
    }
}
