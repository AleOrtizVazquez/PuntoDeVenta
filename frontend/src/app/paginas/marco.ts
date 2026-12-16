import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Sesion } from '../core/sesion';
import { Icono } from '../compartido/icono';

@Component({
  selector: 'app-marco',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icono],
  host: { '(document:keydown.f2)': '$event.preventDefault(); irAVenta()' },
  template: `
    <aside>
      <a class="logo" routerLink="/venta"><app-icono /> RENATA</a>
      <nav>
        @for (e of enlaces(); track e.ruta) {
          <a [routerLink]="e.ruta" routerLinkActive="activo" ariaCurrentWhenActive="page">
            <app-icono [nombre]="e.icono" /><span class="largo">{{ e.texto }}</span><span class="corto">{{ e.corto }}</span>
          </a>
        }
      </nav>
      <div class="quien">
        <span class="avatar" aria-hidden="true">{{ inicial() }}</span>
        <span class="datos"><b>{{ sesion.usuario()?.nombre }}</b>{{ sesion.esAdmin() ? 'Administración' : 'Caja' }}</span>
        <button type="button" (click)="sesion.salir()" aria-label="Salir" title="Salir"><app-icono nombre="salir" /></button>
      </div>
    </aside>
    <main><router-outlet /></main>
  `,
  styles: `
    :host { display: grid; grid-template-columns: 232px minmax(0, 1fr); min-height: 100dvh; }
    aside {
      color: #fff; padding: 22px 14px 16px; display: flex; flex-direction: column; gap: 30px; position: sticky; top: 0; height: 100dvh;
      background:
        radial-gradient(ellipse at 0% 100%, rgb(255 143 171 / 0.28), transparent 60%),
        linear-gradient(180deg, #9a2148, #6b1230 70%, #4f0d24);
    }
    a { color: inherit; text-decoration: none; }
    .logo { display: flex; align-items: center; gap: 10px; font: 400 28px/1 var(--serif); letter-spacing: 0.08em; padding-inline: 8px; }
    .logo app-icono { width: 22px; height: 22px; padding: 8px; box-sizing: content-box; background: rgb(255 255 255 / 0.16); border-radius: 12px; }
    nav { display: grid; gap: 4px; }
    nav a { display: flex; align-items: center; gap: 12px; padding: 11px 12px; border-radius: 12px; font-weight: 600; color: rgb(255 255 255 / 0.82); transition: background 0.15s, color 0.15s; }
    nav a app-icono { width: 20px; height: 20px; }
    .corto { display: none; }
    nav a:hover { background: rgb(255 255 255 / 0.1); color: #fff; }
    nav a.activo { background: #fff; color: var(--brand); box-shadow: 0 6px 18px rgb(0 0 0 / 0.18); }
    a:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
    .quien { margin-top: auto; display: flex; align-items: center; gap: 10px; padding: 10px; font-size: 13px; background: rgb(255 255 255 / 0.08); border-radius: 14px; }
    .avatar { flex: none; width: 38px; height: 38px; border-radius: 50%; display: grid; place-items: center; background: #fff; color: var(--brand); font: 400 19px/1 var(--serif); }
    .datos { flex: 1; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; color: rgb(255 255 255 / 0.75); line-height: 1.3; }
    .quien b { display: block; font-size: 14px; color: #fff; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .quien button { flex: none; min-height: 38px; width: 38px; padding: 0; display: grid; place-items: center; background: transparent; color: #fff; border: 1px solid rgb(255 255 255 / 0.3); }
    .quien button:hover { background: rgb(255 255 255 / 0.14); }
    .quien button app-icono { width: 18px; height: 18px; }
    main { padding: 28px clamp(16px, 2.6vw, 40px) 48px; max-width: 1480px; width: 100%; }
    @media (max-width: 1020px) {
      :host { display: block; }
      aside { position: static; height: auto; flex-flow: row wrap; align-items: center; gap: 10px 16px; padding: 12px 16px; }
      .logo { font-size: 24px; padding: 0; }
      nav { display: flex; order: 3; width: 100%; overflow-x: auto; scrollbar-width: none; }
      nav a { flex: none; padding: 9px 12px; white-space: nowrap; }
      .quien { margin: 0 0 0 auto; padding: 6px; }
      main { padding-top: 18px; }
    }
    /* Celular: barra superior compacta y menú fijo abajo, como app. */
    @media (max-width: 760px) {
      aside { position: sticky; top: 0; z-index: 20; flex-wrap: nowrap; padding: 10px 14px; padding-top: max(10px, env(safe-area-inset-top)); }
      .logo { font-size: 22px; gap: 8px; }
      .logo app-icono { width: 18px; height: 18px; padding: 7px; border-radius: 10px; }
      .quien { gap: 8px; padding: 4px 4px 4px 4px; background: transparent; }
      .datos { display: none; }
      .avatar { width: 34px; height: 34px; font-size: 17px; }
      .quien button { min-height: 34px; width: 34px; }
      nav {
        position: fixed; inset: auto 0 0 0; z-index: 30; order: 0; width: auto; display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 0;
        padding: 6px 6px max(6px, env(safe-area-inset-bottom)); background: var(--card); border-top: 1px solid var(--line);
        box-shadow: 0 -6px 20px rgb(74 12 33 / 0.08); overflow: visible;
      }
      nav a { flex-direction: column; gap: 3px; padding: 7px 2px 5px; font-size: 11.5px; font-weight: 700; color: var(--mut); border-radius: 12px; text-align: center; }
      nav a app-icono { width: 23px; height: 23px; }
      nav a:hover { background: transparent; color: var(--brand2); }
      nav a.activo { background: var(--soft); color: var(--brand2); box-shadow: none; }
      a:focus-visible { outline-color: var(--acc); }
      .largo { display: none; }
      .corto { display: inline; }
      main { padding: 16px 14px calc(96px + env(safe-area-inset-bottom)); }
    }
  `,
})
export class Marco {
  protected readonly sesion = inject(Sesion);
  private readonly router = inject(Router);
  protected readonly enlaces = computed(() => [
    { ruta: '/venta', texto: 'Vender', corto: 'Vender', icono: 'venta' },
    { ruta: '/ventas', texto: 'Ventas del día', corto: 'Ventas', icono: 'ventas' },
    ...(this.sesion.esAdmin()
      ? [
          { ruta: '/mercancia', texto: 'Mercancía', corto: 'Mercancía', icono: 'mercancia' },
          { ruta: '/usuarios', texto: 'Usuarios', corto: 'Usuarios', icono: 'usuarios' },
        ]
      : []),
  ]);
  protected readonly inicial = computed(() => (this.sesion.usuario()?.nombre ?? '?').trim().charAt(0).toUpperCase());

  protected async irAVenta(): Promise<void> {
    await this.router.navigateByUrl('/venta');
    document.getElementById('buscar')?.focus();
  }
}
