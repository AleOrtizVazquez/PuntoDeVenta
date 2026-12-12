import { Component, input, output } from '@angular/core';
import { Dialogo } from './dialogo';

@Component({
  selector: 'app-confirmar',
  imports: [Dialogo],
  template: `
    <app-dialogo [titulo]="titulo()" [angosto]="true" (cerrar)="respuesta.emit(false)">
      <p class="sin-margen">{{ mensaje() }}</p>
      <div class="foot">
        <button type="button" class="ghost" (click)="respuesta.emit(false)">Cancelar</button>
        <button type="button" class="pri" (click)="respuesta.emit(true)">{{ accion() }}</button>
      </div>
    </app-dialogo>
  `,
})
export class Confirmar {
  readonly titulo = input.required<string>();
  readonly mensaje = input.required<string>();
  readonly accion = input.required<string>();
  readonly respuesta = output<boolean>();
}
