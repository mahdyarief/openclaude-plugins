export function createStore({ key, version, seed, isValid, persist }) {
  let state = structuredClone(seed);
  let storage;
  let warning = "";

  if (persist) {
    let saved;
    try {
      storage = window.localStorage;
      saved = storage.getItem(key);
    } catch {
      warning = "Browser storage is unavailable. Changes may be lost on reload.";
    }

    if (saved) {
      try {
        const snapshot = JSON.parse(saved);
        if (snapshot?.version === version && isValid(snapshot.state)) {
          state = snapshot.state;
        }
      } catch {
        // A malformed snapshot falls back to the current fixture.
      }
    }
  }

  return {
    read() {
      return structuredClone(state);
    },
    commit(next) {
      if (!isValid(next)) throw new TypeError("Invalid prototype state");
      state = structuredClone(next);
      if (!storage) return;

      try {
        storage.setItem(key, JSON.stringify({ version, state }));
        warning = "";
      } catch {
        warning = "Changes are kept for this visit. Browser storage could not save them.";
      }
    },
    reset() {
      try {
        storage?.removeItem(key);
      } catch {
        warning = "Browser storage could not be cleared. Try again after enabling site storage.";
        return false;
      }

      state = structuredClone(seed);
      if (storage) warning = "";
      return true;
    },
    get warning() {
      return warning;
    },
  };
}
