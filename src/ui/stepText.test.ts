import { describe, expect, it } from "vite-plus/test";
import type { SolveGoal } from "../lessons/beginner/steps";
import { stageLabelOf, stepTextOf } from "./stepText";

describe("stepTextOf", () => {
  it("1 段目の辺は、動かす辺の色と、行き先の面の色で表示する", () => {
    expect(stepTextOf({ kind: "first-edge", colors: ["white", "red"] }, "white")).toBe(
      "白・赤の辺を、上の面の、赤の面の側へ動かす",
    );
  });

  it("1 段目の角は、行き先を、隣り合う 2 つの面の色で表示する", () => {
    expect(stepTextOf({ kind: "first-corner", colors: ["white", "green", "red"] }, "white")).toBe(
      "白・緑・赤の角を、上の面の、緑の面と赤の面の間の角へ動かす",
    );
  });

  it("2 段目の辺は、行き先を、2 つの面の間として表示する", () => {
    expect(stepTextOf({ kind: "second-edge", colors: ["green", "orange"] }, "white")).toBe(
      "緑・オレンジの辺を、2 段目の、緑の面とオレンジの面の間へ動かす",
    );
  });

  it("1 段目を上に向けるステップは、1 段目の色を表示する", () => {
    expect(stepTextOf({ kind: "turn-first-up" }, "yellow")).toContain("1 段目（黄）を上に向ける");
  });

  it("1 段目を下に向けるステップは、1 段目の色を表示する", () => {
    expect(stepTextOf({ kind: "turn-first-down" }, "yellow")).toContain("1 段目（黄）を下に向ける");
  });

  it("角の向きを直すステップは、直す角の色を表示する", () => {
    expect(
      stepTextOf({ kind: "last-corner-twist", colors: ["yellow", "red", "green"] }, "white"),
    ).toMatch(/^黄・赤・緑の角の向きを直す/);
  });
});

describe("stageLabelOf", () => {
  it.each<[SolveGoal, string]>([
    [{ kind: "turn-first-up" }, "ひっくり返す"],
    [{ kind: "turn-first-down" }, "ひっくり返す"],
    [{ kind: "first-edge", colors: [] }, "1 段目"],
    [{ kind: "first-corner", colors: [] }, "1 段目"],
    [{ kind: "second-edge", colors: [] }, "2 段目"],
    [{ kind: "last-cross" }, "3 段目"],
    [{ kind: "last-edges" }, "3 段目"],
    [{ kind: "last-corner-places" }, "3 段目"],
    [{ kind: "last-corner-twist", colors: [] }, "3 段目"],
    [{ kind: "last-align" }, "3 段目"],
  ])("%o のステップは、%s と表示する", (goal, label) => {
    expect(stageLabelOf(goal)).toBe(label);
  });
});
