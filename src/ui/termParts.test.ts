import { describe, expect, it } from "vite-plus/test";
import { termPartsOf } from "./termParts";

describe("termPartsOf", () => {
  it("文の中の用語を、押せる部分として分ける", () => {
    expect(termPartsOf("白・緑の辺を動かす")).toEqual([
      "白・緑の",
      { termId: "edge", text: "辺" },
      "を動かす",
    ]);
  });

  it("同じ用語は、最初の 1 か所だけを押せる部分にする", () => {
    expect(termPartsOf("緑の面と赤の面")).toEqual([
      "緑の",
      { termId: "face", text: "面" },
      "と赤の",
      "面",
    ]);
  });

  it("長い用語を先に見つけ、「1 段目」を「段」として分けない", () => {
    expect(termPartsOf("1 段目を下に")).toEqual([
      { termId: "first-layer", text: "1 段目" },
      "を下に",
    ]);
  });

  it("「反時計回り」を「時計回り」として分けない", () => {
    expect(termPartsOf("反時計回り")).toEqual([{ termId: "counterclockwise", text: "反時計回り" }]);
  });

  it("「四角」の中の「角」は、用語にしない", () => {
    expect(termPartsOf("小さな四角")).toEqual(["小さな", "四角"]);
  });

  it("用語の無い文は、そのまま 1 つで返す", () => {
    expect(termPartsOf("そろえる")).toEqual(["そろえる"]);
  });
});
