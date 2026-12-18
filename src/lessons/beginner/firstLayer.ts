import { applyMove, inverseOf } from "../../cube/moves";
import { faceOf, type Sticker, type StickerColor } from "../../cube/stickers";
import { isSameVector, type Vec3 } from "../../cube/vectors";
import { centerColorsOf, isPieceSolved, pieceWith, positionOf, positionOfPiece } from "./pieces";
import {
  clockwiseTurnOf,
  extendStepDraft,
  repeatStepDraftUntil,
  startStepDraft,
  turnStepDraftUntil,
  type StepDraft,
} from "./stepDraft";
import {
  CORNER_TWIST,
  movesFromFront,
  isSideFace,
  RIGHT_OF,
  SIDE_FACES,
  type SideFace,
} from "./sides";
import { addStep, type SolveDraft } from "./steps";

/** 上に向けた 1 段目の、辺 4 個と角 4 個を、1 個ずつ置くステップを追加する。そろっている部品は飛ばす。 */
export function addFirstLayerSteps(draft: SolveDraft): SolveDraft {
  const withEdges = SIDE_FACES.reduce(addFirstEdgeStep, draft);
  return SIDE_FACES.reduce(addFirstCornerStep, withEdges);
}

function addFirstEdgeStep(draft: SolveDraft, front: SideFace): SolveDraft {
  const centers = centerColorsOf(draft.stickers);
  const colors = [centers.U, centers[front]];
  const piece = pieceWith(draft.stickers, colors);
  if (isPieceSolved(piece, centers)) {
    return draft;
  }
  const lowered = lowerFirstEdge(startStepDraft(draft.stickers), colors);
  const placed = raiseFirstEdge(lowered, colors, front);
  return addStep(draft, { kind: "first-edge", colors }, placed.moves, piece);
}

/**
 * 辺を下の段へ下ろす。真ん中の段の辺を下ろすために横の面を回すと、置き終えた上の段の辺も一緒に動く。
 * そこで D を回して下ろした辺をよけてから、横の面を戻し、置き終えた辺を元の場所に戻す。
 */
function lowerFirstEdge(draft: StepDraft, colors: readonly StickerColor[]): StepDraft {
  const piece = pieceWith(draft.stickers, colors);
  const height = positionOfPiece(piece)[1];
  const sides = piece.map(faceOf).filter(isSideFace);
  if (height === -1) {
    return draft;
  }
  if (height === 1) {
    const side = clockwiseTurnOf(sides[0] ?? "F");
    return extendStepDraft(draft, [side, side]);
  }
  const turn = sides
    .flatMap((face) => [clockwiseTurnOf(face), inverseOf(clockwiseTurnOf(face))])
    .find((move) => positionOfPiece(pieceWith(applyMove(draft.stickers, move), colors))[1] === -1);
  if (turn === undefined) {
    throw new Error("真ん中の段の辺を、下の段へ下ろせない");
  }
  return extendStepDraft(draft, [turn, clockwiseTurnOf("D"), inverseOf(turn)]);
}

/** 下の段の辺を、1 段目の front の側へ上げる。1 段目の色が下を向いていなければ、向きを直しながら上げる。 */
function raiseFirstEdge(
  draft: StepDraft,
  colors: readonly StickerColor[],
  front: SideFace,
): StepDraft {
  const isAt = (position: Vec3) => (stickers: readonly Sticker[]) =>
    isSameVector(positionOfPiece(pieceWith(stickers, colors)), position);
  const firstColorSticker = pieceWith(draft.stickers, colors).find(
    (sticker) => sticker.color === colors[0],
  );
  const frontTurn = clockwiseTurnOf(front);
  if (firstColorSticker?.normal[1] === -1) {
    const aligned = turnStepDraftUntil(draft, "D", isAt(positionOf(["D", front])));
    return extendStepDraft(aligned, [frontTurn, frontTurn]);
  }
  // why: 1 段目の色が横を向いた辺は、右隣の面の下で R F' R' の形に回すと、1 段目の色が上を向いて上がる。
  const right = RIGHT_OF[front];
  const rightTurn = clockwiseTurnOf(right);
  const aligned = turnStepDraftUntil(draft, "D", isAt(positionOf(["D", right])));
  return extendStepDraft(aligned, [rightTurn, inverseOf(frontTurn), inverseOf(rightTurn)]);
}

function addFirstCornerStep(draft: SolveDraft, front: SideFace): SolveDraft {
  const centers = centerColorsOf(draft.stickers);
  const right = RIGHT_OF[front];
  const colors = [centers.U, centers[front], centers[right]];
  const piece = pieceWith(draft.stickers, colors);
  if (isPieceSolved(piece, centers)) {
    return draft;
  }
  const lowered = lowerFirstCorner(startStepDraft(draft.stickers), colors);
  const below = positionOf(["D", front, right]);
  const aligned = turnStepDraftUntil(lowered, "D", (stickers) =>
    isSameVector(positionOfPiece(pieceWith(stickers, colors)), below),
  );
  const placed = repeatStepDraftUntil(aligned, movesFromFront(CORNER_TWIST, front), (stickers) =>
    isPieceSolved(pieceWith(stickers, colors), centerColorsOf(stickers)),
  );
  return addStep(draft, { kind: "first-corner", colors }, placed.moves, piece);
}

/** 上の段にある角を、角の向きを変える手順を 1 回使って、下の段へ下ろす。 */
function lowerFirstCorner(draft: StepDraft, colors: readonly StickerColor[]): StepDraft {
  const position = positionOfPiece(pieceWith(draft.stickers, colors));
  if (position[1] === -1) {
    return draft;
  }
  const slot = SIDE_FACES.find((front) =>
    isSameVector(positionOf(["U", front, RIGHT_OF[front]]), position),
  );
  if (slot === undefined) {
    throw new Error("上の段の角の場所が分からない");
  }
  return extendStepDraft(draft, movesFromFront(CORNER_TWIST, slot));
}
