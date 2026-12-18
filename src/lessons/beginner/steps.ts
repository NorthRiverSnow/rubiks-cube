import { applyMoves, inverseOf, type Move } from "../../cube/moves";
import type { Sticker, StickerColor } from "../../cube/stickers";

/**
 * 言葉の決まり: 「手順」は、全面をそろえるまでのステップの並び全体を指す。
 * 「ステップの手の並び」は、1 ステップで回す手。「決まった手の並び」は、R' D' R D のように名前の付いた手の並び。
 */

/**
 * 1 ステップで目指すこと。画面の文は、目指すことから画面の側で作る。
 * colors は、動かす部品の色。1 段目の部品は、1 段目の色が先頭。
 */
export type SolveGoal =
  | { readonly kind: "turn-first-up" }
  | { readonly kind: "first-edge"; readonly colors: readonly StickerColor[] }
  | { readonly kind: "first-corner"; readonly colors: readonly StickerColor[] }
  | { readonly kind: "turn-first-down" }
  | { readonly kind: "second-edge"; readonly colors: readonly StickerColor[] }
  | { readonly kind: "last-cross" }
  | { readonly kind: "last-edges" }
  | { readonly kind: "last-corner-places" }
  | { readonly kind: "last-corner-twist"; readonly colors: readonly StickerColor[] }
  | { readonly kind: "last-align" };

/** 手順の 1 ステップ。stickerIds は、ステップで注目させる部品のシール。画面で光らせる。 */
export type SolveStep = {
  readonly goal: SolveGoal;
  readonly moves: readonly Move[];
  readonly stickerIds: readonly number[];
};

/** 手順を組み立てている途中の、ステップの並びと、並びを回した後のシール。 */
export type SolveDraft = {
  readonly stickers: readonly Sticker[];
  readonly steps: readonly SolveStep[];
};

/**
 * draft に、moves を回すステップを追加する。moves は、打ち消し合う手を除いてからステップにする。
 * 除いた後の moves が空なら、ステップを追加しない。
 * highlightedStickers は、ステップで注目させる部品の、ステップを始める前のシール。
 */
export function addStep(
  draft: SolveDraft,
  goal: SolveGoal,
  moves: readonly Move[],
  highlightedStickers: readonly Sticker[],
): SolveDraft {
  const simplified = simplifyMoves(moves);
  if (simplified.length === 0) {
    return draft;
  }
  return {
    stickers: applyMoves(draft.stickers, simplified),
    steps: [
      ...draft.steps,
      {
        goal,
        moves: simplified,
        stickerIds: highlightedStickers.map((sticker) => sticker.id),
      },
    ],
  };
}

/** 続けて回すと打ち消し合う手（U の後の U'）を除き、同じ手が 3 回続けば反対向きの 1 回にする。 */
function simplifyMoves(moves: readonly Move[]): Move[] {
  return moves.reduce<Move[]>((kept, move) => {
    const last = kept.at(-1);
    if (last !== undefined && isSameMove(last, inverseOf(move))) {
      return kept.slice(0, -1);
    }
    const beforeLast = kept.at(-2);
    if (
      last !== undefined &&
      beforeLast !== undefined &&
      isSameMove(last, move) &&
      isSameMove(beforeLast, move)
    ) {
      return [...kept.slice(0, -2), inverseOf(move)];
    }
    return [...kept, move];
  }, []);
}

function isSameMove(a: Move, b: Move): boolean {
  const axisOrFace = (move: Move) => (move.kind === "face" ? move.face : move.axis);
  return a.kind === b.kind && axisOrFace(a) === axisOrFace(b) && a.prime === b.prime;
}
