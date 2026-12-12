package com.renata.pos.inventario;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;

/** Bitácora de existencias: explica cada cambio, quién lo hizo y cuánto quedó. */
@Entity
@Table(name = "movimientos_inventario")
@Getter
@NoArgsConstructor
public class Movimiento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long productoId;
    @Enumerated(EnumType.STRING)
    private TipoMovimiento tipo;
    private int cantidad;
    private int existencia;
    private Long ventaId;
    private Long usuarioId;
    private Instant fecha;

    public Movimiento(Long productoId, TipoMovimiento tipo, int cantidad, int existencia, Long ventaId, Long usuarioId) {
        this.productoId = productoId;
        this.tipo = tipo;
        this.cantidad = cantidad;
        this.existencia = existencia;
        this.ventaId = ventaId;
        this.usuarioId = usuarioId;
        this.fecha = Instant.now();
    }
}
