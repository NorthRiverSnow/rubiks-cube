import { parseMoves } from "../../cube/moves";
import type { Sticker, StickerColor } from "../../cube/stickers";
import { isSameVector } from "../../cube/vectors";
import {
  centerColorsOf,
  facesAt,
  isCubeSolved,
  isStickerSolved,
  pieceAt,
  pieceWith,
  positionOf,
  positionOfPiece,
  upperPieceStickersOf,
  type PieceKind,
} from "./pieces";
import { repeatStepDraftUntil, startStepDraft, turnStepDraftUntil } from "./stepDraft";
import { searchMoves, type Candidate } from "./search";
import { CORNER_TWIST, movesFromFront, SIDE_FACES } from "./sides";
import { addStep, type SolveDraft, type SolveGoal } from "./steps";

const UPPER_TURNS: readonly Candidate[] = ["U", "U'", "U2"].map((notation) => ({
  moves: parseMoves(notation),
  group: "U",
}));

/** 上の面に十字を作る、決まった手の並び。横一列の形を十字にする。 */
const MAKE_CROSS: Candidate = { moves: parseMoves("F R U R' U' F'") };

/** 上の段の辺を 3 個、入れ替える決まった手の並び。 */
const CYCLE_EDGES: Candidate = { moves: parseMoves("R U R' U R U2 R'") };

/** 上の段の角を 3 個、入れ替える決まった手の並び。どの候補も、候補の手前の面から見て右手前の角は動かさない。 */
const CYCLE_CORNERS: readonly Candidate[] = SIDE_FACES.map((front) => ({
  moves: movesFromFront("U R U' L' U R' U' L", front),
}));

/** 3 段目（上の段）をそろえるステップを追加する。1 段目と 2 段目は、そろって下にある前提。 */
export function addLastLayerSteps(draft: SolveDraft): SolveDraft {
  const crossed = addSearchStep(
    draft,
    { kind: "last-cross" },
    "edge",
    [...UPPER_TURNS, MAKE_CROSS],
    hasUpperCross,
    6,
  );
  const edged = addSearchStep(
    crossed,
    { kind: "last-edges" },
    "edge",
    [...UPPER_TURNS, CYCLE_EDGES],
    (stickers) => hasUpperCross(stickers) && areUpperEdgesSolved(stickers),
    7,
  );
  const placed = addSearchStep(
    edged,
    { kind: "last-corner-places" },
    "corner",
    CYCLE_CORNERS,
    areUpperCornersPlaced,
    4,
  );
  const twisted = addCornerTwistSteps(placed);
  const aligned = turnStepDraftUntil(startStepDraft(twisted.stickers), "U", isCubeSolved);
  return addStep(
    twisted,
    { kind: "last-align" },
    aligned.moves,
    upperPieceStickersOf(twisted.stickers, "corner"),
  );
}

function addSearchStep(
  draft: SolveDraft,
  goal: SolveGoal,
  pieceKind: PieceKind,
  candidates: readonly Candidate[],
  isGoal: (stickers: readonly Sticker[]) => boolean,
  maxDepth: number,
): SolveDraft {
  // why: 候補はどれも 1 段目と 2 段目を崩さない決まった手の並びなので、1 段目と 2 段目は目的に入れない。
  const moves = searchMoves(draft.stickers, candidates, isGoal, maxDepth);
  return addStep(draft, goal, moves, upperPieceStickersOf(draft.stickers, pieceKind));
}

function hasUpperCross(stickers: readonly Sticker[]): boolean {
  const upper = centerColorsOf(stickers).U;
  return upperPieceStickersOf(stickers, "edge")
    .filter((sticker) => sticker.normal[1] === 1)
    .every((sticker) => sticker.color === upper);
}

function areUpperEdgesSolved(stickers: readonly Sticker[]): boolean {
  const centers = centerColorsOf(stickers);
  return upperPieceStickersOf(stickers, "edge").every((sticker) =>
    isStickerSolved(sticker, centers),
  );
}

/** 上の段の角が、向きは問わずに、正しい場所に入っているか。 */
function areUpperCornersPlaced(stickers: readonly Sticker[]): boolean {
  const centers = centerColorsOf(stickers);
  const corners = upperPieceStickersOf(stickers, "corner");
  return corners.every((sticker) =>
    facesAt(sticker.position).some((face) => centers[face] === sticker.color),
  );
}

/** 上の段の角の向きを、1 個ずつ直すステップを追加する。途中で下の段が崩れて見えるが、全部の角を直すと戻る。 */
function addCornerTwistSteps(draft: SolveDraft): SolveDraft {
  let current = draft;
  for (let count = 0; count < 4; count += 1) {
    const upper = centerColorsOf(current.stickers).U;
    const twisted = upperPieceStickersOf(current.stickers, "corner").find(
      (sticker) => sticker.color === upper && sticker.normal[1] !== 1,
    );
    if (twisted === undefined) {
      return current;
    }
    const colors = pieceAt(current.stickers, twisted.position).map((sticker) => sticker.color);
    current = addCornerTwistStep(current, colors);
  }
  return current;
}

function addCornerTwistStep(draft: SolveDraft, colors: readonly StickerColor[]): SolveDraft {
  const upper = centerColorsOf(draft.stickers).U;
  const target = positionOf(["U", "F", "R"]);
  const aligned = turnStepDraftUntil(startStepDraft(draft.stickers), "U", (stickers) =>
    isSameVector(positionOfPiece(pieceWith(stickers, colors)), target),
  );
  const twisted = repeatStepDraftUntil(aligned, parseMoves(CORNER_TWIST), (stickers) =>
    pieceWith(stickers, colors).some(
      (sticker) => sticker.color === upper && sticker.normal[1] === 1,
    ),
  );
  return addStep(
    draft,
    { kind: "last-corner-twist", colors },
    twisted.moves,
    pieceWith(draft.stickers, colors),
  );
}
