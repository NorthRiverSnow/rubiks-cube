import { notationOf } from "../cube/moves";
import type { SolveStep } from "../lessons/beginner/steps";
import { stageLabelOf, stepTextOf } from "./stepText";
import { TermText, type TermSelectionProps } from "./TermText";

type SolvePanelProps = TermSelectionProps & {
  readonly steps: readonly SolveStep[];
  readonly index: number;
  readonly isPlayed: boolean;
  /** ステップを再生している途中か。いま回している手を、手の並びの中で目立たせる。 */
  readonly isPlaying: boolean;
  readonly playedMoveCount: number;
  readonly disabled: boolean;
  readonly onPlay: () => void;
  readonly onReplay: () => void;
  readonly onNext: () => void;
};

export function SolvePanel(props: SolvePanelProps) {
  const step = props.steps[props.index];
  if (step === undefined) {
    return (
      <section className="panel">
        <h2>そろえる手順</h2>
        <p>
          {props.steps.length === 0
            ? "全面がそろっています。［バラバラにする］を押すと、そろえる手順が始まります。"
            : "全面がそろいました。"}
        </p>
      </section>
    );
  }
  const isLast = props.index === props.steps.length - 1;
  return (
    <section className="panel">
      <h2>
        そろえる手順（{props.index + 1} / {props.steps.length}）
      </h2>
      <p className="stage-label">{stageLabelOf(step.goal)}</p>
      <p className="step-text">
        <TermText text={stepTextOf(step.goal, props.firstColor)} {...termSelectionOf(props)} />
      </p>
      <p className="hint-text">
        <TermText
          text="光っている部品が、青い枠の場所へ動きます。枠の中の小さな四角は、枠の場所に入る色です。回す手は、記号で表示します。"
          {...termSelectionOf(props)}
        />
      </p>
      <ol className="sequence">
        {step.moves.map((move, index) => (
          <li key={index} className={moveClassOf(props, index)}>
            {notationOf(move)}
          </li>
        ))}
      </ol>
      <div className="buttons">
        {props.isPlayed ? (
          <>
            <button type="button" disabled={props.disabled} onClick={props.onReplay}>
              もう一度見る
            </button>
            <button type="button" disabled={props.disabled} onClick={props.onNext}>
              {isLast ? "終わる" : "次のステップへ"}
            </button>
          </>
        ) : (
          <button type="button" disabled={props.disabled} onClick={props.onPlay}>
            再生する
          </button>
        )}
      </div>
    </section>
  );
}

function moveClassOf(props: SolvePanelProps, index: number): string {
  if (props.isPlayed || index < props.playedMoveCount) {
    return "done";
  }
  return props.isPlaying && index === props.playedMoveCount ? "next" : "";
}

function termSelectionOf(props: SolvePanelProps): TermSelectionProps {
  return {
    selectedTermId: props.selectedTermId,
    firstColor: props.firstColor,
    onTermToggle: props.onTermToggle,
  };
}
