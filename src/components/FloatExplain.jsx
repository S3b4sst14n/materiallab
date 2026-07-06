/* Burbuja flotante de observación. Su contenido lo actualiza imperativamente
   la función explain() (lib/explain.js); React solo renderiza el contenedor. */
export default function FloatExplain(){
  return (
    <div className="float-explain" id="floatExplain">
      <div className="ttl"><i className="fa-solid fa-lightbulb"></i> Observación</div>
      <div id="floatExplainText"></div>
    </div>
  );
}
