import { useEffect } from 'react';
import { initCorrosion } from '../labs/corrosion.js';
import MaterialTray from './MaterialTray.jsx';

/* VISTA: LABORATORIO 4 — CÁMARA DE CORROSIÓN */
export default function CorrosionLab({ active, navigate }){
  useEffect(() => initCorrosion(), []);

  return (
    <section className={'view' + (active ? ' active' : '')} id="view-corrosion">
      <div className="back-btn" onClick={() => navigate('view-lab')}><i className="fa-solid fa-arrow-left"></i> Sala principal</div>
      <div className="labpage">
        <div className="labpage-header"><div className="eyebrow">Laboratorio 04 · Química</div><h2><i className="fa-solid fa-flask-vial" style={{color:'var(--green)'}}></i> Cámara de Corrosión</h2></div>
        <div className="lab-layout">
          <div className="panel">
            <div className="machine-row">
              <div className="machine-main">
                <h4>Cámara transparente</h4>
                <div className="stage" id="corrStage">
                  <div className="stage-floor"></div>
                  <div className="chamber" id="chamber"><div className="liquid" id="chamberLiquid"></div></div>
                </div>
              </div>
              <div className="machine-controls">
                <h4>Ambiente</h4>
                <div className="env-btns" id="envBtns">
                  <button className="env-btn" data-env="agua">💧 Agua</button>
                  <button className="env-btn" data-env="salada">🌊 Agua salada</button>
                  <button className="env-btn" data-env="acido">🧪 Ácido</button>
                  <button className="env-btn" data-env="industrial">🏭 Industrial</button>
                </div>
                <div className="drop-zone" id="corrDrop" style={{marginTop:'14px'}}><div className="drop-hint" id="corrDropHint">Arrastra un material a la cámara</div></div>
                <button className="ctrl-btn" id="corrStartBtn" disabled><i className="fa-solid fa-play"></i> INICIAR EXPERIMENTO</button>
                <div style={{marginTop:'14px'}}>
                  <div className="knob-label">Avance del tiempo (time-lapse)</div>
                  <div className="meter"><div className="fill" id="corrMeter" style={{background:'linear-gradient(90deg,var(--green),var(--amber))'}}></div></div>
                </div>
                <button className="ctrl-btn ghost" id="corrResetBtn" style={{marginTop:'10px'}}><i className="fa-solid fa-rotate-left"></i> Reiniciar experimento</button>
              </div>
            </div>
          </div>
          <div className="panel">
            <h4>Bandeja de materiales</h4>
            <MaterialTray id="corrTray" />
          </div>
        </div>
      </div>
    </section>
  );
}
