# JavaScript Elocuente

Experiencia interactiva para estudiar el capítulo 1, **Valores, tipos y operadores**, de *Eloquent JavaScript*, cuarta edición en español. Incluye laboratorios, animaciones, escenas 3D y el sistema visual del proyecto.

## Requisitos para Windows

- Windows 10 o 11.
- [Node.js 24 LTS](https://nodejs.org/) o una versión compatible con Vite 8 (Node.js 20.19+, 22.12+ o posterior).
- Visual Studio Code.

## Abrir el proyecto en Visual Studio Code

1. Descomprime `javascript-elocuente-windows.zip` en una carpeta de tu elección, por ejemplo `Documentos\\javascript-elocuente`.
2. Abre Visual Studio Code.
3. Selecciona **Archivo → Abrir carpeta...** y elige la carpeta descomprimida, que contiene `package.json`.
4. Abre una terminal integrada desde **Terminal → Nuevo terminal**.

## Instalar dependencias y ejecutar

En la terminal integrada de Visual Studio Code ejecuta:

```powershell
npm ci
npm run dev
```

Cuando Vite muestre una dirección local, normalmente `http://localhost:3000/`, ábrela en el navegador. Si el puerto 3000 está ocupado, Vite indicará otro puerto disponible. Detén el servidor con `Ctrl+C`.

La portada inicia el capítulo interactivo. La biblioteca del sistema de diseño está disponible en `http://localhost:3000/studio.html`.

## Comprobaciones opcionales

```powershell
npm test
npm run build
npm run preview
```

`npm run preview` sirve la compilación generada en `dist`. Usa la dirección local que indique la terminal.

## Archivos principales

- `src/chapter/`: contenido, demostraciones, cálculos y escena 3D del capítulo.
- `src/player.js`, `src/wave.js` y `src/art.js`: reproducción, diagramas SVG y arte original.
- `src/chapter/style.css` y `src/style.css`: estilos del capítulo y del estudio.
- `docs/`: matriz de cobertura, arquitectura e informe de pruebas.
- `AGENTS.md`: directrices permanentes del proyecto.

La escena 3D necesita WebGL 2. Si no está disponible, el laboratorio muestra su alternativa bidimensional.

## Fuente educativa

La teoría se basa en *Eloquent JavaScript*, cuarta edición, de Marijn Haverbeke, traducción de midudev. El libro está bajo licencia [CC BY-NC 3.0](https://creativecommons.org/licenses/by-nc/3.0/) y los ejemplos del libro están disponibles bajo MIT.
