package com.example.Studio21.service;

import com.example.Studio21.enums.EstadoPedido;
import com.example.Studio21.model.DetallePedido;
import com.example.Studio21.model.Pedido;
import com.example.Studio21.model.Usuario;
import com.example.Studio21.repository.PedidoRepository;
import com.example.Studio21.repository.ProductoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Isolation;

import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.List;

// Gestión de pedidos desde el panel: pago, preparación, envío, entrega y cancelación.
// Las reglas de cada cambio de estado viven en la entidad Pedido; aquí se coordinan y se guardan.
@Service
public class PedidoService {

    private PedidoRepository pedidoRepository;
    private final NotificacionPedidoRepository notificacionRepository;

    public PedidoService(PedidoRepository pedidoRepository, NotificacionPedidoRepository notificacionRepository) {
        this.pedidoRepository = pedidoRepository;
        this.notificacionRepository = notificacionRepository;
    }

    @Transactional(readOnly = true)
    public List<PedidoResponse> listarPedidosUsuario(Usuario usuario, EstadoPedido estado) {
        List<Pedido> pedidos = (estado == null)
                ? pedidoRepository.findByUsuarioOrderByFechaCompraDescIdDesc(usuario)
                : pedidoRepository.findByUsuarioAndEstadoOrderByFechaCompraDescIdDesc(usuario, estado);
                return pedidos.stream().map(PedidoResponse::fromEntity).toList();
    }

    @Transactional(readOnly = true)
    public PedidoResponse obtenerDetalle(Usuario usuario, Long pedidoId) {
        Pedido pedido = buscarValidandoPropietario(usuario, pedidoId);
        return PedidoResponse.fromEntity(pedido);
    }

    @Transactional
    public PedidoResponse cancelarPedido(Usuario usuario, Long pedidoId) {
        Pedido pedido = buscarValidandoPropietario(usuario, pedidoId);
        pedido.cancelar(); // Solo PENDIENTE o PAGADO; libera productos a DISPONIBLE
        pedidoRepository.save(pedido);
        registrarNotificacion(pedido, EstadoPedido.CANCELADO,
                "Tu pedido " + pedido.getNumeroPedido() + " ha sido cancelado y las piezas fueron liberadas.");
        return PedidoResponse.fromEntity(pedido);
    }

    @Transactional
    public PedidoResponse cambiarEstado(Long pedidoId, CambioEstadoPedidoRequest req) {
        Pedido pedido = pedidoRepository.findById(pedidoId)
                .orElseThrow(() -> new RecursoNoEncontradoException("Pedido no encontrado"));

        switch (req.getEstado()) {
            case PAGADO -> pedido.pagar();
            case PROCESANDO -> pedido.procesar();
            case ENVIADO -> pedido.enviar(req.getPaqueteria(), req.getNumeroGuia(), LocalDateTime.now());
            case ENTREGADO -> pedido.entregar(LocalDateTime.now());
            case CANCELADO -> pedido.cancelar();
            default -> throw new IllegalArgumentException("Transición de estado no válida");
        }

        pedidoRepository.save(pedido);
        String msg = switch (req.getEstado()) {
            case PAGADO -> "Pago confirmado para el pedido " + pedido.getNumeroPedido() + ".";
            case PROCESANDO -> "Estamos preparando tu pedido " + pedido.getNumeroPedido() + ".";
            case ENVIADO -> "Tu pedido " + pedido.getNumeroPedido() + " fue enviado vía " + pedido.getPaqueteria() + " (Guía: " + pedido.getNumeroGuia() + ").";
            case ENTREGADO -> "¡Tu pedido " + pedido.getNumeroPedido() + " ha sido entregado!";
            case CANCELADO -> "Tu pedido " + pedido.getNumeroPedido() + " ha sido cancelado.";
            default -> "Actualización en pedido " + pedido.getNumeroPedido();
        };
        registrarNotificacion(pedido, req.getEstado(), msg);
        return PedidoResponse.fromEntity(pedido);
    }

    @Transactional(readOnly = true)
    public List<NotificacionResponse> listarNotificaciones(Usuario usuario) {
        return notificacionRepository.findByUsuarioOrderByFechaCreacionDesc(usuario)
                .stream().map(NotificacionResponse::fromEntity).toList();
    }

    @Transactional
    public void marcarNotificacionLeida(Usuario usuario, Long notificacionId) {
        NotificacionPedido n = notificacionRepository.findById(notificacionId)
                .orElseThrow(() -> new RecursoNoEncontradoException("Notificación no encontrada"));
        if (!n.getUsuario().getId().equals(usuario.getId())) {
            throw new AccesoDenegadoException("No puedes modificar esta notificación");
        }
        n.marcarComoLeida();
        notificacionRepository.save(n);
    }

    private void registrarNotificacion(Pedido pedido, EstadoPedido nuevoEstado, String mensaje) {
        notificacionRepository.save(new NotificacionPedido(pedido.getUsuario(), pedido, nuevoEstado, mensaje));
    }

    private Pedido buscarValidandoPropietario(Usuario usuario, Long pedidoId) {
        Pedido pedido = pedidoRepository.findById(pedidoId)
                .orElseThrow(() -> new RecursoNoEncontradoException("Pedido no encontrado con ID " + pedidoId));
        if (!pedido.getUsuario().getId().equals(usuario.getId())) {
            throw new AccesoDenegadoException("403 Forbidden: Este pedido pertenece a otro usuario");
        }
        return pedido;
    }

}
