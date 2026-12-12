import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { mensajeError } from '../core/http';
import { Sesion } from '../core/sesion';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  template: `
    <main class="entrada">
      <section class="marca">
        <h1>RENATA</h1>
        <p>Regalos · punto de venta</p>
      </section>
      <form (ngSubmit)="entrar()">
        <h2>Iniciar sesión</h2>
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
      </form>
    </main>
  `,
  styles: `
    .entrada { min-height: 100dvh; display: grid; grid-template-columns: 1.1fr 1fr; }
    .marca { background: var(--brand); color: #fff; display: flex; flex-direction: column; justify-content: flex-end; padding: clamp(24px, 6vw, 88px); }
    h1 { font: 400 clamp(64px, 10vw, 150px)/0.9 var(--serif); letter-spacing: 0.03em; margin: 0; }
    .marca p { margin: 16px 0 0; font-size: 18px; opacity: 0.85; }
    form { display: grid; gap: 16px; align-content: center; width: min(380px, 100% - 48px); margin: auto; padding-block: 32px; }
    h2 { font-size: 26px; margin: 0 0 8px; }
    button { min-height: 52px; }
    @media (max-width: 760px) {
      .entrada { grid-template-columns: 1fr; grid-template-rows: auto 1fr; }
      .marca { padding: 40px 24px 28px; }
      form { align-content: start; margin-top: 24px; }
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
