import type { SolvedStyle, TrackStyle } from "../view/highlight";

type HighlightOptionsProps = {
  readonly trackStyle: TrackStyle;
  readonly solvedStyle: SolvedStyle;
  readonly durationMs: number;
  readonly onTrackStyleChange: (style: TrackStyle) => void;
  readonly onSolvedStyleChange: (style: SolvedStyle) => void;
  readonly onDurationChange: (durationMs: number) => void;
};

const TRACK_STYLES: readonly { value: TrackStyle; label: string }[] = [
  { value: "pulse", label: "点滅" },
  { value: "outline", label: "枠" },
  { value: "both", label: "点滅と枠" },
];

const SOLVED_STYLES: readonly { value: SolvedStyle; label: string }[] = [
  { value: "glow", label: "面を明るく" },
  { value: "none", label: "見せない" },
];

/** 試作で見比べるための切り替え。本番でどれを使うかは、試作を見て決める。 */
export function HighlightOptions(props: HighlightOptionsProps) {
  return (
    <section className="panel">
      <h2>見せ方を比べる（試作の間だけ）</h2>
      <fieldset>
        <legend>追いかけるシール</legend>
        {TRACK_STYLES.map(({ value, label }) => (
          <label key={value}>
            <input
              type="radio"
              name="track-style"
              checked={props.trackStyle === value}
              onChange={() => props.onTrackStyleChange(value)}
            />
            {label}
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>そろった面</legend>
        {SOLVED_STYLES.map(({ value, label }) => (
          <label key={value}>
            <input
              type="radio"
              name="solved-style"
              checked={props.solvedStyle === value}
              onChange={() => props.onSolvedStyleChange(value)}
            />
            {label}
          </label>
        ))}
      </fieldset>
      <label className="speed">
        1 手にかける時間: {(props.durationMs / 1000).toFixed(1)} 秒
        <input
          type="range"
          min={200}
          max={2000}
          step={100}
          value={props.durationMs}
          onChange={(event) => props.onDurationChange(Number(event.target.value))}
        />
      </label>
    </section>
  );
}
