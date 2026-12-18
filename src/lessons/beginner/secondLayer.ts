import type { Sticker, StickerColor } from "../../cube/stickers";
import { faceOf } from "../../cube/stickers";
import { isSameVector } from "../../cube/vectors";
import { centerColorsOf, isPieceSolved, pieceWith, positionOf, positionOfPiece } from "./pieces";
import { extendStepDraft, startStepDraft, turnStepDraftUntil, type StepDraft } from "./stepDraft";
import { movesFromFront, isSideFace, LEFT_OF, RIGHT_OF, SIDE_FACES, type SideFace } from "./sides";
import { addStep, type SolveDraft } from "./steps";

/** 上の段の、手前の辺を、手前と右の間へ入れる決まった手の並び。 */
const RIGHT_INSERT = "U R U' R' U' F' U F";

/** 上の段の、手前の辺を、手前と左の間へ入れる決まった手の並び。 */
const LEFT_INSERT = "U' L' U L U F U' F'";

/** 2 段目の辺 4 個を、1 個ずつ入れるステップを追加する。1 段目は下の段にある前提。そろっている部品は飛ばす。 */
export function addSecondLayerSteps(draft: SolveDraft): SolveDraft {
  return SIDE_FACES.reduce(addSecondEdgeStep, draft);
}

function addSecondEdgeStep(draft: SolveDraft, front: SideFace): SolveDraft {
  const centers = centerColorsOf(draft.stickers);
  const colors = [centers[front], centers[RIGHT_OF[front]]];
  const piece = pieceWith(draft.stickers, colors);
  if (isPieceSolved(piece, centers)) {
    return draft;
  }
  const raised = raiseSecondEdge(startStepDraft(draft.stickers), colors);
  const inserted = insertSecondEdge(raised, colors);
  return addStep(draft, { kind: "second-edge", colors }, inserted.moves, piece);
}

/** 2 段目にあって、そろっていない辺を、右へ入れる決まった手の並びを 1 回使って、上の段へ出す。 */
function raiseSecondEdge(draft: StepDraft, colors: readonly StickerColor[]): StepDraft {
  const position = positionOfPiece(pieceWith(draft.stickers, colors));
  if (position[1] === 1) {
    return draft;
  }
  const slot = SIDE_FACES.find((front) =>
    isSameVector(positionOf([front, RIGHT_OF[front]]), position),
  );
  if (slot === undefined) {
    throw new Error("2 段目の辺の場所が分からない");
  }
  return extendStepDraft(draft, movesFromFront(RIGHT_INSERT, slot));
}

/** 上の段の辺を、横を向いたシールの色と中心の色が同じ面まで回してから、上を向いたシールの色の面の側へ入れる。 */
function insertSecondEdge(draft: StepDraft, colors: readonly StickerColor[]): StepDraft {
  const sideStickerOf = (stickers: readonly Sticker[]): Sticker => {
    const side = pieceWith(stickers, colors).find((sticker) => sticker.normal[1] === 0);
    if (side === undefined) {
      throw new Error("上の段の辺に、横を向いたシールが無い");
    }
    return side;
  };
  const aligned = turnStepDraftUntil(draft, "U", (stickers) => {
    const side = sideStickerOf(stickers);
    return side.color === centerColorsOf(stickers)[faceOf(side)];
  });
  const side = sideStickerOf(aligned.stickers);
  const face = faceOf(side);
  const upColor = colors.find((color) => color !== side.color);
  if (!isSideFace(face) || upColor === undefined) {
    throw new Error("上の段の辺の向きが分からない");
  }
  const centers = centerColorsOf(aligned.stickers);
  if (upColor === centers[RIGHT_OF[face]]) {
    return extendStepDraft(aligned, movesFromFront(RIGHT_INSERT, face));
  }
  if (upColor === centers[LEFT_OF[face]]) {
    return extendStepDraft(aligned, movesFromFront(LEFT_INSERT, face));
  }
  throw new Error("上の色の面が、横の色の面の隣に無い");
}
