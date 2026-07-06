import { useState } from 'react';
import UtilBar from './components/UtilBar.jsx';
import FloatExplain from './components/FloatExplain.jsx';
import Intro from './components/Intro.jsx';
import LabRoom from './components/LabRoom.jsx';
import ThermalLab from './components/ThermalLab.jsx';
import PressLab from './components/PressLab.jsx';
import HardnessLab from './components/HardnessLab.jsx';
import CorrosionLab from './components/CorrosionLab.jsx';

/*
  Todas las vistas permanecen montadas (igual que las <section> del original);
  solo se alterna la clase `active` para mostrar/ocultar. Esto preserva el estado
  imperativo de cada laboratorio (canvas, SVG, animaciones) al navegar.
*/
export default function App(){
  const [view, setView] = useState('view-intro');

  function navigate(id){
    setView(id);
    window.scrollTo(0, 0);
  }

  return (
    <>
      <UtilBar />

      <Intro        active={view === 'view-intro'}     navigate={navigate} />
      <LabRoom      active={view === 'view-lab'}        navigate={navigate} />
      <ThermalLab   active={view === 'view-thermal'}    navigate={navigate} />
      <PressLab     active={view === 'view-press'}      navigate={navigate} />
      <HardnessLab  active={view === 'view-hardness'}   navigate={navigate} />
      <CorrosionLab active={view === 'view-corrosion'}  navigate={navigate} />

      <FloatExplain />
    </>
  );
}
