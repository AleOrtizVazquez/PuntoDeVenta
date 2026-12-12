package com.renata.pos.inventario;

import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface MovimientoRepository extends JpaRepository<Movimiento, Long> {

    @Query("""
            select new com.renata.pos.inventario.MovimientoDto(
                m.id, m.tipo, m.cantidad, m.existencia, m.ventaId, u.nombre, m.fecha)
            from Movimiento m left join Usuario u on u.id = m.usuarioId
            where m.productoId = :productoId order by m.id desc""")
    List<MovimientoDto> ultimos(Long productoId, Limit limite);
}
