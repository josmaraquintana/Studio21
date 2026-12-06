package com.example.Studio21.controller.api;

import com.example.Studio21.dto.ProductoDetalleDTO;
import com.example.Studio21.dto.ProductoResumenDTO;
import com.example.Studio21.enums.CondicionProducto;
import com.example.Studio21.enums.EstadoDisponibilidad;
import com.example.Studio21.service.CatalogoService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import com.example.Studio21.dto.PaginaDTO;

import java.math.BigDecimal;

/** Catálogo público (sin JWT). Lo consumen catalogo.html y producto.html. */
@RestController
@RequestMapping("/api/productos")
public class ProductoApiController {

    private final CatalogoService catalogo;

    public ProductoApiController(CatalogoService catalogo) {
        this.catalogo = catalogo;
    }

    // catalogo.html: buscador, filtros y "Ordenar por". Todos los parámetros son opcionales.
    @GetMapping
    public PaginaDTO<ProductoResumenDTO> listar(
            @RequestParam(name = "q", required = false) String texto,
            @RequestParam(name = "categoria", required = false) Long categoriaId,
            @RequestParam(name = "artista", required = false) Long artistaId,
            @RequestParam(required = false) String talla,
            @RequestParam(required = false) CondicionProducto condicion,
            @RequestParam(required = false) EstadoDisponibilidad disponibilidad,
            @RequestParam(required = false) BigDecimal precioMin,
            @RequestParam(required = false) BigDecimal precioMax,
            @RequestParam(name = "page", required = false) Integer pagina,
            @RequestParam(name = "sort", required = false) String orden) {
        return catalogo.buscar(texto, categoriaId, artistaId, talla, condicion, disponibilidad,
                precioMin, precioMax, pagina, orden);
    }

    // producto.html: detalle de una pieza.
    @GetMapping("/{id}")
    public ProductoDetalleDTO detalle(@PathVariable Long id) {
        return catalogo.detalle(id);
    }
}
