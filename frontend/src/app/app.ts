import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Avisos } from './core/avisos';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `
    <router-outlet />
    <!-- popover: se muestra por encima de los <dialog> modales. -->
    <div class="aviso" popover="manual" role="status" #aviso>{{ avisos.texto() }}</div>
  `,
})
export class App {
  protected readonly avisos = inject(Avisos);
}
