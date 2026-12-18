import { faceOf, type FaceName, type Sticker } from "../cube/stickers";
import { COLOR_LABELS, FACE_LABELS } from "./labels";

type StatusPanelProps = {
  readonly trackedStickers: readonly Sticker[];
  readonly solvedFaces: readonly FaceName[];
  readonly disabled: boolean;
  readonly canUndo: boolean;
  readonly onClearTracked: () => void;
  readonly onUndo: () => void;
  readonly onScramble: () => void;
  readonly onReset: () => void;
};

export function StatusPanel(props: StatusPanelProps) {
  return (
    <section className="panel">
      <h2>いまの様子</h2>
      <p className="hint-text">
        キューブのシールを押すと、そのシールが光り、回しても目で追えます。もう一度押すと消えます。
      </p>
      {props.trackedStickers.length === 0 ? (
        <p>光らせているシールはありません。</p>
      ) : (
        <ul className="tracked">
          {props.trackedStickers.map((sticker) => (
            <li key={sticker.id}>
              {COLOR_LABELS[sticker.color]}のシール → いまは{FACE_LABELS[faceOf(sticker)]}の面
            </li>
          ))}
        </ul>
      )}
      <p>
        そろっている面:{" "}
        {props.solvedFaces.length === 0
          ? "なし"
          : props.solvedFaces.map((face) => FACE_LABELS[face]).join("、")}
      </p>
      <div className="buttons">
        <button
          type="button"
          disabled={props.trackedStickers.length === 0}
          onClick={props.onClearTracked}
        >
          光らせるのをやめる
        </button>
        <button type="button" disabled={props.disabled || !props.canUndo} onClick={props.onUndo}>
          1 手戻す
        </button>
        <button type="button" disabled={props.disabled} onClick={props.onScramble}>
          バラバラにする
        </button>
        <button type="button" disabled={props.disabled} onClick={props.onReset}>
          そろった状態に戻す
        </button>
      </div>
    </section>
  );
}
