import { useMemo, useState } from "react";
import { applyMoves } from "../cube/moves";
import type { Sticker, StickerColor } from "../cube/stickers";
import { centerColorsOf, centerStickerOf } from "../lessons/beginner/pieces";
import { solveStepsOf } from "../lessons/beginner/solve";
import type { SolveStep } from "../lessons/beginner/steps";
import type { CubePlayer } from "./useCubePlayer";

const REPLAY_PAUSE_MS = 800;

/** そろえる手順と、各ステップを始める前のシール。stickersBeforeSteps は steps より 1 つ多く、最後は全面がそろった状態。 */
type Guide = {
  readonly firstColor: StickerColor;
  readonly steps: readonly SolveStep[];
  readonly stickersBeforeSteps: readonly (readonly Sticker[])[];
};

/**
 * そろえる手順のどのステップを見せているかと、再生。
 * 1 回の再生では、ステップの手をすべて回し、部品が行き先に入るところまで進める。
 */
export function useSolveGuide(player: CubePlayer) {
  const [guide, setGuide] = useState<Guide>(() => guideOf(player.latestRef.current, undefined));
  const [index, setIndex] = useState(0);
  const [isPlayed, setIsPlayed] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playedMoveCount, setPlayedMoveCount] = useState(0);
  const step = guide.steps[index];

  /** pauseMs だけ待ってから、ステップの手を回す。待っている間も、再生している途中として扱う。 */
  const playStepMoves = async (target: SolveStep, pauseMs: number) => {
    setPlayedMoveCount(0);
    setIsPlaying(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, pauseMs));
      await player.turn(target.moves, () => setPlayedMoveCount((count) => count + 1));
      setIsPlayed(true);
    } finally {
      setIsPlaying(false);
    }
  };

  const destinations = useMemo(() => {
    const ids = new Set(guide.steps[index]?.stickerIds ?? []);
    return (guide.stickersBeforeSteps[index + 1] ?? []).filter((sticker) => ids.has(sticker.id));
  }, [guide, index]);

  // why: 中心のシールは、キューブをひっくり返しても同じシールのまま動く。手順を作り直したときだけ探し直せばよい。
  const firstCenterIds = useMemo(
    () => new Set([centerStickerOf(guide.stickersBeforeSteps[0] ?? [], guide.firstColor).id]),
    [guide],
  );

  return {
    firstColor: guide.firstColor,
    /** 1 段目の中心のシール。 */
    firstCenterIds,
    steps: guide.steps,
    index,
    step,
    isPlayed,
    isPlaying,
    playedMoveCount,
    /** ステップで動かす部品の、ステップを終えたときのシール。 */
    destinations,
    /** stickers の状態から、そろえる手順を作り直す。手順と関係なくキューブを動かしたときに呼ぶ。 */
    restartFrom: (stickers: readonly Sticker[]) => {
      setGuide(guideOf(stickers, guide.firstColor));
      setIndex(0);
      setIsPlayed(false);
      setPlayedMoveCount(0);
    },
    playStep: () => {
      if (step !== undefined) {
        void playStepMoves(step, 0);
      }
    },
    replayStep: () => {
      const start = guide.stickersBeforeSteps[index];
      if (step === undefined || start === undefined) {
        return;
      }
      player.jumpTo(start);
      setIsPlayed(false);
      // why: キューブをステップの前の状態に戻した直後に回し始めると、キューブが戻ったことが目に入らない。
      // ステップの前の状態を少し見せてから回す。
      void playStepMoves(step, REPLAY_PAUSE_MS);
    },
    goToNextStep: () => {
      setIndex((current) => current + 1);
      setIsPlayed(false);
      setPlayedMoveCount(0);
    },
  };
}

/** preferred の色の中心が上か下にあれば、preferred を 1 段目の色にする。無ければ、上の面の中心の色にする。 */
function guideOf(stickers: readonly Sticker[], preferred: StickerColor | undefined): Guide {
  const centers = centerColorsOf(stickers);
  // why: 1 段目をそろえて下へひっくり返した後に作り直すと、上の面の中心は反対の色になる。
  // 1 段目の色が入れ替わらないように、前の 1 段目の色が下にあれば残す。
  const firstColor =
    preferred !== undefined && (centers.U === preferred || centers.D === preferred)
      ? preferred
      : centers.U;
  const steps = solveStepsOf(stickers, firstColor);
  const stickersBeforeSteps = steps.reduce<(readonly Sticker[])[]>(
    (startsSoFar, step) => [...startsSoFar, applyMoves(startsSoFar.at(-1) ?? stickers, step.moves)],
    [stickers],
  );
  return { firstColor, steps, stickersBeforeSteps };
}
