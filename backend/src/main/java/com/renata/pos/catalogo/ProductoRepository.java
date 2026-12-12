package com.renata.pos.catalogo;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface ProductoRepository extends JpaRepository<Producto, Long> {

    List<Producto> findByActivoTrueOrderBySku();

    Optional<Producto> findByIdAndActivoTrue(Long id);

    boolean existsBySkuAndActivoTrue(String sku);

    @Query("select p.sku from Producto p where p.sku like concat(:categoria, '-%')")
    List<String> skusDeCategoria(String categoria);

    /** Bloquea las filas siempre en el mismo orden para que dos cajas no se bloqueen entre sí. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Producto p where p.id in :ids and p.activo = true order by p.id")
    List<Producto> bloquear(Collection<Long> ids);
}
