import { Component, computed, inject, input } from '@angular/core';
import { Catalogo } from '../core/catalogo';
import { Producto } from '../core/modelos';
import { Icono } from './icono';

@Component({
  selector: 'app-miniatura',
  imports: [Icono],
  template: `
    @if (producto().foto; as foto) {
      <img [src]="foto" alt="" loading="lazy" />
    } @else {
      <span class="ilus" [style.--c]="categoria().color">
        <app-icono [nombre]="producto().categoria" />
      </span>
    }
  `,
  styles: `
    :host { display: block; overflow: hidden; container-type: inline-size; }
    img, .ilus { width: 100%; height: 100%; }
    img { object-fit: cover; display: block; }
    .ilus {
      display: grid; place-items: center; color: #fff; position: relative;
      background:
        radial-gradient(circle at 18% 22%, rgb(255 255 255 / 0.28) 0 7%, transparent 7.5%),
        radial-gradient(circle at 86% 80%, rgb(255 255 255 / 0.16) 0 13%, transparent 13.5%),
        radial-gradient(circle at 80% 14%, rgb(255 255 255 / 0.18) 0 3%, transparent 3.5%),
        linear-gradient(135deg, color-mix(in srgb, var(--c) 72%, #fff), var(--c) 55%, color-mix(in srgb, var(--c) 78%, #000));
    }
    app-icono { width: min(46%, 64px); height: auto; aspect-ratio: 1; filter: drop-shadow(0 2px 4px rgb(0 0 0 / 0.18)); }
  `,
})
export class Miniatura {
  readonly producto = input.required<Producto>();
  private readonly catalogo = inject(Catalogo);
  protected readonly categoria = computed(() => this.catalogo.categoria(this.producto().categoria));
}
