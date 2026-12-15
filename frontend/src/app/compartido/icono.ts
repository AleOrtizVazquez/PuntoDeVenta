import { Component, input } from '@angular/core';

/** Íconos de línea propios. Las categorías usan su código (PEL, TAZ…); lo desconocido muestra un regalo. */
@Component({
  selector: 'app-icono',
  host: { 'aria-hidden': 'true' },
  template: `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
      @switch (nombre()) {
        @case ('PEL') {
          <svg:circle cx="6" cy="6.5" r="2.6" />
          <svg:circle cx="18" cy="6.5" r="2.6" />
          <svg:circle cx="12" cy="13.5" r="7.5" />
          <svg:circle cx="9.3" cy="12" r=".8" fill="currentColor" />
          <svg:circle cx="14.7" cy="12" r=".8" fill="currentColor" />
          <svg:ellipse cx="12" cy="16" rx="2.6" ry="2" />
          <svg:path d="M12 15.3v.9" />
        }
        @case ('TAZ') {
          <svg:path d="M4 9h12v7a4.5 4.5 0 0 1-4.5 4.5h-3A4.5 4.5 0 0 1 4 16z" />
          <svg:path d="M16 11h1.5a2.6 2.6 0 0 1 0 5.2H16" />
          <svg:path d="M8 2.8c-.7 1 .7 2 0 3.4M12 2.8c-.7 1 .7 2 0 3.4" />
          <svg:path d="M10 13.2c-.9-.9-.3-2.2.8-2 .5 0 .9.5 1.2.9.3-.4.7-.9 1.2-.9 1.1-.2 1.7 1.1.8 2L12 15.2z" fill="currentColor" stroke-width="1" />
        }
        @case ('GLO') {
          <svg:path d="M12 16.2c-3.6 0-6.2-3.4-6.2-7.2a6.2 6.2 0 0 1 12.4 0c0 3.8-2.6 7.2-6.2 7.2z" />
          <svg:path d="m10.8 16.2-.6 1.4h3.6l-.6-1.4" />
          <svg:path d="M12 17.6c0 1.6-1.8 2.2-.8 4.2" />
          <svg:path d="M9.2 7.2a3 3 0 0 1 2-2" />
        }
        @case ('FLO') {
          <svg:circle cx="12" cy="4.6" r="2.3" />
          <svg:circle cx="15.4" cy="7.6" r="2.3" />
          <svg:circle cx="12" cy="10.6" r="2.3" />
          <svg:circle cx="8.6" cy="7.6" r="2.3" />
          <svg:circle cx="12" cy="7.6" r="1.2" fill="currentColor" />
          <svg:path d="M12 12.9V21.5" />
          <svg:path d="M12 18c-3 0-4.6-2-5.1-4 3 0 4.6 2 5.1 4zM12 16.4c2.4 0 3.8-1.6 4.2-3.3-2.4 0-3.8 1.6-4.2 3.3z" />
        }
        @case ('JOY') {
          <svg:path d="M6.5 3.5h11L21.5 9 12 20.5 2.5 9z" />
          <svg:path d="M2.5 9h19M12 20.5 8.5 9l3.5-5.5L15.5 9z" />
        }
        @case ('TAR') {
          <svg:rect x="2.8" y="5" width="18.4" height="14" rx="2" />
          <svg:path d="m3 6.5 9 6.5 9-6.5" />
          <svg:path d="M15.2 15.8c-.7-.7-.2-1.8.7-1.6.4 0 .7.4.9.7.2-.3.5-.7.9-.7.9-.2 1.4.9.7 1.6L16.8 17.4z" fill="currentColor" stroke-width="1" />
        }
        @case ('VEL') {
          <svg:rect x="7.5" y="10.5" width="9" height="11" rx="1.5" />
          <svg:path d="M12 10.5V8.4" />
          <svg:path d="M12 2.4c1.6 1.6 2.2 2.8 2.2 3.8a2.2 2.2 0 0 1-4.4 0c0-1 .6-2.2 2.2-3.8z" />
          <svg:path d="M7.5 14.5c1.5.8 3 .8 4.5 0s3-.8 4.5 0" />
        }
        @case ('DUL') {
          <svg:circle cx="12" cy="12" r="4.6" />
          <svg:path d="M8.7 8.7 7 7 3.4 7.6l1 3.4 3.1-.6M15.3 15.3 17 17l3.6-.6-1-3.4-3.1.6" />
          <svg:path d="M10 10.5c1.2-.6 2.8-.6 4 1.5" />
        }
        @case ('DEC') {
          <svg:path d="m12 2.8 2.8 5.7 6.3.9-4.6 4.4 1.1 6.2L12 17.1 6.4 20l1.1-6.2-4.6-4.4 6.3-.9z" />
        }
        @case ('venta') {
          <svg:circle cx="9" cy="20" r="1.4" />
          <svg:circle cx="18" cy="20" r="1.4" />
          <svg:path d="M2.5 3.5h2.7l2.4 12h11.5l2-8.6H6" />
        }
        @case ('ventas') {
          <svg:path d="M5 3h14v18l-2.4-1.6-2.3 1.6-2.3-1.6-2.3 1.6-2.4-1.6L5 21z" />
          <svg:path d="M9 8h6M9 12h6M9 16h3.5" />
        }
        @case ('mercancia') {
          <svg:path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z" />
          <svg:path d="m3 7.5 9 4.5 9-4.5M12 12v9M7.5 5.2l9 4.6" />
        }
        @case ('usuarios') {
          <svg:circle cx="9" cy="8" r="3.6" />
          <svg:path d="M2.5 20.5c0-3.7 2.9-6.3 6.5-6.3s6.5 2.6 6.5 6.3" />
          <svg:path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.4 14.5c1.9.8 3.1 3 3.1 6" />
        }
        @case ('salir') {
          <svg:path d="M14.5 4H18a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3.5M10 16.5 14.5 12 10 7.5M14.5 12H3.5" />
        }
        @case ('buscar') {
          <svg:circle cx="10.8" cy="10.8" r="6.8" />
          <svg:path d="m20.5 20.5-4.8-4.8" />
        }
        @case ('escaner') {
          <svg:path d="M3 8V5.5A2.5 2.5 0 0 1 5.5 3H8M16 3h2.5A2.5 2.5 0 0 1 21 5.5V8M21 16v2.5a2.5 2.5 0 0 1-2.5 2.5H16M8 21H5.5A2.5 2.5 0 0 1 3 18.5V16" />
          <svg:path d="M7 8v8M10 8v8M13 8v8M17 8v8" />
        }
        @default {
          <svg:rect x="3" y="8" width="18" height="4.2" rx="1" />
          <svg:path d="M12 8v13.5M19.2 12.2v7.3a2 2 0 0 1-2 2H6.8a2 2 0 0 1-2-2v-7.3" />
          <svg:path d="M7.6 8a2.5 2.5 0 0 1 0-5C10.4 3 12 8 12 8s1.6-5 4.4-5a2.5 2.5 0 0 1 0 5" />
        }
      }
    </svg>
  `,
  styles: `
    :host { display: inline-grid; place-items: center; width: 1.25em; height: 1.25em; flex: none; }
    svg { width: 100%; height: 100%; display: block; }
  `,
})
export class Icono {
  readonly nombre = input<string>('');
}
