import type { FaceName, StickerColor } from "../cube/stickers";

export const FACE_LABELS: Record<FaceName, string> = {
  U: "上",
  D: "下",
  L: "左",
  R: "右",
  F: "手前",
  B: "奥",
};

export const COLOR_LABELS: Record<StickerColor, string> = {
  white: "白",
  yellow: "黄",
  orange: "オレンジ",
  red: "赤",
  green: "緑",
  blue: "青",
};
