import { FACE_NAMES, faceOf, type FaceName, type Sticker } from "./stickers";

/** 9 枚のシールが同じ色にそろっている面。 */
export function solvedFacesOf(stickers: readonly Sticker[]): FaceName[] {
  return FACE_NAMES.filter((face) => {
    const colors = new Set(
      stickers.filter((sticker) => faceOf(sticker) === face).map((sticker) => sticker.color),
    );
    return colors.size === 1;
  });
}
