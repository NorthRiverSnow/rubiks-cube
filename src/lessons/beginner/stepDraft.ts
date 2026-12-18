import { applyMoves, inverseOf, type Move } from "../../cube/moves";
import type { FaceName, Sticker } from "../../cube/stickers";

/** 1 ステップの手の並びを組み立てている途中の、手の並びと、並びを回した後のシール。 */
export type StepDraft = { readonly stickers: readonly Sticker[]; readonly moves: readonly Move[] };

export function startStepDraft(stickers: readonly Sticker[]): StepDraft {
  return { stickers, moves: [] };
}

export function extendStepDraft(draft: StepDraft, moves: readonly Move[]): StepDraft {
  return { stickers: applyMoves(draft.stickers, moves), moves: [...draft.moves, ...moves] };
}

export function clockwiseTurnOf(face: FaceName): Move {
  return { kind: "face", face, prime: false };
}

/** draft の後に face を 0〜3 回回して、isDone を満たした手の並び。3 回のときは反時計回り 1 回にする。満たせなければ throw する。 */
export function turnStepDraftUntil(
  draft: StepDraft,
  face: FaceName,
  isDone: (stickers: readonly Sticker[]) => boolean,
): StepDraft {
  const clockwise = clockwiseTurnOf(face);
  const options: Move[][] = [[], [clockwise], [clockwise, clockwise], [inverseOf(clockwise)]];
  const found = options.find((moves) => isDone(applyMoves(draft.stickers, moves)));
  if (found === undefined) {
    throw new Error(`${face} を回しても、目的の向きにならない`);
  }
  return extendStepDraft(draft, found);
}

/** draft の後に、isDone を満たすまで moves を繰り返した手の並び。6 回繰り返しても満たせなければ throw する。 */
export function repeatStepDraftUntil(
  draft: StepDraft,
  moves: readonly Move[],
  isDone: (stickers: readonly Sticker[]) => boolean,
): StepDraft {
  let current = draft;
  for (let count = 0; count < 6; count += 1) {
    if (isDone(current.stickers)) {
      return current;
    }
    current = extendStepDraft(current, moves);
  }
  if (!isDone(current.stickers)) {
    throw new Error("6 回繰り返しても、目的の形にならない");
  }
  return current;
}
