package com.renata.pos.catalogo;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "productos")
@Getter
@Setter
public class Producto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String sku;
    private String nombre;
    private String categoria;
    private BigDecimal precio;
    private BigDecimal costo;
    private int existencia;
    private int stockMinimo;
    /** 0 = sin foto; aumenta con cada cambio para invalidar la caché del navegador. */
    private int fotoVersion;
    private boolean activo = true;
    @Version
    private long version;
    private Instant creadoEn = Instant.now();
    private Instant actualizadoEn = Instant.now();
}
