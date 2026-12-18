import type { StickerColor } from "../cube/stickers";
import { DESTINATION_FRAME_HEX, HIGHLIGHT_OUTLINE_HEX, STICKER_HEX } from "../view/colors";
import { COLOR_LABELS } from "./labels";

type CubeLegendProps = {
  readonly firstColor: StickerColor;
  readonly seeThrough: boolean;
  /** シールを光らせている用語の言葉。光らせていなければ null。 */
  readonly litTermWord: string | null;
};

/** 3D のキューブの、枠と色が何を示すかの説明。 */
export function CubeLegend({ firstColor, seeThrough, litTermWord }: CubeLegendProps) {
  return (
    <section className="panel">
      <h2>枠と色の見方</h2>
      <ul className="legend">
        <li>
          <span className="legend-frame" style={{ borderColor: HIGHLIGHT_OUTLINE_HEX }} />
          {/* why: 用語のシールを光らせている間は、黄色い枠が用語の説明になり、行き先の枠は消える。 */}
          {litTermWord === null
            ? "黄色い枠: いま動かす部品"
            : `黄色い枠: 「${litTermWord}」に当たるところ`}
        </li>
        {litTermWord === null && (
          <li>
            <span className="legend-frame" style={{ borderColor: DESTINATION_FRAME_HEX }} />
            青い枠: 部品の行き先
          </li>
        )}
        {/* why: 1 段目の中心が、ほかのシールより濃く見えるのは、透かしているときだけ。 */}
        {seeThrough && (
          <li>
            <span className="legend-fill" style={{ background: STICKER_HEX[firstColor] }} />
            濃い{COLOR_LABELS[firstColor]}: 1 段目の中心
          </li>
        )}
      </ul>
    </section>
  );
}
