import { readHandoff, saveHandoff } from "./core/handoff.mjs";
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
const playing = url.searchParams.has("play");

const [presets, version] = await Promise.all([loadPresets(), loadVersion()]);
const initialStyle = getInitialStyle(project.style, presets);
applyStyle(initialStyle, presets, version);
const initialDensity = getInitialDensity(project.density);
applyDensity(initialDensity);
const chapter = journeys.flatMap((journey) => journey.chapters).find((item) => item.id === scenarioId);
const handoff = url.searchParams.has("handoff") ? readHandoff(project.id, isValidState) : null;
const freeUse = scenarioId === null && handoff === null;
const scenario = chapter ? createScenario(chapter) : null;
const unknownScenario = !freeUse && !chapter && !handoff;
const homeURL = "./#/";
const store = createStore({
  key: `basecoat-${project.id}`,
  version: 1,
  seed: handoff?.state ?? chapter?.seed ?? seed,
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
} else if (handoff) {
  history.replaceState(null, "", `#${handoff.route}`);
  document.getElementById("guide-title").textContent = message("Handoff");
  guide.hidden = false;
}

let handoffSaved = false;
let playedIndex = -1;

function playNext() {
  if (!playing || !scenario?.step || scenario.index === playedIndex) return;
  const act = scenario.step.act;
  if (!act?.click) return;

  const target = [...outlet.querySelectorAll("[data-tour]")]
    .find((node) => node.dataset.tour === act.click && !node.hidden);
  const blocked =
    !target || target.disabled || target.getAttribute("aria-disabled") === "true" || target.closest("[inert]");
  playedIndex = scenario.index;

  if (blocked) {
    // A demo that cannot press a control skips the step instead of clicking something else.
    scenario.skip();
    render();
    return;
  }
  target.click();
}

function renderGuide() {
  if (!scenario) {
    if (!handoff) return;
    const guidance = message(handoff.label ?? "Continue on this device");
    if (instruction.textContent !== guidance) instruction.textContent = guidance;
    skip.hidden = true;
    return;
  }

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

  if (!step && chapter?.handoff && !handoffSaved) {
    handoffSaved = saveHandoff(project.id, {
      chapter: chapter.id,
      role: chapter.role,
      route: location.hash.slice(1) || "/",
      state: store.read(),
      label: chapter.handoff.label,
    });
  }

  if (playing) queueMicrotask(playNext);
}

function render({ focus = false, observeRoute = false } = {}) {
  const route = unknownScenario ? "/missing-scenario" : location.hash.slice(1) || "/";
  if (observeRoute) scenario?.observe({ route });

  if (chapter) {
    mode.textContent = `${message("Scenario")} · ${message(chapter.role)}`;
  } else if (handoff) {
    mode.textContent = message("Handoff");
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
