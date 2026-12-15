import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { mensajeError } from '../core/http';
import { Sesion } from '../core/sesion';
import { Icono } from '../compartido/icono';

@Component({
  selector: 'app-login',
  imports: [FormsModule, Icono],
  template: `
    <main class="entrada">
      <section class="marca">
        <div class="burbujas" aria-hidden="true">
          @for (b of burbujas; track b.icono) {
            <span [style.--x]="b.x" [style.--y]="b.y" [style.--s]="b.s" [style.--d]="b.d"><app-icono [nombre]="b.icono" /></span>
          }
        </div>
        <div class="logo"><app-icono /> RENATA</div>
        <div class="texto">
          <h1>Cada regalo,<br />en su lugar.</h1>
          <p>Ventas, inventario y corte del día de tu tienda de regalos, en un solo lugar.</p>
          <ul>
            <li><app-icono nombre="escaner" /> Cobro con lector de código de barras</li>
            <li><app-icono nombre="mercancia" /> Existencias siempre al día</li>
            <li><app-icono nombre="ventas" /> Tickets y corte de caja</li>
          </ul>
        </div>
      </section>
      <form (ngSubmit)="entrar()">
        <div class="tarjeta">
          <h2>Bienvenido</h2>
          <p class="note sin-margen">Inicia sesión para abrir la caja.</p>
          <label>Usuario
            <input name="usuario" [(ngModel)]="usuario" required autocomplete="username" autocapitalize="none" autofocus />
          </label>
          <label>Contraseña
            <input name="password" type="password" [(ngModel)]="password" required autocomplete="current-password" />
          </label>
          @if (error()) {
            <p class="error" role="alert">{{ error() }}</p>
          }
          <button class="pri" [disabled]="ocupado() || !usuario() || !password()">
            {{ ocupado() ? 'Entrando…' : 'Entrar' }}
          </button>
        </div>
      </form>
    </main>
  `,
  styles: `
    .entrada { min-height: 100dvh; display: grid; grid-template-columns: 1.15fr 1fr; }
    .marca {
      position: relative; overflow: hidden; color: #fff; display: flex; flex-direction: column; justify-content: space-between;
      padding: clamp(24px, 5vw, 72px); gap: 48px;
      background:
        radial-gradient(ellipse at 15% 110%, rgb(255 143 171 / 0.55), transparent 55%),
        radial-gradient(ellipse at 100% 0%, rgb(217 46 94 / 0.6), transparent 50%),
        linear-gradient(160deg, #a1234b, #6b1230 60%, #4a0c21);
    }
    .logo { position: relative; display: flex; align-items: center; gap: 12px; font: 400 30px/1 var(--serif); letter-spacing: 0.08em; }
    .logo app-icono { width: 34px; height: 34px; padding: 8px; box-sizing: content-box; background: rgb(255 255 255 / 0.16); border-radius: 14px; }
    .texto { position: relative; max-width: 520px; }
    h1 { font: 400 clamp(44px, 5.6vw, 84px)/1 var(--serif); margin: 0; }
    .texto p { margin: 18px 0 26px; font-size: 18px; opacity: 0.88; }
    ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; }
    li { display: flex; align-items: center; gap: 12px; font-weight: 600; }
    li app-icono { width: 22px; height: 22px; padding: 8px; box-sizing: content-box; border-radius: 12px; background: rgb(255 255 255 / 0.14); }
    .burbujas span {
      position: absolute; left: var(--x); top: var(--y); width: var(--s); aspect-ratio: 1; display: grid; place-items: center;
      border-radius: 30%; background: rgb(255 255 255 / 0.09); border: 1px solid rgb(255 255 255 / 0.14);
      color: rgb(255 255 255 / 0.55); rotate: var(--d); animation: flotar 7s ease-in-out infinite alternate;
    }
    .burbujas span:nth-child(even) { animation-duration: 9s; animation-direction: alternate-reverse; }
    .burbujas app-icono { width: 48%; height: 48%; }
    @keyframes flotar { to { translate: 0 -14px; } }
    @media (prefers-reduced-motion: reduce) { .burbujas span { animation: none; } }
    form { display: grid; place-items: center; padding: 32px 24px; }
    .tarjeta {
      width: min(400px, 100%); display: grid; gap: 16px; background: var(--card); border: 1px solid var(--line);
      border-radius: 24px; padding: 36px 32px; box-shadow: var(--sombra-alta);
    }
    h2 { font: 400 34px/1.1 var(--serif); margin: 0; }
    button { min-height: 52px; margin-top: 6px; }
    @media (max-width: 860px) {
      .entrada { grid-template-columns: 1fr; grid-template-rows: auto 1fr; }
      .marca { padding: 28px 24px 36px; gap: 28px; }
      .texto p, ul, .burbujas { display: none; }
      h1 { font-size: 40px; }
      form { place-items: start center; }
      .tarjeta { margin-top: -20px; padding: 28px 22px; }
    }
  `,
})
export class Login {
  private readonly sesion = inject(Sesion);
  private readonly router = inject(Router);
  protected readonly usuario = signal('');
  protected readonly password = signal('');
  protected readonly error = signal('');
  protected readonly ocupado = signal(false);
  protected readonly burbujas = [
    { icono: 'PEL', x: '72%', y: '8%', s: '96px', d: '-8deg' },
    { icono: 'GLO', x: '86%', y: '34%', s: '68px', d: '10deg' },
    { icono: 'FLO', x: '62%', y: '30%', s: '58px', d: '6deg' },
    { icono: 'TAZ', x: '78%', y: '58%', s: '84px', d: '-6deg' },
    { icono: 'JOY', x: '90%', y: '80%', s: '56px', d: '12deg' },
    { icono: 'VEL', x: '66%', y: '82%', s: '64px', d: '-10deg' },
    { icono: 'DUL', x: '50%', y: '6%', s: '50px', d: '8deg' },
  ];

  protected async entrar(): Promise<void> {
    this.ocupado.set(true);
    this.error.set('');
    try {
      await this.sesion.entrar(this.usuario(), this.password());
      await this.router.navigateByUrl('/venta');
    } catch (e) {
      this.error.set(mensajeError(e));
    } finally {
      this.ocupado.set(false);
    }
  }
}
