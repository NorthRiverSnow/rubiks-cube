import { applyMoves, type Move } from "../../cube/moves";
import type { Sticker } from "../../cube/stickers";

/**
 * 組み合わせて使う手の並び。group が同じ候補は、続けて使わない。
 * U の後の U' のような同じ group の続きは、もっと短い並びと同じ結果になるので、探さずに済ませる。
 */
export type Candidate = { readonly moves: readonly Move[]; readonly group?: string };

/**
 * candidates を組み合わせて、isGoal を満たす手の並びを、組み合わせる数の少ない順に探す。
 * maxDepth 個まで組み合わせても見つからなければ throw する。
 */
export function searchMoves(
  start: readonly Sticker[],
  candidates: readonly Candidate[],
  isGoal: (stickers: readonly Sticker[]) => boolean,
  maxDepth: number,
): Move[] {
  for (let depth = 0; depth <= maxDepth; depth += 1) {
    const found = searchWithin(start, candidates, isGoal, depth, undefined);
    if (found !== null) {
      return found;
    }
  }
  throw new Error(`${maxDepth} 個まで組み合わせても、目的の形にならない`);
}

function searchWithin(
  stickers: readonly Sticker[],
  candidates: readonly Candidate[],
  isGoal: (stickers: readonly Sticker[]) => boolean,
  depth: number,
  lastGroup: string | undefined,
): Move[] | null {
  if (isGoal(stickers)) {
    return [];
  }
  if (depth === 0) {
    return null;
  }
  for (const candidate of candidates) {
    if (candidate.group !== undefined && candidate.group === lastGroup) {
      continue;
    }
    const after = applyMoves(stickers, candidate.moves);
    const rest = searchWithin(after, candidates, isGoal, depth - 1, candidate.group);
    if (rest !== null) {
      return [...candidate.moves, ...rest];
    }
  }
  return null;
}
