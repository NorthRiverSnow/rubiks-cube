import type { Sticker, StickerColor } from "../../cube/stickers";
import { addFirstLayerSteps } from "./firstLayer";
import { addLastLayerSteps } from "./lastLayer";
import { centerColorsOf, isCubeSolved, isLayerSolved } from "./pieces";
import { addSecondLayerSteps } from "./secondLayer";
import { FLIP_OVER } from "./sides";
import { addStep, type SolveDraft, type SolveStep } from "./steps";

/**
 * 初心者向けの段ごとのそろえ方で、stickers の状態から全面をそろえる手順。
 * firstColor は 1 段目の色（そろえ始めるときに、上に向けた面の中心の色）。
 * 1 段目は上に向けてそろえ、キューブをひっくり返して、2 段目と 3 段目は 1 段目を下にしてそろえる。
 * 1 段目がそろって下にあれば、2 段目から始める。firstColor の中心が上にも下にも無ければ throw する。
 */
export function solveStepsOf(
  stickers: readonly Sticker[],
  firstColor: StickerColor,
): readonly SolveStep[] {
  if (isCubeSolved(stickers)) {
    return [];
  }
  const start: SolveDraft = { stickers, steps: [] };
  const firstDown = addFirstLayerStepsWithFlips(start, firstColor);
  return addLastLayerSteps(addSecondLayerSteps(firstDown)).steps;
}

function addFirstLayerStepsWithFlips(draft: SolveDraft, firstColor: StickerColor): SolveDraft {
  const centers = centerColorsOf(draft.stickers);
  if (centers.D === firstColor && isLayerSolved(draft.stickers, -1)) {
    return draft;
  }
  if (centers.U !== firstColor && centers.D !== firstColor) {
    throw new Error(`1 段目の色（${firstColor}）の中心が、上にも下にも無い`);
  }
  const firstUp =
    centers.U === firstColor
      ? draft
      : addStep(draft, { kind: "turn-first-up" }, FLIP_OVER, lowerLayerStickersOf(draft));
  const built = addFirstLayerSteps(firstUp);
  return addStep(built, { kind: "turn-first-down" }, FLIP_OVER, upperLayerStickersOf(built));
}

function upperLayerStickersOf(draft: SolveDraft): Sticker[] {
  return draft.stickers.filter((sticker) => sticker.position[1] === 1);
}

function lowerLayerStickersOf(draft: SolveDraft): Sticker[] {
  return draft.stickers.filter((sticker) => sticker.position[1] === -1);
}
