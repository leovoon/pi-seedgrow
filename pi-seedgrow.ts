import type {
  ExtensionAPI,
  ExtensionContext,
  WorkingIndicatorOptions,
} from "@earendil-works/pi-coding-agent";

// Unicode Private Use Area frames from the SeedGrow icon font (U+E910–U+E919).
// A seed grows into a full sprout, then sways in the wind while the agent works.
// Ghostty: font-codepoint-map = U+E910-U+E919=SeedGrow
// (U+E900-U+E904 belongs to the RunCat/icomoon range — do not use it here.)
// Font: ~/Library/Fonts/seedgrow.ttf (family "SeedGrow", hand-built, v1.4)
const SEEDGROW_INDICATOR: WorkingIndicatorOptions = {
  // Each frame carries a trailing space: pi's Loader joins frame + message with
  // a single space, so the extra space doubles the gap before the "Working" label
  // (the sprout glyph fills its whole cell, unlike a narrow braille dot).
  frames: [
    "\uE910 ", // buried seed
    "\uE911 ", // peeking
    "\uE912 ", // cracked
    "\uE913 ", // tip out
    "\uE914 ", // bare shoot
    "\uE915 ", // leaf buds
    "\uE916 ", // leaves opening
    "\uE917 ", // full sprout
    "\uE918 ", // sway left
    "\uE919 ", // sway right
  ],
  intervalMs: 167,
};

function applySeedGrowIndicator(ctx: ExtensionContext) {
  if (!ctx.hasUI) return;
  ctx.ui.setWorkingIndicator(SEEDGROW_INDICATOR);
}

export default function (pi: ExtensionAPI) {
  pi.on("session_start", async (_event, ctx) => {
    applySeedGrowIndicator(ctx);
  });
}
