import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Usuario } from './modelos';

interface DatosSesion {
  token: string;
  usuario: Usuario;
}

const CLAVE = 'renata.sesion';

@Injectable({ providedIn: 'root' })
export class Sesion {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly datos = signal<DatosSesion | null>(leer());

  readonly usuario = computed(() => this.datos()?.usuario ?? null);
  readonly token = computed(() => this.datos()?.token ?? null);
  readonly esAdmin = computed(() => this.usuario()?.rol === 'ADMIN');

  async entrar(usuario: string, password: string): Promise<void> {
    const s = await firstValueFrom(
      this.http.post<DatosSesion>('/api/auth/login', { usuario, password }),
    );
    sessionStorage.setItem(CLAVE, JSON.stringify(s));
    this.datos.set(s);
  }

  salir(): void {
    sessionStorage.removeItem(CLAVE);
    // Recarga completa: la siguiente persona no hereda el carrito ni el catálogo en memoria.
    void this.router.navigateByUrl('/login').then(() => location.reload());
  }
}

function leer(): DatosSesion | null {
  try {
    return JSON.parse(sessionStorage.getItem(CLAVE) ?? 'null');
  } catch {
    return null;
  }
}
