import { useMemo, useState } from "react";
import type { Sticker, StickerColor } from "../cube/stickers";
import { glossaryTermOf, type TermId } from "../ui/glossaryTerms";

const NO_STICKERS: readonly Sticker[] = [];

type TermHighlightSource = {
  readonly stickers: readonly Sticker[];
  readonly firstColor: StickerColor;
  /** 用語のシールを光らせていないときに光らせるシール。 */
  readonly highlightedIds: ReadonlySet<number>;
  /** 用語のシールを光らせていないときに表示する、部品の行き先。 */
  readonly destinations: readonly Sticker[];
};

/**
 * 選んでいる用語と、3D で光らせるシール。用語のシールを光らせている間は、用語に当てはまるシールだけを光らせ、
 * 部品の行き先は表示しない。ステップの部品と混ざると、どれが用語の説明か分からなくなるため。
 * 時計回りのように、キューブの上に場所を持たない用語を選んだときは、ステップの光をそのまま残す。
 */
export function useTermHighlight(source: TermHighlightSource) {
  const [selectedTermId, setSelectedTermId] = useState<TermId | null>(null);
  const { stickers, firstColor } = source;
  const termStickerIds = useMemo(() => {
    const stickersOf =
      selectedTermId === null ? undefined : glossaryTermOf(selectedTermId).stickersOf;
    return stickersOf === undefined
      ? null
      : new Set(stickersOf(stickers, firstColor).map((sticker) => sticker.id));
  }, [selectedTermId, stickers, firstColor]);
  const isTermLit = termStickerIds !== null;

  return {
    selectedTermId,
    /** シールを光らせている用語。光らせていなければ null。 */
    litTermId: isTermLit ? selectedTermId : null,
    toggleTermSelection: (id: TermId) =>
      setSelectedTermId((current) => (current === id ? null : id)),
    clearTermSelection: () => setSelectedTermId(null),
    highlightedIds: termStickerIds ?? source.highlightedIds,
    destinations: isTermLit ? NO_STICKERS : source.destinations,
  };
}
