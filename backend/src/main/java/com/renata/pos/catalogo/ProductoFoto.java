package com.renata.pos.catalogo;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** En tabla aparte para no cargar los bytes al listar el catálogo. */
@Entity
@Table(name = "producto_fotos")
@Getter
@NoArgsConstructor
@AllArgsConstructor
class ProductoFoto {

    @Id
    private Long productoId;
    private String tipo;
    private byte[] contenido;
}
