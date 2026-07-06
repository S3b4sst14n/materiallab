import { $ } from './dom.js';

/* Muestra la burbuja flotante de observación (#floatExplain), auto-oculta a los 7s.
   Mantiene el mismo comportamiento imperativo que el archivo original. */
export function explain(title, text){
  $('floatExplainText').innerHTML = text;
  $('floatExplain').querySelector('.ttl').innerHTML = '<i class="fa-solid fa-lightbulb"></i> ' + title;
  $('floatExplain').classList.add('show');
  clearTimeout(window._expTimer);
  window._expTimer = setTimeout(() => $('floatExplain').classList.remove('show'), 7000);
}
