package com.renata.pos.usuario;

import com.renata.pos.comun.NegocioException;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

/**
 * Frena la adivinación de contraseñas. Cuenta por usuario y no por IP, porque detrás de varios proxies
 * la IP del visitante no es confiable. Vive en memoria: basta mientras haya una sola instancia.
 */
@Component
class LimiteIntentos {

    static final int MAXIMO = 10;
    private static final Duration VENTANA = Duration.ofMinutes(5);
    private static final int MAXIMO_USUARIOS = 10_000;

    private final Map<String, Intentos> fallidos = new HashMap<>();

    private record Intentos(int cantidad, Instant vence) {
    }

    /** Aparta un intento antes de revisar la contraseña, para que las peticiones simultáneas también cuenten. */
    synchronized void registrar(String usuario) {
        Instant ahora = Instant.now();
        Intentos previos = fallidos.get(usuario);
        if (previos == null || previos.vence().isBefore(ahora)) {
            if (fallidos.size() >= MAXIMO_USUARIOS) {
                fallidos.values().removeIf(i -> i.vence().isBefore(ahora));
            }
            if (fallidos.size() >= MAXIMO_USUARIOS) {
                throw demasiados();
            }
            previos = new Intentos(0, ahora.plus(VENTANA));
        }
        if (previos.cantidad() >= MAXIMO) {
            throw demasiados();
        }
        fallidos.put(usuario, new Intentos(previos.cantidad() + 1, previos.vence()));
    }

    synchronized void limpiar(String usuario) {
        fallidos.remove(usuario);
    }

    private static NegocioException demasiados() {
        return NegocioException.demasiadosIntentos("Demasiados intentos. Espera unos minutos.");
    }
}
