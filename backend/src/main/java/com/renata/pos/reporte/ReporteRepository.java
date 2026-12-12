package com.renata.pos.reporte;

import com.renata.pos.venta.Venta;
import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;

import java.time.Instant;
import java.util.List;

interface ReporteRepository extends Repository<Venta, Long> {

    @Query("""
            select new com.renata.pos.reporte.ResumenDia$PorPago(v.formaPago, sum(v.total), count(v))
            from Venta v where v.fecha >= :desde and v.fecha < :hasta group by v.formaPago""")
    List<ResumenDia.PorPago> porFormaPago(Instant desde, Instant hasta);

    @Query("""
            select coalesce(sum(d.cantidad), 0) from VentaDetalle d
            where d.venta.fecha >= :desde and d.venta.fecha < :hasta""")
    long articulos(Instant desde, Instant hasta);

    @Query("""
            select new com.renata.pos.reporte.ResumenDia$MasVendido(
                d.sku, max(d.nombre), sum(d.cantidad), sum(d.precio * d.cantidad))
            from VentaDetalle d where d.venta.fecha >= :desde and d.venta.fecha < :hasta
            group by d.sku order by sum(d.cantidad) desc, d.sku""")
    List<ResumenDia.MasVendido> masVendidos(Instant desde, Instant hasta, Limit limite);
}
