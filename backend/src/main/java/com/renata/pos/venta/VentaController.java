package com.renata.pos.venta;

import com.renata.pos.comun.Pagina;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ventas")
@RequiredArgsConstructor
class VentaController {

    private final VentaService servicio;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    VentaDto registrar(@Valid @RequestBody VentaDto.Registrar datos, @AuthenticationPrincipal Jwt jwt) {
        return servicio.registrar(datos, Long.parseLong(jwt.getSubject()));
    }

    @GetMapping
    Pagina<VentaDto> listar(@RequestParam(defaultValue = "0") @Min(0) int pagina,
                            @RequestParam(defaultValue = "25") @Min(1) @Max(100) int tamano) {
        return servicio.listar(pagina, tamano);
    }
}
