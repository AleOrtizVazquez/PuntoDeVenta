import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class Avisos {
  readonly texto = signal('');
  private reloj?: ReturnType<typeof setTimeout>;

  mostrar(texto: string): void {
    this.texto.set(texto);
    const el = document.querySelector<HTMLElement>('.aviso');
    // Reabrirlo lo coloca encima de cualquier diálogo abierto después.
    el?.hidePopover?.();
    el?.showPopover?.();
    clearTimeout(this.reloj);
    this.reloj = setTimeout(() => el?.hidePopover?.(), Math.max(2200, texto.length * 60));
  }
}
