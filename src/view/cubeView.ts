import { rotationOf, type Move } from "../cube/moves";
import type { FaceName, Sticker } from "../cube/stickers";
import { createCubeMeshes, placeStickers, resetBodies } from "./cubeMeshes";
import { createDestinationFrames } from "./destinations";
import {
  updateHighlights,
  type HighlightSettings,
  type SolvedStyle,
  type TrackStyle,
} from "./highlight";
import { playLayerTurn } from "./layerTurn";
import { watchStickerPicks } from "./picking";
import { createCubeScene } from "./scene";

/** 画面の側が、3D のキューブに頼めること。Three.js の中身は外に出さない。 */
export type CubeView = {
  /** 1 手を回すアニメーションを再生し、終わったら next の状態で置き直す。再生中に呼ばれたら throw する。 */
  playMove(move: Move, next: readonly Sticker[], durationMs: number): Promise<void>;
  /** アニメーションせずに、状態のとおりに置き直す。 */
  showStickers(stickers: readonly Sticker[]): void;
  setHighlightedIds(ids: ReadonlySet<number>): void;
  /** 透かしたときに、ほかのシールより濃く見せるシール。 */
  setEmphasizedIds(ids: ReadonlySet<number>): void;
  setSolvedFaces(faces: readonly FaceName[]): void;
  setTrackStyle(style: TrackStyle): void;
  setSolvedStyle(style: SolvedStyle): void;
  setSeeThrough(seeThrough: boolean): void;
  /** 部品の行き先に、行き先の枠を表示する。targets は、部品が行き先に入った後のシール。空なら、行き先の枠を消す。 */
  setDestinations(targets: readonly Sticker[]): void;
  /** シールが押されたら呼ぶ関数を登録する。返した関数を呼ぶと、登録を外す。 */
  onStickerPick(listener: (stickerId: number) => void): () => void;
  dispose(): void;
};

export function createCubeView(canvas: HTMLCanvasElement, initial: readonly Sticker[]): CubeView {
  const cubeScene = createCubeScene(canvas);
  const meshes = createCubeMeshes(initial);
  cubeScene.scene.add(meshes.root);
  const destinationFrames = createDestinationFrames();
  cubeScene.scene.add(destinationFrames.root);

  let current = initial;
  let isTurning = false;
  let settings: HighlightSettings = {
    highlightedIds: new Set(),
    emphasizedIds: new Set(),
    solvedFaces: [],
    trackStyle: "both",
    solvedStyle: "none",
    seeThrough: true,
  };
  const pickListeners = new Set<(stickerId: number) => void>();

  const stopFrameUpdates = cubeScene.addFrameListener((timeMs) => {
    updateHighlights(meshes, current, settings, timeMs);
    destinationFrames.animate(timeMs);
  });
  const stopPicking = watchStickerPicks(canvas, cubeScene.camera, meshes.stickers, (stickerId) => {
    for (const listener of pickListeners) {
      listener(stickerId);
    }
  });

  const show = (stickers: readonly Sticker[]) => {
    placeStickers(meshes.stickers, stickers);
    resetBodies(meshes.bodies);
    current = stickers;
  };

  return {
    async playMove(move, next, durationMs) {
      if (isTurning) {
        throw new Error("前の手を回している途中に、次の手は回せない");
      }
      isTurning = true;
      try {
        const rotation = rotationOf(move);
        await playLayerTurn({
          meshes,
          current,
          rotation,
          durationMs,
          addFrameListener: cubeScene.addFrameListener,
        });
        show(next);
      } finally {
        isTurning = false;
      }
    },
    showStickers: show,
    setHighlightedIds: (highlightedIds) => {
      settings = { ...settings, highlightedIds };
    },
    setEmphasizedIds: (emphasizedIds) => {
      settings = { ...settings, emphasizedIds };
    },
    setSolvedFaces: (solvedFaces) => {
      settings = { ...settings, solvedFaces };
    },
    setTrackStyle: (trackStyle) => {
      settings = { ...settings, trackStyle };
    },
    setSolvedStyle: (solvedStyle) => {
      settings = { ...settings, solvedStyle };
    },
    setSeeThrough: (seeThrough) => {
      settings = { ...settings, seeThrough };
    },
    setDestinations: (targets) => destinationFrames.show(targets),
    onStickerPick(listener) {
      pickListeners.add(listener);
      return () => pickListeners.delete(listener);
    },
    dispose() {
      stopFrameUpdates();
      stopPicking();
      cubeScene.scene.remove(meshes.root, destinationFrames.root);
      cubeScene.dispose();
    },
  };
}
