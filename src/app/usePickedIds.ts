import { useEffect, useState } from "react";
import type { CubeView } from "../view/cubeView";

/** 利用者がキューブの上で押したシール。押すたびに、加えるか外すかが切り替わる。 */
export function usePickedIds(view: CubeView | null) {
  const [pickedIds, setPickedIds] = useState<ReadonlySet<number>>(new Set());

  useEffect(
    () =>
      view?.onStickerPick((stickerId) =>
        setPickedIds((ids) => {
          const toggled = new Set(ids);
          if (!toggled.delete(stickerId)) {
            toggled.add(stickerId);
          }
          return toggled;
        }),
      ),
    [view],
  );

  return { pickedIds, clearPickedIds: () => setPickedIds(new Set()) };
}
