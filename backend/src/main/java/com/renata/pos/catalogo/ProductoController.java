package com.renata.pos.catalogo;

import com.renata.pos.inventario.MovimientoDto;
import com.renata.pos.inventario.MovimientoRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Limit;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.Duration;
import java.util.List;

@RestController
@RequiredArgsConstructor
class ProductoController {

    private final ProductoService servicio;
    private final MovimientoRepository movimientos;

    @GetMapping("/api/categorias")
    List<Categoria> categorias() {
        return servicio.categorias();
    }

    @GetMapping("/api/productos")
    List<ProductoDto> listar(HttpServletRequest request) {
        return servicio.listar(request.isUserInRole("ADMIN"));
    }

    @GetMapping("/api/productos/siguiente-sku")
    @PreAuthorize("hasRole('ADMIN')")
    SiguienteSku siguienteSku(@RequestParam String categoria) {
        return new SiguienteSku(servicio.siguienteSku(categoria));
    }

    @PostMapping("/api/productos")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    ProductoDto crear(@Valid @RequestBody ProductoDto.Guardar datos, @AuthenticationPrincipal Jwt jwt) {
        return servicio.crear(datos, Long.parseLong(jwt.getSubject()));
    }

    @PutMapping("/api/productos/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    ProductoDto actualizar(@PathVariable long id, @Valid @RequestBody ProductoDto.Guardar datos,
                           @AuthenticationPrincipal Jwt jwt) {
        return servicio.actualizar(id, datos, Long.parseLong(jwt.getSubject()));
    }

    @DeleteMapping("/api/productos/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void eliminar(@PathVariable long id) {
        servicio.eliminar(id);
    }

    @PutMapping("/api/productos/{id}/foto")
    @PreAuthorize("hasRole('ADMIN')")
    ProductoDto guardarFoto(@PathVariable long id, @RequestParam MultipartFile foto) throws IOException {
        return servicio.guardarFoto(id, foto.getBytes());
    }

    @GetMapping("/api/productos/{id}/foto")
    ResponseEntity<byte[]> foto(@PathVariable long id) {
        ProductoFoto foto = servicio.foto(id);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(foto.getTipo()))
                .cacheControl(CacheControl.maxAge(Duration.ofDays(365)).immutable())
                .body(foto.getContenido());
    }

    @GetMapping("/api/productos/{id}/movimientos")
    @PreAuthorize("hasRole('ADMIN')")
    List<MovimientoDto> movimientos(@PathVariable long id) {
        return movimientos.ultimos(id, Limit.of(30));
    }

    record SiguienteSku(String sku) {
    }
}
