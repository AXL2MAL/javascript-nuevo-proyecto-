# JavaScript Elocuente

La identidad visual del proyecto es **Apple Style Learning**. Inspírate en el ritmo editorial, el espacio y la precisión de las presentaciones de producto. Crea composiciones, ilustraciones, iconos y textos propios.

## Diseño

- Usa las variables de color, superficie, radio y movimiento de `src/style.css`. Predominan los blancos y grises claros, con lavanda como acento y superficies oscuras para las demostraciones técnicas.
- Emplea Inter Variable, titulares expresivos, espacio generoso, jerarquía clara, esquinas redondeadas, sombras sutiles y degradados con una función visual concreta.
- Adapta cada composición al concepto. El Bento Grid sirve para agrupar elementos relacionados. Alterna diagramas, secuencias y composiciones editoriales cuando lo requiera el microtema.
- Diseña desde pantallas estrechas hasta escritorio. Mantén controles accesibles por teclado, foco visible, etiquetas en español y contraste legible.

## Interacción

- Prioriza Motion para animaciones vinculadas al desplazamiento, CSS para transiciones y SVG para diagramas animados. Introduce Three.js solo cuando la profundidad espacial aporte valor educativo demostrable.
- Reutiliza el reloj de `src/player.js` para sincronizar simulaciones, inspección paso a paso, reproducción, pausa, reinicio, posición y velocidad. Mantén los controles cerca de su visualización.
- Respeta `prefers-reduced-motion` desde la primera carga y al cambiar la preferencia. Mantén toda la información y el avance manual disponibles.
- Las muestras del sistema son demostraciones instrumentales. Incorpora contenido educativo o capítulos únicamente a petición expresa.

## Desarrollo

Usa `npm ci` para instalar dependencias, `npm run dev` para iniciar el estudio y `npm run build` para validar la compilación. Verifica cambios de interacción en escritorio y móvil, con teclado y movimiento reducido.

## Contenido y arquitectura

- Usa el PDF de la cuarta edición en español como única fuente teórica. Conserva el orden y la terminología, redacta explicaciones propias y cita páginas impresas y páginas del PDF. Actualiza la matriz de cobertura al ampliar el material. Mantén la atribución y licencia de la fuente.
- La ruta principal aloja el capítulo 1 y `/studio.html` conserva la biblioteca del sistema visual. En el capítulo, usa azul en acciones y verde para el progreso, con las variantes de contraste de `src/chapter/style.css`.
- Separa teoría y ejemplos, laboratorios, escenas, evaluación y persistencia. Cada microtema incluye una referencia, una demostración interactiva, una pregunta con pistas, una tarjeta y un apunte esencial.
- Ejecuta los ejemplos mediante funciones predefinidas. Para entradas aritméticas usa la gramática acotada y rechaza sintaxis ajena. Mantén fuera del contexto de la aplicación la ejecución de código arbitrario.
- Carga Three.js bajo demanda, prueba la alternativa 2D y libera los recursos al salir de la escena.
- Ejecuta `npm test` y `npm run build`. Comprueba con navegador la navegación, el cálculo, el progreso guardado y la alternativa WebGL. Conserva los detalles de verificación en `docs/pruebas.md`.
