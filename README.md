# MaterialLab (React + Vite)

Versión componetizada del laboratorio virtual de ingeniería de materiales. El
comportamiento y el aspecto visual son idénticos al archivo original de un solo
`materiallab.html`; aquí el código está separado en componentes y módulos.

## Requisitos

- Node.js 18+ y npm

## Puesta en marcha

```bash
npm install      # instala dependencias
npm run dev      # servidor de desarrollo (http://localhost:5173)
npm run build    # genera la versión de producción en dist/
npm run preview  # sirve la build de producción localmente
```

> Se requiere conexión a internet en tiempo de ejecución: las fuentes (Google
> Fonts) y los iconos (Font Awesome) se cargan desde CDN, igual que en el original.

## Arquitectura

- **`src/App.jsx`** — composición y navegación. Todas las vistas quedan montadas
  a la vez y solo se alterna la clase `active` (igual que las `<section>` del
  original), lo que preserva el estado imperativo de cada laboratorio al navegar.
- **`src/components/`** — un componente por vista (`Intro`, `LabRoom`,
  `ThermalLab`, `PressLab`, `HardnessLab`, `CorrosionLab`) más piezas
  reutilizables (`UtilBar`, `FloatExplain`, `MaterialTray`). Solo renderizan el
  marcado; no contienen lógica de simulación.
- **`src/labs/`** — el "motor" imperativo de cada laboratorio (canvas, SVG,
  `requestAnimationFrame`, Web Audio, drag & drop). Cada archivo exporta una
  función `init…()` que el componente monta con `useEffect` y que devuelve una
  función de limpieza. El código es prácticamente idéntico al original.
- **`src/data/materials.js`** — modelo de datos compartido (`MATERIALS`,
  categorías de dureza, ambientes de corrosión).
- **`src/lib/`** — utilidades compartidas: `dom.js` (`$`, zonas de arrastre,
  `lighten`), `explain.js` (burbuja de observación), `character.js`
  (personaje-material arrastrable), `particles.js` (partículas).
- **`src/styles/`** — el CSS original dividido por área, importado en
  `main.jsx` en el mismo orden para conservar exactamente la cascada.

### Añadir un material

Agrega un objeto a `MATERIALS` en `src/data/materials.js`. Aparece
automáticamente en las bandejas de los cuatro laboratorios.
