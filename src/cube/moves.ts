import type { FaceName, Sticker } from "./stickers";
import { AXIS_INDEX, rotateQuarter, type Axis, type Vec3 } from "./vectors";

/** 面を回す 1 手。face の面を、外から見て時計回りに 90 度回す。prime なら反時計回り（記号では R' のように ' を付ける）。 */
export type FaceMove = { readonly kind: "face"; readonly face: FaceName; readonly prime: boolean };

/**
 * キューブ全体を持ち替える 1 手。記号は x、y、z。
 * x は R と同じ向きに、y は U と同じ向きに、z は F と同じ向きに、3 つの段をまとめて 90 度回す。
 */
export type CubeMove = { readonly kind: "cube"; readonly axis: Axis; readonly prime: boolean };

export type Move = FaceMove | CubeMove;

/** 1 手で、どの軸のどの段を、どちら向きに回すか。layer が all なら 3 つの段をまとめて回す。 */
export type MoveRotation = {
  readonly axis: Axis;
  readonly layer: -1 | 1 | "all";
  readonly turns: -1 | 1;
};

// why: 面を外から見て時計回りに回すことは、面の外向きの軸のまわりに -90 度回すことになる。
// 外向きが軸の負の向きの面（D、L、B）は、軸の正の向きから見ると反対回りなので +90 度になる。
const CLOCKWISE_ROTATIONS: Record<FaceName, MoveRotation> = {
  U: { axis: "y", layer: 1, turns: -1 },
  D: { axis: "y", layer: -1, turns: 1 },
  R: { axis: "x", layer: 1, turns: -1 },
  L: { axis: "x", layer: -1, turns: 1 },
  F: { axis: "z", layer: 1, turns: -1 },
  B: { axis: "z", layer: -1, turns: 1 },
};

export function rotationOf(move: Move): MoveRotation {
  const clockwise: MoveRotation =
    move.kind === "face"
      ? CLOCKWISE_ROTATIONS[move.face]
      : { axis: move.axis, layer: "all", turns: -1 };
  return move.prime ? { ...clockwise, turns: clockwise.turns === 1 ? -1 : 1 } : clockwise;
}

/** position が、rotation で回す段に入っているか。 */
export function isInLayer(position: Vec3, rotation: MoveRotation): boolean {
  return rotation.layer === "all" || position[AXIS_INDEX[rotation.axis]] === rotation.layer;
}

/** 1 手回した後のシール。回す段に無いシールは、そのまま返す。 */
export function applyMove(stickers: readonly Sticker[], move: Move): Sticker[] {
  const rotation = rotationOf(move);
  return stickers.map((sticker) =>
    isInLayer(sticker.position, rotation)
      ? {
          ...sticker,
          position: rotateQuarter(sticker.position, rotation.axis, rotation.turns),
          normal: rotateQuarter(sticker.normal, rotation.axis, rotation.turns),
        }
      : sticker,
  );
}

export function applyMoves(stickers: readonly Sticker[], moves: readonly Move[]): Sticker[] {
  return moves.reduce<Sticker[]>((current, move) => applyMove(current, move), [...stickers]);
}

/** move と反対向きに回す 1 手。move の後に回すと、move の前に戻る。 */
export function inverseOf(move: Move): Move {
  return { ...move, prime: !move.prime };
}

const MOVE_PATTERN = /^([UDLRFBxyz])(['2])?$/;

/**
 * 「R U2 R' U'」のような、空白で区切った記号を手の並びにする。
 * U2 のように 2 を付けた記号は、同じ向きの 2 手にする。読めない記号があれば throw する。
 */
export function parseMoves(notation: string): Move[] {
  return notation
    .trim()
    .split(/\s+/)
    .filter((token) => token !== "")
    .flatMap((token) => {
      const matched = MOVE_PATTERN.exec(token);
      if (matched === null) {
        throw new Error(`読めない記号: ${token}`);
      }
      const move = moveOf(matched[1] ?? "", matched[2] === "'");
      return matched[2] === "2" ? [move, move] : [move];
    });
}

function moveOf(symbol: string, prime: boolean): Move {
  return symbol === "x" || symbol === "y" || symbol === "z"
    ? { kind: "cube", axis: symbol, prime }
    : { kind: "face", face: symbol as FaceName, prime };
}

export function notationOf(move: Move): string {
  const symbol = move.kind === "face" ? move.face : move.axis;
  return move.prime ? `${symbol}'` : symbol;
}
