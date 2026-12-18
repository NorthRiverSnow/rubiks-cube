import { faceOf, type Sticker, type StickerColor } from "../cube/stickers";
import { centerStickerOf, layerStickersOf, pieceStickersOf } from "../lessons/beginner/pieces";
import { COLOR_LABELS } from "./labels";

export type TermId =
  | "piece"
  | "center"
  | "edge"
  | "corner"
  | "face"
  | "layer"
  | "first-layer"
  | "second-layer"
  | "third-layer"
  | "clockwise"
  | "counterclockwise"
  | "notation";

export type GlossaryTerm = {
  readonly id: TermId;
  /** 文の中で押せるようにする、用語の言葉。 */
  readonly word: string;
  /** firstColor は 1 段目の色。 */
  readonly descriptionOf: (firstColor: StickerColor) => string;
  /** 用語を押したときに 3D で光らせるシール。光らせるものが無い用語では undefined。 */
  readonly stickersOf?: (stickers: readonly Sticker[], firstColor: StickerColor) => Sticker[];
};

export const GLOSSARY: readonly GlossaryTerm[] = [
  {
    id: "piece",
    word: "部品",
    descriptionOf: () =>
      "キューブを作っている小さな立方体。中心・辺・角の 3 種類があり、色の付いたシールが貼ってある。",
  },
  {
    id: "center",
    word: "中心",
    descriptionOf: () =>
      "面の真ん中の部品。色は 1 つ。中心は面を回しても場所が変わらない。中心がある面は、中心の色にそろえる。",
    stickersOf: (stickers) => pieceStickersOf(stickers, "center"),
  },
  {
    id: "edge",
    word: "辺",
    descriptionOf: () => "2 つの面の間にある部品。色は 2 つ。全部で 12 個ある。",
    stickersOf: (stickers) => pieceStickersOf(stickers, "edge"),
  },
  {
    id: "corner",
    word: "角",
    descriptionOf: () => "3 つの面が出会うところにある部品。色は 3 つ。全部で 8 個ある。",
    stickersOf: (stickers) => pieceStickersOf(stickers, "corner"),
  },
  {
    id: "face",
    word: "面",
    descriptionOf: () =>
      "キューブの 6 つの平らなところ。上・下・左・右・手前・奥がある。押すと、上の面が光る。",
    stickersOf: (stickers) => stickers.filter((sticker) => faceOf(sticker) === "U"),
  },
  {
    id: "layer",
    word: "段",
    descriptionOf: () =>
      "キューブを横に 3 つに切ったときの、1 つ分。上から順に重なっている。押すと、真ん中の段が光る。",
    stickersOf: (stickers) => layerStickersOf(stickers, 0),
  },
  {
    id: "first-layer",
    word: "1 段目",
    descriptionOf: (firstColor) =>
      `そろえ始めるときに、上の面にある中心の色の段。いまは${COLOR_LABELS[firstColor]}。1 段目をそろえたら、キューブをひっくり返して、1 段目を下に向ける。`,
    stickersOf: (stickers, firstColor) =>
      layerStickersOf(stickers, firstLayerYOf(stickers, firstColor)),
  },
  {
    id: "second-layer",
    word: "2 段目",
    descriptionOf: () => "真ん中の段。1 段目の次にそろえる。",
    stickersOf: (stickers) => layerStickersOf(stickers, 0),
  },
  {
    id: "third-layer",
    word: "3 段目",
    descriptionOf: () => "1 段目の反対側の段。最後にそろえる。",
    stickersOf: (stickers, firstColor) =>
      layerStickersOf(stickers, firstLayerYOf(stickers, firstColor) === 1 ? -1 : 1),
  },
  {
    id: "clockwise",
    word: "時計回り",
    descriptionOf: () => "回す面を正面から見て、時計の針と同じ向きに回すこと。",
  },
  {
    id: "counterclockwise",
    word: "反時計回り",
    descriptionOf: () => "回す面を正面から見て、時計の針と反対の向きに回すこと。",
  },
  {
    id: "notation",
    word: "記号",
    descriptionOf: () =>
      "回し方を表す文字。U は上の面を、時計回りに 4 分の 1 回すことを表す。D は下、L は左、R は右、F は手前、B は奥の面を表す。' が付くと反時計回り、2 が付くと 2 回。x・y・z は、キューブ全体を持ち替えることを表す。",
  },
];

/** id の用語。GLOSSARY に無い id なら throw する。 */
export function glossaryTermOf(id: TermId): GlossaryTerm {
  const term = GLOSSARY.find((candidate) => candidate.id === id);
  if (term === undefined) {
    throw new Error(`${id} の用語が無い`);
  }
  return term;
}

/** 1 段目がいまある段の上下の位置。1 段目の中心が上の面にあれば 1、下の面にあれば -1。 */
function firstLayerYOf(stickers: readonly Sticker[], firstColor: StickerColor): -1 | 1 {
  // why: そろえる手順は、1 段目の中心を上か下の面に置いて作る。上でなければ下とみなす。
  return centerStickerOf(stickers, firstColor).position[1] > 0 ? 1 : -1;
}
