package com.renata.pos.catalogo;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;

@Entity
@Table(name = "categorias")
@Getter
public class Categoria {

    @Id
    private String codigo;
    private String nombre;
    private String color;
    private int orden;
}
