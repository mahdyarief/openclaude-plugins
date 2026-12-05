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
    ],
  },
];
