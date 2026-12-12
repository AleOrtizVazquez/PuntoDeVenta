/** Imprime solo el elemento indicado: lo copia fuera de la aplicación mientras dura la impresión. */
export function imprimir(elemento: HTMLElement): void {
  const hoja = document.createElement('div');
  hoja.className = 'impresion';
  hoja.append(elemento.cloneNode(true));
  document.body.append(hoja);
  addEventListener('afterprint', () => hoja.remove(), { once: true });
  print();
}
