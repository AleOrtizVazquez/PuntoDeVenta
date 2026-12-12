package com.renata.pos.usuario;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UsuarioDto(Long id, String usuario, String nombre, Rol rol, boolean activo) {

    static UsuarioDto de(Usuario u) {
        return new UsuarioDto(u.getId(), u.getUsuario(), u.getNombre(), u.getRol(), u.isActivo());
    }

    public record Login(@NotBlank @Size(max = 40) String usuario, @NotBlank String password) {
    }

    public record Sesion(String token, UsuarioDto usuario) {
    }

    public record Crear(
            @NotBlank @Pattern(regexp = "[A-Za-z0-9._-]{3,40}", message = "usa de 3 a 40 letras, números, punto o guion")
            String usuario,
            @NotBlank @Size(max = 80) String nombre,
            @NotNull Rol rol,
            // BCrypt solo considera los primeros 72 bytes.
            @NotBlank @Size(min = 8, max = 72) String password) {
    }

    /** {@code password} nulo conserva la contraseña actual. */
    public record Actualizar(
            @NotBlank @Size(max = 80) String nombre,
            @NotNull Rol rol,
            boolean activo,
            @Size(min = 8, max = 72) String password) {
    }
}
