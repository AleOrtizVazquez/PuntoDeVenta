package com.renata.pos.venta;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface VentaRepository extends JpaRepository<Venta, Long> {

    Optional<Venta> findByClaveIdempotencia(UUID clave);

    Page<Venta> findAllByOrderByIdDesc(Pageable pagina);
}
