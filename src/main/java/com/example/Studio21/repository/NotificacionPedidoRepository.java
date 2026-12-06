package com.example.Studio21.repository;

import model.NotificacionPedido;
import model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NotificacionPedidoRepository extends JpaRepository<NotificacionPedido, Long> {
    List<NotificacionPedido> findByUsuarioOrderByFechaCreacionDesc(Usuario usuario);
    long countByUsuarioAndLeidaFalse(Usuario usuario);
}