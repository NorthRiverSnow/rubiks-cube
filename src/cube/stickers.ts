import { isSameVector, type Vec3 } from "./vectors";

/** 面の名前。キューブの解き方の記号（U は上、D は下、L は左、R は右、F は手前、B は奥）に合わせる。 */
export type FaceName = "U" | "D" | "L" | "R" | "F" | "B";

export const FACE_NAMES: readonly FaceName[] = ["U", "D", "L", "R", "F", "B"];

export const FACE_NORMALS: Record<FaceName, Vec3> = {
  U: [0, 1, 0],
  D: [0, -1, 0],
  L: [-1, 0, 0],
  R: [1, 0, 0],
  F: [0, 0, 1],
  B: [0, 0, -1],
};

export type StickerColor = "white" | "yellow" | "orange" | "red" | "green" | "blue";

/** そろった状態で、それぞれの面にある色。よく使われる配色（白の反対が黄、緑の反対が青）に合わせる。 */
export const SOLVED_COLORS: Record<FaceName, StickerColor> = {
  U: "white",
  D: "yellow",
  L: "orange",
  R: "red",
  F: "green",
  B: "blue",
};

/**
 * 1 枚のシール。id はそろった状態で決めた番号で、回しても変わらない。
 * position は、シールが貼られている小さな立方体の座標。normal は、シールが向いている向き。
 */
export type Sticker = {
  readonly id: number;
  readonly color: StickerColor;
  readonly position: Vec3;
  readonly normal: Vec3;
};

/** そろった状態の 54 枚のシール。 */
export function solvedStickers(): Sticker[] {
  const coordinates = [-1, 0, 1];
  const stickers: Sticker[] = [];
  for (const face of FACE_NAMES) {
    const normal = FACE_NORMALS[face];
    for (const x of coordinates) {
      for (const y of coordinates) {
        for (const z of coordinates) {
          const position: Vec3 = [x, y, z];
          if (isOnFace(position, normal)) {
            stickers.push({ id: stickers.length, color: SOLVED_COLORS[face], position, normal });
          }
        }
      }
    }
  }
  return stickers;
}

function isOnFace(position: Vec3, normal: Vec3): boolean {
  return position.every((value, index) => normal[index] === 0 || value === normal[index]);
}

/** シールが今向いている面。 */
export function faceOf(sticker: Sticker): FaceName {
  const face = FACE_NAMES.find((name) => isSameVector(FACE_NORMALS[name], sticker.normal));
  if (face === undefined) {
    throw new Error(`面の向きではない normal: ${sticker.normal.join(",")}`);
  }
  return face;
}
