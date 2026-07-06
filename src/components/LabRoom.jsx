/* VISTA: SALA PRINCIPAL — selección de estación experimental */
export default function LabRoom({ active, navigate }){
  return (
    <section className={'view' + (active ? ' active' : '')} id="view-lab">
      <div className="lab-room">
        <h2>Sala Principal</h2>
        <p className="lab-sub">Camina por el laboratorio y elige una estación experimental.</p>
        <div className="stations">
          <div className="station" onClick={() => navigate('view-thermal')}>
            <div className="machine m-thermal"><div className="led"></div><i className="fa-solid fa-fire"></i></div>
            <h3>Cámara Térmica</h3>
            <p>Observa fusión, dilatación y deformación por calor.</p>
            <span className="enter-tag"><i className="fa-solid fa-arrow-right"></i> ENTRAR</span>
          </div>
          <div className="station" onClick={() => navigate('view-press')}>
            <div className="machine m-press"><div className="led"></div><i className="fa-solid fa-gavel"></i></div>
            <h3>Prensa Hidráulica</h3>
            <p>Ensayo de resistencia mecánica bajo compresión.</p>
            <span className="enter-tag"><i className="fa-solid fa-arrow-right"></i> ENTRAR</span>
          </div>
          <div className="station" onClick={() => navigate('view-hardness')}>
            <div className="machine m-hard"><div className="led"></div><i className="fa-solid fa-gem"></i></div>
            <h3>Banco de Dureza</h3>
            <p>Rayado con punta diamantada y medición de surco.</p>
            <span className="enter-tag"><i className="fa-solid fa-arrow-right"></i> ENTRAR</span>
          </div>
          <div className="station" onClick={() => navigate('view-corrosion')}>
            <div className="machine m-corr"><div className="led"></div><i className="fa-solid fa-flask-vial"></i></div>
            <h3>Cámara de Corrosión</h3>
            <p>Time-lapse de degradación en distintos ambientes.</p>
            <span className="enter-tag"><i className="fa-solid fa-arrow-right"></i> ENTRAR</span>
          </div>
        </div>
      </div>
    </section>
  );
}
