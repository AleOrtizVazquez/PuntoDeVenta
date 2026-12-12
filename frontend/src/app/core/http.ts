import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { Sesion } from './sesion';

export const sesionInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api/') || req.url === '/api/auth/login') return next(req);
  const sesion = inject(Sesion);
  const token = sesion.token();
  return next(token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req).pipe(
    catchError((e: HttpErrorResponse) => {
      if (e.status === 401 && sesion.token()) sesion.salir();
      return throwError(() => e);
    }),
  );
};

/** Sin respuesta del servidor no se sabe si la operación se completó. */
export const sinRespuesta = (e: unknown) =>
  e instanceof HttpErrorResponse && (e.status === 0 || e.status >= 502);

export function mensajeError(e: unknown): string {
  if (sinRespuesta(e)) return 'El servidor no responde. Si llevaba rato sin usarse, puede tardar en despertar: intenta de nuevo en unos minutos.';
  if (e instanceof HttpErrorResponse && e.status === 429) return 'Demasiados intentos. Espera un momento.';
  if (e instanceof HttpErrorResponse && e.status < 500 && e.error?.detail) return e.error.detail;
  return 'Algo salió mal. Intenta de nuevo.';
}
