import { createScenario } from "./core/scenario.mjs";
import { createStore } from "./core/store.mjs";
import { createRequestsApi } from "./demo/api.mjs";
import { isValidState, seed } from "./demo/fixtures.mjs";
import { journeys } from "./demo/journeys.mjs";
import { renderPage } from "./demo/views.mjs";
import { localize, message } from "./messages.mjs";
import { project } from "./project.mjs";
import {
  DENSITY_IDS, applyDensity, applyStyle, getInitialDensity, getInitialStyle, initThemeMode, isDev,
  loadPresets, loadVersion, toggleDark,
} from "./style.mjs";

initThemeMode();

document.documentElement.lang = project.locale;
document.title = project.name;
document.querySelector(".brand").textContent = project.name;
document.querySelector("#view-home").content.querySelector("h1").textContent = project.name;
localize(document);

const url = new URL(location.href);
const scenarioId = url.searchParams.get("scenario");

const [presets, version] = await Promise.all([loadPresets(), loadVersion()]);
const initialStyle = getInitialStyle(project.style, presets);
applyStyle(initialStyle, presets, version);
const initialDensity = getInitialDensity(project.density);
applyDensity(initialDensity);
const freeUse = scenarioId === null;
const chapter = journeys.flatMap((journey) => journey.chapters).find((item) => item.id === scenarioId);
const scenario = chapter ? createScenario(chapter) : null;
const unknownScenario = !freeUse && !chapter;
const homeURL = "./#/";
const store = createStore({
  key: `basecoat-${project.id}`,
  version: 1,
  seed: chapter?.seed ?? seed,
  isValid: isValidState,
  persist: freeUse,
});
const api = createRequestsApi(store);

const outlet = document.getElementById("screen");
const mode = document.getElementById("mode");
const guide = document.getElementById("guide");
const instruction = document.getElementById("guide-instruction");
const restart = document.getElementById("restart");
const skip = document.getElementById("skip");
const reset = document.getElementById("reset");
const resetDialog = document.getElementById("reset-dialog");
const storageStatus = document.getElementById("storage-status");

if (chapter) {
  history.replaceState(null, "", `#${chapter.startRoute}`);
  document.getElementById("guide-title").textContent = message(chapter.title);
  guide.hidden = false;
}

function renderGuide() {
  if (!scenario) return;

  outlet.querySelector("[data-highlight]")?.removeAttribute("data-highlight");
  const step = scenario.step;
  const guidance = message(step?.instruction ?? "Scenario complete. You can keep exploring this run or return to the prototype.");
  if (instruction.textContent !== guidance) instruction.textContent = guidance;
  if (!step && document.activeElement === skip) restart.focus();
  skip.hidden = !step;

  if (step?.target) {
    const target = [...outlet.querySelectorAll("[data-tour]")]
      .find((node) => node.dataset.tour === step.target && !node.hidden);
    target?.setAttribute("data-highlight", "");
  }
}

function render({ focus = false, observeRoute = false } = {}) {
  const route = unknownScenario ? "/missing-scenario" : location.hash.slice(1) || "/";
  if (observeRoute) scenario?.observe({ route });

  if (chapter) {
    mode.textContent = `${message("Scenario")} · ${message(chapter.role)}`;
  } else {
    mode.textContent = freeUse && route !== "/" ? message("Free Use") : "";
  }
  reset.hidden = !freeUse;
  const warning = message(store.warning);
  if (storageStatus.textContent !== warning) storageStatus.textContent = warning;
  renderPage(outlet, route, { journeys, api, homeURL });

  if (unknownScenario) {
    outlet.querySelector("h1").textContent = message("Scenario unavailable");
    outlet.querySelector("p").textContent = message("Choose a scenario from the prototype home.");
  }
  renderGuide();
  if (focus) outlet.querySelector("h1").focus();
}

document.querySelector(".skip-link").addEventListener("click", (event) => {
  event.preventDefault();
  outlet.focus();
});
window.addEventListener("hashchange", () => render({ focus: true, observeRoute: true }));
api.events.addEventListener("change", ({ detail }) => {
  scenario?.observe(detail);
  render({ focus: true });
});
skip.addEventListener("click", () => {
  scenario.skip();
  renderGuide();
});
restart.addEventListener("click", () => location.reload());
reset.addEventListener("click", () => {
  resetDialog.returnValue = "";
  resetDialog.showModal();
});
resetDialog.addEventListener("close", () => {
  if (resetDialog.returnValue !== "reset") return;
  store.reset();
  render();
});

const stylePicker = document.getElementById("style-picker");
if (isDev() && stylePicker) {
  stylePicker.hidden = false;
  const styleSelect = document.getElementById("style-select");
  if (styleSelect) {
    styleSelect.innerHTML = presets
      .map((preset) => `<option value="${preset.id}">${preset.label}</option>`)
      .join("");
    styleSelect.value = initialStyle;
    styleSelect.addEventListener("change", () => applyStyle(styleSelect.value, presets, version));
  }
  const densitySelect = document.getElementById("density-select");
  if (densitySelect) {
    densitySelect.innerHTML = DENSITY_IDS
      .map((id) => `<option value="${id}">${message(id.charAt(0).toUpperCase() + id.slice(1))}</option>`)
      .join("");
    densitySelect.value = initialDensity;
    densitySelect.addEventListener("change", () => applyDensity(densitySelect.value));
  }
  document.getElementById("style-dark-toggle")?.addEventListener("click", toggleDark);
}

render();
