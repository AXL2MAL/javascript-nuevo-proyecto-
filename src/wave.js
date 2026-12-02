import { envelopeAt, sampleSignal } from "./signal.js";
const ns = "http://www.w3.org/2000/svg";

export function createWave(container) {
  container.innerHTML =
    '<svg viewBox="0 0 760 150" role="img" aria-label="Onda armónica con amplitud y frecuencia ajustables" preserveAspectRatio="none"><defs><linearGradient id="waveColor"><stop stop-color="#8d79ce"/><stop offset=".45" stop-color="#d6c5ff"/><stop offset="1" stop-color="#aa90f4"/></linearGradient></defs><path d="M0 75H760" stroke="#9f90be" opacity=".32" stroke-dasharray="3 5"/><g fill="none" stroke="url(#waveColor)"></g><g id="cursor"><path d="M0 0V150" stroke="#c6b0ef" opacity=".38" stroke-dasharray="2 4"/><circle r="8" fill="#c9aefa" opacity=".18"/><circle r="3.5" fill="#e9dbff"/></g></svg>';
  const traces = Array.from({ length: 17 }, (_, i) => {
    const path = document.createElementNS(ns, "path");
    path.setAttribute("opacity", i === 0 ? 1 : 0.38 - i * 0.017);
    path.setAttribute("stroke-width", i === 0 ? 2 : 1);
    container.querySelector("g").append(path);
    return path;
  });
  const cursor = container.querySelector("#cursor");
  return function draw(progress, amplitude, frequency) {
    const phase = progress * Math.PI * 2;
    const wave = (x, trail) =>
      75 -
      amplitude *
        72 *
        Math.sin(x * frequency * Math.PI * 2 + phase - trail * 0.047) *
        envelopeAt(x) *
        (1 - trail * 0.023);
    traces.forEach((path, i) => {
      let d = "";
      for (let x = 0; x <= 760; x += 5)
        d += (x ? "L" : "M") + x + " " + wave(x / 760, i).toFixed(2);
      path.setAttribute("d", d);
    });
    const x = (0.34 + progress) % 1;
    cursor.setAttribute("transform", "translate(" + x * 760 + " 0)");
    const trace = sampleSignal(x, amplitude, frequency, phase);
    cursor
      .querySelectorAll("circle")
      .forEach((c) => c.setAttribute("cy", 75 - 72 * trace.at(-1)));
    return trace;
  };
}
