import { Raycaster, Vector2, type Camera, type Object3D } from "three";
import type { StickerPart } from "./cubeMeshes";

// why: 視点を回すドラッグの終わりも pointerup になる。押した場所から少しでも動いたら、シールを選んだことにしない。
const CLICK_TOLERANCE_PX = 6;

/** canvas の上でシールを押したら、押したシールの id を渡して onPick を呼ぶ。返した関数を呼ぶと、見張るのをやめる。 */
export function watchStickerPicks(
  canvas: HTMLCanvasElement,
  camera: Camera,
  stickers: ReadonlyMap<number, StickerPart>,
  onPick: (stickerId: number) => void,
): () => void {
  const idByMesh = new Map<Object3D, number>(
    [...stickers.values()].map((part) => [part.mesh, part.id]),
  );
  const raycaster = new Raycaster();
  let pressedAt: { x: number; y: number } | null = null;

  const handlePointerDown = (event: PointerEvent) => {
    pressedAt = { x: event.clientX, y: event.clientY };
  };
  const handlePointerUp = (event: PointerEvent) => {
    if (
      pressedAt === null ||
      Math.hypot(event.clientX - pressedAt.x, event.clientY - pressedAt.y) > CLICK_TOLERANCE_PX
    ) {
      return;
    }
    const bounds = canvas.getBoundingClientRect();
    const pointer = new Vector2(
      ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
      -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
    );
    raycaster.setFromCamera(pointer, camera);
    const [hit] = raycaster.intersectObjects([...idByMesh.keys()], false);
    const stickerId = hit === undefined ? undefined : idByMesh.get(hit.object);
    if (stickerId !== undefined) {
      onPick(stickerId);
    }
  };

  canvas.addEventListener("pointerdown", handlePointerDown);
  canvas.addEventListener("pointerup", handlePointerUp);
  return () => {
    canvas.removeEventListener("pointerdown", handlePointerDown);
    canvas.removeEventListener("pointerup", handlePointerUp);
  };
}
