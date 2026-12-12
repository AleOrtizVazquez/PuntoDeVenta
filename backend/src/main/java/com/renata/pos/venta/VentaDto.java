package com.renata.pos.venta;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record VentaDto(Long id, String folio, Instant fecha, String cajero, String cliente, List<Detalle> detalles,
                       BigDecimal subtotal, int descuentoPct, BigDecimal descuento, BigDecimal total,
                       FormaPago formaPago, BigDecimal recibido, BigDecimal cambio) {

    public record Detalle(String sku, String nombre, BigDecimal precio, int cantidad, BigDecimal importe) {
    }

    static VentaDto de(Venta v) {
        return new VentaDto(v.getId(), v.getFolio(), v.getFecha(), v.getUsuario().getNombre(), v.getCliente(),
                v.getDetalles().stream()
                        .map(d -> new Detalle(d.getSku(), d.getNombre(), d.getPrecio(), d.getCantidad(), d.importe()))
                        .toList(),
                v.getSubtotal(), v.getDescuentoPct(), v.getDescuento(), v.getTotal(),
                v.getFormaPago(), v.getRecibido(), v.getCambio());
    }

    /**
     * El servidor calcula los importes. {@code totalEsperado} es lo que vio el cajero: si un precio cambió
     * entretanto, la venta se rechaza en vez de cobrar una cantidad distinta.
     */
    public record Registrar(
            @NotNull UUID claveIdempotencia,
            @NotEmpty @Size(max = 200) List<@Valid @NotNull Linea> lineas,
            @Min(0) @Max(100) int descuentoPct,
            @NotNull FormaPago formaPago,
            @PositiveOrZero @Digits(integer = 10, fraction = 2) BigDecimal recibido,
            @Size(max = 60) String cliente,
            @NotNull BigDecimal totalEsperado) {
    }

    public record Linea(@NotNull Long productoId, @Positive @Max(100_000) int cantidad) {
    }
}
