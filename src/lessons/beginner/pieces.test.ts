import { describe, expect, it } from "vite-plus/test";
import { parseMoves, applyMoves } from "../../cube/moves";
import { faceOf, solvedStickers } from "../../cube/stickers";
import { centerStickerOf, isLayerSolved } from "./pieces";

describe("centerStickerOf", () => {
  it("そろった状態では、白の中心は上の面の真ん中にある", () => {
    expect(faceOf(centerStickerOf(solvedStickers(), "white"))).toBe("U");
  });

  it("キューブをひっくり返すと、白の中心は下の面の真ん中へ移り、同じシールのまま", () => {
    const solved = solvedStickers();
    const flipped = applyMoves(solved, parseMoves("z2"));
    const before = centerStickerOf(solved, "white");
    const after = centerStickerOf(flipped, "white");
    expect(faceOf(after)).toBe("D");
    expect(after.id).toBe(before.id);
  });

  it("面を回して白のシールが散らばっても、白の中心のシールを選ぶ", () => {
    const solved = solvedStickers();
    const turned = applyMoves(solved, parseMoves("R U F"));
    const center = centerStickerOf(turned, "white");
    expect(center.id).toBe(centerStickerOf(solved, "white").id);
    expect(faceOf(center)).toBe("U");
  });

  it("シールが 1 枚も無ければ throw する", () => {
    expect(() => centerStickerOf([], "white")).toThrow();
  });
});

describe("isLayerSolved", () => {
  it("そろった状態から上の面を回すと、上の段だけがそろっていない", () => {
    const turned = applyMoves(solvedStickers(), parseMoves("U"));
    expect(isLayerSolved(turned, 1)).toBe(false);
    expect(isLayerSolved(turned, 0)).toBe(true);
    expect(isLayerSolved(turned, -1)).toBe(true);
  });
});
