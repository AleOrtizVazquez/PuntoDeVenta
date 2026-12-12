package com.renata.pos.catalogo;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

interface CategoriaRepository extends JpaRepository<Categoria, String> {

    List<Categoria> findAllByOrderByOrden();
}
