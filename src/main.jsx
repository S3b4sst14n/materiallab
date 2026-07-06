import { createRoot } from 'react-dom/client';
import App from './App.jsx';

// Hojas de estilo, importadas en el mismo orden que el <style> del archivo original
// para preservar exactamente la cascada.
import './styles/base.css';
import './styles/intro.css';
import './styles/labroom.css';
import './styles/labpage.css';
import './styles/thermal.css';
import './styles/press.css';
import './styles/hardness.css';
import './styles/corrosion.css';

createRoot(document.getElementById('root')).render(<App />);
