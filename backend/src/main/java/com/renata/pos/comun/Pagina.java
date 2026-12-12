package com.renata.pos.comun;

import org.springframework.data.domain.Page;

import java.util.List;

public record Pagina<T>(List<T> elementos, int pagina, int totalPaginas, long total) {

    public static <T> Pagina<T> de(Page<T> p) {
        return new Pagina<>(p.getContent(), p.getNumber(), p.getTotalPages(), p.getTotalElements());
    }
}
