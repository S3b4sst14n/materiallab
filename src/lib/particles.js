/* Genera partículas efímeras animadas dentro de un contenedor (humo, chispas, fragmentos). */
export function spawnParticles(stageEl, opts){
  const n = opts.count || 14;
  for(let i=0;i<n;i++){
    const p = document.createElement('div');
    p.className = 'particle';
    const size = opts.size ? opts.size() : (3+Math.random()*5);
    p.style.width = size+'px'; p.style.height = size+'px';
    p.style.background = opts.color || '#fff';
    p.style.left = (opts.x + (Math.random()*opts.spread - opts.spread/2)) + 'px';
    p.style.top = (opts.y) + 'px';
    p.style.opacity = .9;
    stageEl.appendChild(p);
    const dx = (Math.random()-0.5)*(opts.dx||60);
    const dy = opts.dy ? opts.dy() : -(40+Math.random()*60);
    const dur = 700+Math.random()*600;
    p.animate([
      {transform:'translate(0,0)', opacity:.9},
      {transform:`translate(${dx}px, ${dy}px)`, opacity:0}
    ], {duration:dur, easing:'ease-out'});
    setTimeout(()=>p.remove(), dur+50);
  }
}
