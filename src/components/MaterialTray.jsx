import { useEffect, useRef } from 'react';
import { MATERIALS } from '../data/materials.js';
import { makeCharacter } from '../lib/character.js';

/* Bandeja de materiales reutilizable. Rellena el contenedor con los personajes
   arrastrables (equivalente a fillTray del original). */
export default function MaterialTray({ id }){
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    c.innerHTML = '';
    MATERIALS.forEach(m => c.appendChild(makeCharacter(m, 60)));
  }, []);
  return <div className="material-tray" id={id} ref={ref}></div>;
}
