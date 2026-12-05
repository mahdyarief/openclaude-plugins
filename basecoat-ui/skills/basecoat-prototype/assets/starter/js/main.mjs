import { createScenario } from "./core/scenario.mjs";
import { createStore } from "./core/store.mjs";
import { createRequestsApi } from "./demo/api.mjs";
import { isValidState, seed } from "./demo/fixtures.mjs";
import { journeys } from "./demo/journeys.mjs";
import { renderPage } from "./demo/views.mjs";

const url = new URL(location.href);
const scenarioId = url.searchParams.get("scenario");
const freeUse = scenarioId === null;
const chapter = journeys.flatMap((journey) => journey.chapters).find((item) => item.id === scenarioId);
const scenario = chapter ? createScenario(chapter) : null;
const homeURL = "./#/";
const store = createStore({
  key: "basecoat-work-requests",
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
  document.getElementById("guide-title").textContent = chapter.title;
  guide.hidden = false;
}

function renderGuide() {
  if (!scenario) return;

  outlet.querySelector("[data-highlight]")?.removeAttribute("data-highlight");
  const step = scenario.step;
  const message = step?.instruction ?? "Scenario complete. You can keep exploring this run or return to the prototype.";
  if (instruction.textContent !== message) instruction.textContent = message;
  if (!step && document.activeElement === skip) restart.focus();
  skip.hidden = !step;

  if (step?.target) {
    const target = [...outlet.querySelectorAll("[data-tour]")]
      .find((node) => node.dataset.tour === step.target && !node.hidden);
    target?.setAttribute("data-highlight", "");
  }
}

function render({ focus = false, observeRoute = false } = {}) {
  const route = freeUse || chapter ? location.hash.slice(1) || "/" : "/missing-scenario";
  if (observeRoute) scenario?.observe({ route });

  mode.textContent = chapter ? `Scenario · ${chapter.role}` : freeUse && route !== "/" ? "Free Use" : "";
  reset.hidden = !freeUse;
  if (storageStatus.textContent !== store.warning) storageStatus.textContent = store.warning;
  renderPage(outlet, route, { journeys, api, homeURL });

  if (!freeUse && !chapter) {
    outlet.querySelector("h1").textContent = "Scenario unavailable";
    outlet.querySelector("p").textContent = "Choose a scenario from the prototype home.";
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

render();
