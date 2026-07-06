import { useEffect } from 'react';
import { initThermal } from '../labs/thermal.js';
import MaterialTray from './MaterialTray.jsx';

/* VISTA: LABORATORIO 1 — CÁMARA TÉRMICA */
export default function ThermalLab({ active, navigate }){
  useEffect(() => initThermal(), []);

  return (
    <section className={'view' + (active ? ' active' : '')} id="view-thermal">
      <div className="back-btn" onClick={() => navigate('view-lab')}><i className="fa-solid fa-arrow-left"></i> Sala principal</div>
      <div className="labpage">
        <div className="labpage-header"><div className="eyebrow">Laboratorio 01 · Calor</div><h2><i className="fa-solid fa-fire" style={{color:'var(--red)'}}></i> Cámara Térmica</h2></div>
        <div className="lab-layout">
          <div className="panel">
            <div className="machine-row">
              <div className="machine-main">
                <h4>Horno industrial</h4>
                <div className="stage" id="thermalStage">
                  <div className="stage-floor"></div>
                  <div className="heat-glow" id="heatGlow"></div>
                  <div className="oven" id="oven">
                    <div className="oven-door" id="ovenDoor"><i className="fa-solid fa-lock" style={{color:'#5b6f96'}}></i></div>
                    <div className="oven-window" id="ovenWindow"></div>
                    <div className="oven-vents"><div className="vent"></div><div className="vent"></div><div className="vent"></div><div className="vent"></div></div>
                  </div>
                </div>
              </div>
              <div className="machine-controls">
                <h4>Panel de control</h4>
                <div className="toggle-row"><span>Puerta del horno</span><div className="switch" id="doorSwitch"><div className="knob-dot"></div></div></div>
                <div className="toggle-row"><span>Encendido</span><div className="switch" id="powerSwitch"><div className="knob-dot"></div></div></div>
                <div className="knob-wrap">
                  <div className="knob" id="tempKnob"><div className="pointer" id="tempPointer"></div></div>
                  <div className="knob-val" id="tempKnobVal">0°C</div>
                  <div className="knob-label">Perilla de temperatura</div>
                </div>
                <div className="digital" style={{marginTop:'16px'}}>
                  <div className="lbl">Temperatura interna</div>
                  <div className="big" id="tempDigital">0°C</div>
                </div>
                <button className="ctrl-btn ghost" id="thermalResetBtn" style={{marginTop:'16px'}}><i className="fa-solid fa-rotate-left"></i> Reiniciar experimento</button>
              </div>
            </div>
          </div>
          <div className="panel">
            <h4>Bandeja de materiales</h4>
            <MaterialTray id="thermalTray" />
          </div>
        </div>
      </div>
    </section>
  );
}
