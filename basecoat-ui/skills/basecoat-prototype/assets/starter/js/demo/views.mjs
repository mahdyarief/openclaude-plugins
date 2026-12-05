import { localize, message } from "../messages.mjs";

function element(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function badge(status) {
  const node = element("span", message(status), "badge");
  node.dataset.variant = status === "Approved" ? "secondary" : "outline";
  return node;
}

function scenarioLink(chapter) {
  return `?scenario=${encodeURIComponent(chapter.id)}`;
}

function listScenarios(view, journeys) {
  const list = view.querySelector("[data-journeys]");

  for (const journey of journeys) {
    const section = document.createElement("section");
    section.append(element("h3", message(journey.title)));

    for (const chapter of journey.chapters) {
      const article = document.createElement("article");
      article.className = "scenario-row";
      const copy = document.createElement("div");
      copy.append(
        element("h4", message(chapter.title)),
        element("p", `${message(chapter.role)} · ${message(chapter.goal)}`, "muted"),
      );
      const link = element("a", message("Start scenario"), "btn");
      link.href = scenarioLink(chapter);
      link.setAttribute("aria-label", `${message("Start scenario")}: ${message(chapter.title)}`);
      link.dataset.variant = "outline";
      article.append(copy, link);
      section.append(article);
    }

    list.append(section);
  }
}

export function renderPage(outlet, route, { journeys, api, homeURL }) {
  const requestId = /^\/requests\/([^/]+)$/.exec(route)?.[1];
  const request = requestId && api.get(requestId);
  const page = route === "/" ? "home" : route === "/requests" ? "list" : request ? "detail" : "missing";
  const view = document.getElementById(`view-${page}`).content.cloneNode(true);
  localize(view);

  if (page === "home") {
    listScenarios(view, journeys);
  } else if (page === "list") {
    const list = view.querySelector("[data-requests]");
    const requests = api.list();
    if (!requests.length) {
      list.replaceWith(element("p", message("There are no requests yet."), "muted"));
    }

    for (const item of requests) {
      const row = document.createElement("li");
      const copy = document.createElement("div");
      const link = element("a", message(item.title));
      link.href = `#/requests/${encodeURIComponent(item.id)}`;
      link.dataset.tour = item.id;
      copy.append(link, element("p", message(item.requester), "muted"));
      row.append(copy, badge(item.status));
      list.append(row);
    }
  } else if (page === "detail") {
    view.querySelector("h1").textContent = message(request.title);
    view.querySelector("[data-status]").replaceWith(badge(request.status));
    view.querySelector("[data-requester]").textContent = message(request.requester);
    view.querySelector("[data-description]").textContent = message(request.description);
    const approve = view.querySelector("[data-tour='request-approve']");
    approve.hidden = request.status !== "Pending";
    approve.addEventListener("click", () => {
      const result = api.approve(request.id);
      if (!result.ok) outlet.querySelector("[role='alert']").textContent = message(result.error);
    });
  } else {
    view.querySelector("a").href = homeURL;
  }

  outlet.replaceChildren(view);
}
