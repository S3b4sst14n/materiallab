import { useEffect } from 'react';
import { initHardness } from '../labs/hardness.js';
import MaterialTray from './MaterialTray.jsx';

/* VISTA: LABORATORIO 3 — ENSAYO DE DUREZA */
export default function HardnessLab({ active, navigate }){
  useEffect(() => initHardness(), []);

  return (
    <section className={'view' + (active ? ' active' : '')} id="view-hardness">
      <div className="back-btn" onClick={() => navigate('view-lab')}><i className="fa-solid fa-arrow-left"></i> Sala principal</div>
      <div className="labpage">
        <div className="labpage-header"><div className="eyebrow">Laboratorio 03 · Dureza</div><h2><i className="fa-solid fa-gem" style={{color:'var(--violet)'}}></i> Ensayo de Rayado con Punta Diamantada</h2></div>
        <div className="lab-layout">
          <div className="panel">
            <div className="machine-row">
              <div className="machine-main">
                <h4>Escenario de ensayo</h4>
                <canvas id="hardCanvas" width="740" height="420" style={{width:'100%',maxWidth:'740px',height:'auto'}}></canvas>
              </div>
              <div className="machine-controls hard-controls">
                <h4>Zona de ensayo</h4>
                <div className="drop-zone" id="hardDrop">
                  <div className="drop-hint" id="hardDropHint">Arrastra un material aquí</div>
                </div>

                {/* Resistance meter */}
                <div className="resistance-meter-wrap" style={{marginTop:'14px'}}>
                  <div className="rm-label"><i className="fa-solid fa-shield-halved"></i>&nbsp; Resistencia al rayado</div>
                  <div className="rm-bar-bg">
                    <div className="rm-bar-fill" id="rmFill" style={{width:'0%',background:'linear-gradient(90deg,#ff5c5c,#ffb454)'}}><span id="rmLabel">—</span></div>
                  </div>
                  <div className="rm-scale"><span>Blando</span><span>Medio</span><span>Duro</span><span>Muy duro</span></div>
                </div>

                {/* Compare button */}
                <button className="compare-btn" id="compareToggleBtn">
                  <i className="fa-solid fa-code-compare"></i> Comparar con otro material
                </button>
                <div className="compare-panel" id="comparePanel">
                  <div className="compare-slot" id="compareSlot">
                    <span id="compareHint">Arrastra el 2° material aquí</span>
                  </div>
                </div>

                <button className="ctrl-btn" id="hardStartBtn" disabled><i className="fa-solid fa-play"></i> INICIAR RAYADO</button>
                <button className="ctrl-btn ghost" id="hardResetBtn" style={{marginTop:'8px'}}><i className="fa-solid fa-rotate-left"></i> Reiniciar experimento</button>
              </div>
            </div>
          </div>
          <div className="panel">
            <h4>Bandeja de materiales</h4>
            <MaterialTray id="hardTray" />
          </div>
        </div>
      </div>
    </section>
  );
}
