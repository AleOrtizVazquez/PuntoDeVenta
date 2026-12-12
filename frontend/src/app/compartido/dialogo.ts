import { Component, ElementRef, afterNextRender, input, output, viewChild } from '@angular/core';

/** <dialog> nativo: foco atrapado, Escape y fondo bloqueado sin librerías. */
@Component({
  selector: 'app-dialogo',
  template: `
    <dialog #d [class.angosto]="angosto()" [attr.aria-label]="titulo()" (cancel)="$event.preventDefault(); cerrar.emit()">
      <header class="dh">
        <h2>{{ titulo() }}</h2>
        <button type="button" (click)="cerrar.emit()">Cerrar</button>
      </header>
      <div class="db"><ng-content /></div>
    </dialog>
  `,
})
export class Dialogo {
  readonly titulo = input.required<string>();
  readonly angosto = input(false);
  readonly cerrar = output<void>();
  private readonly d = viewChild.required<ElementRef<HTMLDialogElement>>('d');

  constructor() {
    afterNextRender(() => this.d().nativeElement.showModal());
  }
}
