import type { RefObject } from "react";

type CubeStageProps = {
  readonly canvasRef: RefObject<HTMLCanvasElement | null>;
  readonly seeThrough: boolean;
  readonly onSeeThroughToggle: () => void;
};

/** 3D のキューブを描く場所と、キューブを透かすボタン。 */
export function CubeStage({ canvasRef, seeThrough, onSeeThroughToggle }: CubeStageProps) {
  return (
    <div className="stage">
      <canvas ref={canvasRef} />
      <button
        type="button"
        className="see-through"
        aria-pressed={seeThrough}
        onClick={onSeeThroughToggle}
      >
        透かして奥を見る
      </button>
    </div>
  );
}
