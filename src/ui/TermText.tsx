import type { StickerColor } from "../cube/stickers";
import { glossaryTermOf, type TermId } from "./glossaryTerms";
import { termPartsOf } from "./termParts";

/** 用語を押せるようにする部品に渡すもの。用語の説明の文に 1 段目の色を入れるので、firstColor も持つ。 */
export type TermSelectionProps = {
  readonly selectedTermId: TermId | null;
  readonly firstColor: StickerColor;
  /** 用語を押したときに呼ぶ。選んでいる用語をもう一度押すと、選ぶのをやめる。 */
  readonly onTermToggle: (id: TermId) => void;
};

type TermTextProps = TermSelectionProps & {
  readonly text: string;
};

/** 文を表示し、文の中の用語を押せるようにする。押した用語の下に、用語の説明を表示する。 */
export function TermText({ text, ...selection }: TermTextProps) {
  return termPartsOf(text).map((part, index) =>
    typeof part === "string" ? (
      part
    ) : (
      <TermButton key={index} termId={part.termId} text={part.text} {...selection} />
    ),
  );
}

type TermButtonProps = TermSelectionProps & {
  readonly termId: TermId;
  readonly text: string;
};

function TermButton(props: TermButtonProps) {
  const isSelected = props.selectedTermId === props.termId;
  return (
    <span className="term-wrap">
      <button
        type="button"
        className="term"
        aria-expanded={isSelected}
        onClick={() => props.onTermToggle(props.termId)}
      >
        {props.text}
      </button>
      {isSelected && (
        <span role="tooltip" className="term-tip">
          {glossaryTermOf(props.termId).descriptionOf(props.firstColor)}
        </span>
      )}
    </span>
  );
}
