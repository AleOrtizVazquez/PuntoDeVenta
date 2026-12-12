import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Sesion } from '../core/sesion';

@Component({
  selector: 'app-marco',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  host: { '(document:keydown.f2)': '$event.preventDefault(); irAVenta()' },
  template: `
    <aside>
      <a class="logo" routerLink="/venta">RENATA</a>
      <nav>
        @for (e of enlaces(); track e.ruta) {
          <a [routerLink]="e.ruta" routerLinkActive="activo" ariaCurrentWhenActive="page">{{ e.texto }}</a>
        }
      </nav>
      <div class="quien">
        <span><b>{{ sesion.usuario()?.nombre }}</b>{{ sesion.esAdmin() ? 'Administración' : 'Caja' }}</span>
        <button type="button" (click)="sesion.salir()">Salir</button>
      </div>
    </aside>
    <main><router-outlet /></main>
  `,
  styles: `
    :host { display: grid; grid-template-columns: 212px minmax(0, 1fr); min-height: 100dvh; }
    aside { background: var(--brand); color: #fff; padding: 24px 14px 18px; display: flex; flex-direction: column; gap: 28px; position: sticky; top: 0; height: 100dvh; }
    a { color: inherit; text-decoration: none; }
    .logo { font: 400 34px/1 var(--serif); letter-spacing: 0.06em; padding-inline: 12px; }
    nav { display: grid; gap: 4px; }
    nav a { padding: 11px 12px; border-radius: 10px; font-weight: 600; }
    nav a:hover { background: rgb(255 255 255 / 0.1); }
    nav a.activo { background: #fff; color: var(--brand); }
    a:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
    .quien { margin-top: auto; display: grid; gap: 10px; padding-inline: 12px; font-size: 14px; }
    .quien b { display: block; font-size: 15px; overflow-wrap: anywhere; }
    .quien button { background: transparent; color: #fff; border: 1px solid rgb(255 255 255 / 0.4); }
    main { padding: 24px clamp(16px, 2.4vw, 36px) 48px; max-width: 1480px; width: 100%; }
    @media (max-width: 1020px) {
      :host { display: block; }
      aside { position: static; height: auto; flex-flow: row wrap; align-items: center; gap: 10px 16px; padding: 12px 16px; }
      .logo { font-size: 28px; padding: 0; }
      nav { display: flex; order: 3; width: 100%; overflow-x: auto; }
      nav a { padding: 9px 12px; white-space: nowrap; }
      .quien { margin: 0 0 0 auto; display: flex; align-items: center; padding: 0; }
      .quien button { min-height: 38px; }
      main { padding-top: 16px; }
    }
  `,
})
export class Marco {
  protected readonly sesion = inject(Sesion);
  private readonly router = inject(Router);
  protected readonly enlaces = computed(() => [
    { ruta: '/venta', texto: 'Vender' },
    { ruta: '/ventas', texto: 'Ventas del día' },
    ...(this.sesion.esAdmin()
      ? [{ ruta: '/mercancia', texto: 'Mercancía' }, { ruta: '/usuarios', texto: 'Usuarios' }]
      : []),
  ]);

  protected async irAVenta(): Promise<void> {
    await this.router.navigateByUrl('/venta');
    document.getElementById('buscar')?.focus();
  }
}
