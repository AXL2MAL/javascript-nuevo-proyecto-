import "@fontsource-variable/inter/wght.css";
import "./style.css";
import { animate, scroll } from "motion";
import { ribbon } from "./art.js";
import { createPlayer } from "./player.js";
import { signalSteps } from "./signal.js";
import { createWave } from "./wave.js";

const $ = (id) => document.getElementById(id);
$("sculpture").innerHTML = ribbon();
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let stopScroll;
function configureScroll() {
  stopScroll?.();
  const art = $("sculpture").firstElementChild;
  art.style.transform = "";
  if (!reduced.matches) {
    const animation = animate(
      art,
      { y: [0, 28], rotate: [0, -5] },
      { ease: "linear" },
    );
    const detach = scroll(animation, {
      target: $("sistema"),
      offset: ["start start", "end start"],
    });
    stopScroll = () => {
      detach();
      animation.cancel();
    };
  }
}
configureScroll();
const draw = createWave($("plot"));
const duration = 12000;
let position = 0,
  running = false;
const rows = signalSteps.map(() =>
  $("code").querySelector("pre").appendChild(document.createElement("span")),
);
const timeLabel = (ms) => "0:" + String(Math.floor(ms / 1000)).padStart(2, "0");
const fill = (input) =>
  input.style.setProperty(
    "--fill",
    ((input.value - input.min) / (input.max - input.min)) * 100 + "%",
  );
const playIcon =
  '<svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path d="M4 2l10 6-10 6z"/></svg>';
const pauseIcon =
  '<svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path d="M3 2h4v12H3zm6 0h4v12H9z"/></svg>';
const player = createPlayer(duration, (state) => {
  position = state.position;
  if (running !== state.running || !$("play").firstChild) {
    running = state.running;
    $("play").innerHTML = running
      ? pauseIcon + "Pausar"
      : playIcon + "Reproducir";
  }
  const progress = position / duration;
  $("seek").value = position;
  fill($("seek"));
  $("time").textContent = timeLabel(position) + " / 0:12";
  const trace = draw(
    progress,
    Number($("amp").value) / 100,
    Number($("freq").value),
  );
  const step = Math.min(2, Math.floor(progress * 3));
  signalSteps.forEach((instruction, i) => {
    rows[i].classList.toggle("active", i === step);
    rows[i].textContent =
      instruction.code + (i <= step ? "  // " + trace[i].toFixed(2) : "");
  });
});
function parameters() {
  $("ampOut").value = (Number($("amp").value) / 100).toFixed(2);
  $("freqOut").value = Number($("freq").value).toFixed(1) + " ciclos";
  for (const id of ["amp", "freq"]) fill($(id));
  player.refresh();
}
parameters();
$("play").onclick = () => (running ? player.pause() : player.play());
$("reset").onclick = player.reset;
$("seek").oninput = (e) => player.seek(Number(e.target.value));
$("speed").onchange = (e) => player.rate(Number(e.target.value));
$("amp").oninput = $("freq").oninput = parameters;
document.querySelectorAll("[data-view]").forEach((button) => {
  button.onclick = () => {
    document.querySelectorAll("[data-view]").forEach((tab) => {
      const selected = tab === button;
      tab.setAttribute("aria-pressed", selected);
      $(tab.dataset.view).hidden = !selected;
    });
  };
});
document.querySelector(".step").onclick = () => {
  player.pause();
  player.seek(((Math.min(2, Math.floor(position / 4000)) + 1) % 3) * 4000);
};
reduced.addEventListener("change", () => {
  configureScroll();
  if (reduced.matches) player.pause();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) player.pause();
});
const palette = ["#202027", "#696973", "#7761CF", "#B9A7FA", "#FBFBFD"];
for (const hex of palette) {
  const swatch = document.createElement("div");
  swatch.style.background = swatch.title = hex;
  swatch.setAttribute("aria-label", hex);
  document.querySelector(".swatches").append(swatch);
}
const links = Array.from(document.querySelectorAll("nav a"));
function updateNav() {
  const bottom =
    window.innerHeight + window.scrollY >=
    document.documentElement.scrollHeight - 2;
  const selected = bottom
    ? links.at(-1)
    : links
        .filter(
          (a) =>
            document.querySelector(a.hash).getBoundingClientRect().top < 140,
        )
        .at(-1) || links[0];
  links.forEach((a) => {
    a.classList.toggle("current", a === selected);
    if (a === selected) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  });
}
window.addEventListener("scroll", updateNav, { passive: true });
updateNav();
