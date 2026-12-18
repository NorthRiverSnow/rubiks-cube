import { parseMoves, type Move } from "../../cube/moves";
import type { FaceName } from "../../cube/stickers";

/** 横の面。上から見て F、R、B、L の順に並び、手前に向けた面の右には、並びの次の面がある。 */
export type SideFace = "F" | "R" | "B" | "L";

export const SIDE_FACES: readonly SideFace[] = ["F", "R", "B", "L"];

export const RIGHT_OF: Readonly<Record<SideFace, SideFace>> = { F: "R", R: "B", B: "L", L: "F" };

export const LEFT_OF: Readonly<Record<SideFace, SideFace>> = { F: "L", R: "F", B: "R", L: "B" };

export function isSideFace(face: FaceName): face is SideFace {
  return face !== "U" && face !== "D";
}

/** FACE_SEEN_FROM_FRONT[front][face] は、F を手前にしたときの face が、front を手前にしたときに当たる面。 */
const FACE_SEEN_FROM_FRONT: Readonly<Record<SideFace, Readonly<Record<SideFace, SideFace>>>> = {
  F: { F: "F", R: "R", B: "B", L: "L" },
  R: RIGHT_OF,
  B: { F: "B", R: "L", B: "F", L: "R" },
  L: LEFT_OF,
};

/**
 * F を手前に向けたときの記号で書いた決まった手の並びを、front を手前に向けたときの手に置き換える。
 * たとえば front が R なら、F は R に、R は B になる。U と D はそのまま。
 * キューブ全体の持ち替え（x、y、z）は置き換えられないので、notation に含まれていれば throw する。
 */
export function movesFromFront(notation: string, front: SideFace): Move[] {
  return parseMoves(notation).map((move) => {
    if (move.kind === "cube") {
      throw new Error(`持ち替えは、手前の面に合わせて置き換えられない: ${notation}`);
    }
    return isSideFace(move.face) ? { ...move, face: FACE_SEEN_FROM_FRONT[front][move.face] } : move;
  });
}

/** 角の向きを変える、決まった手の並び。右手前の上の角を、下の段の角と入れ替えながら、向きを変える。 */
export const CORNER_TWIST = "R' D' R D";

/** キューブ全体を、手前の面を軸に半回転させて、上下をひっくり返す手。 */
export const FLIP_OVER: readonly Move[] = parseMoves("z2");
