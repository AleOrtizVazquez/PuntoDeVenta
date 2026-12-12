package com.renata.pos.inventario;

import java.time.Instant;

public record MovimientoDto(Long id, TipoMovimiento tipo, int cantidad, int existencia, Long ventaId,
                            String usuario, Instant fecha) {
}
