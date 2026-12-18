import { useEffect } from "react";
import type { FaceName, Sticker } from "../cube/stickers";
import type { CubeView } from "../view/cubeView";
import type { SolvedStyle, TrackStyle } from "../view/highlight";

type CubeViewSettings = {
  readonly highlightedIds: ReadonlySet<number>;
  readonly emphasizedIds: ReadonlySet<number>;
  readonly destinations: readonly Sticker[];
  readonly seeThrough: boolean;
  readonly solvedFaces: readonly FaceName[];
  readonly trackStyle: TrackStyle;
  readonly solvedStyle: SolvedStyle;
};

/** 画面の側の状態が変わるたびに、3D のキューブの見せ方を合わせる。 */
export function useSyncCubeView(view: CubeView | null, settings: CubeViewSettings): void {
  const {
    highlightedIds,
    emphasizedIds,
    destinations,
    seeThrough,
    solvedFaces,
    trackStyle,
    solvedStyle,
  } = settings;
  useEffect(() => view?.setHighlightedIds(highlightedIds), [view, highlightedIds]);
  useEffect(() => view?.setEmphasizedIds(emphasizedIds), [view, emphasizedIds]);
  useEffect(() => view?.setDestinations(destinations), [view, destinations]);
  useEffect(() => view?.setSeeThrough(seeThrough), [view, seeThrough]);
  useEffect(() => view?.setSolvedFaces(solvedFaces), [view, solvedFaces]);
  useEffect(() => view?.setTrackStyle(trackStyle), [view, trackStyle]);
  useEffect(() => view?.setSolvedStyle(solvedStyle), [view, solvedStyle]);
}
