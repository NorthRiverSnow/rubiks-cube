import { useMemo, useState } from "react";
import { solvedFacesOf } from "../cube/solved";
import { solvedStickers } from "../cube/stickers";
import type { SolvedStyle, TrackStyle } from "../view/highlight";
import { CubeLegend } from "../ui/CubeLegend";
import { CubeStage } from "../ui/CubeStage";
import { GlossaryPanel } from "../ui/GlossaryPanel";
import { glossaryTermOf } from "../ui/glossaryTerms";
import { HighlightOptions } from "../ui/HighlightOptions";
import { MovePad } from "../ui/MovePad";
import { SolvePanel } from "../ui/SolvePanel";
import { StatusPanel } from "../ui/StatusPanel";
import type { TermSelectionProps } from "../ui/TermText";
import { useCubePlayer } from "./useCubePlayer";
import { useCubeView } from "./useCubeView";
import { usePickedIds } from "./usePickedIds";
import { useSolveGuide } from "./useSolveGuide";
import { useSyncCubeView } from "./useSyncCubeView";
import { useTermHighlight } from "./useTermHighlight";
import "./App.css";

export default function App() {
  const { canvasRef, view } = useCubeView(solvedStickers());
  const player = useCubePlayer(view);
  const guide = useSolveGuide(player);
  const { pickedIds, clearPickedIds } = usePickedIds(view);
  const [seeThrough, setSeeThrough] = useState(true);
  const [trackStyle, setTrackStyle] = useState<TrackStyle>("both");
  const [solvedStyle, setSolvedStyle] = useState<SolvedStyle>("none");
  const solvedFaces = useMemo(() => solvedFacesOf(player.stickers), [player.stickers]);
  const guideStep = guide.step;
  const guideHighlightedIds = useMemo(
    () => new Set([...pickedIds, ...(guideStep?.stickerIds ?? [])]),
    [pickedIds, guideStep],
  );
  const termHighlight = useTermHighlight({
    stickers: player.stickers,
    firstColor: guide.firstColor,
    highlightedIds: guideHighlightedIds,
    destinations: guide.destinations,
  });
  useSyncCubeView(view, {
    highlightedIds: termHighlight.highlightedIds,
    emphasizedIds: guide.firstCenterIds,
    destinations: termHighlight.destinations,
    seeThrough,
    solvedFaces,
    trackStyle,
    solvedStyle,
  });

  // why: 手を回している間と、［もう一度見る］の前に待っている間にキューブを動かすと、
  // 手順を作り直した後で、古いステップの手が回る。どちらの間も、キューブを動かすボタンを押せなくする。
  const isBusy = player.isTurning || guide.isPlaying;
  const changeOutsideGuide = (change: () => unknown) => async () => {
    await change();
    guide.restartFrom(player.latestRef.current);
  };
  // why: 用語を選んだまま再生すると、回っている部品が光らず、再生を目で追えない。
  // ステップを動かすときは、用語の選択を取り消す。
  const withTermSelectionCleared = (action: () => void) => () => {
    termHighlight.clearTermSelection();
    action();
  };
  const termSelection: TermSelectionProps = {
    selectedTermId: termHighlight.selectedTermId,
    firstColor: guide.firstColor,
    onTermToggle: termHighlight.toggleTermSelection,
  };

  return (
    <div className="app">
      <header>
        <h1>ルービックキューブの動かし方（試作）</h1>
      </header>
      <div className="layout">
        <CubeStage
          canvasRef={canvasRef}
          seeThrough={seeThrough}
          onSeeThroughToggle={() => setSeeThrough((current) => !current)}
        />
        <aside className="side">
          <SolvePanel
            steps={guide.steps}
            index={guide.index}
            isPlayed={guide.isPlayed}
            isPlaying={guide.isPlaying}
            playedMoveCount={guide.playedMoveCount}
            disabled={isBusy}
            onPlay={withTermSelectionCleared(guide.playStep)}
            onReplay={withTermSelectionCleared(guide.replayStep)}
            onNext={withTermSelectionCleared(guide.goToNextStep)}
            {...termSelection}
          />
          <StatusPanel
            trackedStickers={player.stickers.filter((sticker) => pickedIds.has(sticker.id))}
            solvedFaces={solvedFaces}
            disabled={isBusy}
            canUndo={player.canUndo}
            onClearTracked={clearPickedIds}
            onUndo={changeOutsideGuide(player.undo)}
            onScramble={changeOutsideGuide(player.scramble)}
            onReset={changeOutsideGuide(player.reset)}
          />
          <MovePad
            disabled={isBusy}
            onMove={(move) => void changeOutsideGuide(() => player.turn([move]))()}
          />
          <HighlightOptions
            trackStyle={trackStyle}
            solvedStyle={solvedStyle}
            durationMs={player.durationMs}
            onTrackStyleChange={setTrackStyle}
            onSolvedStyleChange={setSolvedStyle}
            onDurationChange={player.setDurationMs}
          />
        </aside>
        <aside className="side" aria-label="見方と用語">
          <CubeLegend
            firstColor={guide.firstColor}
            seeThrough={seeThrough}
            litTermWord={
              termHighlight.litTermId === null ? null : glossaryTermOf(termHighlight.litTermId).word
            }
          />
          <GlossaryPanel {...termSelection} />
        </aside>
      </div>
    </div>
  );
}
