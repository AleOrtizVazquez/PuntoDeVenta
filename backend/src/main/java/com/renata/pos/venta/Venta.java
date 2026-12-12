package com.renata.pos.venta;

import com.renata.pos.usuario.Usuario;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "ventas")
@Getter
@Setter
public class Venta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private UUID claveIdempotencia;
    private Instant fecha = Instant.now();
    @ManyToOne(fetch = FetchType.LAZY)
    private Usuario usuario;
    private String cliente;
    private BigDecimal subtotal;
    private int descuentoPct;
    private BigDecimal descuento;
    private BigDecimal total;
    @Enumerated(EnumType.STRING)
    private FormaPago formaPago;
    private BigDecimal recibido;
    private BigDecimal cambio;
    @OneToMany(mappedBy = "venta", cascade = CascadeType.PERSIST)
    @OrderBy("id")
    private List<VentaDetalle> detalles = new ArrayList<>();

    public String getFolio() {
        return "R-%05d".formatted(id);
    }
}
