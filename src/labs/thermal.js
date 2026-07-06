import { $, getDragId } from '../lib/dom.js';
import { MATERIALS } from '../data/materials.js';
import { makeCharacter } from '../lib/character.js';
import { spawnParticles } from '../lib/particles.js';
import { explain } from '../lib/explain.js';

/* ======================================================================
   LABORATORIO 1 — CÁMARA TÉRMICA
   Se inicializa una vez cuando el componente ThermalLab se monta.
   Devuelve una función de limpieza que retira los listeners globales.
   ====================================================================== */
export function initThermal(){
  let thermalState = {material:null, doorOpen:false, power:false, temp:0, charEl:null, melted:false};

  function placeInOven(id){
    const mat = MATERIALS.find(m=>m.id===id);
    if(!mat) return;
    thermalState.material = mat; thermalState.melted=false; thermalState.temp=0;
    const win = $('ovenWindow'); win.innerHTML='';
    const ch = makeCharacter(mat, 70); ch.classList.add('breathing'); ch.draggable=false; ch.style.cursor='default';
    win.appendChild(ch);
    thermalState.charEl = ch;
    knob.setValue(0);                 // perilla e indicador a 0
    explain('Material cargado', `${mat.name} está dentro del horno. Cierra la puerta y enciende el equipo para comenzar.`);
  }
  function toggleDoor(){
    thermalState.doorOpen = !thermalState.doorOpen;
    $('doorSwitch').classList.toggle('on', thermalState.doorOpen);
    $('oven').classList.toggle('open', thermalState.doorOpen);
  }
  function togglePower(){
    if(!thermalState.material){ explain('Sin material','Coloca un material dentro del horno antes de encenderlo.'); return; }
    if(thermalState.doorOpen){ explain('Puerta abierta','Cierra la puerta antes de encender el horno.'); return; }
    thermalState.power = !thermalState.power;
    $('powerSwitch').classList.toggle('on', thermalState.power);
    $('oven').classList.toggle('heating', thermalState.power);
    updateThermalTemp();              // aplica (o retira) el calor según el valor actual de la perilla
  }
  function updateThermalTemp(){
    const dial = thermalState.temp;                 // valor marcado en la perilla (0-100)
    const on = thermalState.power;
    const t = on ? dial : 0;                         // temperatura interna real
    $('tempKnobVal').textContent = dial + '°C';
    $('tempDigital').textContent = t + '°C';
    $('heatGlow').style.background = on
      ? `radial-gradient(circle, rgba(255,${Math.max(20,140-t)},30,${t/220}), transparent 70%)`
      : 'transparent';
    const mat = thermalState.material, ch = thermalState.charEl;
    if(!mat || !ch || !on) return;                   // sin encender no hay efectos de calor
    const meltThreshold = 40 + mat.meltRes*0.9;      // escala simulada
    // color shift hacia rojo/naranja con el calor
    ch.style.filter = `brightness(${1+t/250}) saturate(${1+t/300})`;
    ch.style.boxShadow = t>60 ? `0 0 ${Math.min(t/2,40)}px rgba(255,90,30,${Math.min(t/200,0.8)})` : '';
    if(t>30 && t<meltThreshold && Math.random()<0.04){
      spawnParticles($('thermalStage'), {x:115,y:90,spread:30,color:'rgba(200,200,200,0.4)',count:2,dy:()=>-30-Math.random()*30});
    }
    if(t>=meltThreshold && !thermalState.melted){
      thermalState.melted = true;
      if(mat.brittleness>70){
        ch.style.transition='transform .6s';
        ch.style.transform='scale(0.9) rotate(8deg)';
        ch.style.boxShadow='0 0 30px rgba(255,255,255,0.6)';
        spawnParticles($('thermalStage'), {x:115,y:90,spread:50,color:'#cfcfcf',count:18,dy:()=>-(20+Math.random()*40)});
        explain('Choque térmico', `${mat.name} es un cerámico frágil: ante el calor extremo desarrolla microfisuras en lugar de fundirse.`);
      } else if(mat.meltRes<25){
        ch.style.transition='transform 1.4s ease-in';
        ch.style.transform='scaleY(0.35) scaleX(1.4)';
        ch.style.borderRadius='50% 50% 60% 60% / 30% 30% 70% 70%';
        explain('Fusión', `${mat.name} tiene un punto de fusión bajo: se ablanda y colapsa al alcanzar ${t}°C.`);
      } else {
        ch.style.transition='transform .8s';
        ch.style.transform='scale(1.12)';
        ch.style.boxShadow='0 0 40px rgba(255,80,20,0.7)';
        explain('Brillo al rojo vivo', `${mat.name} resiste altas temperaturas: se dilata levemente y emite brillo incandescente.`);
      }
    }
    if(t>=90 && Math.random()<0.06){
      spawnParticles($('thermalStage'), {x:115,y:60,spread:50,color:'rgba(120,120,120,0.5)',count:1,dy:()=>-(60+Math.random()*50)});
    }
  }
  function resetThermal(){
    thermalState = {material:null, doorOpen:false, power:false, temp:0, charEl:null, melted:false};
    $('doorSwitch').classList.remove('on'); $('powerSwitch').classList.remove('on');
    $('oven').classList.remove('open','heating');
    $('ovenWindow').innerHTML='';
    knob.setValue(0);                 // aguja, anillo y lecturas a 0 (vía onChange→updateThermalTemp)
  }

  /* Perilla rotatoria. La aguja apunta hacia el cursor y el valor (0-100) es
     proporcional a su posición dentro del arco de 270°. Devuelve { setValue, teardown }. */
  function setupKnob(knobId, pointerId, onChange){
    const knob = $(knobId), pointer = $(pointerId);
    let dragging = false, value = 0;
    const angleFromValue = v => -135 + (v/100)*270;   // rotación CSS: arriba = 0
    function render(){
      pointer.style.transform = `translateX(-50%) rotate(${angleFromValue(value)}deg)`;
      knob.style.setProperty('--val', value);
      knob.style.setProperty('--knob-fill', value < 40 ? '#39e6e0' : value < 75 ? '#ffb454' : '#ff5c5c');
    }
    function setValue(v, fire = true){
      value = Math.max(0, Math.min(100, Math.round(v)));
      render();
      if(fire) onChange(value);
    }
    function valueFromPoint(clientX, clientY){
      const rect = knob.getBoundingClientRect();
      const cx = rect.left + rect.width/2, cy = rect.top + rect.height/2;
      // rotación en grados desde arriba, sentido horario (arriba=0, derecha=90, abajo=±180, izquierda=-90)
      let rot = Math.atan2(clientX - cx, -(clientY - cy)) * 180/Math.PI;
      rot = Math.max(-135, Math.min(135, rot));        // limita al arco válido; el hueco inferior se ajusta al extremo
      return (rot + 135) / 270 * 100;
    }
    const pt = e => (e.touches && e.touches[0]) ? e.touches[0] : e;
    const onDown = e => { dragging = true; const p = pt(e); setValue(valueFromPoint(p.clientX, p.clientY)); };
    const onMove = e => { if(!dragging) return; if(e.touches) e.preventDefault(); const p = pt(e); setValue(valueFromPoint(p.clientX, p.clientY)); };
    const onUp = () => { dragging = false; };
    knob.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    knob.addEventListener('touchstart', onDown, {passive:true});
    window.addEventListener('touchmove', onMove, {passive:false});
    window.addEventListener('touchend', onUp);
    render();                                           // estado inicial (0)
    return {
      setValue,
      teardown(){
        knob.removeEventListener('mousedown', onDown);
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        knob.removeEventListener('touchstart', onDown);
        window.removeEventListener('touchmove', onMove);
        window.removeEventListener('touchend', onUp);
      }
    };
  }

  // --- Cableado de eventos ---
  const knob = setupKnob('tempKnob', 'tempPointer', val => {
    thermalState.temp = val;          // la perilla siempre fija la temperatura objetivo
    updateThermalTemp();              // el horno solo calienta si está encendido
  });

  // Se puede soltar el material en cualquier parte de la cámara (no solo en el horno)
  const stage = $('thermalStage');
  const onStageDragover = e => e.preventDefault();
  const onStageDrop = e => {
    e.preventDefault();
    if(!thermalState.doorOpen){ explain('Puerta cerrada','Abre la puerta del horno antes de introducir el material.'); return; }
    placeInOven(getDragId(e));
  };
  stage.addEventListener('dragover', onStageDragover);
  stage.addEventListener('drop', onStageDrop);
  // Clic directo sobre la puerta para abrirla/cerrarla (útil en táctil/responsive)
  const ovenDoor = $('ovenDoor');
  ovenDoor.addEventListener('click', toggleDoor);
  $('doorSwitch').addEventListener('click', toggleDoor);
  $('powerSwitch').addEventListener('click', togglePower);
  $('thermalResetBtn').addEventListener('click', resetThermal);

  return () => {
    knob.teardown();
    stage.removeEventListener('dragover', onStageDragover);
    stage.removeEventListener('drop', onStageDrop);
    ovenDoor.removeEventListener('click', toggleDoor);
    $('doorSwitch').removeEventListener('click', toggleDoor);
    $('powerSwitch').removeEventListener('click', togglePower);
    $('thermalResetBtn').removeEventListener('click', resetThermal);
  };
}
