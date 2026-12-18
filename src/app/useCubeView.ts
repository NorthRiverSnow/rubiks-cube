import { useEffect, useRef, useState } from "react";
import type { Sticker } from "../cube/stickers";
import { createCubeView, type CubeView } from "../view/cubeView";

/** canvas に 3D のキューブを作る。画面から外れたら片付ける。作り終わるまで view は null。 */
export function useCubeView(initial: readonly Sticker[]) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [initialStickers] = useState(initial);
  const [view, setView] = useState<CubeView | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas === null) {
      return;
    }
    const created = createCubeView(canvas, initialStickers);
    setView(created);
    return () => {
      created.dispose();
      setView(null);
    };
  }, [initialStickers]);

  return { canvasRef, view };
}
