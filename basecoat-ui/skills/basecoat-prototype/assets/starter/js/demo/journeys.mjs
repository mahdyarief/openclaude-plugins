export const journeys = [
  {
    title: "Request review",
    chapters: [
      {
        id: "review-request",
        title: "Approve a pending request",
        goal: "Review the request details and verify the status after approval.",
        role: "Reviewer",
        startRoute: "/requests",
        steps: [
          {
            target: "demo-101",
            instruction: "Open “Replace the meeting room display” to review its details.",
            done: { route: "/requests/demo-101" },
          },
          {
            target: "request-approve",
            instruction: "Approve the request and check that the status changes to Approved.",
            done: { event: "request:approved", id: "demo-101" },
          },
        ],
      },
      {
        id: "handoff-request",
        title: "Hand off an approved request",
        goal: "Approve on the desk, then continue on the field app with the same data.",
        role: "Reviewer",
        startRoute: "/requests",
        handoff: { label: "Continue in the field app" },
        steps: [
          {
            target: "demo-101",
            instruction: "Open “Replace the meeting room display” to review its details.",
            done: { route: "/requests/demo-101" },
            act: { click: "demo-101" },
          },
          {
            target: "request-approve",
            instruction: "Approve the request and check that the status changes to Approved.",
            done: { event: "request:approved", id: "demo-101" },
            act: { click: "request-approve" },
          },
        ],
      },
      {
        id: "resilient-playback",
        title: "Playback with a missing control",
        goal: "Show that playback skips a control that is not on the screen.",
        role: "Reviewer",
        startRoute: "/requests",
        steps: [
          {
            target: "no-such-control",
            instruction: "This control is absent, so playback skips the step.",
            done: { route: "/never" },
            act: { click: "no-such-control" },
          },
          {
            target: "demo-102",
            instruction: "Open “Update visitor instructions”.",
            done: { route: "/requests/demo-102" },
            act: { click: "demo-102" },
          },
          {
            target: "request-approve",
            instruction: "Approve the request.",
            done: { event: "request:approved", id: "demo-102" },
            act: { click: "request-approve" },
          },
        ],
      },
    ],
  },
];
