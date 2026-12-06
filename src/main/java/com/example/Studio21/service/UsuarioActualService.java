package com.example.Studio21.service;

import com.example.Studio21.exception.RecursoNoEncontradoException;
import com.example.Studio21.repository.UsuarioRepository;
import model.Usuario;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
public class UsuarioActualService {
    private final UsuarioRepository usuarioRepository;

    public UsuarioActualService(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    public Usuario obtenerUsuarioActual(Long userIdHeader) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getPrincipal())) {
            return usuarioRepository.findByCorreo(auth.getName())
                    .orElseThrow(() -> new RecursoNoEncontradoException("Usuario autenticado no encontrado"));
        }
        if (userIdHeader != null) {
            return usuarioRepository.findById(userIdHeader)
                    .orElseThrow(() -> new RecursoNoEncontradoException("Usuario no encontrado con ID " + userIdHeader));
        }
        return usuarioRepository.findByCorreo("juan.perez@ejemplo.com")
                .orElseGet(() -> usuarioRepository.findAll().stream().findFirst()
                        .orElseThrow(() -> new RecursoNoEncontradoException("No hay usuarios registrados")));
    }
}