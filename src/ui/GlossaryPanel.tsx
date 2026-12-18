import { GLOSSARY } from "./glossaryTerms";
import type { TermSelectionProps } from "./TermText";

/** 用語の一覧。用語を押すと、3D のキューブで当てはまるところが光る。見出しを押すと、用語集をたためる。 */
export function GlossaryPanel(props: TermSelectionProps) {
  return (
    <details className="panel glossary" open>
      <summary>用語集</summary>
      <dl>
        {GLOSSARY.map((term) => (
          <div key={term.id}>
            <dt>
              <button
                type="button"
                className="term"
                aria-pressed={props.selectedTermId === term.id}
                onClick={() => props.onTermToggle(term.id)}
              >
                {term.word}
              </button>
            </dt>
            <dd>{term.descriptionOf(props.firstColor)}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
