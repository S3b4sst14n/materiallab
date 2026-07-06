/* Utilidades DOM compartidas (equivalentes a las globales del archivo original). */

export const $ = (id) => document.getElementById(id);

/* Resaltado de zonas de arrastre */
export function dz_over(e){ e.preventDefault(); e.currentTarget.classList.add('dragover'); }
export function dz_leave(e){ e.currentTarget.classList.remove('dragover'); }

/* Obtiene el id del material soltado: primero del arrastre nativo (escritorio) y,
   si no hay, del fallback táctil (móvil) guardado en window.__touchDragId. */
export function getDragId(e){
  try{ const d = e.dataTransfer && e.dataTransfer.getData('text/plain'); if(d) return d; }catch(_){}
  return window.__touchDragId || '';
}

/* Selectores de todas las zonas donde se puede soltar un material
   (incluye el área de cada máquina, no solo las zonas de carga). */
export const DROP_SELECTOR = '#thermalStage, #pressStage, #pressDrop, #hardDrop, #hardCanvas, #compareSlot, #corrStage, #corrDrop';

/* Aclara un color hex en `amt` unidades y devuelve un string rgb() */
export function lighten(hex, amt){
  const c = hex.replace('#','');
  const num = parseInt(c,16);
  let r=(num>>16)+amt, g=((num>>8)&0x00FF)+amt, b=(num&0x0000FF)+amt;
  r=Math.min(255,r); g=Math.min(255,g); b=Math.min(255,b);
  return `rgb(${r},${g},${b})`;
}
