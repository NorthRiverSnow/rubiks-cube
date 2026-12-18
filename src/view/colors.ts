import type { StickerColor } from "../cube/stickers";

/** 3D のキューブと、画面の説明の両方で使う色。Three.js を読み込まないので、画面の側からも読み込める。 */
export const STICKER_HEX: Record<StickerColor, string> = {
  white: "#f7f7f2",
  yellow: "#ffd500",
  orange: "#ff6a00",
  red: "#c8102e",
  green: "#009e60",
  blue: "#0051ba",
};

export const HIGHLIGHT_OUTLINE_HEX = "#fff35c";

export const DESTINATION_FRAME_HEX = "#2f6bff";
