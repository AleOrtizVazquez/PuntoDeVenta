package com.renata.pos.reporte;

import com.renata.pos.venta.FormaPago;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public record ResumenDia(LocalDate fecha, BigDecimal total, long tickets, long articulos,
                         Map<FormaPago, BigDecimal> porFormaPago, List<MasVendido> masVendidos) {

    public record PorPago(FormaPago formaPago, BigDecimal total, long tickets) {
    }

    public record MasVendido(String sku, String nombre, long piezas, BigDecimal importe) {
    }
}
