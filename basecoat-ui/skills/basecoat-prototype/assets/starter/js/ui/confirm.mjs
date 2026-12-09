// Opt-in confirmation built from Basecoat's dialog markup. Resolves true only when the user
// confirms; Cancel, Escape, and a backdrop click all resolve false.
export function confirmAction({
  title,
  detail,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
} = {}) {
  return new Promise((resolve) => {
    const dialog = document.createElement("dialog");
    dialog.className = "dialog";
    dialog.setAttribute("aria-labelledby", "runtime-confirm-title");
    dialog.setAttribute("aria-describedby", "runtime-confirm-detail");

    const wrapper = document.createElement("div");
    const header = document.createElement("header");
    const heading = document.createElement("h2");
    heading.id = "runtime-confirm-title";
    heading.textContent = title || confirmLabel;
    header.append(heading);

    const section = document.createElement("section");
    const copy = document.createElement("p");
    copy.id = "runtime-confirm-detail";
    copy.textContent = detail || "";
    section.append(copy);

    const footer = document.createElement("footer");
    const form = document.createElement("form");
    form.method = "dialog";
    form.className = "actions";
    const cancel = document.createElement("button");
    cancel.className = "btn";
    cancel.dataset.variant = "outline";
    cancel.value = "cancel";
    cancel.textContent = cancelLabel;
    const confirm = document.createElement("button");
    confirm.className = "btn";
    confirm.dataset.variant = destructive ? "destructive" : "primary";
    confirm.value = "confirm";
    confirm.textContent = confirmLabel;
    form.append(cancel, confirm);
    footer.append(form);

    wrapper.append(header, section, footer);
    dialog.append(wrapper);
    document.body.append(dialog);

    const finish = (result) => {
      dialog.removeEventListener("close", onClose);
      dialog.remove();
      resolve(result);
    };
    const onClose = () => finish(dialog.returnValue === "confirm");

    dialog.addEventListener("close", onClose);
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      dialog.close("cancel");
    });
    dialog.showModal();
    cancel.focus();
  });
}
