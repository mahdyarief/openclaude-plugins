// Opt-in guard for dirty forms on hash routes. A blocked navigation restores the previous URL
// without firing another hashchange, and the browser's own unload prompt covers tab closes.
export function createNavGuard({
  isDirty,
  message = "Leave without saving your changes?",
  confirm = window.confirm.bind(window),
} = {}) {
  let current = location.hash;

  const onHashChange = () => {
    if (!isDirty()) {
      current = location.hash;
      return;
    }
    if (confirm(message)) {
      current = location.hash;
      return;
    }
    history.replaceState(null, "", `${location.pathname}${location.search}${current}`);
  };

  const onBeforeUnload = (event) => {
    if (!isDirty()) return;
    event.preventDefault();
    event.returnValue = message;
  };

  window.addEventListener("hashchange", onHashChange);
  window.addEventListener("beforeunload", onBeforeUnload);

  return {
    get blocked() {
      return isDirty();
    },
    destroy() {
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("beforeunload", onBeforeUnload);
    },
  };
}
