import { useEffect } from 'react';
import { initPress } from '../labs/press.js';
import MaterialTray from './MaterialTray.jsx';

/* VISTA: LABORATORIO 2 — PRENSA HIDRÁULICA */
export default function PressLab({ active, navigate }){
  useEffect(() => initPress(), []);

  return (
    <section className={'view' + (active ? ' active' : '')} id="view-press">
      <div className="back-btn" onClick={() => navigate('view-lab')}><i className="fa-solid fa-arrow-left"></i> Sala principal</div>
      <div className="labpage">
        <div className="labpage-header"><div className="eyebrow">Laboratorio 02 · Mecánica</div><h2><i className="fa-solid fa-gavel" style={{color:'var(--blue)'}}></i> Prensa Hidráulica</h2></div>
        <div className="lab-layout">
          <div className="panel">
            <div className="machine-row">
              <div className="machine-main">
                <h4>Prensa de compresión</h4>
                <div className="stage" id="pressStage">
                  <div className="stage-floor"></div>
                  <div className="press-rig" id="pressRig">
                    <div className="press-frame"></div>
                    <div className="press-arm" id="pressArm"></div>
                    <div className="press-platform" id="pressPlatform"></div>
                    <div className="press-head" id="pressHead"></div>
                    <div className="press-base"></div>
                    <svg id="pressMaterialLayer" viewBox="0 0 280 340" preserveAspectRatio="none"></svg>
                  </div>
                </div>
              </div>
              <div className="machine-controls">
                <h4>Zona de carga</h4>
                <div className="drop-zone" id="pressDrop"><div className="drop-hint" id="pressDropHint">Arrastra un material a la plataforma</div></div>
                <button className="ctrl-btn" id="pressStartBtn" disabled><i className="fa-solid fa-play"></i> INICIAR COMPRESIÓN</button>
                <div className="digital" style={{marginTop:'16px'}}>
                  <div className="lbl">Carga aplicada</div>
                  <div className="big" id="pressDigital">0 kN</div>
                </div>
                <button className="ctrl-btn ghost" id="pressResetBtn" style={{marginTop:'10px'}}><i className="fa-solid fa-rotate-left"></i> Reiniciar experimento</button>
              </div>
            </div>
          </div>
          <div className="panel">
            <h4>Bandeja de materiales</h4>
            <MaterialTray id="pressTray" />
          </div>
        </div>
      </div>
    </section>
  );
}
