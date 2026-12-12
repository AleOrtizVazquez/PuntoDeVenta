package com.renata.pos.comun;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import java.util.stream.Collectors;

/** Todas las respuestas de error usan el formato estándar RFC 9457 (ProblemDetail). */
@RestControllerAdvice
class ManejadorErrores extends ResponseEntityExceptionHandler {

    @ExceptionHandler(NegocioException.class)
    ProblemDetail negocio(NegocioException e) {
        return ProblemDetail.forStatusAndDetail(e.getEstado(), e.getMessage());
    }

    @ExceptionHandler(OptimisticLockingFailureException.class)
    ProblemDetail concurrencia(OptimisticLockingFailureException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT,
                "Otra persona modificó este registro. Vuelve a abrirlo e intenta de nuevo.");
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    ProblemDetail integridad(DataIntegrityViolationException e) {
        logger.warn("Violación de integridad", e);
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, "Ese registro ya existe o está en uso.");
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException e, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        String detalle = e.getBindingResult().getFieldErrors().stream()
                .map(f -> f.getField() + ": " + f.getDefaultMessage())
                .sorted()
                .collect(Collectors.joining(". "));
        return handleExceptionInternal(e, ProblemDetail.forStatusAndDetail(status, detalle), headers, status, request);
    }
}
