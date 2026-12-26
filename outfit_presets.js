// ===========================================================
// 🎀 outfit_presets.js — Save & apply whole outfit "looks"
// ===========================================================
//
//  A PRESET is a named set of clothes (and optional colors) that you can
//  apply to the pet with a single tap. Think of it as a saved outfit.
//
//  HOW TO ADD / EDIT A PRESET (one place — the list below):
//    1. Add an object to window.OUTFIT_PRESETS.
//    2. `clothes` maps a category -> the item id from outfit_config.js.
//       Categories: topUnderwear, bottomUnderwear, onepieceUnderwear,
//                   top, bottom, dress, bodysuit, jacket, shoes, hat.
//       Any category you leave out is treated as "None" (taken off).
//    3. `colors` is OPTIONAL. Map a category -> a color name:
//       Original, Red, Orange, Yellow, Green, Cyan, Blue, Purple, Pink.
//    4. Refresh. A button for the preset appears in the 🎀 Outfits panel.
//
//  Example:
//    { name: "Cool", emoji: "😎",
//      clothes: { top: "top1", bottom: "pants1", shoes: "shoes1" },
//      colors:  { top: "Blue", bottom: "Green" } }
//
//  DIFFERENT OUTFIT PER CHARACTER: the two characters don't wear the same
//  things (character 1 is a girl, character 2 is a boy — he has no dress or
//  skirt). Give a preset a `pet2` (or `pet1`) block to say what THAT
//  character wears for this look; the top-level clothes/colors are used for
//  everyone else. Example — girl wears a dress, boy wears top + pants:
//
//    { name: "Party", emoji: "🎀",
//      clothes: { dress: "dress1", shoes: "shoes1" },       // character 1
//      colors:  { dress: "Red" },
//      pet2: {                                               // character 2
//        clothes: { top: "top1", bottom: "pants1", shoes: "shoes1" },
//        colors:  { top: "Red" },
//      } }
//
//  You can write ids either way ("top1" or "top1_2") — they are translated to
//  the id that exists for the character being dressed, and anything the
//  character doesn't have (no item / missing PNG) is simply skipped.
//
//  NOTE: presets only use item ids that exist in outfit_config.js. If you add
//  new clothes there, you can reference them here right away.
// ===========================================================

window.OUTFIT_PRESETS = [
  {
    // Boy only: the shared preset UI skips entries with an empty name.
    get name() { return window.activePetIndex === 1 ? "princess" : ""; },
    emoji: "👑",
    pet2: { clothes: { dress: "dress1_2", bottomUnderwear: "bottomunderwear1_2", hat: "hat3_2", bow: "bow1_2" } },
    // A stale button must not change the girl if the selected pet has changed.
    get pet1() {
      return {
        clothes: { ...window.selectedClothes?.[0] },
        colors: { ...window.clothingColors?.[0] },
      };
    },
  },
  {
    // Girl only: the shared preset UI skips entries with an empty name.
    get name() { return window.activePetIndex === 1 ? "" : "knight"; },
    emoji: "🛡️",
    clothes: { topUnderwear: "topunderwear1", bottomUnderwear: "bottomunderwear1", top: "knight_top", bottom: "knight_pants", shoes: "knight_shoes", hat: "knight_hat" },
    // A stale button must not change the boy if the selected pet has changed.
    get pet2() {
      return {
        clothes: { ...window.selectedClothes?.[1] },
        colors: { ...window.clothingColors?.[1] },
      };
    },
  },
  {
    name: "Casual",
    emoji: "👕",
    clothes: { hat: "hat1", bow: "bow1",
      bottomUnderwear: "bottomunderwear1",shoes: "shoes1", socks: "socks1", hat: "hat1", dress: "dress1"},
	  pet2: {
      clothes: { bottomUnderwear: "boxers1_2", top: "top1_2", bottom: "pants1_2", shoes: "shoes1_2", hat: "hat1_2"},
  },
},
  {
    name: "Skirt Day",
    emoji: "🌸",
    clothes: { jacket: "jacket1",bottomUnderwear: "bottomunderwear1",shoes: "shoes1", socks: "socks1", hat: "hat1"},
    colors:  { top: "Pink", bottom: "Purple" },
    // Boy version: no skirt — same look with pants.
    pet2: {
      clothes: { bottomUnderwear: "bottomunderwear1_2",shoes: "shoes2_2", socks: "socks1_2",hat: "hat1_2" },
      colors:  { top: "Pink", bottom: "Purple" },
    },
  },
  {
    name: "Party Dress",
    emoji: "🎀",
    clothes: { dress: "dress1", shoes: "shoes1", socks: "socks1", hat: "hat1" },
    colors:  { dress: "Red", hat: "Yellow" },
    // Boy version: no dress — a red top + pants instead.
    pet2: {
      clothes: { top: "top1", bottom: "pants1", shoes: "shoes1", hat: "hat1" },
      colors:  { top: "Red", hat: "Yellow" },
    },
  },
  {
    name: "Comfy",
    emoji: "🩲",
    clothes: { topUnderwear: "topunderwear1", bottomUnderwear: "bottomunderwear1" },
    // Boy version: no top underwear — just boxers.
   
  },
  {
    name: "Swimsuit",
    emoji: "🩱",
    clothes: { topUnderwear: "topunderwear3", bottomUnderwear: "bottomunderwear3" },
    // Boy version: no one-piece — he swims in boxers.
    pet2: {
      clothes: { bottomUnderwear: "boxers1" },
      colors:  { bottomUnderwear: "Cyan" },
    },
  },
  {
    name: "Birthday Suit",
    emoji: "🚫",
    clothes: {}, // take everything off
  },
];

// Close the preset list when switching characters so girl-only entries never
// remain visible for the boy. Keep the shared engine unchanged.
(() => {
  const setActivePet = window.setActivePet;
  if (typeof setActivePet !== "function") return;
  window.setActivePet = function (...args) {
    const previous = window.activePetIndex;
    const result = setActivePet.apply(this, args);
    if (previous !== window.activePetIndex) {
      const panel = document.getElementById("preset-panel");
      if (panel) panel.style.display = "none";
    }
    return result;
  };
})();
