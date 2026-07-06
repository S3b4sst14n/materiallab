/* VISTA: INTRO */
export default function Intro({ active, navigate }){
  return (
    <section className={'view' + (active ? ' active' : '')} id="view-intro">
      <div className="intro-grid"></div>
      <i className="fa-solid fa-flask deco-icon" style={{top:'14%',left:'10%',animationDelay:'.5s'}}></i>
      <i className="fa-solid fa-bolt deco-icon" style={{top:'70%',left:'15%',animationDelay:'1.5s'}}></i>
      <i className="fa-solid fa-gear deco-icon" style={{top:'20%',right:'12%',animationDelay:'2.2s'}}></i>
      <i className="fa-solid fa-vial deco-icon" style={{top:'68%',right:'14%',animationDelay:'1s'}}></i>
      <div className="intro-wrap">
        <div className="logo-mark"><i className="fa-solid fa-cubes-stacked"></i></div>
        <h1>MaterialLab</h1>
        <div className="sub">Laboratorio Virtual de Ingeniería de Materiales</div>
        <p className="desc">Explora cómo reaccionan distintos materiales bajo condiciones reales mediante experimentos interactivos.</p>
        <button className="enter-btn" onClick={() => navigate('view-lab')}>
          <i className="fa-solid fa-door-open"></i> Entrar al Laboratorio
        </button>
      </div>
    </section>
  );
}
