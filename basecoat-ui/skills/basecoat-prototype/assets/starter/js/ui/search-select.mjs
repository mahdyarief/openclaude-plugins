// Opt-in searchable select over Basecoat markup. Sync and async sources share one path, and the
// hidden input keeps native FormData submission working.
export function createSearchSelect(root, { name, label, options = [], load, emptyLabel = "No results" } = {}) {
  const input = root.querySelector('input[role="combobox"]');
  const list = root.querySelector('[role="listbox"]');
  if (!input || !list) throw new TypeError("search-select needs a combobox and a listbox");

  const fieldName = name || root.dataset.name;
  const hidden = document.createElement("input");
  hidden.type = "hidden";
  if (fieldName) hidden.name = fieldName;
  root.append(hidden);

  let items = [];
  let active = -1;
  let request = 0;
  const owns = (query) => load
    ? Promise.resolve(load(query))
    : options.filter((item) => item.label.toLowerCase().includes(query.trim().toLowerCase()));

  function render() {
    list.replaceChildren();
    if (!items.length) {
      const empty = document.createElement("li");
      empty.className = "px-3 py-2 text-sm text-muted-foreground";
      empty.textContent = emptyLabel;
      list.append(empty);
      return;
    }
    items.forEach((item, index) => {
      const option = document.createElement("li");
      option.id = `${list.id}-${index}`;
      option.role = "option";
      option.className = "cursor-pointer rounded-sm px-3 py-2 text-sm";
      option.textContent = item.label;
      option.setAttribute("aria-selected", String(index === active));
      if (index === active) option.dataset.active = "";
      option.addEventListener("pointerdown", (event) => event.preventDefault());
      option.addEventListener("click", () => choose(index));
      list.append(option);
    });
  }

  function setOpen(open) {
    list.hidden = !open;
    input.setAttribute("aria-expanded", String(open));
    if (!open) {
      active = -1;
      input.removeAttribute("aria-activedescendant");
    }
  }

  function move(step) {
    if (!items.length) return;
    active = (active + step + items.length) % items.length;
    input.setAttribute("aria-activedescendant", `${list.id}-${active}`);
    render();
  }

  function choose(index) {
    const item = items[index];
    if (!item) return;
    hidden.value = item.value;
    input.value = item.label;
    items = [];
    setOpen(false);
    hidden.dispatchEvent(new Event("change", { bubbles: true }));
  }

  const controller = new AbortController();
  const { signal } = controller;

  input.addEventListener("input", async () => {
    const query = input.value;
    hidden.value = "";
    const token = ++request;
    const result = await owns(query);
    // A slower earlier request must not replace the list for the latest query.
    if (token !== request || input.value !== query) return;
    items = result;
    active = -1;
    render();
    setOpen(items.length > 0);
  }, { signal });

  input.addEventListener("focus", async () => {
    if (list.hidden) input.dispatchEvent(new Event("input"));
  }, { signal });

  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (list.hidden) input.dispatchEvent(new Event("input"));
      else move(event.key === "ArrowDown" ? 1 : -1);
    } else if (event.key === "Enter" && !list.hidden && active >= 0) {
      event.preventDefault();
      choose(active);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }, { signal });

  input.addEventListener("blur", () => setOpen(false), { signal });

  return {
    get value() {
      return hidden.value;
    },
    set(next) {
      const item = options.find((option) => option.value === next);
      if (!item) return false;
      choose(options.indexOf(item));
      return true;
    },
    destroy() {
      controller.abort();
      hidden.remove();
    },
  };
}
