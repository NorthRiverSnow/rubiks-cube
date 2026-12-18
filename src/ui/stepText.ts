import type { StickerColor } from "../cube/stickers";
import type { SolveGoal } from "../lessons/beginner/steps";
import { COLOR_LABELS } from "./labels";

export function stageLabelOf(goal: SolveGoal): string {
  switch (goal.kind) {
    case "turn-first-up":
    case "turn-first-down":
      return "ひっくり返す";
    case "first-edge":
    case "first-corner":
      return "1 段目";
    case "second-edge":
      return "2 段目";
    default:
      return "3 段目";
  }
}

/** ステップで目指すことを、画面に表示する文にする。firstColor は 1 段目の色。 */
export function stepTextOf(goal: SolveGoal, firstColor: StickerColor): string {
  const firstLabel = COLOR_LABELS[firstColor];
  switch (goal.kind) {
    case "turn-first-up":
      return `キューブをひっくり返して、1 段目（${firstLabel}）を上に向ける`;
    case "turn-first-down":
      return `1 段目がそろった。キューブをひっくり返して、1 段目（${firstLabel}）を下に向ける`;
    case "first-edge": {
      const [, side] = labelsOf(goal.colors);
      return `${joinedColorLabelsOf(goal.colors)}の辺を、上の面の、${side}の面の側へ動かす`;
    }
    case "first-corner": {
      const [, left, right] = labelsOf(goal.colors);
      return `${joinedColorLabelsOf(goal.colors)}の角を、上の面の、${left}の面と${right}の面の間の角へ動かす`;
    }
    case "second-edge": {
      const [left, right] = labelsOf(goal.colors);
      return `${joinedColorLabelsOf(goal.colors)}の辺を、2 段目の、${left}の面と${right}の面の間へ動かす`;
    }
    case "last-cross":
      return "上の面に、上の面の中心と同じ色の十字を作る";
    case "last-edges":
      return "3 段目の辺を入れ替えて、横を向いた色を、横の面の中心の色に合わせる";
    case "last-corner-places":
      return "3 段目の角を、正しい場所へ入れ替える。角の向きは、まだそろわなくてよい";
    case "last-corner-twist":
      return `${joinedColorLabelsOf(goal.colors)}の角の向きを直す。途中で 1・2 段目が崩れて見えるが、全部の角を直すと、1・2 段目もそろった形に戻る`;
    case "last-align":
      return "3 段目を回して、全面をそろえる";
  }
}

function labelsOf(colors: readonly StickerColor[]): string[] {
  return colors.map((color) => COLOR_LABELS[color]);
}

function joinedColorLabelsOf(colors: readonly StickerColor[]): string {
  return labelsOf(colors).join("・");
}
