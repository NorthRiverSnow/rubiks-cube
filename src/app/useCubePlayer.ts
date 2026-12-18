import { useRef, useState } from "react";
import { applyMove, applyMoves, inverseOf, type Move } from "../cube/moves";
import { scrambleMoves } from "../cube/scramble";
import { solvedStickers, type Sticker } from "../cube/stickers";
import type { CubeView } from "../view/cubeView";

const SCRAMBLE_LENGTH = 20;
const INITIAL_DURATION_MS = 1400;

/** キューブの状態と、回した手の記録。回すときは、3D のアニメーションが終わってから状態を進める。 */
export function useCubePlayer(view: CubeView | null) {
  const [stickers, setStickers] = useState<readonly Sticker[]>(solvedStickers);
  // why: 続けて何手も回すとき、React の状態は次の描画まで古いままなので、最新の状態を ref でも持つ。
  const latestRef = useRef<readonly Sticker[]>(stickers);
  const [history, setHistory] = useState<readonly Move[]>([]);
  const [isTurning, setIsTurning] = useState(false);
  const [durationMs, setDurationMs] = useState(INITIAL_DURATION_MS);

  const commit = (next: readonly Sticker[]) => {
    latestRef.current = next;
    setStickers(next);
  };

  /** 手を 1 つずつ回す。1 手回し終わるたびに onEach を呼ぶ。 */
  const playMoves = async (moves: readonly Move[], onEach: (move: Move) => void = () => {}) => {
    if (view === null) {
      return;
    }
    setIsTurning(true);
    try {
      for (const move of moves) {
        const next = applyMove(latestRef.current, move);
        await view.playMove(move, next, durationMs);
        commit(next);
        onEach(move);
      }
    } finally {
      setIsTurning(false);
    }
  };

  const turn = (moves: readonly Move[], onEach?: (move: Move) => void) =>
    playMoves(moves, (move) => {
      setHistory((recorded) => [...recorded, move]);
      onEach?.(move);
    });

  const undo = async () => {
    const last = history.at(-1);
    if (last === undefined) {
      return;
    }
    await playMoves([inverseOf(last)]);
    setHistory((recorded) => recorded.slice(0, -1));
  };

  /** アニメーションせずに、指定した状態に置き直す。記録は消す。 */
  const jumpTo = (next: readonly Sticker[]) => {
    view?.showStickers(next);
    commit(next);
    setHistory([]);
  };

  return {
    stickers,
    latestRef,
    isTurning,
    canUndo: history.length > 0,
    durationMs,
    setDurationMs,
    turn,
    undo,
    jumpTo,
    scramble: () => jumpTo(applyMoves(solvedStickers(), scrambleMoves(SCRAMBLE_LENGTH))),
    reset: () => jumpTo(solvedStickers()),
  };
}

export type CubePlayer = ReturnType<typeof useCubePlayer>;
