package com.renata.pos.reporte;

import com.renata.pos.config.RenataProperties;
import com.renata.pos.venta.FormaPago;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Limit;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
class ReporteController {

    private final ReporteRepository reportes;
    private final RenataProperties props;

    /** Corte del día según la zona horaria de la tienda, no la del servidor. */
    @GetMapping("/api/reportes/dia")
    ResumenDia dia(@RequestParam(required = false) LocalDate fecha) {
        LocalDate dia = fecha != null ? fecha : LocalDate.now(props.zonaHoraria());
        Instant desde = dia.atStartOfDay(props.zonaHoraria()).toInstant();
        Instant hasta = dia.plusDays(1).atStartOfDay(props.zonaHoraria()).toInstant();

        List<ResumenDia.PorPago> pagos = reportes.porFormaPago(desde, hasta);
        Map<FormaPago, BigDecimal> porPago = new EnumMap<>(FormaPago.class);
        for (FormaPago f : FormaPago.values()) {
            porPago.put(f, BigDecimal.ZERO);
        }
        pagos.forEach(p -> porPago.put(p.formaPago(), p.total()));

        return new ResumenDia(dia,
                pagos.stream().map(ResumenDia.PorPago::total).reduce(BigDecimal.ZERO, BigDecimal::add),
                pagos.stream().mapToLong(ResumenDia.PorPago::tickets).sum(),
                reportes.articulos(desde, hasta), porPago,
                reportes.masVendidos(desde, hasta, Limit.of(6)));
    }
}
