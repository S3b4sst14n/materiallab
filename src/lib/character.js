import { lighten, DROP_SELECTOR } from './dom.js';

/* Genera un personaje-material (cara con ojos, boca, animación de respiración).
   Devuelve un nodo DOM arrastrable, tal como en el archivo original. */
export function makeCharacter(mat, size){
  size = size || 64;
  const wrap = document.createElement('div');
  wrap.className = 'matchar breathing';
  wrap.style.width = size + 'px'; wrap.style.height = size + 'px';
  wrap.style.background = `radial-gradient(circle at 35% 30%, ${lighten(mat.color,18)}, ${mat.color})`;
  wrap.draggable = true;
  wrap.dataset.matId = mat.id;
  wrap.innerHTML = `
    <div class="face">
      <div class="eyes"><div class="eye"></div><div class="eye"></div></div>
      <div class="mouth"></div>
    </div>
    <div class="matchar-label">${mat.name}</div>`;
  wrap.addEventListener('dragstart', e => { e.dataTransfer.setData('text/plain', mat.id); });

  /* --- Soporte táctil (móvil): el drag & drop nativo de HTML5 no funciona con
     eventos touch, así que arrastramos un clon con el dedo y, al soltar, se
     dispara un evento 'drop' sobre la zona bajo el punto de contacto. --- */
  let clone = null, curZone = null;
  const zoneUnder = t => { const el = document.elementFromPoint(t.clientX, t.clientY); return el && el.closest(DROP_SELECTOR); };
  wrap.addEventListener('touchstart', e => {
    if(!wrap.draggable) return;                 // los personajes "de exhibición" no se arrastran
    const t = e.touches[0];
    window.__touchDragId = mat.id;
    clone = wrap.cloneNode(true);
    clone.classList.remove('breathing');
    Object.assign(clone.style, {
      position:'fixed', left:(t.clientX - wrap.offsetWidth/2)+'px', top:(t.clientY - wrap.offsetHeight/2)+'px',
      width:wrap.offsetWidth+'px', height:wrap.offsetHeight+'px', margin:'0',
      pointerEvents:'none', zIndex:'9999', opacity:'0.9'
    });
    document.body.appendChild(clone);
  }, {passive:true});
  wrap.addEventListener('touchmove', e => {
    if(!clone) return;
    e.preventDefault();                          // evita el scroll mientras se arrastra
    const t = e.touches[0];
    clone.style.left = (t.clientX - wrap.offsetWidth/2)+'px';
    clone.style.top  = (t.clientY - wrap.offsetHeight/2)+'px';
    const zone = zoneUnder(t);
    if(zone !== curZone){
      if(curZone) curZone.classList.remove('dragover');
      curZone = zone;
      if(curZone) curZone.classList.add('dragover');
    }
  }, {passive:false});
  wrap.addEventListener('touchend', e => {
    if(!clone) return;
    const zone = zoneUnder(e.changedTouches[0]);
    if(curZone) curZone.classList.remove('dragover');
    clone.remove(); clone = null; curZone = null;
    if(zone) zone.dispatchEvent(new Event('drop', {bubbles:true, cancelable:true}));
    window.__touchDragId = '';
  }, {passive:true});

  return wrap;
}
