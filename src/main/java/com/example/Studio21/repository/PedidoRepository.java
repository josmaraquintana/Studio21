package com.example.Studio21.repository;

import com.example.Studio21.enums.EstadoPedido;
import com.example.Studio21.model.Pedido;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;

@Repository
public interface PedidoRepository extends JpaRepository<Pedido, Long> {
    List<Pedido> findByUsuarioOrderByFechaCompraDescIdDesc(Usuario usuario);
    List<Pedido> findByUsuarioAndEstadoOrderByFechaCompraDescIdDesc(Usuario usuario, EstadoPedido estado);

    @Query("SELECT COALESCE(SUM(p.total), 0) FROM Pedido p WHERE p.usuario = :usuario AND p.estado <> enums.EstadoPedido.CANCELADO")
    BigDecimal calcularTotalGastadoPorUsuario(@Param("usuario") Usuario usuario);

    @Query("SELECT COALESCE(SUM(d.cantidad), 0) FROM DetallePedido d WHERE d.pedido.usuario = :usuario AND d.pedido.estado <> enums.EstadoPedido.CANCELADO")
    Long contarPiezasCompradasPorUsuario(@Param("usuario") Usuario usuario);
}
