import { describe, expect, it } from "vite-plus/test";
import { applyMove, applyMoves, parseMoves, type Move } from "./moves";
import { faceOf, solvedStickers, type Sticker } from "./stickers";
import { solvedFacesOf } from "./solved";

function stickerAt(stickers: readonly Sticker[], id: number): Sticker {
  const sticker = stickers.find((candidate) => candidate.id === id);
  if (sticker === undefined) {
    throw new Error(`id が ${id} のシールが無い`);
  }
  return sticker;
}

function idOnFaceAt(
  stickers: readonly Sticker[],
  face: Sticker["normal"],
  position: Sticker["position"],
): number {
  const sticker = stickers.find(
    (candidate) =>
      candidate.normal.join() === face.join() && candidate.position.join() === position.join(),
  );
  if (sticker === undefined) {
    throw new Error("指定した場所にシールが無い");
  }
  return sticker.id;
}

describe("applyMove", () => {
  it("R を回すと、上の面の右手前の角のシールは奥の面へ移る", () => {
    const solved = solvedStickers();
    const upperRightFront = idOnFaceAt(solved, [0, 1, 0], [1, 1, 1]);

    const moved = applyMove(solved, { kind: "face", face: "R", prime: false });

    expect(faceOf(stickerAt(moved, upperRightFront))).toBe("B");
  });

  it("U を回すと、手前の面の上の段のシールは左の面へ移る", () => {
    const solved = solvedStickers();
    const frontUpperCenter = idOnFaceAt(solved, [0, 0, 1], [0, 1, 1]);

    const moved = applyMove(solved, { kind: "face", face: "U", prime: false });

    expect(faceOf(stickerAt(moved, frontUpperCenter))).toBe("L");
  });

  it("R を回しても、左の段のシールは動かない", () => {
    const solved = solvedStickers();

    const moved = applyMove(solved, { kind: "face", face: "R", prime: false });

    const leftLayer = solved.filter((sticker) => sticker.position[0] === -1);
    for (const sticker of leftLayer) {
      expect(stickerAt(moved, sticker.id)).toEqual(sticker);
    }
  });

  it.each(["U", "D", "L", "R", "F", "B", "x", "y", "z"])(
    "%s を 4 回回すと、そろった状態に戻る",
    (notation) => {
      const moved = applyMoves(
        solvedStickers(),
        parseMoves(`${notation} ${notation} ${notation} ${notation}`),
      );

      expect(moved).toEqual(solvedStickers());
    },
  );

  it.each(["U", "D", "L", "R", "F", "B", "x", "y", "z"])(
    "%s の後に、同じ記号の反時計回りを回すと、そろった状態に戻る",
    (notation) => {
      const moved = applyMoves(solvedStickers(), parseMoves(`${notation} ${notation}'`));

      expect(moved).toEqual(solvedStickers());
    },
  );

  it("z を回すと、上の面のシールはすべて右の面へ移り、6 面ともそろったまま", () => {
    const solved = solvedStickers();
    const upper = solved.filter((sticker) => faceOf(sticker) === "U");

    const moved = applyMove(solved, { kind: "cube", axis: "z", prime: false });

    for (const sticker of upper) {
      expect(faceOf(stickerAt(moved, sticker.id))).toBe("R");
    }
    expect(solvedFacesOf(moved)).toEqual(["U", "D", "L", "R", "F", "B"]);
  });

  it.each(["R U R' U'", "R' D' R D"])("%s を 6 回繰り返すと、そろった状態に戻る", (notation) => {
    const sequence = parseMoves(notation);

    const moved = applyMoves(solvedStickers(), Array.from({ length: 6 }, () => sequence).flat());

    expect(moved).toEqual(solvedStickers());
  });
});

describe("parseMoves", () => {
  it("空白で区切った記号を、面と向きの並びにする", () => {
    expect(parseMoves(" R  U' ")).toEqual([
      { kind: "face", face: "R", prime: false },
      { kind: "face", face: "U", prime: true },
    ]);
  });

  it("2 を付けた記号は同じ向きの 2 手にし、小文字の x、y、z はキューブ全体の持ち替えにする", () => {
    const expected: Move[] = [
      { kind: "face", face: "U", prime: false },
      { kind: "face", face: "U", prime: false },
      { kind: "cube", axis: "x", prime: true },
    ];

    expect(parseMoves("U2 x'")).toEqual(expected);
  });

  it("読めない記号があると、throw する", () => {
    expect(() => parseMoves("R X")).toThrow("X");
  });
});

describe("solvedFacesOf", () => {
  it("そろった状態では、6 面すべてがそろっている", () => {
    expect(solvedFacesOf(solvedStickers())).toEqual(["U", "D", "L", "R", "F", "B"]);
  });

  it("R を 1 回回すと、そろったままなのは右の面と左の面だけ", () => {
    const moved = applyMove(solvedStickers(), { kind: "face", face: "R", prime: false });

    expect(solvedFacesOf(moved)).toEqual(["L", "R"]);
  });
});
