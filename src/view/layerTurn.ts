import { Group, type Object3D } from "three";
import { isInLayer, type MoveRotation } from "../cube/moves";
import type { Sticker } from "../cube/stickers";
import type { CubeMeshes } from "./cubeMeshes";
import type { FrameListener } from "./scene";

type LayerTurnInput = {
  readonly meshes: CubeMeshes;
  readonly current: readonly Sticker[];
  readonly rotation: MoveRotation;
  readonly durationMs: number;
  readonly addFrameListener: (listener: FrameListener) => () => void;
};

/**
 * 回す段の本体とシールを一時的にまとめ、まとめたものを 90 度回すアニメーションを再生する。
 * 回し終わったら、まとめを解いて元の親に戻す。終わった後の正しい置き場所は、呼ぶ側が状態から置き直す。
 */
export function playLayerTurn({
  meshes,
  current,
  rotation,
  durationMs,
  addFrameListener,
}: LayerTurnInput): Promise<void> {
  const pivot = new Group();
  meshes.root.add(pivot);
  for (const object of objectsInLayer(meshes, current, rotation)) {
    pivot.attach(object);
  }
  const targetAngle = (rotation.turns * Math.PI) / 2;
  const startMs = performance.now();
  return new Promise((resolve) => {
    const removeListener = addFrameListener(() => {
      const progress = Math.min((performance.now() - startMs) / durationMs, 1);
      pivot.rotation[rotation.axis] = targetAngle * easeInOut(progress);
      if (progress < 1) {
        return;
      }
      removeListener();
      for (const object of [...pivot.children]) {
        meshes.root.attach(object);
      }
      meshes.root.remove(pivot);
      resolve();
    });
  });
}

function objectsInLayer(
  meshes: CubeMeshes,
  current: readonly Sticker[],
  rotation: MoveRotation,
): Object3D[] {
  const bodies = meshes.bodies
    .filter((body) => isInLayer(body.gridPosition, rotation))
    .map((body) => body.mesh);
  const stickers = current
    .filter((sticker) => isInLayer(sticker.position, rotation))
    .flatMap((sticker) => {
      const part = meshes.stickers.get(sticker.id);
      return part === undefined ? [] : [part.mesh];
    });
  return [...bodies, ...stickers];
}

function easeInOut(progress: number): number {
  return progress < 0.5 ? 2 * progress * progress : 1 - (-2 * progress + 2) ** 2 / 2;
}
