import { $, dz_over, dz_leave, getDragId } from '../lib/dom.js';
import { MATERIALS, ENV_DATA } from '../data/materials.js';
import { makeCharacter } from '../lib/character.js';
import { spawnParticles } from '../lib/particles.js';
import { explain } from '../lib/explain.js';

/* ======================================================================
   LABORATORIO 4 — CÁMARA DE CORROSIÓN
   ====================================================================== */
export function initCorrosion(){
  let corrState = {material:null, env:null, running:false};

  function selectEnv(env){
    corrState.env = env;
    document.querySelectorAll('.env-btn').forEach(b=>b.classList.toggle('active', b.dataset.env===env));
    $('chamberLiquid').style.background = ENV_DATA[env].color;
    $('chamberLiquid').style.height = '55%';
    checkCorrReady();
  }
  function corrDrop(e){
    e.preventDefault(); e.currentTarget.classList.remove('dragover');
    const id = getDragId(e);
    const mat = MATERIALS.find(m=>m.id===id); if(!mat) return;
    corrState.material = mat;
    $('chamber').querySelectorAll('.matchar').forEach(el=>el.remove());
    const ch = makeCharacter(mat,58); ch.draggable=false; ch.style.position='absolute'; ch.style.bottom='40%'; ch.style.left='50%'; ch.style.transform='translate(-50%,0)'; ch.id='corrChar';
    $('chamber').appendChild(ch);
    $('corrDrop').innerHTML = `<div class="drop-hint">${mat.name} en la cámara</div>`;
    checkCorrReady();
    explain('Material sumergido', `${mat.name} está dentro de la cámara. Selecciona el ambiente e inicia el experimento.`);
  }
  function checkCorrReady(){
    $('corrStartBtn').disabled = !(corrState.material && corrState.env);
  }
  function startCorrosion(){
    if(corrState.running) return;
    corrState.running = true; $('corrStartBtn').disabled=true;
    const mat = corrState.material, env = ENV_DATA[corrState.env];
    const ch = $('corrChar');
    let progress = 0;
    const sevScore = Math.max(0, (100-mat.corrosionRes) * env.aggressiveness)/100; // 0..~1.1
    const dur = 4500;
    const start = performance.now();
    function frame(t){
      progress = Math.min(1, (t-start)/dur);
      $('corrMeter').style.width = (progress*100)+'%';
      const sev = progress*sevScore;
      if(sev>0.05){
        ch.style.filter = `sepia(${Math.min(sev,1)}) hue-rotate(${-20*sev}deg) saturate(${1+sev})`;
        ch.style.boxShadow = sev>0.3 ? `0 0 ${sev*30}px rgba(180,90,30,${Math.min(sev,0.6)})` : '';
      }
      if(corrState.env==='acido' && Math.random()<0.25){
        spawnParticles($('chamber'), {x:80+Math.random()*100, y:200, spread:10, color:'rgba(220,255,180,0.7)', count:1, dy:()=>-(40+Math.random()*60)});
      }
      if(progress<1){ requestAnimationFrame(frame); }
      else { finishCorrosion(sevScore, mat); }
    }
    requestAnimationFrame(frame);
  }
  function finishCorrosion(sevScore, mat){
    corrState.running=false;
    if(sevScore<0.15){
      explain('Material casi intacto', `${mat.name} permanece prácticamente intacto: su alta resistencia a la corrosión lo protege en este ambiente.`);
    } else if(sevScore<0.45){
      explain('Deterioro leve', `${mat.name} muestra cambios superficiales leves: comienza a perder brillo y aparecen manchas.`);
    } else if(sevScore<0.75){
      explain('Corrosión visible', `${mat.name} presenta oxidación y deterioro visible de su superficie tras la exposición prolongada.`);
    } else {
      explain('Degradación severa', `${mat.name} sufre una degradación severa: el ambiente seleccionado es altamente agresivo para este material.`);
    }
  }
  function resetCorr(){
    corrState = {material:null, env:null, running:false};
    document.querySelectorAll('.env-btn').forEach(b=>b.classList.remove('active'));
    $('chamberLiquid').style.height='0%'; $('chamberLiquid').style.background='transparent';
    $('chamber').querySelectorAll('.matchar').forEach(el=>el.remove());
    $('corrDrop').innerHTML='<div class="drop-hint">Arrastra un material a la cámara</div>';
    $('corrStartBtn').disabled=true; $('corrMeter').style.width='0%';
  }

  // --- Cableado de eventos ---
  const envButtons = Array.from(document.querySelectorAll('#envBtns .env-btn'));
  const envHandlers = envButtons.map(b => {
    const h = () => selectEnv(b.dataset.env);
    b.addEventListener('click', h);
    return h;
  });
  const drop = $('corrDrop'), stage = $('corrStage'), startBtn = $('corrStartBtn'), resetBtn = $('corrResetBtn');
  drop.addEventListener('dragover', dz_over);
  drop.addEventListener('drop', corrDrop);
  drop.addEventListener('dragleave', dz_leave);
  // También se puede soltar el material directamente sobre la cámara
  stage.addEventListener('dragover', dz_over);
  stage.addEventListener('drop', corrDrop);
  stage.addEventListener('dragleave', dz_leave);
  startBtn.addEventListener('click', startCorrosion);
  resetBtn.addEventListener('click', resetCorr);

  return () => {
    envButtons.forEach((b, i) => b.removeEventListener('click', envHandlers[i]));
    drop.removeEventListener('dragover', dz_over);
    drop.removeEventListener('drop', corrDrop);
    drop.removeEventListener('dragleave', dz_leave);
    stage.removeEventListener('dragover', dz_over);
    stage.removeEventListener('drop', corrDrop);
    stage.removeEventListener('dragleave', dz_leave);
    startBtn.removeEventListener('click', startCorrosion);
    resetBtn.removeEventListener('click', resetCorr);
  };
}
