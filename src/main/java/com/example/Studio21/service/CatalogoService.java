package com.example.Studio21.service;

import com.example.Studio21.dto.ArtistaDTO;
import com.example.Studio21.dto.CategoriaDTO;
import com.example.Studio21.dto.ProductoDetalleDTO;
import com.example.Studio21.dto.ProductoResumenDTO;
import com.example.Studio21.enums.CondicionProducto;
import com.example.Studio21.enums.EstadoDisponibilidad;
import com.example.Studio21.exception.NotFoundException;
import com.example.Studio21.model.ImagenProducto;
import com.example.Studio21.model.Producto;
import com.example.Studio21.repository.ArtistaRepository;
import com.example.Studio21.repository.CategoriaRepository;
import com.example.Studio21.repository.ProductoRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.example.Studio21.dto.PaginaDTO;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.util.List;

/**
 * Lectura pública del catálogo. Solo expone piezas verificadas y publicadas (o ya vendidas,
 * para que el detalle siga mostrando "Vendida"). Nunca devuelve entidades: todo sale como DTO.
 */
@Service
@Transactional(readOnly = true)
public class CatalogoService {

    private final ProductoRepository productos;
    private final CategoriaRepository categorias;
    private final ArtistaRepository artistas;

    public CatalogoService(ProductoRepository productos, CategoriaRepository categorias, ArtistaRepository artistas) {
        this.productos = productos;
        this.categorias = categorias;
        this.artistas = artistas;
    }

    private static final int TAMANIO_PAGINA = 12;

    public PaginaDTO<ProductoResumenDTO> buscar(String texto, Long categoriaId, Long artistaId, String talla,
                                                CondicionProducto condicion, EstadoDisponibilidad disponibilidad,
                                                BigDecimal precioMin, BigDecimal precioMax,
                                                Integer pagina, String orden) {
        if (precioMin != null && precioMin.signum() < 0) {
            throw new IllegalArgumentException("El precio mínimo no puede ser negativo");
        }
        if (precioMax != null && precioMax.signum() < 0) {
            throw new IllegalArgumentException("El precio máximo no puede ser negativo");
        }
        if (precioMin != null && precioMax != null && precioMin.compareTo(precioMax) > 0) {
            throw new IllegalArgumentException("El precio mínimo no puede ser mayor que el máximo");
        }
        int numeroPagina = (pagina == null) ? 0 : pagina;
        if (numeroPagina < 0) {
            throw new IllegalArgumentException("La página no puede ser negativa");
        }
        Pageable pageable = PageRequest.of(numeroPagina, TAMANIO_PAGINA, ordenar(orden));
        return PaginaDTO.de(productos.buscarPublico(limpiar(texto), categoriaId, artistaId, limpiar(talla),
                        condicion, disponibilidad, precioMin, precioMax, pageable)
                .map(this::aResumen));
    }

    public ProductoDetalleDTO detalle(Long id) {
        Producto p = productos.buscarPublicoPorId(id)
                .orElseThrow(() -> new NotFoundException("La pieza solicitada no existe"));
        return new ProductoDetalleDTO(
                p.getId(), p.getNombre(), p.getDescripcion(),
                p.getArtista().getId(), p.getArtista().getNombre(),
                p.getCategoria().getId(), p.getCategoria().getNombre(),
                p.getTalla(), p.getCondicion().name(), p.getDetalleCondicion(),
                p.getPrecioOriginal(), p.getPrecioReventa(), p.getEstadoDisponibilidad().name(),
                p.getImagenes().stream().map(ImagenProducto::getUrl).toList());
    }

    public List<CategoriaDTO> listarCategorias() {
        return categorias.findAllByOrderByNombreAsc().stream()
                .map(c -> new CategoriaDTO(c.getId(), c.getNombre(), c.getDescripcion(), c.isRopa()))
                .toList();
    }

    public List<ArtistaDTO> listarArtistas() {
        return artistas.findAllByOrderByNombreAsc().stream()
                .map(a -> new ArtistaDTO(a.getId(), a.getNombre(), a.getGeneroMusical()))
                .toList();
    }

    // Equivale al select "Ordenar por" del catálogo.
    private Sort ordenar(String orden) {
        if (orden == null || orden.isBlank() || orden.equals("recientes")) {
            return Sort.by(Sort.Direction.DESC, "id");
        }
        return switch (orden) {
            case "precio_asc" -> Sort.by(Sort.Direction.ASC, "precioReventa").and(Sort.by("id"));
            case "precio_desc" -> Sort.by(Sort.Direction.DESC, "precioReventa").and(Sort.by("id"));
            case "nombre" -> Sort.by(Sort.Direction.ASC, "nombre").and(Sort.by("id"));
            default -> throw new IllegalArgumentException(
                    "Orden no válido. Usa: recientes, precio_asc, precio_desc o nombre");
        };
    }

    // Convierte los textos vacíos en null para que el filtro se ignore.
    private String limpiar(String texto) {
        return (texto == null || texto.isBlank()) ? null : texto.trim();
    }

    private ProductoResumenDTO aResumen(Producto p) {
        String imagen = p.getImagenes().isEmpty() ? null : p.getImagenes().get(0).getUrl();
        return new ProductoResumenDTO(p.getId(), p.getNombre(), p.getArtista().getNombre(),
                p.getCategoria().getNombre(), p.getCondicion().name(),
                p.getEstadoDisponibilidad().name(), p.getPrecioReventa(), imagen);
    }
}
