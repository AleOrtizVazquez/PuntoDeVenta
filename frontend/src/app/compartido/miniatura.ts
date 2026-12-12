import { Component, computed, inject, input } from '@angular/core';
import { Catalogo } from '../core/catalogo';
import { Producto } from '../core/modelos';

@Component({
  selector: 'app-miniatura',
  template: `
    @if (producto().foto; as foto) {
      <img [src]="foto" alt="" loading="lazy" />
    } @else {
      <span [style.background]="categoria().color">{{ categoria().nombre[0] }}</span>
    }
  `,
  styles: `
    :host { display: block; overflow: hidden; }
    img, span { width: 100%; height: 100%; }
    img { object-fit: cover; display: block; }
    span { display: grid; place-items: center; color: #fff; font-family: var(--serif); font-size: 1.6em; }
  `,
})
export class Miniatura {
  readonly producto = input.required<Producto>();
  private readonly catalogo = inject(Catalogo);
  protected readonly categoria = computed(() => this.catalogo.categoria(this.producto().categoria));
}
