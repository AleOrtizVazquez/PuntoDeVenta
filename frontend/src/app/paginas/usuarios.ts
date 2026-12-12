import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { Dialogo } from '../compartido/dialogo';
import { Avisos } from '../core/avisos';
import { mensajeError } from '../core/http';
import { Rol, Usuario } from '../core/modelos';

@Component({
  selector: 'app-usuarios',
  imports: [ReactiveFormsModule, Dialogo],
  template: `
    <header class="titulo">
      <h1>Usuarios</h1>
      <button type="button" class="pri" (click)="abrir('nuevo')">Nuevo usuario</button>
    </header>
    <div class="tw">
      <table class="stack">
        <thead><tr><th>Nombre</th><th>Usuario</th><th>Puesto</th><th>Acceso</th><th></th></tr></thead>
        <tbody>
          @for (u of usuarios(); track u.id) {
            <tr>
              <td data-l="Nombre"><b>{{ u.nombre }}</b></td>
              <td class="sku" data-l="Usuario">{{ u.usuario }}</td>
              <td data-l="Puesto">{{ u.rol === 'ADMIN' ? 'Administración' : 'Caja' }}</td>
              <td data-l="Acceso" [class.low]="!u.activo">{{ u.activo ? 'Activo' : 'Suspendido' }}</td>
              <td class="num"><button type="button" class="ghost" (click)="abrir(u)">Editar</button></td>
            </tr>
          }
        </tbody>
      </table>
    </div>

    @if (editando(); as e) {
      <app-dialogo [titulo]="e === 'nuevo' ? 'Nuevo usuario' : 'Editar usuario'" [angosto]="true" (cerrar)="editando.set(null)">
        <form [formGroup]="form" (ngSubmit)="guardar()">
          <label>Nombre<input formControlName="nombre" maxlength="80" autocomplete="off" /></label>
          <label>Usuario para entrar<input formControlName="usuario" maxlength="40" autocomplete="off" autocapitalize="none" /></label>
          <label>Puesto
            <select formControlName="rol">
              <option value="CAJERO">Caja: vende y consulta ventas</option>
              <option value="ADMIN">Administración: acceso completo</option>
            </select>
          </label>
          <label>{{ e === 'nuevo' ? 'Contraseña (mínimo 8 caracteres)' : 'Contraseña nueva (vacía para no cambiarla)' }}
            <input type="password" formControlName="password" maxlength="72" autocomplete="new-password" />
          </label>
          @if (e !== 'nuevo') {
            <label class="check"><input type="checkbox" formControlName="activo" /> Puede entrar al sistema</label>
          }
          @if (error()) {
            <p class="error" role="alert">{{ error() }}</p>
          }
          <div class="foot">
            <button type="button" class="ghost" (click)="editando.set(null)">Cancelar</button>
            <button class="pri" [disabled]="ocupado()">Guardar</button>
          </div>
        </form>
      </app-dialogo>
    }
  `,
  styles: `
    form { display: grid; gap: 14px; }
    .check { display: flex; align-items: center; gap: 10px; color: var(--ink); min-height: 44px; }
    .check input { width: 20px; min-height: 20px; accent-color: var(--brand); }
  `,
})
export class UsuariosPagina {
  private readonly http = inject(HttpClient);
  private readonly avisos = inject(Avisos);
  protected readonly usuarios = signal<Usuario[]>([]);
  protected readonly editando = signal<Usuario | 'nuevo' | null>(null);
  protected readonly error = signal('');
  protected readonly ocupado = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    nombre: ['', [Validators.required, Validators.pattern(/\S/)]],
    usuario: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9._-]{3,40}$/)]],
    rol: 'CAJERO' as Rol,
    password: '',
    activo: true,
  });

  constructor() {
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.error.set(''));
    void this.cargar();
  }

  protected abrir(u: Usuario | 'nuevo'): void {
    const { usuario, password } = this.form.controls;
    this.form.reset(u === 'nuevo' ? {} : { nombre: u.nombre, usuario: u.usuario, rol: u.rol, activo: u.activo });
    if (u === 'nuevo') {
      usuario.enable();
      password.setValidators([Validators.required, Validators.minLength(8)]);
    } else {
      usuario.disable();
      password.setValidators(Validators.minLength(8));
    }
    password.updateValueAndValidity();
    this.error.set('');
    this.editando.set(u);
  }

  protected async guardar(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Revisa los campos marcados. El usuario lleva letras, números, punto o guion.');
      return;
    }
    const e = this.editando()!;
    const { nombre, usuario, rol, password, activo } = this.form.getRawValue();
    this.ocupado.set(true);
    try {
      await firstValueFrom(
        e === 'nuevo'
          ? this.http.post('/api/usuarios', { nombre, usuario, rol, password })
          : this.http.put(`/api/usuarios/${e.id}`, { nombre, rol, activo, password: password || null }),
      );
      this.editando.set(null);
      this.avisos.mostrar('Usuario guardado');
      await this.cargar();
    } catch (err) {
      this.error.set(mensajeError(err));
    } finally {
      this.ocupado.set(false);
    }
  }

  private async cargar(): Promise<void> {
    try {
      this.usuarios.set(await firstValueFrom(this.http.get<Usuario[]>('/api/usuarios')));
    } catch (e) {
      this.avisos.mostrar(mensajeError(e));
    }
  }
}
