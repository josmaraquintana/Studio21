package model;

import enums.EstadoPedido;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.Objects;

@Entity
@Table(name = "notificacion_pedido")
public class NotificacionPedido {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    @ManyToOne(optional = false)
    @JoinColumn(name = "pedido_id", nullable = false)
    private Pedido pedido;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EstadoPedido estadoNuevo;

    @Column(nullable = false, length = 250)
    private String mensaje;

    @Column(nullable = false)
    private boolean leida = false;

    @Column(nullable = false)
    private LocalDateTime fechaCreacion = LocalDateTime.now();

    public NotificacionPedido() {}

    public NotificacionPedido(Usuario usuario, Pedido pedido, EstadoPedido estadoNuevo, String mensaje) {
        this.usuario = Objects.requireNonNull(usuario);
        this.pedido = Objects.requireNonNull(pedido);
        this.estadoNuevo = Objects.requireNonNull(estadoNuevo);
        this.mensaje = Objects.requireNonNull(mensaje);
    }

    public Long getId() { return id; }
    public Usuario getUsuario() { return usuario; }
    public Pedido getPedido() { return pedido; }
    public EstadoPedido getEstadoNuevo() { return estadoNuevo; }
    public String getMensaje() { return mensaje; }
    public boolean isLeida() { return leida; }
    public void marcarComoLeida() { this.leida = true; }
    public LocalDateTime getFechaCreacion() { return fechaCreacion; }
}