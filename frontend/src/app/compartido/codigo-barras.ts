import { Component, computed, input } from '@angular/core';

// Code 39: 9 elementos por carácter (barra, espacio, barra…); w = ancho, n = angosto.
const C39: Record<string, string> = {
  '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn', '4': 'nnnwwnnnw',
  '5': 'wnnwwnnnn', '6': 'nnwwwnnnn', '7': 'nnnwnnwnw', '8': 'wnnwnnwnn', '9': 'nnwwnnwnn',
  A: 'wnnnnwnnw', B: 'nnwnnwnnw', C: 'wnwnnwnnn', D: 'nnnnwwnnw', E: 'wnnnwwnnn',
  F: 'nnwnwwnnn', G: 'nnnnnwwnw', H: 'wnnnnwwnn', I: 'nnwnnwwnn', J: 'nnnnwwwnn',
  K: 'wnnnnnnww', L: 'nnwnnnnww', M: 'wnwnnnnwn', N: 'nnnnwnnww', O: 'wnnnwnnwn',
  P: 'nnwnwnnwn', Q: 'nnnnnnwww', R: 'wnnnnnwwn', S: 'nnwnnnwwn', T: 'nnnnwnwwn',
  U: 'wwnnnnnnw', V: 'nwwnnnnnw', W: 'wwwnnnnnn', X: 'nwnnwnnnw', Y: 'wwnnwnnnn',
  Z: 'nwwnwnnnn', '-': 'nwnnnnwnw', '*': 'nwnnwnwnn',
};

@Component({
  selector: 'app-codigo-barras',
  template: `
    <svg
      [attr.viewBox]="'-10 0 ' + (dibujo().ancho + 20) + ' 60'"
      preserveAspectRatio="none"
      role="img"
      [attr.aria-label]="'Código de barras ' + codigo()"
    >
      @for (b of dibujo().barras; track b.x) {
        <rect [attr.x]="b.x" y="0" [attr.width]="b.ancho" height="60" />
      }
    </svg>
  `,
  styles: `
    :host { display: block; }
    svg { display: block; width: 100%; height: 64px; fill: #000; }
  `,
})
export class CodigoBarras {
  readonly codigo = input.required<string>();

  protected readonly dibujo = computed(() => {
    const texto = `*${this.codigo().toUpperCase().replace(/[^0-9A-Z-]/g, '')}*`;
    const barras: { x: number; ancho: number }[] = [];
    let x = 0;
    for (const letra of texto) {
      [...C39[letra]].forEach((tipo, i) => {
        const ancho = tipo === 'w' ? 3 : 1;
        if (i % 2 === 0) barras.push({ x, ancho });
        x += ancho;
      });
      x += 1;
    }
    return { barras, ancho: x };
  });
}
