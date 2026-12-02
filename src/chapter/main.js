import "@fontsource-variable/inter/wght.css";
import { animate, inView, scroll } from "motion";
import { topics } from "./content.js";
import { mountLab } from "./labs.js";
import { readProgress, writeProgress } from "./progress.js";
import { evaluateArithmetic } from "./math.js";
import "./style.css";

const state = readProgress();
const completed = new Set(
  Array.isArray(state.completed) ? state.completed : [],
);
const save = () => {
  state.completed = [...completed];
  writeProgress(state);
};
const theme = document.querySelector("#theme");
function setTheme(dark) {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  theme.textContent = dark ? "Modo claro" : "Modo oscuro";
  theme.setAttribute("aria-pressed", String(dark));
}
setTheme(state.dark ?? matchMedia("(prefers-color-scheme: dark)").matches);
theme.onclick = () => {
  state.dark = theme.getAttribute("aria-pressed") !== "true";
  setTheme(state.dark);
  save();
};

const index = document.querySelector("#indice ol");
const container = document.querySelector("#topics");
function renderMastery() {
  document.querySelector("#mastery").textContent =
    topics.filter(([id]) => completed.has(id)).length +
    " de " +
    topics.length +
    " comprendidos";
}
const elements = topics.map(
  (
    [id, title, pages, theory, essential, question, options, correct, hint],
    i,
  ) => {
    const li = document.createElement("li");
    const link = document.createElement("a");
    link.href = "#" + id;
    link.textContent = title;
    li.append(link);
    index.append(li);
    const section = document.createElement("section");
    section.id = id;
    section.className = "topic topic-" + id;
    const pdf = pages
      .split("–")
      .map((n) => Number(n) + 12)
      .join("–");
    section.innerHTML =
      '<header class="topic-heading"><p class="source">LIBRO ' +
      pages +
      " · PDF " +
      pdf +
      '</p><h2></h2><p class="theory"></p></header><div class="experiment"></div><div class="study"><details><summary>Apunte esencial</summary><p></p></details><details class="flash"><summary>Tarjeta de estudio</summary><p></p><details><summary>Ver reverso</summary><p></p></details></details><details class="question"><summary>Comprobar comprensión</summary><div class="quiz"></div></details></div><label class="complete"><input type="checkbox"> Marcar como comprendido</label><div class="topic-nav"></div>';
    section.querySelector("h2").textContent = title;
    section.querySelector(".theory").textContent = theory;
    section.querySelector(".study p").textContent = essential;
    const flash = section.querySelector(".flash");
    flash.querySelector("p").textContent = question;
    flash.querySelector("details p").textContent =
      options[correct] + ". " + essential;
    const quiz = section.querySelector(".quiz");
    quiz.innerHTML =
      '<fieldset><legend></legend></fieldset><button type="button">Comprobar</button> <button type="button" class="hint">Pedir pista</button><p class="feedback" aria-live="polite"></p>';
    quiz.querySelector("legend").textContent = question;
    options.forEach((option, j) => {
      const label = document.createElement("label");
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = "q-" + id;
      radio.value = j;
      label.append(radio, option);
      quiz.querySelector("fieldset").append(label);
    });
    const feedback = quiz.querySelector(".feedback");
    let hintLevel = 0;
    quiz.querySelector(".hint").onclick = () => {
      feedback.textContent = hintLevel++
        ? hint
        : "Revisa el apunte esencial y prueba el laboratorio.";
    };
    quiz.querySelector("button").onclick = () => {
      const choice = quiz.querySelector("input:checked");
      feedback.textContent = !choice
        ? "Selecciona una opción."
        : Number(choice.value) === correct
          ? "Correcto. " + essential
          : "Inténtalo otra vez o pide una pista.";
    };
    const check = section.querySelector(".complete input");
    check.checked = completed.has(id);
    const mark = () => {
      link.classList.toggle("done", check.checked);
      renderMastery();
    };
    check.onchange = () => {
      if (check.checked) completed.add(id);
      else completed.delete(id);
      mark();
      save();
    };
    mark();
    const nav = section.querySelector(".topic-nav");
    for (const [offset, prefix] of [
      [-1, "← "],
      [1, "Siguiente · "],
    ]) {
      if (!topics[i + offset]) continue;
      const a = document.createElement("a");
      a.href = "#" + topics[i + offset][0];
      a.textContent = prefix + topics[i + offset][1];
      nav.append(a);
    }
    container.append(section);
    mountLab(section.querySelector(".experiment"), id);
    return { section, link };
  },
);

const review = document.querySelector("#review .experiment");
review.innerHTML =
  '<div class="concept-map"><h3>Mapa del capítulo</h3><div></div></div><details><summary>Tabla de operadores</summary><table><thead><tr><th>Familia</th><th>Operadores</th><th>Uso</th></tr></thead><tbody><tr><td>Aritmética</td><td>+ − * / %</td><td>Combinar números</td></tr><tr><td>Texto</td><td>+</td><td>Concatenar</td></tr><tr><td>Comparación</td><td>&lt; &gt; &lt;= &gt;= == != === !==</td><td>Producir un booleano</td></tr><tr><td>Lógica</td><td>&amp;&amp; || ??</td><td>Elegir un operando</td></tr><tr><td>Unarios</td><td>− ! typeof</td><td>Operar sobre un valor</td></tr><tr><td>Condicional</td><td>?:</td><td>Seleccionar una rama</td></tr></tbody></table></details><details><summary>Apuntes 80/20</summary><p>Identifica primero el tipo de cada operando, después la operación que ocurre antes. Usa paréntesis si dudas del orden. Distingue las comparaciones estrictas de las que convierten tipos. Antes de elegir || o ??, decide si quieres conservar cero o texto vacío.</p></details><form class="assessment"><h3>Evaluación final</h3><div></div><button>Calificar</button><output aria-live="polite"></output></form><form class="challenge"><h3>Reto de integración</h3><p>Usa los pesos activos de 00001101. Escribe una expresión que agrupe su suma antes de multiplicarla por 2. El resultado debe ser 26.</p><label>Expresión <input maxlength="180" required placeholder="Escribe tu expresión"></label><button>Comprobar reto</button><details><summary>Pista</summary><p>Los pesos activos son 8, 4 y 1. Usa paréntesis alrededor de la suma.</p></details><output aria-live="polite"></output></form>';
for (const [label, id] of [
  ["Números", "numbers"],
  ["Cadenas", "strings"],
  ["Booleanos", "boolean"],
  ["Valores vacíos", "empty"],
]) {
  const a = document.createElement("a");
  a.href = "#" + id;
  a.textContent = label;
  review.querySelector(".concept-map div").append(a);
}
const assessment = review.querySelector(".assessment");
const questions = topics.filter((_, i) => [0, 3, 5, 8, 12, 13].includes(i));
questions.forEach((topic, i) => {
  const label = document.createElement("label");
  label.textContent = topic[5];
  const select = document.createElement("select");
  select.required = true;
  select.append(
    new Option("Selecciona una respuesta", ""),
    ...topic[6].map((option, j) => new Option(option, "answer-" + j)),
  );
  label.append(select);
  assessment.querySelector("div").append(label);
});
assessment.onsubmit = (event) => {
  event.preventDefault();
  const score = [...assessment.querySelectorAll("select")].filter(
    (field, i) => field.selectedIndex - 1 === questions[i][7],
  ).length;
  assessment.querySelector("output").textContent =
    score +
    " de " +
    questions.length +
    " correctas. Puedes revisar los microtemas y volver a intentar.";
};
const challenge = review.querySelector(".challenge");
challenge.onsubmit = (event) => {
  event.preventDefault();
  const out = challenge.querySelector("output");
  try {
    const source = challenge.querySelector("input").value;
    const { value, steps } = evaluateArithmetic(source);
    const integrated =
      value === 26 &&
      steps.length === 3 &&
      steps.slice(0, 2).every((step) => step.operation.includes(" + ")) &&
      steps.at(-1).operation.includes(" * ") &&
      (source.match(/\d+(?:\.\d*)?/g) ?? [])
        .map(Number)
        .sort((a, b) => a - b)
        .join() === "1,2,4,8";
    out.textContent = integrated
      ? "Correcto. Los pesos suman 13 y el producto da 26."
      : "Resultado: " +
        value +
        ". Comprueba los pesos y el orden de las operaciones.";
  } catch (error) {
    out.textContent = error.message;
  }
};

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let stop = [];
function motion() {
  stop.forEach((cleanup) => cleanup());
  stop = [];
  if (reduced.matches) return;
  stop.push(
    scroll(
      (progress) => {
        const art = document.querySelector(".data-art");
        art.style.setProperty("--scroll-shift", progress * 35 + "px");
      },
      {
        target: document.querySelector(".chapter-hero"),
        offset: ["start start", "end start"],
      },
    ),
  );
  stop.push(
    inView(".topic-heading", (element) => {
      const animation = animate(
        element,
        { opacity: [0.55, 1], y: [12, 0] },
        { duration: 0.55 },
      );
      return () => animation.complete();
    }),
  );
}
motion();
reduced.addEventListener("change", () => {
  motion();
  if (reduced.matches)
    document.querySelector(".data-art").style.removeProperty("--scroll-shift");
});
const reading = document.querySelector("#reading");
let previous;
function updateReading() {
  const max = document.documentElement.scrollHeight - innerHeight;
  const p = Math.round(Math.min(1, Math.max(0, scrollY / (max || 1))) * 100);
  reading.setAttribute("aria-valuenow", p);
  reading.firstElementChild.style.transform = "scaleX(" + p / 100 + ")";
  const active = elements
    .filter(({ section }) => section.getBoundingClientRect().top < 165)
    .at(-1);
  if (active === previous) return;
  previous?.link.removeAttribute("aria-current");
  active?.link.setAttribute("aria-current", "location");
  previous = active;
}
addEventListener("scroll", updateReading, { passive: true });
new ResizeObserver(updateReading).observe(container);
updateReading();
