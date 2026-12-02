# Arquitectura

La aplicación usa los módulos JavaScript, Vite, Motion y las convenciones visuales del repositorio. Vite compila dos entradas independientes. El capítulo abre en la ruta principal y el estudio en `/studio.html`.

| Módulo | Responsabilidad |
|---|---|
| `content.js`, `examples.js` | Temario, páginas, apuntes, preguntas y expresiones originales |
| `main.js` | Vista del capítulo, índice, evaluación final y seguimiento de lectura |
| `labs.js` | Controles, trazas interactivas y diagramas |
| `math.js` | Analizador aritmético de precedencia y reducción, con longitud y sintaxis acotadas |
| `scene.js` | Escena Three.js de agrupación de bits. Se importa al entrar en vista y libera los recursos al salir |
| `progress.js` | Preferencia de tema y conceptos comprendidos en LocalStorage |
| `src/player.js` | Reloj compartido para los controles de reproducción |
| `style.css` | Paleta, composición responsive, transiciones y movimiento reducido |

## Límites

- La memoria tridimensional es conceptual. CSS proyecta los bloques del hero y del laboratorio binario, mientras que la agrupación de valores permite explorar capas mediante Three.js. Si WebGL 2 no está disponible, se usa la representación 2D.
- La calculadora acepta literales numéricos, paréntesis, negación y operadores aritméticos. Los demás laboratorios exponen parámetros y casos predefinidos. Cada resultado se obtiene mediante las operaciones de JavaScript correspondientes.
- El almacenamiento es por navegador y origen. El progreso de lectura se calcula durante el desplazamiento y las marcas de comprensión se guardan localmente.
- Vite emite un aviso de tamaño para el módulo dinámico de Three.js, de aproximadamente 526 kB minificado y 130 kB comprimido. El capítulo puede leerse y usarse antes de cargarlo.
