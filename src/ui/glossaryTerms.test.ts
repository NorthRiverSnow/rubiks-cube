import { describe, expect, it } from "vite-plus/test";
import { applyMoves, parseMoves } from "../cube/moves";
import { faceOf, solvedStickers, type Sticker } from "../cube/stickers";
import { GLOSSARY, glossaryTermOf, type TermId } from "./glossaryTerms";

/** シールがある部品の、0 でない座標の値の数。中心は 1、辺は 2、角は 3。 */
function nonZeroCountsOf(stickers: readonly Sticker[]): Set<number> {
  return new Set(stickers.map((sticker) => sticker.position.filter((value) => value !== 0).length));
}

function stickersOfTermWithWhiteFirst(id: TermId, stickers = solvedStickers()) {
  return glossaryTermOf(id).stickersOf?.(stickers, "white") ?? [];
}

describe("GLOSSARY の用語を押したときに光らせるシール", () => {
  it.each<[TermId, number]>([
    ["center", 6],
    ["edge", 24],
    ["corner", 24],
    ["face", 9],
    ["layer", 12],
    ["second-layer", 12],
  ])("%s は、%i 枚のシールを光らせる", (id, count) => {
    expect(stickersOfTermWithWhiteFirst(id)).toHaveLength(count);
  });

  it.each<[TermId, number]>([
    ["center", 1],
    ["edge", 2],
    ["corner", 3],
  ])("%s は、0 でない座標の値が %i つの部品だけを光らせる", (id, count) => {
    expect(nonZeroCountsOf(stickersOfTermWithWhiteFirst(id))).toEqual(new Set([count]));
  });

  it("段と 2 段目は、真ん中の段のシールを光らせる", () => {
    for (const id of ["layer", "second-layer"] as const) {
      expect(stickersOfTermWithWhiteFirst(id).every((sticker) => sticker.position[1] === 0)).toBe(
        true,
      );
    }
  });

  it("1 段目は、白の中心がある上の段のシールを光らせる", () => {
    const stickers = stickersOfTermWithWhiteFirst("first-layer");
    expect(stickers).toHaveLength(21);
    expect(stickers.every((sticker) => sticker.position[1] === 1)).toBe(true);
  });

  it("キューブをひっくり返した後の 1 段目は、白の中心がある下の段を光らせる", () => {
    const flipped = applyMoves(solvedStickers(), parseMoves("z2"));
    const stickers = stickersOfTermWithWhiteFirst("first-layer", flipped);
    expect(stickers.every((sticker) => sticker.position[1] === -1)).toBe(true);
    expect(stickers.filter((sticker) => sticker.color === "white")).toHaveLength(9);
  });

  it("3 段目は、1 段目の反対側の段を光らせる", () => {
    const stickers = stickersOfTermWithWhiteFirst("third-layer");
    expect(stickers).toHaveLength(21);
    expect(stickers.every((sticker) => sticker.position[1] === -1)).toBe(true);
    expect(stickers.filter((sticker) => sticker.color === "yellow")).toHaveLength(9);
  });

  it("キューブをひっくり返した後の 3 段目は、黄の中心がある上の段を光らせる", () => {
    const flipped = applyMoves(solvedStickers(), parseMoves("z2"));
    const stickers = stickersOfTermWithWhiteFirst("third-layer", flipped);
    expect(stickers.every((sticker) => sticker.position[1] === 1)).toBe(true);
    expect(stickers.filter((sticker) => sticker.color === "yellow")).toHaveLength(9);
  });

  it("1 段目の色が黄なら、1 段目は黄の中心がある下の段、3 段目は上の段を光らせる", () => {
    const solved = solvedStickers();
    const term = (id: TermId) => glossaryTermOf(id).stickersOf?.(solved, "yellow") ?? [];
    expect(term("first-layer").every((sticker) => sticker.position[1] === -1)).toBe(true);
    expect(term("third-layer").every((sticker) => sticker.position[1] === 1)).toBe(true);
  });

  it("面は、上の面のシールを光らせる", () => {
    expect(stickersOfTermWithWhiteFirst("face").every((sticker) => faceOf(sticker) === "U")).toBe(
      true,
    );
  });

  it("時計回りのように、キューブの上に場所を持たない用語は、何も光らせない", () => {
    expect(stickersOfTermWithWhiteFirst("clockwise")).toEqual([]);
  });
});

describe("GLOSSARY の説明", () => {
  it("1 段目の説明は、1 段目の色の名前を入れる", () => {
    expect(glossaryTermOf("first-layer").descriptionOf("yellow")).toContain("いまは黄");
  });

  it("glossaryTermOf は、GLOSSARY に無い id を渡すと throw する", () => {
    expect(() => glossaryTermOf("unknown" as TermId)).toThrow();
  });

  it("用語の id は重ならない", () => {
    expect(new Set(GLOSSARY.map((term) => term.id)).size).toBe(GLOSSARY.length);
  });
});
