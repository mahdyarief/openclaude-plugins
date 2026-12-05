// Synthetic examples for the starter. Record real fixture sources in PROTOTYPE.md.
export const seed = {
  requests: [
    {
      id: "demo-101",
      title: "Replace the meeting room display",
      requester: "Office operations",
      description: "The display in Meeting Room A flickers when a laptop connects. Review the replacement request.",
      status: "Pending",
    },
    {
      id: "demo-102",
      title: "Update visitor instructions",
      requester: "Facilities",
      description: "Update the arrival instructions to point visitors to the new reception desk.",
      status: "Pending",
    },
    {
      id: "demo-103",
      title: "Refresh the equipment inventory",
      requester: "IT support",
      description: "Add the latest equipment handover records to the shared inventory.",
      status: "Approved",
    },
  ],
};

export function isValidState(state) {
  if (!Array.isArray(state?.requests)) return false;

  const ids = new Set();
  for (const request of state.requests) {
    if (!request || !["id", "title", "requester", "description"].every((key) => typeof request[key] === "string")) {
      return false;
    }
    if (!/^[a-z0-9-]+$/.test(request.id) || ids.has(request.id)) return false;
    if (!["Pending", "Approved"].includes(request.status)) return false;
    ids.add(request.id);
  }

  return true;
}
