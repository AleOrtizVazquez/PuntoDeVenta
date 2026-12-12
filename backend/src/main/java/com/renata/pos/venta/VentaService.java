package com.renata.pos.venta;

import com.renata.pos.catalogo.Producto;
import com.renata.pos.catalogo.ProductoRepository;
import com.renata.pos.comun.NegocioException;
import com.renata.pos.comun.Pagina;
import com.renata.pos.inventario.Movimiento;
import com.renata.pos.inventario.MovimientoRepository;
import com.renata.pos.inventario.TipoMovimiento;
import com.renata.pos.usuario.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class VentaService {

    private static final BigDecimal CIEN = BigDecimal.valueOf(100);

    private final VentaRepository ventas;
    private final ProductoRepository productos;
    private final MovimientoRepository movimientos;
    private final UsuarioRepository usuarios;

    /** Venta, existencias y bitácora se guardan juntas o no se guarda nada. */
    @Transactional
    public VentaDto registrar(VentaDto.Registrar datos, long usuarioId) {
        Map<Long, Integer> cantidades = new LinkedHashMap<>();
        datos.lineas().forEach(l -> cantidades.merge(l.productoId(), l.cantidad(), Integer::sum));

        Map<Long, Producto> bloqueados = productos.bloquear(cantidades.keySet()).stream()
                .collect(Collectors.toMap(Producto::getId, Function.identity()));

        // Después del bloqueo: un reintento simultáneo espera aquí y encuentra la venta ya guardada.
        Optional<Venta> previa = ventas.findByClaveIdempotencia(datos.claveIdempotencia());
        if (previa.isPresent()) {
            return VentaDto.de(previa.get());
        }

        Venta v = new Venta();
        v.setClaveIdempotencia(datos.claveIdempotencia());
        v.setUsuario(usuarios.getReferenceById(usuarioId));
        v.setCliente(datos.cliente() == null || datos.cliente().isBlank() ? null : datos.cliente().trim());
        v.setFormaPago(datos.formaPago());
        cantidades.forEach((id, cantidad) -> {
            Producto p = descontar(bloqueados.get(id), cantidad);
            v.getDetalles().add(new VentaDetalle(v, p, cantidad));
        });
        calcularImportes(v, datos);
        ventas.save(v);

        for (VentaDetalle d : v.getDetalles()) {
            int queda = bloqueados.get(d.getProductoId()).getExistencia();
            movimientos.save(new Movimiento(
                    d.getProductoId(), TipoMovimiento.VENTA, -d.getCantidad(), queda, v.getId(), usuarioId));
        }
        return VentaDto.de(v);
    }

    @Transactional(readOnly = true)
    public Pagina<VentaDto> listar(int pagina, int tamano) {
        return Pagina.de(ventas.findAllByOrderByIdDesc(PageRequest.of(pagina, tamano)).map(VentaDto::de));
    }

    private static Producto descontar(Producto p, int cantidad) {
        if (p == null) {
            throw NegocioException.conflicto("Un producto de la venta ya no está disponible. Quítalo e intenta de nuevo.");
        }
        if (p.getExistencia() < cantidad) {
            throw NegocioException.conflicto("Sin existencia suficiente de %s: quedan %d"
                    .formatted(p.getNombre(), p.getExistencia()));
        }
        p.setExistencia(p.getExistencia() - cantidad);
        return p;
    }

    private static void calcularImportes(Venta v, VentaDto.Registrar datos) {
        BigDecimal subtotal = v.getDetalles().stream().map(VentaDetalle::importe)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal descuento = subtotal.multiply(BigDecimal.valueOf(datos.descuentoPct()))
                .divide(CIEN, 2, RoundingMode.HALF_UP);
        BigDecimal total = subtotal.subtract(descuento);
        if (total.compareTo(datos.totalEsperado()) != 0) {
            throw NegocioException.conflicto(
                    "Un precio cambió: el total correcto es $%s. Revisa la venta antes de cobrar.".formatted(total));
        }
        // Solo el efectivo maneja recibido y cambio; sin captura se entiende pago exacto.
        boolean capturado = datos.formaPago() == FormaPago.EFECTIVO && datos.recibido() != null;
        BigDecimal recibido = capturado ? datos.recibido() : total;
        if (recibido.compareTo(total) < 0) {
            throw NegocioException.invalido("Lo recibido no cubre el total");
        }
        v.setSubtotal(subtotal);
        v.setDescuentoPct(datos.descuentoPct());
        v.setDescuento(descuento);
        v.setTotal(total);
        v.setRecibido(recibido);
        v.setCambio(recibido.subtract(total));
    }
}
