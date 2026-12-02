# Informe de pruebas del capítulo 1

| Comprobación | Resultado |
|---|---|
| Lectura de las páginas 22–33 del PDF y contraste con el temario | 15 microtemas con referencia y matriz de cobertura |
| `npm test` | 3 pruebas superadas. Incluyen trazas aritméticas, sintaxis rechazada, resultados originales y referencias |
| `npm run build` | Las dos rutas compilan. Vite advierte sobre el tamaño del recurso diferido Three.js |
| Chromium de escritorio y móvil, 1440 y 375 px | Revisión visual del hero en claro y oscuro. En móvil se comprobó el ancho del documento |
| Navegación y teclado | Acceso al capítulo, activación de bits con teclado y ruta del estudio |
| Laboratorios | Ejemplo 13, cálculos paso a paso, pausa y velocidad, coerción, Unicode y cortocircuito |
| WebGL | Escena con SwiftShader, actualización al agrupar, retirada del canvas al salir y alternativa con WebGL desactivado |
| Progreso y evaluación | Persistencia tras recargar, evaluación 6/6 y reto integrado |
| Movimiento reducido | Se mantuvieron los controles manuales y la demostración binaria se completó sin esperar animación |
| Consola | Sin excepciones de JavaScript en la navegación automatizada |

Para repetir las pruebas de integración, inicia Vite en el puerto 3000 y ejecuta `python tests/browser.py` con Playwright para Python y Chromium instalados. Puedes indicar el ejecutable con `CHAPTER_CHROMIUM` y el origen con `CHAPTER_TEST_URL`.
