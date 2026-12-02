import { createPlayer } from "../player.js";
import { evaluateArithmetic, format } from "./math.js";
import { examples } from "./examples.js";

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const weights = [128, 64, 32, 16, 8, 4, 2, 1];
const fixtures = [
  0,
  1,
  8,
  100,
  "5",
  "five",
  "",
  "usuario",
  "Agnes",
  false,
  true,
  null,
  undefined,
  NaN,
];
const escapeHtml = (text) =>
  String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const select = (name, options) =>
  "<label>" +
  name +
  "<select>" +
  options
    .map((v, i) => '<option value="' + i + '">' + escapeHtml(v) + "</option>")
    .join("") +
  "</select></label>";
const input = (name, attrs) =>
  "<label>" + name + "<input " + attrs + "></label>";
const button = (text) => '<button type="button">' + text + "</button>";

function interactive(host, controls, update) {
  host.innerHTML =
    '<div class="lab-controls">' +
    controls +
    '</div><output class="result" aria-live="polite"></output>';
  const fields = [...host.querySelectorAll("input,select")];
  const output = host.querySelector("output");
  const render = () => {
    try {
      output.textContent = update(...fields.map((field) => field.value));
    } catch (error) {
      output.textContent = error.message;
    }
  };
  host.addEventListener("input", render);
  render();
  return render;
}

function sourceExamples(host, list) {
  const panel = document.createElement("details");
  panel.className = "examples";
  panel.innerHTML =
    "<summary>Ejemplos del libro · " + list.length + "</summary>";
  const body = document.createElement("div");
  panel.append(body);
  const render = interactive(
    body,
    select(
      "Expresión",
      list.map(([s]) => s),
    ) +
      button("Ejecutar") +
      button("Reiniciar"),
    (i) => {
      const [source, run] = list[i];
      return source + "\n→ " + format(run());
    },
  );
  const [run, reset] = body.querySelectorAll("button");
  run.onclick = render;
  reset.onclick = () => {
    body.querySelector("select").selectedIndex = 0;
    render();
  };
  host.after(panel);
}

function bits(host) {
  host.innerHTML =
    '<div class="bit-grid">' +
    weights
      .map(
        (w) =>
          '<button type="button" aria-label="Bit de peso ' +
          w +
          '"><strong>0</strong><small>' +
          w +
          "</small></button>",
      )
      .join("") +
    '</div><output class="result" aria-live="polite"></output><div class="lab-controls">' +
    button("Demostrar 13") +
    button("Reiniciar") +
    "</div>";
  const cells = [...host.querySelectorAll(".bit-grid button")];
  let active = [],
    timer;
  function render() {
    cells.forEach((cell, i) => {
      const on = active.includes(weights[i]);
      cell.setAttribute("aria-pressed", on);
      cell.firstChild.textContent = on ? "1" : "0";
    });
    host.querySelector("output").textContent =
      weights.map((w) => Number(active.includes(w))).join("") +
      "  →  " +
      (active.join(" + ") || "0") +
      "  =  " +
      active.reduce((a, b) => a + b, 0);
  }
  cells.forEach(
    (cell, i) =>
      (cell.onclick = () => {
        clearInterval(timer);
        const weight = weights[i];
        active = active.includes(weight)
          ? active.filter((w) => w !== weight)
          : [...active, weight];
        render();
      }),
  );
  const [demo, reset] = host.querySelectorAll(".lab-controls button");
  reset.onclick = () => {
    clearInterval(timer);
    active = [];
    render();
  };
  demo.onclick = () => {
    reset.onclick();
    if (reduced.matches) {
      active = [8, 4, 1];
      render();
      return;
    }
    timer = setInterval(() => {
      active.push([8, 4, 1][active.length]);
      render();
      if (active.length === 3) clearInterval(timer);
    }, 320);
  };
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) clearInterval(timer);
  }).observe(host);
  render();
}

function values(host) {
  host.innerHTML =
    '<div class="memory"><div class="memory-fallback" aria-hidden="true">' +
    "<i></i>".repeat(16) +
    '</div></div><div class="lab-controls">' +
    button("Agrupar bits") +
    button("Liberar espacio") +
    '</div><output class="result" aria-live="polite">Bits disponibles</output>';
  const sceneHost = host.querySelector(".memory");
  let scene,
    loading = false,
    visible = false,
    grouped = false,
    unavailable = false;
  new IntersectionObserver(async ([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) {
      scene?.dispose();
      scene = undefined;
      return;
    }
    if (scene || loading || unavailable) return;
    loading = true;
    try {
      const { mountMemory } = await import("./scene.js");
      if (visible) {
        scene = mountMemory(sceneHost, reduced);
        scene.group(grouped);
      }
    } catch {
      unavailable = true;
    } finally {
      loading = false;
    }
  }).observe(sceneHost);
  const set = (value) => {
    grouped = value;
    sceneHost.classList.toggle("grouped", grouped);
    scene?.group(grouped);
    host.querySelector("output").textContent = grouped
      ? "Bits agrupados → valor disponible"
      : "Espacio disponible para reutilizar";
  };
  const [group, release] = host.querySelectorAll("button");
  group.onclick = () => set(true);
  release.onclick = () => set(false);
}

function arithmetic(host) {
  const presets = [
    "100 + 4 * 11",
    "(100 + 4) * 11",
    "1 - 2 + 1",
    "314 % 100",
    "144 % 12",
  ];
  host.innerHTML =
    '<div class="lab-controls">' +
    select("Ejemplos", presets) +
    input("Expresión", 'type="text" maxlength="180" value="100 + 4 * 11"') +
    button("Ejecutar") +
    '</div><ol class="steps"></ol><output class="result" aria-live="polite"></output><div class="residue" aria-hidden="true"></div><div class="lab-controls transport-controls">' +
    button("Reproducir") +
    button("Pausa") +
    button("Siguiente paso") +
    button("Reiniciar") +
    select("Velocidad", ["1×", "0.5×", "2×"]) +
    "</div>";
  const field = host.querySelector("input"),
    list = host.querySelector("ol"),
    out = host.querySelector("output"),
    residue = host.querySelector(".residue");
  const [preset, speed] = host.querySelectorAll("select");
  const [run, play, pause, next, reset] = host.querySelectorAll("button");
  let evaluation,
    position = 0,
    lastStep;
  const player = createPlayer(6000, ({ position: time }) => {
    position = time;
    if (!evaluation) return;
    const count = Math.min(
      evaluation.steps.length,
      Math.floor((time / 6000) * (evaluation.steps.length + 1)),
    );
    if (lastStep === count) return;
    lastStep = count;
    [...list.children].forEach((row, i) => {
      row.classList.toggle("evaluated", i < count);
      row.textContent =
        i < count
          ? evaluation.steps[i].operation +
            " = " +
            format(evaluation.steps[i].result)
          : "Operación pendiente";
    });
    out.textContent =
      count === evaluation.steps.length
        ? "Resultado → " + format(evaluation.value)
        : "Paso " + count + " / " + evaluation.steps.length;
  });
  function execute() {
    player.pause();
    try {
      evaluation = evaluateArithmetic(field.value);
      list.replaceChildren(
        ...evaluation.steps.map(() => document.createElement("li")),
      );
      residue.replaceChildren();
      const match = /^\s*(\d+)\s*%\s*(\d+)\s*$/.exec(field.value);
      if (
        match &&
        +match[1] <= 1000 &&
        +match[2] > 0 &&
        +match[1] / +match[2] < 16
      ) {
        const groups = Math.floor(+match[1] / +match[2]);
        for (let i = 0; i < groups; i++) {
          const chip = document.createElement("span");
          chip.textContent = match[2];
          residue.append(chip);
        }
        const rest = document.createElement("span");
        rest.textContent = "Residuo " + evaluation.value;
        rest.className = "rest";
        residue.append(rest);
      }
      lastStep = undefined;
      player.seek(0);
    } catch (error) {
      evaluation = undefined;
      list.replaceChildren();
      residue.replaceChildren();
      out.textContent = error.message;
    }
  }
  preset.onchange = () => {
    field.value = presets[preset.value];
    execute();
  };
  field.onkeydown = (event) => {
    if (event.key === "Enter") execute();
  };
  run.onclick = execute;
  play.onclick = () => {
    if (evaluation) player.play();
  };
  pause.onclick = player.pause;
  next.onclick = () => {
    player.pause();
    if (evaluation)
      player.seek(
        Math.min(6000, position + 6000 / (evaluation.steps.length + 1) + 1),
      );
  };
  reset.onclick = () => {
    preset.value = "0";
    field.value = presets[0];
    execute();
  };
  speed.onchange = () => player.rate([1, 0.5, 2][speed.value]);
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) player.pause();
  }).observe(host);
  reduced.addEventListener("change", () => {
    if (reduced.matches) player.pause();
  });
  execute();
}

function branch(host, controls, run) {
  interactive(host, controls, (...inputs) => {
    const trace = run(...inputs);
    const diagram = host.querySelector("svg");
    if (diagram) {
      diagram.dataset.branch = trace.branch;
      diagram.querySelector(".upper-label").textContent = trace.upper;
      diagram.querySelector(".lower-label").textContent = trace.lower;
    }
    return trace.message;
  });
  host
    .querySelector("output")
    .before(
      document
        .createRange()
        .createContextualFragment(
          '<svg class="branch" viewBox="0 0 430 110" role="img" aria-label="Diagrama de ramas"><path class="upper" d="M35 55H100Q130 55 147 32T194 24H400"/><path class="lower" d="M35 55H100Q130 55 147 78T194 86H400"/><circle cx="35" cy="55" r="7"/><text class="upper-label" x="210" y="19"/><text class="lower-label" x="210" y="81"/></svg>',
        ),
    );
  host.dispatchEvent(new Event("input"));
}

function strings(host) {
  const render = interactive(
    host,
    select("Vista", ["Unicode", "Escapes", "Concatenación", "Interpolación"]) +
      input("Texto", 'value="A🌊" maxlength="40"') +
      input("Número", 'type="number" value="100"'),
    (mode, text, n) => {
      const pieces = host.querySelector(".text-pieces");
      if (pieces) {
        const labels =
          mode === "2"
            ? ["con", "cat", "e", text]
            : mode === "3"
              ? [n + " / 2", "→", String(Number(n) / 2)]
              : Array.from(text);
        pieces.replaceChildren(
          ...labels.map((label, i) => {
            const tile = document.createElement("span");
            tile.style.setProperty("--index", i);
            tile.textContent = label;
            return tile;
          }),
        );
      }
      if (mode === "1") {
        const escaped =
          "Esta es la primera línea\nY esta es la segunda\t" + text + "\\";
        return JSON.stringify(escaped) + "\n↓\n" + escaped;
      }
      if (mode === "2")
        return (
          '"con" + "cat" + "e" + ' +
          format(text) +
          "\n con → concat → concate → " +
          ("con" + "cat" + "e" + text)
        );
      if (mode === "3")
        return (
          "`la mitad de " +
          n +
          " es ${" +
          n +
          " / 2}`\n" +
          `la mitad de ${n} es ${Number(n) / 2}`
        );
      return (
        Array.from(text)
          .map(
            (character) =>
              character +
              " → " +
              character
                .split("")
                .map(
                  (unit) =>
                    "0x" +
                    unit
                      .charCodeAt(0)
                      .toString(16)
                      .toUpperCase()
                      .padStart(4, "0"),
                )
                .join(" + "),
          )
          .join("\n") +
        "\n" +
        text.length +
        " posiciones de 16 bits"
      );
    },
  );
  host
    .querySelector("output")
    .insertAdjacentHTML(
      "beforebegin",
      '<div class="text-pieces" aria-hidden="true"></div>',
    );
  render();
}

const compare = {
  ">": (a, b) => a > b,
  "<": (a, b) => a < b,
  ">=": (a, b) => a >= b,
  "<=": (a, b) => a <= b,
  "==": (a, b) => a == b,
  "!=": (a, b) => a != b,
  "===": (a, b) => a === b,
  "!==": (a, b) => a !== b,
};

function coercion(host) {
  const ops = ["*", "-", "+", "==", "!=", "===", "!=="];
  interactive(
    host,
    select("Izquierda", fixtures.map(format)) +
      select("Operador", ops) +
      select("Derecha", fixtures.map(format)),
    (left, operation, right) => {
      const op = ops[operation],
        a = fixtures[left],
        b = fixtures[right];
      let x = a,
        y = b,
        value;
      if (op === "*" || op === "-" || op === "+") {
        const to =
          op === "+" && (typeof a === "string" || typeof b === "string")
            ? String
            : Number;
        x = to(a);
        y = to(b);
        value = op === "*" ? a * b : op === "-" ? a - b : a + b;
      } else {
        value = compare[op](a, b);
        if (
          (op === "==" || op === "!=") &&
          a != null &&
          b != null &&
          typeof a !== typeof b
        ) {
          x = Number(a);
          y = Number(b);
        }
      }
      const note =
        (op === "==" || op === "!=") && (a == null || b == null)
          ? "Regla de valores vacíos"
          : format(x) + " " + op + " " + format(y);
      return (
        format(a) +
        " " +
        op +
        " " +
        format(b) +
        "\n  ↓ " +
        note +
        "\n  → " +
        format(value)
      );
    },
  );
}

export function mountLab(host, id) {
  const toggle = (name) =>
    '<label class="toggle"><input type="checkbox">' + name + "</label>";
  const actualChecks = () =>
    [...host.querySelectorAll("input[type=checkbox]")].map(
      (control) => control.checked,
    );
  const handlers = {
    bits: () => bits(host),
    values: () => values(host),
    numbers: () =>
      interactive(
        host,
        select("Ancho", ["8 bits", "16 bits", "64 bits"]) +
          input("Probar un número", 'type="number" step="any" value="2.998e8"'),
        (i, value) => {
          if (value === "") throw Error("Introduce un número.");
          const n = Number(value);
          return (
            ["256", "65 536", "18 446 744 073 709 551 616"][i] +
            " patrones posibles\n" +
            format(n) +
            " → " +
            n.toExponential() +
            "\n" +
            (Number.isSafeInteger(n)
              ? "Entero dentro del rango consecutivo exacto"
              : "Fuera del rango de enteros seguros o valor fraccionario") +
            "\n0.1 + 0.2 → " +
            (0.1 + 0.2)
          );
        },
      ),
    arithmetic: () => arithmetic(host),
    special: () =>
      interactive(
        host,
        select(
          "Operación",
          examples.special.map(([s]) => s),
        ),
        (i) => format(examples.special[i][1]()) + " · number",
      ),
    strings: () => strings(host),
    unary: () =>
      interactive(
        host,
        select("Valor", fixtures.map(format)) +
          select("Operación", ["typeof", "- (unario)", "- 2 (binario)"]),
        (v, i) => {
          const value = fixtures[v];
          const result = [() => typeof value, () => -value, () => value - 2][
            i
          ]();
          return (
            "console.log(" +
            [
              "typeof " + format(value),
              "-(" + format(value) + ")",
              format(value) + " - 2",
            ][i] +
            ")\n→ " +
            format(result)
          );
        },
      ),
    boolean: () =>
      interactive(host, toggle("Encendido"), () =>
        actualChecks()[0] ? "true · encendido" : "false · apagado",
      ),
    compare: () =>
      interactive(
        host,
        input("Izquierda", 'value="Z" maxlength="40"') +
          select("Operador", Object.keys(compare).slice(0, 6)) +
          input("Derecha", 'value="a" maxlength="40"') +
          select("Tipo", ["Cadenas", "Números"]),
        (a, i, b, type) => {
          const op = Object.keys(compare)[i];
          const [x, y] = type === "1" ? [Number(a), Number(b)] : [a, b];
          const codes = (text) =>
            text
              .split("")
              .map((c) => c.charCodeAt(0))
              .join(" ");
          return (
            format(x) +
            " " +
            op +
            " " +
            format(y) +
            " → " +
            compare[op](x, y) +
            (type === "0" ? "\nCódigos: " + codes(a) + " | " + codes(b) : "")
          );
        },
      ),
    logic: () =>
      branch(
        host,
        toggle("A") +
          toggle("B") +
          select("Compuerta", ["AND · &&", "OR · ||", "NOT · !"]),
        (_a, _b, i) => {
          const [a, b] = actualChecks();
          const fn = [(x, y) => x && y, (x, y) => x || y, (x) => !x][i];
          const result = fn(a, b);
          const table = (
            i === "2"
              ? [[false], [true]]
              : [
                  [false, false],
                  [false, true],
                  [true, false],
                  [true, true],
                ]
          )
            .map((inputs) => inputs.join(" · ") + " → " + fn(...inputs))
            .join("\n");
          return {
            branch: result ? "upper" : "lower",
            upper: "true",
            lower: "false",
            message: "Resultado → " + result + "\n\n" + table,
          };
        },
      ),
    ternary: () =>
      branch(
        host,
        toggle("Condición verdadera") +
          input("Rama verdadera", 'type="number" value="1"') +
          input("Rama falsa", 'type="number" value="2"'),
        (_, yes, no) => {
          const [on] = actualChecks();
          return {
            branch: on ? "upper" : "lower",
            upper: "Verdadera · " + yes,
            lower: "Falsa · " + no,
            message: "Resultado → " + (on ? Number(yes) : Number(no)),
          };
        },
      ),
    empty: () =>
      interactive(
        host,
        select("Estado", ["null", "undefined", "Valor presente"]),
        (i) =>
          [
            "∅   null · ausencia",
            "∅   undefined · sin resultado significativo",
            "13  · valor presente",
          ][i],
      ),
    coerce: () => coercion(host),
    short: () =>
      branch(
        host,
        select("Izquierda", fixtures.map(format)) +
          select("Operador", ["||", "&&", "??", "?:"]) +
          select("Derecha", fixtures.map(format)),
        (left, i, right) => {
          const a = fixtures[left],
            b = fixtures[right],
            calls = [];
          function read(name, value) {
            calls.push(name);
            return value;
          }
          const result = [
            () => read("izquierda", a) || read("derecha", b),
            () => read("izquierda", a) && read("derecha", b),
            () => read("izquierda", a) ?? read("derecha", b),
            () =>
              read("condición", a) ? read("verdadera", b) : read("falsa", 0),
          ][i]();
          const upper =
            i === "3"
              ? calls.includes("verdadera")
              : !calls.includes("derecha");
          const rule = [
            "Izquierda convertible a true",
            "Izquierda convertible a false",
            "Izquierda distinta de null y undefined",
            "Condición convertible a true",
          ][i];
          return {
            branch: upper ? "upper" : "lower",
            upper: i === "3" ? "Rama verdadera" : "Conservar izquierda",
            lower: i === "3" ? "Rama falsa" : "Evaluar derecha",
            message:
              "Evaluado: " +
              calls.join(" → ") +
              "\n" +
              rule +
              " → " +
              upper +
              "\nResultado → " +
              format(result),
          };
        },
      ),
  };
  handlers[id]?.();
  if (id === "logic") {
    const combined = document.createElement("div");
    combined.className = "combined";
    host.append(combined);
    interactive(
      combined,
      input("Factor de 10 × n", 'type="number" value="10"') +
        input("Umbral", 'type="number" value="50"'),
      (n, threshold) => {
        const factor = Number(n),
          limit = Number(threshold);
        const product = 10 * factor;
        return (
          "1 + 1 == 2 && 10 * " +
          factor +
          " > " +
          limit +
          "\n2 == 2 && " +
          product +
          " > " +
          limit +
          "\ntrue && " +
          (product > limit) +
          " → " +
          (1 + 1 == 2 && 10 * factor > limit)
        );
      },
    );
  }
  if (examples[id]) sourceExamples(host, examples[id]);
}
