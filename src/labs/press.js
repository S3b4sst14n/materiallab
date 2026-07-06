import { $, dz_over, dz_leave, lighten, getDragId } from '../lib/dom.js';
import { MATERIALS } from '../data/materials.js';
import { spawnParticles } from '../lib/particles.js';
import { explain } from '../lib/explain.js';

/* ======================================================================
   LABORATORIO 2 — PRENSA HIDRÁULICA (motor físico con deformación SVG)
   ====================================================================== */
export function initPress(){
  const PRESS_RIG_W = 280, PRESS_RIG_H = 340;
  const PLATFORM_TOP = PRESS_RIG_H - 48 - 14;     // y donde descansa la base del material
  const PISTON_H = 34;
  const PISTON_START_TOP = 110;                    // posición de reposo del pistón
  const ARM_TOP = 55;                              // top del vástago (coincide con .press-arm en CSS)

  let pressState = {material:null, running:false, deformed:false};
  const SVG_NS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs){
    const el = document.createElementNS(SVG_NS, tag);
    for(const k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }

  function pressDrop(e){
    e.preventDefault();
    document.querySelectorAll('#pressDrop, #pressStage').forEach(z=>z.classList.remove('dragover'));
    if(pressState.running) return;
    const id = getDragId(e);
    const mat = MATERIALS.find(m=>m.id===id); if(!mat) return;
    loadMaterialOnPress(mat);
  }

  function loadMaterialOnPress(mat){
    pressState.material = mat; pressState.deformed = false;
    $('pressDrop').classList.add('filled');
    $('pressDrop').innerHTML = `<div class="drop-hint">${mat.name} sobre la plataforma</div>`;
    $('pressStartBtn').disabled = false;
    $('pressDigital').textContent = '0 kN';
    resetPistonVisual();
    drawPressMaterial(mat, baseDims(mat), 1);
    explain('Material listo', `${mat.name} está centrado sobre la plataforma. Presiona INICIAR COMPRESIÓN para comenzar.`);
  }

  /* dimensiones base del cuerpo del material (ancho/alto en px del viewBox 280x340) */
  function baseDims(mat){
    return { w: 84, h: 70 };
  }

  /* dibuja (o redibuja) el material como geometría SVG real, nunca oculto por el pistón */
  function drawPressMaterial(mat, dims, opacity, cracked){
    const layer = $('pressMaterialLayer');
    layer.innerHTML = '';
    const cx = PRESS_RIG_W/2;
    const w = dims.w, h = dims.h;
    const x = cx - w/2, y = PLATFORM_TOP - h;

    // sombra dinámica (más ancha cuanto más se ensancha el material)
    const shadow = svgEl('ellipse', {
      cx: cx, cy: PLATFORM_TOP+3, rx: w/2 + 6, ry: 6,
      fill: 'rgba(0,0,0,0.45)'
    });
    layer.appendChild(shadow);

    const g = svgEl('g', {opacity: opacity});
    // cuerpo del material con esquinas redondeadas (deformación geométrica real, no escalado CSS)
    const rx = Math.min(14, w*0.18);
    const body = svgEl('rect', {
      x, y, width:w, height:h, rx, ry:rx,
      fill: `url(#pgrad-${mat.id})`, stroke:'rgba(255,255,255,0.18)', 'stroke-width':1.4
    });
    // gradiente único por material
    let defs = layer.querySelector('defs');
    if(!defs){ defs = svgEl('defs', {}); layer.insertBefore(defs, layer.firstChild); }
    if(!defs.querySelector('#pgrad-'+mat.id)){
      const grad = svgEl('radialGradient', {id:'pgrad-'+mat.id, cx:'35%', cy:'25%', r:'80%'});
      grad.appendChild(svgEl('stop', {offset:'0%','stop-color':lighten(mat.color,22)}));
      grad.appendChild(svgEl('stop', {offset:'100%','stop-color':mat.color}));
      defs.appendChild(grad);
    }
    g.appendChild(body);

    // rostro (ojos + boca) reposicionado según el tamaño actual del cuerpo
    const eyeY = y + h*0.4, mouthY = y + h*0.68;
    [cx-10, cx+10].forEach(ex=>{
      g.appendChild(svgEl('circle', {cx:ex, cy:eyeY, r:3, fill:'#0a1322'}));
    });
    const mouthPath = (h < 30)
      ? `M ${cx-9} ${mouthY} Q ${cx} ${mouthY-5} ${cx+9} ${mouthY}`   // gesto de esfuerzo cuando está muy comprimido
      : `M ${cx-8} ${mouthY-2} Q ${cx} ${mouthY+4} ${cx+8} ${mouthY-2}`;
    g.appendChild(svgEl('path', {d:mouthPath, fill:'none', stroke:'#0a1322', 'stroke-width':2, 'stroke-linecap':'round'}));

    // grietas (solo materiales frágiles, aparecen progresivamente)
    if(cracked){
      const crackLines = [
        `M ${cx-w*0.28} ${y+h*0.15} L ${cx-w*0.05} ${y+h*0.5} L ${cx-w*0.22} ${y+h*0.9}`,
        `M ${cx+w*0.3} ${y+h*0.1} L ${cx+w*0.06} ${y+h*0.55} L ${cx+w*0.26} ${y+h*0.92}`,
        `M ${cx-w*0.05} ${y+h*0.5} L ${cx+w*0.06} ${y+h*0.55}`
      ];
      crackLines.forEach(d=>{
        g.appendChild(svgEl('path', {d, fill:'none', stroke:'#1a1d22', 'stroke-width':1.6, 'stroke-linecap':'round'}));
      });
    }
    layer.appendChild(g);
    return {x,y,w,h};
  }

  function shakePress(){
    const rig = $('pressRig');
    rig.classList.remove('shaking'); void rig.offsetWidth; rig.classList.add('shaking');
  }

  // Coloca el pistón y ESTIRA el vástago para que su base siempre toque el cabezal
  // (antes el tubo tenía largo fijo y se separaba al bajar el pistón).
  function setPiston(top){
    $('pressHead').style.top = top + 'px';
    $('pressArm').style.height = Math.max(10, top - ARM_TOP + 8) + 'px';
  }
  function resetPistonVisual(){
    setPiston(PISTON_START_TOP);
  }

  /* easing simple */
  function easeInOut(t){ return t<0.5 ? 2*t*t : 1-Math.pow(-2*t+2,2)/2; }

  function startPress(){
    if(pressState.running || !pressState.material) return;
    pressState.running = true; pressState.deformed = false;
    $('pressStartBtn').disabled = true;
    const mat = pressState.material;
    const base = baseDims(mat);

    // --- Parámetros físicos derivados de las propiedades del material ---
    const resistFactor = (mat.hardness*0.5 + (100-mat.brittleness)*0.3 + mat.meltRes*0.2)/100; // 0..~1, mayor = más rígido
    const isFracture = mat.brittleness >= 80; // cerámicos
    const heightReduction = isFracture ? 0.18 : Math.min(0.62, (1-resistFactor)*0.75 + 0.06); // fracción que se reduce
    const widthExpansion  = isFracture ? 0.04 : Math.min(0.45, (1-resistFactor)*0.5 + (mat.ductility/100)*0.15);
    const finalH = Math.max(base.h*(1-heightReduction), 14);
    const finalW = base.w*(1+widthExpansion);
    const fractureAtProgress = 0.55; // momento de la compresión en que la cerámica rompe

    const contactTop = (PLATFORM_TOP - base.h) - PISTON_H; // el pistón toca exactamente la cara superior del material
    const APPROACH_MS = 1100, COMPRESS_MS = 1300, HOLD_MS = 650, RETURN_MS = 1300;
    let contactTriggered = false, fractureTriggered = false;
    let kn = 0;
    const knInterval = setInterval(()=>{ if(pressState.running){ kn += 3+Math.random()*3; $('pressDigital').textContent = Math.round(kn)+' kN'; } }, 110);

    const t0 = performance.now();
    function approachFrame(now){
      const p = Math.min(1, (now-t0)/APPROACH_MS);
      const top = PISTON_START_TOP + (contactTop-PISTON_START_TOP)*easeInOut(p);
      setPiston(top);
      if(p>=1){
        contactTriggered = true; shakePress();
        explain('Contacto', `El pistón hace contacto con ${mat.name}. Comienza la compresión.`);
        requestAnimationFrame(compressFrame.bind(null, performance.now()));
      } else {
        requestAnimationFrame(approachFrame);
      }
    }
    function compressFrame(tStart, now){
      const p = Math.min(1, (now-tStart)/COMPRESS_MS);
      const e = easeInOut(p);

      if(isFracture && !fractureTriggered && p>=fractureAtProgress){
        fractureTriggered = true;
        fractureMaterial(mat, base, fractureAtProgress);
      }

      if(!isFracture || !fractureTriggered){
        const curH = base.h - (base.h-finalH)*e;
        const curW = base.w + (finalW-base.w)*e;
        drawPressMaterial(mat, {w:curW, h:curH}, 1, false);
        const pistonTop = (PLATFORM_TOP - curH) - PISTON_H;
        setPiston(pistonTop);
        if(p>0.15 && p<0.22) shakePress();
      } else {
        // tras la fractura, el pistón continúa un breve descenso simbólico sobre los fragmentos
        const pistonTop = contactTop + 10*e;
        setPiston(pistonTop);
      }

      if(p>=1){
        pressState.deformed = true;
        clearInterval(knInterval);
        finishCompression(mat, isFracture, finalH, finalW, base);
        setTimeout(()=>holdThenReturn(mat, isFracture), HOLD_MS);
      } else {
        requestAnimationFrame(compressFrame.bind(null, tStart));
      }
    }
    requestAnimationFrame(approachFrame);

    function holdThenReturn(mat, isFracture){
      const startTop = parseFloat($('pressHead').style.top);
      const t1 = performance.now();
      function returnFrame(now){
        const p = Math.min(1, (now-t1)/RETURN_MS);
        const top = startTop + (PISTON_START_TOP-startTop)*easeInOut(p);
        setPiston(top);
        if(p<1) requestAnimationFrame(returnFrame);
        else { pressState.running = false; }
      }
      requestAnimationFrame(returnFrame);
    }
  }

  function fractureMaterial(mat, base, atProgress){
    const curH = base.h*(1-0.06), curW = base.w*1.03;
    drawPressMaterial(mat, {w:curW, h:curH}, 1, true);
    shakePress();
    setTimeout(()=>{
      // el cuerpo se desvanece en fragmentos visibles, sin ocultarse tras la máquina (z-index superior)
      const layer = $('pressMaterialLayer');
      const g = layer.querySelector('g');
      if(g){ g.style.transition='opacity .35s'; g.style.opacity='0'; }
      const stageEl = $('pressStage');
      const sx = stageEl.clientWidth/2, sy = stageEl.clientHeight/2 + 40;
      spawnParticles(stageEl, {x: sx, y: sy, spread:90, color: mat.color, count:24, dy:()=>-(20+Math.random()*70)});
      explain('Rotura frágil', `${mat.name} se mantiene rígido hasta superar su límite y luego se fractura repentinamente en fragmentos: comportamiento típico de un material frágil.`);
    }, 160);
  }

  function finishCompression(mat, isFracture, finalH, finalW, base){
    if(isFracture) return; // la explicación de fractura ya se mostró
    const reduction = 1-(finalH/base.h);
    if(reduction<0.15){
      explain('Apenas se comprime', `${mat.name} conserva casi toda su forma original: su alta resistencia mecánica absorbe la carga sin deformarse significativamente.`);
    } else if(reduction<0.35){
      explain('Compresión ligera', `${mat.name} se aplasta ligeramente y se ensancha un poco, mostrando un comportamiento dúctil moderado.`);
    } else {
      explain('Compresión elástica pronunciada', `${mat.name} se comprime bastante bajo la carga, evidenciando baja rigidez y alta deformabilidad.`);
    }
  }

  function resetPress(){
    pressState = {material:null, running:false, deformed:false};
    resetPistonVisual();
    $('pressMaterialLayer').innerHTML = '';
    $('pressDrop').classList.remove('filled'); $('pressDrop').innerHTML = '<div class="drop-hint">Arrastra un material a la plataforma</div>';
    $('pressStartBtn').disabled = true; $('pressDigital').textContent = '0 kN';
  }

  // --- Cableado de eventos ---
  const stage = $('pressStage'), drop = $('pressDrop');
  const startBtn = $('pressStartBtn'), resetBtn = $('pressResetBtn');
  stage.addEventListener('dragover', dz_over);
  stage.addEventListener('drop', pressDrop);
  stage.addEventListener('dragleave', dz_leave);
  drop.addEventListener('dragover', dz_over);
  drop.addEventListener('drop', pressDrop);
  drop.addEventListener('dragleave', dz_leave);
  startBtn.addEventListener('click', startPress);
  resetBtn.addEventListener('click', resetPress);

  return () => {
    stage.removeEventListener('dragover', dz_over);
    stage.removeEventListener('drop', pressDrop);
    stage.removeEventListener('dragleave', dz_leave);
    drop.removeEventListener('dragover', dz_over);
    drop.removeEventListener('drop', pressDrop);
    drop.removeEventListener('dragleave', dz_leave);
    startBtn.removeEventListener('click', startPress);
    resetBtn.removeEventListener('click', resetPress);
  };
}
