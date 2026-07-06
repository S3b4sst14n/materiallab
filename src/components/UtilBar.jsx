/* Barra superior: alterna el tema claro/oscuro sobre <body>, igual que el original. */
export default function UtilBar(){
  return (
    <div className="utilbar">
      <div
        className="ubtn"
        id="themeBtn"
        title="Modo claro/oscuro"
        onClick={() => document.body.classList.toggle('light')}
      >
        <i className="fa-solid fa-circle-half-stroke"></i>
      </div>
    </div>
  );
}
