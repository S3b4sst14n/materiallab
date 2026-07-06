/* ======================================================================
   BASE DE DATOS DE MATERIALES
   Propiedades normalizadas 0-100:
   meltRes: resistencia a fundirse/deformarse con calor (alto = aguanta más calor)
   ductility: capacidad de deformarse sin romper
   brittleness: fragilidad (alto = se rompe de golpe)
   hardness: dureza superficial
   corrosionRes: resistencia a la corrosión
   ====================================================================== */
export const MATERIALS = [
  {id:'acero', name:'Acero', cat:'Metal', color:'#9aa7bd', meltRes:55, ductility:55, brittleness:20, hardness:55, corrosionRes:25},
  {id:'inox', name:'Acero inoxidable', cat:'Metal', color:'#c7d0e0', meltRes:70, ductility:55, brittleness:18, hardness:60, corrosionRes:88},
  {id:'aluminio', name:'Aluminio', cat:'Metal', color:'#d7dde6', meltRes:35, ductility:70, brittleness:12, hardness:30, corrosionRes:62},
  {id:'titanio', name:'Titanio', cat:'Metal', color:'#b7c2d6', meltRes:85, ductility:60, brittleness:15, hardness:58, corrosionRes:92},
  {id:'cobre', name:'Cobre', cat:'Metal', color:'#e08a5b', meltRes:45, ductility:80, brittleness:8, hardness:25, corrosionRes:55},
  {id:'alumina', name:'Alúmina', cat:'Cerámico', color:'#e7e2d8', meltRes:97, ductility:5, brittleness:92, hardness:95, corrosionRes:95},
  {id:'sic', name:'Carburo de Silicio', cat:'Cerámico', color:'#6b6f78', meltRes:99, ductility:4, brittleness:90, hardness:96, corrosionRes:90},
  {id:'pvc', name:'PVC', cat:'Polímero', color:'#cfe8f2', meltRes:10, ductility:30, brittleness:35, hardness:15, corrosionRes:78},
  {id:'pet', name:'PET', cat:'Polímero', color:'#bfe6e0', meltRes:14, ductility:35, brittleness:30, hardness:14, corrosionRes:60},
  {id:'pe', name:'Polietileno', cat:'Polímero', color:'#d9f0c8', meltRes:9, ductility:60, brittleness:10, hardness:8, corrosionRes:80},
  {id:'nylon', name:'Nylon', cat:'Polímero', color:'#f0e3c8', meltRes:18, ductility:55, brittleness:18, hardness:22, corrosionRes:52},
  {id:'pc', name:'Policarbonato', cat:'Polímero', color:'#d8eaf7', meltRes:20, ductility:65, brittleness:12, hardness:25, corrosionRes:55},
  {id:'fibravidrio', name:'Fibra de Vidrio', cat:'Compuesto', color:'#f3e9c9', meltRes:60, ductility:15, brittleness:55, hardness:50, corrosionRes:78},
  {id:'fibracarbono', name:'Fibra de Carbono', cat:'Compuesto', color:'#3a3f47', meltRes:90, ductility:10, brittleness:60, hardness:70, corrosionRes:90},
];

/* Categorías de dureza (usado por el laboratorio de rayado) */
export function getHardCategory(mat){
  const h = mat.hardness;
  if(h <= 20) return 'soft';
  if(h <= 45) return 'medium';
  if(h <= 75) return 'hard';
  return 'veryhard';
}
export const HARD_CAT = {
  soft:    {label:'Blando',   rmColor:'linear-gradient(90deg,#ff5c5c,#ff9a5c)', rmPct:18},
  medium:  {label:'Medio',    rmColor:'linear-gradient(90deg,#ffb454,#ffd700)', rmPct:42},
  hard:    {label:'Duro',     rmColor:'linear-gradient(90deg,#3f8cff,#39e6e0)', rmPct:68},
  veryhard:{label:'Muy duro', rmColor:'linear-gradient(90deg,#8a6bff,#c084fc)', rmPct:96},
};

/* Ambientes de la cámara de corrosión */
export const ENV_DATA = {
  agua:{label:'Agua', color:'rgba(80,160,255,0.5)', aggressiveness:0.4},
  salada:{label:'Agua salada', color:'rgba(60,200,180,0.5)', aggressiveness:0.75},
  acido:{label:'Ácido', color:'rgba(180,255,80,0.5)', aggressiveness:1.1},
  industrial:{label:'Ambiente industrial', color:'rgba(255,170,80,0.5)', aggressiveness:0.9},
};
