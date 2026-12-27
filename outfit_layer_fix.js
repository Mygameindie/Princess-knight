// Princess-knight's per-game layering: the garment sits over the head/neck.
// Apply to both pets without modifying the shared ragdoll engine or its physics.
(() => {
  const proto = window.PetRagdoll && window.PetRagdoll.Ragdoll.prototype;
  if (!proto || typeof proto.buildArt !== "function") return;

  const buildArt = proto.buildArt;
  const upperClothing = new Set([
    "body_over", "garment_mesh",
    "arm_L_cloth", "arm_R_cloth",
    "arm_L_round_cloth", "arm_R_round_cloth",
  ]);

  proto.buildArt = function (...args) {
    const result = buildArt.apply(this, args);
    const parts = this.parts;
    if (!Array.isArray(parts)) return result;

    // Keep the head's own pivot and face art; only change its draw position.
    // Put it immediately behind the first upper-clothing layer, preserving
    // the order of the original body, sleeve, garment and collar layers.
    const headIndex = parts.findIndex(part => part.id === "head");
    const topIndex = parts.findIndex(part => upperClothing.has(part.id));
    if (topIndex >= 0 && headIndex > topIndex) {
      const [head] = parts.splice(headIndex, 1);
      parts.splice(topIndex, 0, head);
    }
    return result;
  };
})();

