export function createRequestsApi(store) {
  const events = new EventTarget();

  return {
    events,
    list() {
      return store.read().requests;
    },
    get(id) {
      return this.list().find((request) => request.id === id);
    },
    approve(id) {
      const state = store.read();
      const request = state.requests.find((item) => item.id === id);

      if (!request) return { ok: false, error: "Request not found." };
      if (request.status !== "Pending") return { ok: false, error: "Only pending requests can be approved." };

      request.status = "Approved";
      store.commit(state);
      events.dispatchEvent(new CustomEvent("change", { detail: { event: "request:approved", id } }));
      return { ok: true, request };
    },
  };
}
