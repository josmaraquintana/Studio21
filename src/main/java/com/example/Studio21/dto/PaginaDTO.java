package com.example.Studio21.dto;

import org.springframework.data.domain.Page;

import java.util.List;

/**
 * Una página del catálogo: los productos de esa página y los datos
 * que necesita el frontend para pintar la paginación.
 */
public record PaginaDTO<T>(
        List<T> contenido,
        int pagina,
        int tamanio,
        long totalElementos,
        int totalPaginas) {

    public static <T> PaginaDTO<T> de(Page<T> page) {
        return new PaginaDTO<>(page.getContent(), page.getNumber(), page.getSize(),
                page.getTotalElements(), page.getTotalPages());
    }
}