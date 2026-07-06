import { $, dz_over, dz_leave, getDragId } from '../lib/dom.js';
import { MATERIALS, getHardCategory, HARD_CAT } from '../data/materials.js';
import { explain } from '../lib/explain.js';

/* ======================================================================
   LABORATORIO 3 — ENSAYO DE DUREZA (Canvas rediseñado)
   ====================================================================== */
export function initHardness(){
  let hardNew = {mat1:null, mat2:null, compareMode:false, running:false, anim:null};
  let _audioCtx = null;
  function getAudioCtx(){ if(!_audioCtx) _audioCtx = new (window.AudioContext||window.webkitAudioContext)(); return _audioCtx; }
  function playFriction(cat,duration){
    try{
      const ctx=getAudioCtx();
      const buf=ctx.createBuffer(1,ctx.sampleRate*duration,ctx.sampleRate);
      const d=buf.getChannelData(0);
      for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(cat==='soft'?0.35:cat==='medium'?0.2:cat==='hard'?0.12:0.06);
      const src=ctx.createBufferSource(); src.buffer=buf;
      const gain=ctx.createGain(); gain.gain.setValueAtTime(.18,ctx.currentTime); gain.gain.linearRampToValueAtTime(0,ctx.currentTime+duration);
      const filt=ctx.createBiquadFilter(); filt.type='bandpass';
      filt.frequency.value=cat==='soft'?400:cat==='medium'?900:cat==='hard'?2200:4800; filt.Q.value=1.5;
      src.connect(filt); filt.connect(gain); gain.connect(ctx.destination);
      src.start(); src.stop(ctx.currentTime+duration);
    }catch(e){}
  }
  const HC=()=>document.getElementById('hardCanvas');
  function hcDraw(mat1,mat2,phase,progress,p1,p2){
    const canvas=HC(); if(!canvas)return;
    const ctx=canvas.getContext('2d');
    const W=canvas.width,H=canvas.height;
    const compare=!!mat2;
    ctx.clearRect(0,0,W,H);
    const bg=ctx.createLinearGradient(0,0,0,H);
    bg.addColorStop(0,'#0c1424'); bg.addColorStop(1,'#070c16');
    ctx.fillStyle=bg; ctx.fillRect(0,0,W,H);
    ctx.strokeStyle='rgba(255,255,255,0.04)'; ctx.lineWidth=1;
    for(let x=0;x<W;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}
    for(let y=0;y<H;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
    // viñeta (oscurece los bordes para dar profundidad de "cámara de ensayo")
    const vg=ctx.createRadialGradient(W/2,H*0.62,H*0.18,W/2,H*0.62,W*0.72);
    vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,0.55)');
    ctx.fillStyle=vg; ctx.fillRect(0,0,W,H);
    if(compare){
      ctx.strokeStyle='rgba(138,107,255,0.4)'; ctx.lineWidth=2; ctx.setLineDash([8,6]);
      ctx.beginPath(); ctx.moveTo(W/2,0); ctx.lineTo(W/2,H); ctx.stroke(); ctx.setLineDash([]);
      ctx.font='bold 13px JetBrains Mono,monospace'; ctx.fillStyle='rgba(138,107,255,0.7)'; ctx.textAlign='center';
      ctx.fillText(mat1.name,W/4,22); ctx.fillText(mat2.name,3*W/4,22);
      drawScratchScene(ctx,mat1,phase,progress,p1,W*0.05,W*0.44,H);
      drawScratchScene(ctx,mat2,phase,progress,p2,W*0.55,W*0.44,H);
    } else {
      drawScratchScene(ctx,mat1,phase,progress,p1,W*0.1,W*0.8,H);
    }
  }
  function drawScratchScene(ctx,mat,phase,progress,particles,startX,blockW,H){
    const cat=getHardCategory(mat);
    const blockH=80,blockY=H-110,blockX=startX;
    const faceR=22,faceX=blockX+blockW-faceR-12,faceY=blockY-faceR-4;

    // ---- base / plataforma de montaje ----
    ctx.fillStyle='#0e1524';
    ctx.fillRect(blockX+12, blockY+blockH+13, 22, 10);
    ctx.fillRect(blockX+blockW-34, blockY+blockH+13, 22, 10);
    const baseGrd=ctx.createLinearGradient(0,blockY+blockH,0,blockY+blockH+14);
    baseGrd.addColorStop(0,'#26324c'); baseGrd.addColorStop(1,'#131a2b');
    ctx.fillStyle=baseGrd; roundRect2(ctx,blockX-12,blockY+blockH,blockW+24,14,4); ctx.fill();

    // ---- bloque de material ----
    const grd=ctx.createLinearGradient(blockX,blockY,blockX,blockY+blockH);
    grd.addColorStop(0,lightenHex2(mat.color,32)); grd.addColorStop(1,mat.color);
    ctx.fillStyle=grd; roundRect2(ctx,blockX,blockY,blockW,blockH,12); ctx.fill();
    const shine=ctx.createLinearGradient(blockX,blockY,blockX,blockY+22);
    shine.addColorStop(0,'rgba(255,255,255,0.28)'); shine.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle=shine; roundRect2(ctx,blockX,blockY,blockW,22,12); ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,0.16)'; ctx.lineWidth=1.5;
    roundRect2(ctx,blockX,blockY,blockW,blockH,12); ctx.stroke();
    // regla de medición sobre el borde superior
    ctx.strokeStyle='rgba(0,0,0,0.16)'; ctx.lineWidth=1;
    for(let i=0,x=blockX+16; x<blockX+blockW-14; x+=16,i++){
      ctx.beginPath(); ctx.moveTo(x,blockY+3); ctx.lineTo(x,blockY+(i%5===0?11:7)); ctx.stroke();
    }

    drawFace2(ctx,faceX,faceY,faceR,mat.color,cat,phase,progress);

    // ---- surco del rayado ----
    if(phase==='scratch'||phase==='done'){
      const scratchDepth=getScratchDepth2(cat);
      const scratchLen=blockW*0.75;
      const sx=blockX+blockW*0.1, sy=blockY+6;
      const ex=sx+scratchLen*(phase==='done'?1:progress);
      ctx.save(); ctx.beginPath(); roundRect2(ctx,blockX,blockY,blockW,blockH,12); ctx.clip();
      if(scratchDepth>0.02){
        const gw=2+scratchDepth*14;
        const grooveGrd=ctx.createLinearGradient(sx,sy,sx,sy+scratchDepth*36+4);
        grooveGrd.addColorStop(0,'rgba(0,0,0,0.7)'); grooveGrd.addColorStop(0.4,'rgba(0,0,0,0.4)'); grooveGrd.addColorStop(1,'rgba(0,0,0,0.1)');
        ctx.fillStyle=grooveGrd;
        ctx.beginPath(); ctx.moveTo(sx,sy); ctx.lineTo(ex,sy); ctx.lineTo(ex+gw/2,sy+scratchDepth*36+4); ctx.lineTo(sx-gw/2,sy+scratchDepth*36+4); ctx.closePath(); ctx.fill();
        ctx.strokeStyle=getScratchColor2(cat); ctx.lineWidth=Math.max(1.5,scratchDepth*8);
        ctx.beginPath(); ctx.moveTo(sx,sy+2); ctx.lineTo(ex,sy+2); ctx.stroke();
      } else if(scratchDepth>0){
        ctx.strokeStyle='rgba(255,255,255,0.35)'; ctx.lineWidth=1;
        ctx.beginPath(); ctx.moveTo(sx,sy+1); ctx.lineTo(ex,sy+1); ctx.stroke();
      }
      ctx.restore();
    }

    // ---- posiciones del cabezal láser ----
    const armX=blockX+blockW*0.1+((phase==='scratch'||phase==='done')?(blockW*0.75*(phase==='done'?1:progress)):0);
    const railY=8, railH=14;
    let tipY=(phase==='idle')?blockY-60:(phase==='descend')?blockY-60+(blockY-10-60)*progress*0.9:blockY-4;
    tipY=Math.min(tipY, blockY-4);                       // no sobrepasar la superficie (corrige el "salto" al descender)
    const beamColor = cat==='veryhard' ? '#d7c6ff' : cat==='hard' ? '#b9a6ff' : '#8a6bff';
    const active = (phase==='press'||phase==='scratch');

    // riel/gantry superior
    const railGrd=ctx.createLinearGradient(0,railY,0,railY+railH);
    railGrd.addColorStop(0,'#3a4a6c'); railGrd.addColorStop(1,'#151d30');
    ctx.fillStyle=railGrd; roundRect2(ctx,blockX-6,railY,blockW+12,railH,4); ctx.fill();
    ctx.fillStyle='rgba(0,0,0,0.25)';
    for(let x=blockX;x<blockX+blockW;x+=22){ ctx.fillRect(x,railY+railH-4,10,2); }

    // ---- haz láser (emisor → punto de contacto) ----
    if(phase!=='idle'){
      ctx.save();
      ctx.globalCompositeOperation='lighter';
      ctx.shadowColor=beamColor; ctx.shadowBlur=active?18:8;
      ctx.strokeStyle=active?'rgba(170,140,255,0.35)':'rgba(140,110,255,0.16)';
      ctx.lineWidth=active?8:5;
      ctx.beginPath(); ctx.moveTo(armX,railY+railH); ctx.lineTo(armX,tipY); ctx.stroke();
      ctx.strokeStyle=active?'rgba(240,235,255,0.95)':'rgba(200,180,255,0.5)';
      ctx.lineWidth=active?2.4:1.4;
      ctx.beginPath(); ctx.moveTo(armX,railY+railH); ctx.lineTo(armX,tipY); ctx.stroke();
      ctx.restore();
    }

    // ---- carro emisor sobre el riel ----
    ctx.fillStyle='#26324c'; roundRect2(ctx,armX-17,railY-3,34,railH+9,5); ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,0.14)'; ctx.lineWidth=1; roundRect2(ctx,armX-17,railY-3,34,railH+9,5); ctx.stroke();
    ctx.save(); ctx.shadowColor=beamColor; ctx.shadowBlur=active?12:5; ctx.fillStyle=beamColor;
    ctx.beginPath(); ctx.arc(armX,railY+railH+2,4,0,Math.PI*2); ctx.fill(); ctx.restore();

    // ---- punta de diamante (indentador facetado) ----
    if(phase!=='idle'){
      const ds=10;
      ctx.save(); ctx.translate(armX,tipY); ctx.shadowColor=beamColor; ctx.shadowBlur=14;
      const dg=ctx.createLinearGradient(0,-ds*1.7,0,0);
      dg.addColorStop(0,'#f2ecff'); dg.addColorStop(0.55,'#c3b0ec'); dg.addColorStop(1,'#8f76d8');
      ctx.fillStyle=dg;
      ctx.beginPath();
      ctx.moveTo(0,0); ctx.lineTo(-ds*0.8,-ds); ctx.lineTo(-ds*0.4,-ds*1.7); ctx.lineTo(ds*0.4,-ds*1.7); ctx.lineTo(ds*0.8,-ds); ctx.closePath(); ctx.fill();
      ctx.strokeStyle='rgba(255,255,255,0.55)'; ctx.lineWidth=0.8;
      ctx.beginPath(); ctx.moveTo(-ds*0.4,-ds*1.7); ctx.lineTo(0,0); ctx.lineTo(ds*0.4,-ds*1.7); ctx.moveTo(-ds*0.8,-ds); ctx.lineTo(ds*0.8,-ds); ctx.stroke();
      ctx.restore();
    }

    // ---- destello en el punto de contacto ----
    if(active){
      const rad=cat==='veryhard'?28:cat==='hard'?18:12;
      const flare=ctx.createRadialGradient(armX,tipY,0,armX,tipY,rad);
      flare.addColorStop(0, cat==='veryhard' ? 'rgba(255,240,180,0.9)' : 'rgba(210,190,255,0.75)');
      flare.addColorStop(1,'rgba(255,240,180,0)');
      ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.fillStyle=flare;
      ctx.beginPath(); ctx.arc(armX,tipY,rad,0,Math.PI*2); ctx.fill(); ctx.restore();
    }

    // ---- partículas (chispas con estela / virutas) ----
    for(const p of particles){
      ctx.save(); ctx.globalAlpha=Math.max(0,p.life/p.maxLife);
      if(p.type==='spark'){
        ctx.globalCompositeOperation='lighter';
        ctx.shadowColor=p.color; ctx.shadowBlur=8; ctx.strokeStyle=p.color; ctx.lineWidth=1.6; ctx.lineCap='round';
        ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(p.x-p.vx*0.7, p.y-p.vy*0.7); ctx.stroke();
      } else {
        ctx.fillStyle=p.color;
        ctx.beginPath(); ctx.arc(p.x,p.y,p.r*(p.life/p.maxLife)*0.8+0.5,0,Math.PI*2); ctx.fill();
      }
      ctx.restore();
    }
  }
  function drawFace2(ctx,cx,cy,r,color,cat,phase,progress){
    const grd=ctx.createRadialGradient(cx-r*0.3,cy-r*0.3,r*0.1,cx,cy,r);
    grd.addColorStop(0,lightenHex2(color,40)); grd.addColorStop(1,color);
    ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.fillStyle=grd; ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,0.2)'; ctx.lineWidth=1.5; ctx.stroke();
    ctx.fillStyle='rgba(10,20,40,0.85)';
    ctx.beginPath(); ctx.ellipse(cx-r*0.3,cy-r*0.1,2.5,3,0,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx+r*0.3,cy-r*0.1,2.5,3,0,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='rgba(10,20,40,0.8)'; ctx.lineWidth=2; ctx.lineCap='round';
    const mp=(phase==='scratch'||phase==='done');
    ctx.beginPath();
    if(cat==='soft'&&mp){
      ctx.arc(cx,cy+r*0.28,r*0.28,0.1*Math.PI,0.9*Math.PI); ctx.stroke();
      ctx.strokeStyle='rgba(80,160,255,0.8)'; ctx.lineWidth=1.5;
      ctx.beginPath(); ctx.moveTo(cx-r*0.3,cy+r*0.1); ctx.quadraticCurveTo(cx-r*0.28,cy+r*0.35,cx-r*0.22,cy+r*0.5); ctx.stroke();
    } else if(cat==='medium'&&mp){
      ctx.arc(cx,cy+r*0.55,r*0.25,Math.PI*1.15,Math.PI*1.85); ctx.stroke();
    } else if((cat==='hard'||cat==='veryhard')&&mp){
      ctx.arc(cx,cy+r*0.35,r*0.25,Math.PI*0.15,Math.PI*0.85); ctx.stroke();
    } else {
      ctx.moveTo(cx-r*0.25,cy+r*0.28); ctx.lineTo(cx+r*0.25,cy+r*0.28); ctx.stroke();
    }
    if(cat==='soft'&&mp){
      ctx.fillStyle='rgba(255,100,80,0.3)';
      ctx.beginPath(); ctx.ellipse(cx-r*0.55,cy+r*0.08,r*0.22,r*0.12,0,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx+r*0.55,cy+r*0.08,r*0.22,r*0.12,0,0,Math.PI*2); ctx.fill();
    }
  }
  function getScratchDepth2(cat){return {soft:0.95,medium:0.4,hard:0.12,veryhard:0.0}[cat];}
  function getScratchColor2(cat){return {soft:'rgba(180,80,40,0.9)',medium:'rgba(160,140,100,0.75)',hard:'rgba(120,150,200,0.5)',veryhard:'rgba(200,200,220,0.2)'}[cat];}
  function roundRect2(ctx,x,y,w,h,r){
    ctx.beginPath();
    ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y); ctx.arcTo(x+w,y,x+w,y+r,r);
    ctx.lineTo(x+w,y+h-r); ctx.arcTo(x+w,y+h,x+w-r,y+h,r);
    ctx.lineTo(x+r,y+h); ctx.arcTo(x,y+h,x,y+h-r,r);
    ctx.lineTo(x,y+r); ctx.arcTo(x,y,x+r,y,r); ctx.closePath();
  }
  function lightenHex2(hex,amt){
    const c=hex.replace('#',''); let num=parseInt(c,16)||0;
    let r=((num>>16)&0xff)+amt,g=((num>>8)&0xff)+amt,b=(num&0xff)+amt;
    return `rgb(${Math.min(255,r)},${Math.min(255,g)},${Math.min(255,b)})`;
  }
  function spawnHardParticles(mat,startX,blockW,blockY,progress){
    const cat=getHardCategory(mat);
    const sx=startX+blockW*0.1+blockW*0.75*progress, sy=blockY+4;
    const p=[];
    if(cat==='soft'){for(let i=0;i<4;i++)p.push({x:sx,y:sy,vx:(Math.random()-0.5)*3.5,vy:-(1+Math.random()*3),r:2+Math.random()*3.5,color:mat.color,life:1,maxLife:1,type:'chip'});}
    else if(cat==='medium'){for(let i=0;i<2;i++)p.push({x:sx,y:sy,vx:(Math.random()-0.5)*2.5,vy:-(0.8+Math.random()*2.5),r:1.5+Math.random()*2,color:mat.color,life:1,maxLife:1,type:'chip'});}
    else if(cat==='veryhard'){for(let i=0;i<5;i++){const angle=(Math.random()-0.5)*1.5-Math.PI/2,spd=3+Math.random()*5;p.push({x:sx,y:sy,vx:Math.cos(angle)*spd,vy:Math.sin(angle)*spd,r:1,color:'#ffe066',life:1,maxLife:1,type:'spark'});}}
    return p;
  }
  function startScratchNew(){
    if(hardNew.running||!hardNew.mat1)return;
    hardNew.running=true; $('hardStartBtn').disabled=true;
    const cat1=getHardCategory(hardNew.mat1);
    const ci=HARD_CAT[cat1];
    $('rmFill').style.background=ci.rmColor; $('rmFill').style.width=ci.rmPct+'%'; $('rmLabel').textContent=ci.label;
    playFriction(cat1,3.5);
    let phase='descend',phaseT=0,p1=[],p2=[],lastSpawn=0,scratchProgress=0;
    const canvas=HC(), W=canvas.width, H=canvas.height;
    const compare=hardNew.compareMode&&!!hardNew.mat2;
    const startX1=compare?W*0.05:W*0.1, blockW1=compare?W*0.44:W*0.8;
    const startX2=W*0.55, blockW2=W*0.44;
    const blockY=H-110;
    const SPEEDS={descend:0.04,press:0.02,scratch:0.008};
    function frame(ts){
      phaseT+=(SPEEDS[phase]||0);
      if(phase==='descend'&&phaseT>=1){phase='press';phaseT=0;}
      else if(phase==='press'&&phaseT>=1){phase='scratch';phaseT=0;scratchProgress=0;playFriction(cat1,3.5);}
      else if(phase==='scratch'){
        scratchProgress=Math.min(1,scratchProgress+0.008);
        if(ts-lastSpawn>(cat1==='veryhard'?60:cat1==='soft'?30:80)){
          p1.push(...spawnHardParticles(hardNew.mat1,startX1,blockW1,blockY,scratchProgress));
          if(compare&&hardNew.mat2) p2.push(...spawnHardParticles(hardNew.mat2,startX2,blockW2,blockY,scratchProgress));
          lastSpawn=ts;
        }
        if(scratchProgress>=1){phase='done';phaseT=0;finishScratch();}
      }
      for(const p of [...p1,...p2]){p.x+=p.vx;p.y+=p.vy;p.vy+=0.18;p.life-=0.025;}
      p1=p1.filter(p=>p.life>0); p2=p2.filter(p=>p.life>0);
      const prog=phase==='descend'?phaseT:phase==='press'?1:phase==='scratch'?scratchProgress:1;
      hcDraw(hardNew.mat1,compare?hardNew.mat2:null,phase,prog,p1,p2);
      if(phase!=='done') hardNew.anim=requestAnimationFrame(frame);
      else hcDraw(hardNew.mat1,compare?hardNew.mat2:null,'done',1,p1,p2);
    }
    hardNew.anim=requestAnimationFrame(frame);
  }
  function finishScratch(){
    hardNew.running=false;
    const cat=getHardCategory(hardNew.mat1), mat=hardNew.mat1;
    const msgs={
      soft:`${mat.name} presenta dureza muy baja. La punta diamantada deja un surco profundo con virutas visibles — su resistencia al rayado es mínima.`,
      medium:`${mat.name} tiene dureza moderada. Se forma una marca superficial: la punta penetra levemente pero el material ofrece resistencia.`,
      hard:`${mat.name} es un material duro. La punta apenas produce una línea fina — su estructura resiste eficazmente el rayado.`,
      veryhard:`${mat.name} es extremadamente duro. La punta diamantada prácticamente resbala, generando chispas por el roce sin dejar marca visible.`,
    };
    explain('Resultado del ensayo',msgs[cat]);
    $('hardStartBtn').disabled=false;
  }
  function hardDropNew(e){
    e.preventDefault(); e.currentTarget.classList.remove('dragover');
    const id=getDragId(e);
    const mat=MATERIALS.find(m=>m.id===id); if(!mat)return;
    hardNew.mat1=mat;
    $('hardDrop').classList.add('filled');
    $('hardDrop').innerHTML=`<div class="mat-badge" style="background:${mat.color}22;color:${mat.color};border:1px solid ${mat.color}55;"><i class="fa-solid fa-cube"></i> ${mat.name}</div>`;
    $('hardStartBtn').disabled=false;
    const cat=getHardCategory(mat), ci=HARD_CAT[cat];
    $('rmFill').style.background=ci.rmColor; $('rmFill').style.width=ci.rmPct+'%'; $('rmLabel').textContent=ci.label;
    hcDraw(hardNew.mat1,hardNew.compareMode&&hardNew.mat2?hardNew.mat2:null,'idle',0,[],[]);
    explain('Material cargado',`${mat.name} está sobre la plataforma. Inicia el ensayo para ver la resistencia al rayado.`);
  }
  function compareDropNew(e){
    e.preventDefault(); e.currentTarget.classList.remove('dragover');
    const id=getDragId(e);
    const mat=MATERIALS.find(m=>m.id===id); if(!mat)return;
    hardNew.mat2=mat;
    $('compareSlot').classList.add('filled');
    $('compareSlot').innerHTML=`<div class="mat-badge" style="background:${mat.color}22;color:${mat.color};border:1px solid ${mat.color}55;"><i class="fa-solid fa-cube"></i> ${mat.name}</div>`;
    hcDraw(hardNew.mat1,hardNew.mat2,'idle',0,[],[]);
  }
  function toggleCompare(){
    hardNew.compareMode=!hardNew.compareMode;
    $('comparePanel').classList.toggle('active',hardNew.compareMode);
    $('compareToggleBtn').innerHTML=hardNew.compareMode?'<i class="fa-solid fa-xmark"></i> Cancelar comparación':'<i class="fa-solid fa-code-compare"></i> Comparar con otro material';
    if(!hardNew.compareMode){hardNew.mat2=null;}
    if(hardNew.mat1) hcDraw(hardNew.mat1,hardNew.compareMode&&hardNew.mat2?hardNew.mat2:null,'idle',0,[],[]);
  }
  function resetHardNew(){
    cancelAnimationFrame(hardNew.anim);
    hardNew={mat1:null,mat2:null,compareMode:false,running:false,anim:null};
    $('hardDrop').classList.remove('filled'); $('hardDrop').innerHTML='<div class="drop-hint" id="hardDropHint">Arrastra un material aquí</div>';
    $('comparePanel').classList.remove('active');
    $('compareSlot').classList.remove('filled'); $('compareSlot').innerHTML='<span id="compareHint">Arrastra el 2° material aquí</span>';
    $('compareToggleBtn').innerHTML='<i class="fa-solid fa-code-compare"></i> Comparar con otro material';
    $('rmFill').style.width='0%'; $('rmLabel').textContent='—';
    $('hardStartBtn').disabled=true;
    const c=HC(); if(c){const ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);}
  }

  // --- Cableado de eventos ---
  const drop=$('hardDrop'), slot=$('compareSlot'), canvas=$('hardCanvas');
  const toggleBtn=$('compareToggleBtn'), startBtn=$('hardStartBtn'), resetBtn=$('hardResetBtn');
  drop.addEventListener('dragover', dz_over);
  drop.addEventListener('drop', hardDropNew);
  drop.addEventListener('dragleave', dz_leave);
  // También se puede soltar el material directamente sobre la máquina (canvas)
  canvas.addEventListener('dragover', dz_over);
  canvas.addEventListener('drop', hardDropNew);
  canvas.addEventListener('dragleave', dz_leave);
  slot.addEventListener('dragover', dz_over);
  slot.addEventListener('drop', compareDropNew);
  slot.addEventListener('dragleave', dz_leave);
  toggleBtn.addEventListener('click', toggleCompare);
  startBtn.addEventListener('click', startScratchNew);
  resetBtn.addEventListener('click', resetHardNew);

  return () => {
    cancelAnimationFrame(hardNew.anim);
    drop.removeEventListener('dragover', dz_over);
    drop.removeEventListener('drop', hardDropNew);
    drop.removeEventListener('dragleave', dz_leave);
    canvas.removeEventListener('dragover', dz_over);
    canvas.removeEventListener('drop', hardDropNew);
    canvas.removeEventListener('dragleave', dz_leave);
    slot.removeEventListener('dragover', dz_over);
    slot.removeEventListener('drop', compareDropNew);
    slot.removeEventListener('dragleave', dz_leave);
    toggleBtn.removeEventListener('click', toggleCompare);
    startBtn.removeEventListener('click', startScratchNew);
    resetBtn.removeEventListener('click', resetHardNew);
  };
}
