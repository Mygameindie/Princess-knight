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

  // Dress 2 has a low neckline, so the outer lines in the underlying skin
  // sprites can poke out above the fabric. Remove just those lines in
  // temporary render copies, never in the original character textures.
  function wearingDress2(p = 0) {
    const item = window.dressUpCatalog?.[p]?.dress?.items?.dress2;
    return p === 0 && window.selectedClothes?.[p]?.dress === "dress2" &&
      item?.img?.complete && !item.img._failed && item.img.naturalWidth > 0 &&
      window._modeName !== "shower";
  }

  const seamCopies = new WeakMap();
  const seamSpecs = {
    L: { x0: 335, x1: 383, sampleX: 384 },
    R: { x0: 468, x1: 516, sampleX: 467 },
  };
  function chestWithoutOuterSeam(img, side) {
    if (!img) return null;
    if (seamCopies.has(img)) return seamCopies.get(img);
    try {
      // Keep the entire source image and its original pixel coordinates.
      // If the source artwork changes dimensions, do not resize or crop it
      // to fit the seam coordinates, and leave the new artwork untouched.
      const width = img.naturalWidth || img.width;
      const height = img.naturalHeight || img.height;
      if (width !== 851 || height !== 1134) return null;
      const c = document.createElement("canvas");
      c.width = width; c.height = height;
      const cx = c.getContext("2d", { willReadFrequently: true });
      cx.drawImage(img, 0, 0);
      const { x0, x1, sampleX } = seamSpecs[side];
      const y0 = 620, y1 = 725;
      const skin = cx.getImageData(sampleX, 650, 1, 1).data;
      if (skin[3] < 250) return null;
      const im = cx.getImageData(x0, y0, x1 - x0, y1 - y0);
      const patch = document.createElement("canvas");
      patch.width = c.width; patch.height = c.height;
      const px = patch.getContext("2d");
      const strokes = px.createImageData(im.width, im.height);
      for (let i = 0; i < im.data.length; i += 4) {
        const d = im.data, a = d[i + 3];
        if (a < 6 || d[i] > skin[0] + 2 || d[i + 1] > skin[1] + 2 ||
            d[i + 2] > skin[2] + 2 ||
            d[i] + d[i + 1] + d[i + 2] >= skin[0] + skin[1] + skin[2] - 6) continue;
        for (let k = 0; k < 3; k++) d[i + k] = strokes.data[i + k] = skin[k];
        strokes.data[i + 3] = Math.min(255, a * 4);
      }
      cx.putImageData(im, x0, y0);
      px.putImageData(strokes, x0, y0);
      const result = { art: c, patch };
      seamCopies.set(img, result);
      return result;
    } catch (_) { return null; }
  }

  proto.buildArt = function (...args) {
    const imgs = args[0];
    // Both skin sprites exist only on the girl; preserve the original art
    // for every other outfit and for the boy.
    if (wearingDress2() && imgs?.chest_L && imgs?.chest_R) {
      const left = chestWithoutOuterSeam(imgs.chest_L, "L");
      const right = chestWithoutOuterSeam(imgs.chest_R, "R");
      if (left && right) args[0] = { ...imgs, chest_L: left.art, chest_R: right.art };
    }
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
  // Feed, Troll and other modes use the flat body rather than the ragdoll.
  // Cover the same strokes before the dress is drawn; skip filtered layer
  // passes (those are the ragdoll's clothing-only canvases).
  const flatSeams = [];
  for (const side of ["L", "R"]) {
    const im = new Image();
    im.onload = () => {
      const copy = chestWithoutOuterSeam(im, side);
      if (copy) flatSeams.push(copy.patch);
    };
    im.src = "images/parts/chest_" + side + ".png";
  }
  const drawOutfit = window.drawOutfitOverlay;
  if (typeof drawOutfit === "function") {
    window.drawOutfitOverlay = function (ctx, state, x, y, w, h, petIndex, only, layer) {
      const p = typeof petIndex === "number" ? petIndex : (window.activePetIndex || 0);
      if (!only && !layer && wearingDress2(p)) {
        for (const patch of flatSeams) ctx.drawImage(patch, x, y, w, h);
      }
      return drawOutfit.apply(this, arguments);
    };
  }
})();
