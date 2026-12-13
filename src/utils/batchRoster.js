/**
 * Returns paid registrations belonging strictly to a specific regular batch.
 * Mirrors backend batchController.js scoping so Overview cards, Batches table,
 * and View Roster modals always display the exact same students and counts.
 */
export const getBatchRoster = (batch, registrations = []) => {
  if (!batch) return [];
  const batchIdStr = String(batch._id || "");
  const workshopSlug = batch.workshopId?.slug || "";

  return registrations.filter((r) => {
    if (r.paymentStatus !== "completed") return false;
    if (r.registrationType === "special_event") return false;

    if (r.batchId && String(r.batchId) === batchIdStr) {
      return true;
    }

    if (workshopSlug) {
      return r.workshopId === workshopSlug && r.slot === batch.slotTime;
    }

    return r.slot === batch.slotTime;
  });
};
