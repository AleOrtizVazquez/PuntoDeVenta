import { Routes } from '@angular/router';
import { conSesion, soloAdmin } from './core/guardias';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./paginas/login').then((m) => m.Login) },
  {
    path: '',
    canActivate: [conSesion],
    loadComponent: () => import('./paginas/marco').then((m) => m.Marco),
    children: [
      { path: 'venta', loadComponent: () => import('./paginas/venta').then((m) => m.VentaPagina) },
      { path: 'ventas', loadComponent: () => import('./paginas/ventas').then((m) => m.VentasPagina) },
      {
        path: 'mercancia',
        canActivate: [soloAdmin],
        loadComponent: () => import('./paginas/mercancia').then((m) => m.MercanciaPagina),
      },
      {
        path: 'usuarios',
        canActivate: [soloAdmin],
        loadComponent: () => import('./paginas/usuarios').then((m) => m.UsuariosPagina),
      },
      { path: '', pathMatch: 'full', redirectTo: 'venta' },
    ],
  },
  { path: '**', redirectTo: '' },
];
