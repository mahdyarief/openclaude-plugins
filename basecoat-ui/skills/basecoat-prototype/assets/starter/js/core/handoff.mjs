// A chapter can leave a snapshot for another surface (for example desktop to a phone app).
// localStorage is shared by tabs on the origin, which is what makes "open this link on the other
// device" testable without a backend.
const PREFIX = "basecoat-handoff-";

export function saveHandoff(key, payload) {
  try {
    localStorage.setItem(`${PREFIX}${key}`, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function readHandoff(key, isValid) {
  try {
    const raw = localStorage.getItem(`${PREFIX}${key}`);
    if (!raw) return null;
    const payload = JSON.parse(raw);
    if (typeof payload?.route !== "string" || !payload.state) return null;
    if (isValid && !isValid(payload.state)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function clearHandoff(key) {
  try {
    localStorage.removeItem(`${PREFIX}${key}`);
  } catch {
    // Ignore storage access errors.
  }
}
