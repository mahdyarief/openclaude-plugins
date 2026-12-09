export const STYLE_STORAGE_KEY = "basecoat-style";
export const DENSITY_STORAGE_KEY = "basecoat-density";
export const DENSITY_IDS = ["comfortable", "compact", "dense"];
export const THEME_MODE_KEY = "themeMode";
// Only used when styles/version.json is missing; that file is the single source.
export const BASECOAT_VERSION_FALLBACK = "1.3.0";

export async function loadVersion() {
  try {
    const response = await fetch("./styles/version.json");
    if (!response.ok) return BASECOAT_VERSION_FALLBACK;
    const data = await response.json();
    return typeof data.basecoat === "string" ? data.basecoat : BASECOAT_VERSION_FALLBACK;
  } catch (error) {
    return BASECOAT_VERSION_FALLBACK;
  }
}

export async function loadPresets() {
  try {
    const response = await fetch("./styles/presets.json");
    if (!response.ok) return [];
    return await response.json();
  } catch (error) {
    return [];
  }
}

export function getInitialStyle(projectStyle, presets) {
  const url = new URL(location.href);
  const fromUrl = url.searchParams.get("style");
  if (fromUrl && presets.some((preset) => preset.id === fromUrl)) {
    return fromUrl;
  }
  try {
    const stored = localStorage.getItem(STYLE_STORAGE_KEY);
    if (stored && presets.some((preset) => preset.id === stored)) {
      return stored;
    }
  } catch (error) {
    // Ignore storage access errors.
  }
  if (projectStyle && presets.some((preset) => preset.id === projectStyle)) {
    return projectStyle;
  }
  return presets[0] ? presets[0].id : null;
}

export function applyStyle(styleId, presets, version = BASECOAT_VERSION_FALLBACK) {
  const preset = (presets || []).find((item) => item.id === styleId);
  if (!preset) return styleId;

  const packLink = document.getElementById("bc-pack");
  const themeLink = document.getElementById("bc-theme");
  const fontsLink = document.getElementById("bc-fonts");
  if (packLink) {
    packLink.href = `https://cdn.jsdelivr.net/npm/basecoat-css@${version}/dist/basecoat-${preset.pack}.cdn.min.css`;
  }
  if (themeLink) {
    themeLink.href = `./styles/themes/${preset.theme}.css`;
  }
  if (fontsLink) {
    fontsLink.href = preset.fonts.href;
  }

  const root = document.documentElement;
  root.style.setProperty("--font-sans", `'${preset.fonts.sans}', system-ui, sans-serif`);
  root.style.setProperty("--font-heading", `'${preset.fonts.heading}', system-ui, sans-serif`);
  root.style.setProperty("--font-mono", `'${preset.fonts.mono}', ui-monospace, monospace`);

  try {
    localStorage.setItem(STYLE_STORAGE_KEY, styleId);
  } catch (error) {
    // Ignore storage access errors.
  }
  return styleId;
}

export function getInitialDensity(projectDensity) {
  const fromUrl = new URL(location.href).searchParams.get("density");
  if (fromUrl && DENSITY_IDS.includes(fromUrl)) return fromUrl;
  try {
    const stored = localStorage.getItem(DENSITY_STORAGE_KEY);
    if (stored && DENSITY_IDS.includes(stored)) return stored;
  } catch (error) {
    // Ignore storage access errors.
  }
  return DENSITY_IDS.includes(projectDensity) ? projectDensity : "comfortable";
}

export function applyDensity(densityId) {
  if (!DENSITY_IDS.includes(densityId)) return null;
  document.documentElement.dataset.density = densityId;
  try {
    localStorage.setItem(DENSITY_STORAGE_KEY, densityId);
  } catch (error) {
    // Ignore storage access errors.
  }
  return densityId;
}

export function isDev() {
  return new URL(location.href).searchParams.has("dev");
}

export function initThemeMode() {
  let mode = "system";
  try {
    mode = localStorage.getItem(THEME_MODE_KEY) || "system";
  } catch (error) {
    // Ignore storage access errors.
  }
  const isDark =
    mode === "dark" ||
    (mode === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", isDark);
}

export function toggleDark() {
  const isDark = document.documentElement.classList.contains("dark");
  const next = isDark ? "light" : "dark";
  try {
    localStorage.setItem(THEME_MODE_KEY, next);
  } catch (error) {
    // Ignore storage access errors.
  }
  document.documentElement.classList.toggle("dark", next === "dark");
}