package com.renata.pos.catalogo;

import com.renata.pos.comun.NegocioException;
import com.renata.pos.inventario.Movimiento;
import com.renata.pos.inventario.MovimientoRepository;
import com.renata.pos.inventario.TipoMovimiento;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class ProductoService {

    private static final Pattern CONSECUTIVO = Pattern.compile("[A-Z]+-(\\d{1,9})");

    private final ProductoRepository productos;
    private final ProductoFotoRepository fotos;
    private final CategoriaRepository categorias;
    private final MovimientoRepository movimientos;

    @Transactional(readOnly = true)
    public List<Categoria> categorias() {
        return categorias.findAllByOrderByOrden();
    }

    @Transactional(readOnly = true)
    public List<ProductoDto> listar(boolean verCosto) {
        return productos.findByActivoTrueOrderBySku().stream().map(p -> ProductoDto.de(p, verCosto)).toList();
    }

    /** Considera también los dados de baja, para no reutilizar etiquetas ya impresas. */
    @Transactional(readOnly = true)
    public String siguienteSku(String categoria) {
        validarCategoria(categoria);
        int mayor = productos.skusDeCategoria(categoria).stream()
                .map(CONSECUTIVO::matcher)
                .filter(Matcher::matches)
                .mapToInt(m -> Integer.parseInt(m.group(1)))
                .max().orElse(0);
        return "%s-%03d".formatted(categoria, mayor + 1);
    }

    @Transactional
    public ProductoDto crear(ProductoDto.Guardar datos, long usuarioId) {
        String sku = datos.sku().toUpperCase(Locale.ROOT);
        if (productos.existsBySkuAndActivoTrue(sku)) {
            throw NegocioException.conflicto("Ese código ya existe");
        }
        Producto p = new Producto();
        p.setSku(sku);
        copiar(datos, p);
        productos.save(p);
        if (p.getExistencia() > 0) {
            movimientos.save(new Movimiento(
                    p.getId(), TipoMovimiento.ALTA, p.getExistencia(), p.getExistencia(), null, usuarioId));
        }
        return ProductoDto.de(p, true);
    }

    @Transactional
    public ProductoDto actualizar(long id, ProductoDto.Guardar datos, long usuarioId) {
        Producto p = buscar(id);
        if (!Objects.equals(datos.version(), p.getVersion())) {
            throw NegocioException.conflicto(
                    "Este producto cambió mientras lo editabas (por una venta u otra persona). Vuelve a abrirlo.");
        }
        int diferencia = datos.existencia() - p.getExistencia();
        copiar(datos, p);
        if (diferencia != 0) {
            movimientos.save(new Movimiento(
                    id, TipoMovimiento.AJUSTE, diferencia, p.getExistencia(), null, usuarioId));
        }
        productos.flush();
        return ProductoDto.de(p, true);
    }

    /** Baja lógica: las ventas anteriores siguen apuntando al producto. */
    @Transactional
    public void eliminar(long id) {
        Producto p = buscar(id);
        p.setActivo(false);
        p.setActualizadoEn(Instant.now());
    }

    @Transactional
    public ProductoDto guardarFoto(long id, byte[] contenido) {
        Producto p = buscar(id);
        fotos.save(new ProductoFoto(id, tipoImagen(contenido), contenido));
        p.setFotoVersion(p.getFotoVersion() + 1);
        productos.flush();
        return ProductoDto.de(p, true);
    }

    @Transactional(readOnly = true)
    public ProductoFoto foto(long id) {
        return fotos.findById(id).orElseThrow(() -> NegocioException.noEncontrado("El producto no tiene foto"));
    }

    private Producto buscar(long id) {
        return productos.findByIdAndActivoTrue(id)
                .orElseThrow(() -> NegocioException.noEncontrado("Producto no encontrado"));
    }

    private void copiar(ProductoDto.Guardar datos, Producto p) {
        validarCategoria(datos.categoria());
        p.setNombre(datos.nombre().trim());
        p.setCategoria(datos.categoria());
        p.setPrecio(datos.precio());
        p.setCosto(datos.costo());
        p.setExistencia(datos.existencia());
        p.setStockMinimo(datos.stockMinimo());
        p.setActualizadoEn(Instant.now());
    }

    private void validarCategoria(String codigo) {
        if (!categorias.existsById(codigo)) {
            throw NegocioException.invalido("La categoría no existe");
        }
    }

    /** Se decide por el contenido, no por lo que declare el navegador: evita guardar HTML o SVG con scripts. */
    private static String tipoImagen(byte[] b) {
        if (b.length > 3 && (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF) {
            return "image/jpeg";
        }
        if (b.length > 4 && (b[0] & 0xFF) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G') {
            return "image/png";
        }
        throw NegocioException.invalido("La foto debe ser JPG o PNG");
    }
}
