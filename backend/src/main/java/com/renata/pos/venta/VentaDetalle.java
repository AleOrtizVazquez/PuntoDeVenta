package com.renata.pos.venta;

import com.renata.pos.catalogo.Producto;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Entity
@Table(name = "venta_detalles")
@Getter
@NoArgsConstructor
public class VentaDetalle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY)
    private Venta venta;
    private Long productoId;
    private String sku;
    private String nombre;
    private BigDecimal precio;
    private BigDecimal costo;
    private int cantidad;

    VentaDetalle(Venta venta, Producto p, int cantidad) {
        this.venta = venta;
        this.productoId = p.getId();
        this.sku = p.getSku();
        this.nombre = p.getNombre();
        this.precio = p.getPrecio();
        this.costo = p.getCosto();
        this.cantidad = cantidad;
    }

    BigDecimal importe() {
        return precio.multiply(BigDecimal.valueOf(cantidad));
    }
}
