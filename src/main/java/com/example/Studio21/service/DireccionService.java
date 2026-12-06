package com.example.Studio21.service;

import com.example.Studio21.dto.DireccionDTO;
import com.example.Studio21.dto.DireccionRequestDTO;
import com.example.Studio21.exception.NotFoundException;
import com.example.Studio21.model.Direccion;
import com.example.Studio21.model.Usuario;
import com.example.Studio21.repository.DireccionRepository;
import com.example.Studio21.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DireccionService {
    private final DireccionRepository direccionRepository;

    public DireccionService(DireccionRepository direccionRepository) {
        this.direccionRepository = direccionRepository;
    }

    @Transactional(readOnly = true)
    public List<DireccionResponse> listarPorUsuario(Usuario usuario) {
        return direccionRepository.findByUsuarioOrderByPredeterminadaDescIdAsc(usuario)
                .stream().map(DireccionResponse::fromEntity).toList();
    }

    @Transactional
    public DireccionResponse crear(Usuario usuario, DireccionRequest req) {
        boolean esPrimera = direccionRepository.countByUsuario(usuario) == 0;
        boolean marcarPredeterminada = req.isPredeterminada() || esPrimera;

        if (marcarPredeterminada) {
            desmarcarPredeterminadaActual(usuario);
        }
        Direccion nueva = new Direccion(
                usuario, req.getAlias(), req.getDestinatario(), req.getTelefono(),
                req.getCalle(), req.getNumeroExterior(), req.getColonia(),
                req.getCiudad(), req.getEstado(), req.getCodigoPostal(), marcarPredeterminada
            );
        return DireccionResponse.fromEntity(direccionRepository.save(nueva));
    }

    @Transactional
    public DireccionResponse actualizar(Usuario usuario, Long id, DireccionRequest req) {
        Direccion direccion = buscarValidandoPropietario(usuario, id);

        if (direccion.isPredeterminada() && !direccion.isPredeterminada()) {
            desmarcarPredeterminadaActual(usuario);
            direccion.setPredeterminada(true);
        } else if (!req.isPredeterminada() && direccion.isPredeterminada()) {
            // Evita quedarse sin dirección predeterminada si hay más direcciones
            long total = direccionRepository.countByUsuario(usuario);
            if (total == 1) direccion.setPredeterminada(true);
            else direccion.setPredeterminada(false);
        }

        direccion.setAlias(req.getAlias());
        direccion.setDestinatario(datos.destinatario().trim());
        direccion.setTelefono(datos.telefono().trim());
        direccion.setCalle(datos.calle().trim());
        direccion.setNumeroExterior(datos.numeroExterior().trim());
        direccion.setColonia(datos.colonia().trim());
        direccion.setCiudad(datos.ciudad().trim());
        direccion.setEstado(datos.estado().trim());
        direccion.setCodigoPostal(datos.codigoPostal().trim());

        return DireccionResponse.fromEntity(direccionRepository.save(direccion));    
    }

    @Transactional
    public DireccionResponse marcarPredeterminada(Usuario usuario, Long id) {
        Direccion dir = buscarValidandoPropietario(usuario, id);
        desmarcarPredeterminadaActual(usuario);
        dir.setPredeterminada(true);
        return DireccionResponse.fromEntity(direccionRepository.save(dir));
    }
    
    @Transactional
    public void eliminar(Usuario usuario, Long id) {
        Direccion direccion = buscarValidandoPropietario(usuario, id);
        boolean eraPredeterminada = direccion.isPredeterminada();
        usuario.eliminarDireccion(direccion);
        direccionRepository.delete(direccion);
    }

    private Direccion buscarValidandoPropietario(Usuario usuario, Long id) {
        Direccion dir = direccionRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Dirección no encontrada"));
        if (!dir.getUsuario().getId().equals(usuario.getId())) {
            throw new AccesoDenegadoException("No tienes permiso para acceder a esta dirección");
        }
        return dir;
    }

    private void desmarcarPredeterminadaActual(Usuario usuario) {
        direccionRepository.findByUsuarioAndPredeterminadaTrue(usuario).ifPresent(actual -> {
            actual.setPredeterminada(false);
            direccionRepository.save(actual);
        });
    }
}
