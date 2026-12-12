package com.renata.pos.config;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

import java.time.Duration;
import java.time.ZoneId;

@Validated
@ConfigurationProperties("renata")
public record RenataProperties(@NotNull ZoneId zonaHoraria, @Valid @NotNull Jwt jwt, @NotNull Admin admin) {

    public record Jwt(
            @NotNull @Size(min = 32, message = "JWT_SECRET debe tener al menos 32 caracteres") String secreto,
            @NotNull Duration vigencia) {
    }

    public record Admin(String usuario, String password) {
    }
}
