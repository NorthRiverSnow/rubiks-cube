import { describe, expect, it } from "vite-plus/test";
import { applyMoves, notationOf, parseMoves } from "../../cube/moves";
import { scrambleMoves } from "../../cube/scramble";
import { solvedStickers, type Sticker, type StickerColor } from "../../cube/stickers";
import { solvedFacesOf } from "../../cube/solved";
import { centerColorsOf, isLayerSolved, isPieceSolved, pieceWith } from "./pieces";
import { movesFromFront } from "./sides";
import { solveStepsOf } from "./solve";
import type { SolveStep } from "./steps";

/** 同じ種から、いつも同じ並びの数を返す。0 以上 1 未満。 */
function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state / 2147483648;
  };
}

const SCRAMBLED_CASE_COUNT = 60;

const SCRAMBLE_LENGTH = 25;

function scrambled(seed: number): Sticker[] {
  return applyMoves(solvedStickers(), scrambleMoves(SCRAMBLE_LENGTH, seededRandom(seed)));
}

type PlayedStep = {
  readonly step: SolveStep;
  readonly before: readonly Sticker[];
  readonly after: readonly Sticker[];
};

/** ステップを 1 つずつ回し、回す前と回した後のシールを、ステップと組にして返す。 */
function playSteps(start: readonly Sticker[], steps: readonly SolveStep[]): PlayedStep[] {
  return steps.reduce<PlayedStep[]>((played, step) => {
    const before = played.at(-1)?.after ?? start;
    return [...played, { step, before, after: applyMoves(before, step.moves) }];
  }, []);
}

function inverseNotationOf(notation: string): string {
  return notation.endsWith("'") ? notation.slice(0, -1) : `${notation}'`;
}

const SEEDS = Array.from({ length: SCRAMBLED_CASE_COUNT }, (_, index) => index + 1);

describe("solveStepsOf", () => {
  it.each(SEEDS)("バラバラの状態（種 %i）から、ステップを順に回すと、全面がそろう", (seed) => {
    const start = scrambled(seed);

    const played = playSteps(start, solveStepsOf(start, "white"));

    expect(solvedFacesOf(played.at(-1)?.after ?? start)).toHaveLength(6);
  });

  it.each(SEEDS)(
    "1 段目と 2 段目の部品を置くステップ（種 %i）の後に、置いた部品と、前に置いた部品がそろっている",
    (seed) => {
      const start = scrambled(seed);
      const placed: (readonly StickerColor[])[] = [];

      for (const { step, after } of playSteps(start, solveStepsOf(start, "white"))) {
        const goal = step.goal;
        if (
          goal.kind !== "first-edge" &&
          goal.kind !== "first-corner" &&
          goal.kind !== "second-edge"
        ) {
          continue;
        }
        placed.push(goal.colors);
        const centers = centerColorsOf(after);
        for (const colors of placed) {
          expect(isPieceSolved(pieceWith(after, colors), centers)).toBe(true);
        }
      }
    },
  );

  it.each(SEEDS)(
    "3 段目の、角の向きを直す前までのステップ（種 %i）の後に、1 段目と 2 段目がそろっている",
    (seed) => {
      const start = scrambled(seed);
      const kinds = ["last-cross", "last-edges", "last-corner-places"];

      for (const { step, after } of playSteps(start, solveStepsOf(start, "white"))) {
        if (kinds.includes(step.goal.kind)) {
          expect(isLayerSolved(after, -1) && isLayerSolved(after, 0)).toBe(true);
        }
      }
    },
  );

  it.each(SEEDS)("ステップの中（種 %i）で、打ち消し合う手や、同じ手の 3 回続きが無い", (seed) => {
    const start = scrambled(seed);

    for (const step of solveStepsOf(start, "white")) {
      const notations = step.moves.map(notationOf);
      notations.forEach((notation, index) => {
        const next = notations[index + 1];
        expect(next === undefined || inverseNotationOf(notation) !== next).toBe(true);
        expect(notation === next && next === notations[index + 2]).toBe(false);
      });
    }
  });

  it.each(SEEDS)("部品を置くステップ（種 %i）は、置く部品のシールを光らせる", (seed) => {
    const start = scrambled(seed);

    for (const { step, before } of playSteps(start, solveStepsOf(start, "white"))) {
      const goal = step.goal;
      if ("colors" in goal) {
        const pieceIds = pieceWith(before, goal.colors).map((sticker) => sticker.id);
        expect(new Set(step.stickerIds)).toEqual(new Set(pieceIds));
      }
    }
  });

  it.each(SEEDS)(
    "3 段目の部品をまとめて動かすステップ（種 %i）は、上の段の部品だけを光らせる",
    (seed) => {
      const start = scrambled(seed);
      const lastLayerKinds = new Set([
        "last-cross",
        "last-edges",
        "last-corner-places",
        "last-align",
      ]);

      for (const { step, before } of playSteps(start, solveStepsOf(start, "white"))) {
        if (lastLayerKinds.has(step.goal.kind)) {
          const ids = new Set(step.stickerIds);
          const lit = before.filter((sticker) => ids.has(sticker.id));
          expect(lit.length).toBeGreaterThan(0);
          expect(lit.every((sticker) => sticker.position[1] === 1)).toBe(true);
        }
      }
    },
  );

  it.each(SEEDS)("どのステップ（種 %i）にも、回す手が 1 つ以上ある", (seed) => {
    const start = scrambled(seed);

    for (const step of solveStepsOf(start, "white")) {
      expect(step.moves.length).toBeGreaterThan(0);
    }
  });

  it("1 段目をそろえ終えると、キューブをひっくり返して、1 段目を下に向ける", () => {
    const start = scrambled(1);

    const played = playSteps(start, solveStepsOf(start, "white"));

    const flipped = played.find(({ step }) => step.goal.kind === "turn-first-down");
    expect(flipped && centerColorsOf(flipped.after).D).toBe("white");
    expect(flipped && isLayerSolved(flipped.after, -1)).toBe(true);
  });

  it("1 段目がそろって下にあれば、2 段目から始める", () => {
    const start = scrambled(2);
    const played = playSteps(start, solveStepsOf(start, "white"));
    const flipped = played.find(({ step }) => step.goal.kind === "turn-first-down");
    const resumed = flipped?.after ?? start;

    const steps = solveStepsOf(resumed, "white");

    expect(steps[0]?.goal.kind).not.toMatch(/^(first|turn)/);
    expect(
      solvedFacesOf(
        applyMoves(
          resumed,
          steps.flatMap((step) => step.moves),
        ),
      ),
    ).toHaveLength(6);
  });

  it("1 段目の色が下にあり、1 段目が崩れていれば、まずキューブをひっくり返して 1 段目を上に向ける", () => {
    const start = applyMoves(scrambled(3), parseMoves("z2"));

    const steps = solveStepsOf(start, "white");

    expect(steps[0]?.goal.kind).toBe("turn-first-up");
    expect(
      solvedFacesOf(
        applyMoves(
          start,
          steps.flatMap((step) => step.moves),
        ),
      ),
    ).toHaveLength(6);
  });

  it("そろった状態では、ステップは無い", () => {
    expect(solveStepsOf(solvedStickers(), "white")).toEqual([]);
  });

  it("1 段目の色の中心が上にも下にも無ければ、throw する", () => {
    const start = applyMoves(scrambled(4), parseMoves("z"));

    expect(() => solveStepsOf(start, "white")).toThrow("white");
  });
});

describe("movesFromFront", () => {
  it("F を手前にした記号を、R を手前にしたときの手に置き換える", () => {
    expect(movesFromFront("F R U L B", "R").map(notationOf)).toEqual(["R", "B", "U", "F", "L"]);
  });

  it("キューブ全体の持ち替えを渡すと、throw する", () => {
    expect(() => movesFromFront("R x", "R")).toThrow("R x");
  });
});
