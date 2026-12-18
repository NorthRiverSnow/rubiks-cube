import {
  FACE_NAMES,
  FACE_NORMALS,
  faceOf,
  type FaceName,
  type Sticker,
  type StickerColor,
} from "../../cube/stickers";
import { isSameVector, type Vec3 } from "../../cube/vectors";

/** 部品の種類。中心（center）は色が 1 つ、辺（edge）は色が 2 つ、角（corner）は色が 3 つ。 */
export type PieceKind = "center" | "edge" | "corner";

export type CenterColors = Readonly<Record<FaceName, StickerColor>>;

/** 6 つの面の中心の色。中心は面を回しても動かないので、面がそろったときの色になる。 */
export function centerColorsOf(stickers: readonly Sticker[]): CenterColors {
  const colorOn = (face: FaceName): StickerColor => {
    const center = stickers.find((sticker) => isSameVector(sticker.position, FACE_NORMALS[face]));
    if (center === undefined) {
      throw new Error(`${face} の面の中心のシールが無い`);
    }
    return center.color;
  };
  return {
    U: colorOn("U"),
    D: colorOn("D"),
    L: colorOn("L"),
    R: colorOn("R"),
    F: colorOn("F"),
    B: colorOn("B"),
  };
}

/** faces の面の外向きを足した座標。たとえば U と F なら、上の面の手前の辺の部品がある座標。 */
export function positionOf(faces: readonly FaceName[]): Vec3 {
  return faces.reduce<Vec3>(
    (sum, face) => {
      const normal = FACE_NORMALS[face];
      return [sum[0] + normal[0], sum[1] + normal[1], sum[2] + normal[2]];
    },
    [0, 0, 0],
  );
}

/** position にある部品に面している面。辺なら 2 つ、角なら 3 つ。 */
export function facesAt(position: Vec3): FaceName[] {
  return FACE_NAMES.filter((face) =>
    FACE_NORMALS[face].every((value, index) => value === 0 || value === position[index]),
  );
}

/** color の面の中心のシール。見つからなければ throw する。 */
export function centerStickerOf(stickers: readonly Sticker[], color: StickerColor): Sticker {
  const center = stickers.find((sticker) => sticker.color === color && isCenterSticker(sticker));
  if (center === undefined) {
    throw new Error(`${color} の中心のシールが無い`);
  }
  return center;
}

/** 面の真ん中のシールか。真ん中のシールの座標は、シールが向いている方向の長さ 1 のベクトルと同じになる。 */
function isCenterSticker(sticker: Sticker): boolean {
  return isSameVector(sticker.position, sticker.normal);
}

export function pieceAt(stickers: readonly Sticker[], position: Vec3): Sticker[] {
  return stickers.filter((sticker) => isSameVector(sticker.position, position));
}

/** colors の色をすべて持つ部品のシール。見つからなければ throw する。 */
export function pieceWith(
  stickers: readonly Sticker[],
  colors: readonly StickerColor[],
): Sticker[] {
  const anchor = stickers.find(
    (sticker) =>
      sticker.color === colors[0] && hasColors(pieceAt(stickers, sticker.position), colors),
  );
  if (anchor === undefined) {
    throw new Error(`${colors.join("・")} の部品が無い`);
  }
  return pieceAt(stickers, anchor.position);
}

function hasColors(piece: readonly Sticker[], colors: readonly StickerColor[]): boolean {
  return (
    piece.length === colors.length &&
    colors.every((color) => piece.some((sticker) => sticker.color === color))
  );
}

/** シールの無い部品なら throw する。 */
export function positionOfPiece(piece: readonly Sticker[]): Vec3 {
  const first = piece[0];
  if (first === undefined) {
    throw new Error("シールの無い部品は、座標が決まらない");
  }
  return first.position;
}

export function isStickerSolved(sticker: Sticker, centers: CenterColors): boolean {
  return sticker.color === centers[faceOf(sticker)];
}

export function isPieceSolved(piece: readonly Sticker[], centers: CenterColors): boolean {
  return piece.every((sticker) => isStickerSolved(sticker, centers));
}

/** 上下の位置が y の段の部品が、すべてそろっているか。y は 1 が上の段、-1 が下の段。 */
export function isLayerSolved(stickers: readonly Sticker[], y: -1 | 0 | 1): boolean {
  const centers = centerColorsOf(stickers);
  return layerStickersOf(stickers, y).every((sticker) => isStickerSolved(sticker, centers));
}

export function isCubeSolved(stickers: readonly Sticker[]): boolean {
  const centers = centerColorsOf(stickers);
  return stickers.every((sticker) => isStickerSolved(sticker, centers));
}

/** 上の段の、pieceKind の種類の部品のシール。 */
export function upperPieceStickersOf(
  stickers: readonly Sticker[],
  pieceKind: PieceKind,
): Sticker[] {
  return layerStickersOf(pieceStickersOf(stickers, pieceKind), 1);
}

/** pieceKind の種類の部品のシールを、すべて。 */
export function pieceStickersOf(stickers: readonly Sticker[], pieceKind: PieceKind): Sticker[] {
  // why: 部品の座標は、0 でない値の数で種類が決まる。中心は 1 つ、辺は 2 つ、角は 3 つ。
  const nonZeroCount = { center: 1, edge: 2, corner: 3 }[pieceKind];
  return stickers.filter(
    (sticker) => sticker.position.filter((value) => value !== 0).length === nonZeroCount,
  );
}

/** 上下の位置が y の段のシール。y は 1 が上の段、0 が真ん中の段、-1 が下の段。 */
export function layerStickersOf(stickers: readonly Sticker[], y: -1 | 0 | 1): Sticker[] {
  return stickers.filter((sticker) => sticker.position[1] === y);
}
