import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Sesion } from './sesion';

// Solo ordenan la navegación; los permisos los hace cumplir la API.
export const conSesion: CanActivateFn = () =>
  inject(Sesion).usuario() ? true : inject(Router).parseUrl('/login');

export const soloAdmin: CanActivateFn = () =>
  inject(Sesion).esAdmin() ? true : inject(Router).parseUrl('/venta');
