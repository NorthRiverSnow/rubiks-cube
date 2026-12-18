import type { FaceMove } from "./moves";
import { FACE_NAMES } from "./stickers";

/**
 * でたらめな手の並び。同じ面を続けて回さない（続けると、打ち消し合って崩れ方が小さくなる）。
 * random は 0 以上 1 未満の数を返す関数。テストでは決まった数を返す関数を渡す。
 */
export function scrambleMoves(count: number, random: () => number = Math.random): FaceMove[] {
  const moves: FaceMove[] = [];
  while (moves.length < count) {
    const face = FACE_NAMES[Math.floor(random() * FACE_NAMES.length)];
    if (face === undefined || face === moves.at(-1)?.face) {
      continue;
    }
    moves.push({ kind: "face", face, prime: random() < 0.5 });
  }
  return moves;
}
