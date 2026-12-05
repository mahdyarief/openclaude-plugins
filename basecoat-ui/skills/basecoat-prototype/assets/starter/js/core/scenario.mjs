export function createScenario(chapter) {
  let position = 0;

  return {
    get step() {
      return chapter.steps[position] ?? null;
    },
    observe(signal) {
      const { route, event, id } = this.step?.done ?? {};

      if (route !== undefined) {
        if (signal.route === route) this.skip();
        return;
      }

      if (event !== undefined && event === signal.event && (id === undefined || id === signal.id)) {
        this.skip();
      }
    },
    skip() {
      if (this.step) position += 1;
    },
  };
}
