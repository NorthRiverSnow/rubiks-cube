import { notationOf, type Move } from "../cube/moves";
import { FACE_NAMES } from "../cube/stickers";
import { FACE_LABELS } from "./labels";

type MovePadProps = {
  readonly disabled: boolean;
  readonly onMove: (move: Move) => void;
};

/** 面ごとに、時計回りと反時計回りの 2 つのボタンを並べる。 */
export function MovePad({ disabled, onMove }: MovePadProps) {
  return (
    <section className="panel">
      <h2>1 手ずつ回す</h2>
      <div className="move-pad">
        {FACE_NAMES.flatMap((face) =>
          [false, true].map((prime) => {
            const move: Move = { kind: "face", face, prime };
            return (
              <button
                key={notationOf(move)}
                type="button"
                disabled={disabled}
                onClick={() => onMove(move)}
              >
                <span className="notation">{notationOf(move)}</span>
                <span className="hint">
                  {FACE_LABELS[face]}を{prime ? "反時計回り" : "時計回り"}
                </span>
              </button>
            );
          }),
        )}
      </div>
    </section>
  );
}
