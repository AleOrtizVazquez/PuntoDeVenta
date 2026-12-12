package com.renata.pos.catalogo;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

/** {@code costo} es nulo para quien no administra: en caja no se muestra el margen. */
public record ProductoDto(Long id, String sku, String nombre, String categoria, BigDecimal precio, BigDecimal costo,
                          int existencia, int stockMinimo, String foto, long version) {

    static ProductoDto de(Producto p, boolean verCosto) {
        String foto = p.getFotoVersion() == 0 ? null
                : "/api/productos/%d/foto?v=%d".formatted(p.getId(), p.getFotoVersion());
        return new ProductoDto(p.getId(), p.getSku(), p.getNombre(), p.getCategoria(), p.getPrecio(),
                verCosto ? p.getCosto() : null, p.getExistencia(), p.getStockMinimo(), foto, p.getVersion());
    }

    /** Al editar, {@code version} evita pisar cambios ajenos; el SKU ya no se modifica. */
    public record Guardar(
            @NotBlank @Pattern(regexp = "[A-Za-z0-9-]{3,20}", message = "usa de 3 a 20 letras, números o guiones") String sku,
            @NotBlank @Size(max = 80) String nombre,
            @NotBlank String categoria,
            @NotNull @PositiveOrZero @Digits(integer = 10, fraction = 2) BigDecimal precio,
            @NotNull @PositiveOrZero @Digits(integer = 10, fraction = 2) BigDecimal costo,
            @PositiveOrZero @Max(1_000_000) int existencia,
            @PositiveOrZero @Max(1_000_000) int stockMinimo,
            Long version) {
    }
}
