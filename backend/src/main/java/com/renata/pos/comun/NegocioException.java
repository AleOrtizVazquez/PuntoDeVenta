package com.renata.pos.comun;

import lombok.Getter;
import org.springframework.http.HttpStatus;

/** Regla de negocio incumplida; el mensaje se muestra tal cual en pantalla. */
@Getter
public class NegocioException extends RuntimeException {

    private final HttpStatus estado;

    private NegocioException(HttpStatus estado, String mensaje) {
        super(mensaje);
        this.estado = estado;
    }

    public static NegocioException invalido(String mensaje) {
        return new NegocioException(HttpStatus.BAD_REQUEST, mensaje);
    }

    public static NegocioException noEncontrado(String mensaje) {
        return new NegocioException(HttpStatus.NOT_FOUND, mensaje);
    }

    public static NegocioException conflicto(String mensaje) {
        return new NegocioException(HttpStatus.CONFLICT, mensaje);
    }

    public static NegocioException demasiadosIntentos(String mensaje) {
        return new NegocioException(HttpStatus.TOO_MANY_REQUESTS, mensaje);
    }

    public static NegocioException noAutorizado(String mensaje) {
        return new NegocioException(HttpStatus.UNAUTHORIZED, mensaje);
    }
}
