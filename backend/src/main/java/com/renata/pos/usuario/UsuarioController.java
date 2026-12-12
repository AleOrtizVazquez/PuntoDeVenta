package com.renata.pos.usuario;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
class UsuarioController {

    private final UsuarioService servicio;

    @PostMapping("/api/auth/login")
    UsuarioDto.Sesion login(@Valid @RequestBody UsuarioDto.Login login) {
        return servicio.iniciarSesion(login);
    }

    @GetMapping("/api/usuarios")
    @PreAuthorize("hasRole('ADMIN')")
    List<UsuarioDto> listar() {
        return servicio.listar();
    }

    @PostMapping("/api/usuarios")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    UsuarioDto crear(@Valid @RequestBody UsuarioDto.Crear datos) {
        return servicio.crear(datos);
    }

    @PutMapping("/api/usuarios/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    UsuarioDto actualizar(@PathVariable long id, @Valid @RequestBody UsuarioDto.Actualizar datos,
                          @AuthenticationPrincipal Jwt jwt) {
        return servicio.actualizar(id, datos, Long.parseLong(jwt.getSubject()));
    }
}
