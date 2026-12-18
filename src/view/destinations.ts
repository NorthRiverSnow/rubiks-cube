import {
  AdditiveBlending,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  Quaternion,
  type ShapeGeometry,
  Vector3,
} from "three";
import type { Sticker, StickerColor } from "../cube/stickers";
import { DESTINATION_FRAME_HEX, STICKER_HEX } from "./colors";
import { PLANE_FACING, STICKER_OFFSET } from "./cubeMeshes";
import { roundedFrameGeometry, roundedSquareGeometry } from "./roundedShapes";

const FRAME_OFFSET = STICKER_OFFSET + 0.02;
const FRAME_SIZE = 0.9;
const FRAME_THICKNESS = 0.05;
const FRAME_RADIUS = 0.2;
const GLOW_THICKNESS = 0.14;
// why: 光の内側の縁を、枠の外側の縁にそろえる。光が枠の内側に入ると、枠が何重にも見える。
const GLOW_SIZE = FRAME_SIZE + GLOW_THICKNESS * 2;
const GLOW_RADIUS = FRAME_RADIUS + GLOW_THICKNESS;
const GLOW_OPACITY = 0.35;
const COLOR_SQUARE_SIZE = 0.42;
const COLOR_SQUARE_RADIUS = 0.1;
const BLINK_PER_SECOND = 1.5;

/**
 * 行き先の枠。部品が入る場所のシールを、角の丸い枠で囲み、枠の真ん中に、その場所に入る色の小さな四角を置く。
 * 枠と、枠のまわりのぼんやりした光を点滅させ、部品がどこへ動くかを目立たせる。
 */
export type DestinationFrames = {
  readonly root: Group;
  show(targets: readonly Sticker[]): void;
  /** 毎フレーム呼び、枠を点滅させる。 */
  animate(timeMs: number): void;
};

export function createDestinationFrames(): DestinationFrames {
  const root = new Group();
  const parts: FrameParts = {
    frameMaterial: new MeshBasicMaterial({
      color: DESTINATION_FRAME_HEX,
      transparent: true,
      side: DoubleSide,
    }),
    glowMaterial: new MeshBasicMaterial({
      color: DESTINATION_FRAME_HEX,
      transparent: true,
      side: DoubleSide,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
    frameGeometry: roundedFrameGeometry(FRAME_SIZE, FRAME_THICKNESS, FRAME_RADIUS),
    glowGeometry: roundedFrameGeometry(GLOW_SIZE, GLOW_THICKNESS, GLOW_RADIUS),
    colorSquareGeometry: roundedSquareGeometry(COLOR_SQUARE_SIZE, COLOR_SQUARE_RADIUS),
    // why: 表示し直すたびに材質を作ると、外した枠の材質が残り続ける。色ごとに 1 つ作って使い回す。
    colorMaterials: new Map(),
  };
  return {
    root,
    show(targets) {
      root.clear();
      for (const target of targets) {
        root.add(createFrame(target, parts));
      }
    },
    animate(timeMs) {
      const blink = (Math.sin((timeMs / 1000) * BLINK_PER_SECOND * 2 * Math.PI) + 1) / 2;
      parts.frameMaterial.opacity = 0.45 + 0.55 * blink;
      parts.glowMaterial.opacity = GLOW_OPACITY * blink;
    },
  };
}

type FrameParts = {
  readonly frameMaterial: MeshBasicMaterial;
  readonly glowMaterial: MeshBasicMaterial;
  readonly frameGeometry: ShapeGeometry;
  readonly glowGeometry: ShapeGeometry;
  readonly colorSquareGeometry: ShapeGeometry;
  readonly colorMaterials: Map<StickerColor, MeshBasicMaterial>;
};

function createFrame(target: Sticker, parts: FrameParts): Group {
  const frame = new Group();
  frame.add(
    new Mesh(parts.glowGeometry, parts.glowMaterial),
    new Mesh(parts.frameGeometry, parts.frameMaterial),
    new Mesh(parts.colorSquareGeometry, colorMaterialOf(parts, target.color)),
  );
  const normal = new Vector3(...target.normal);
  frame.quaternion.copy(new Quaternion().setFromUnitVectors(PLANE_FACING, normal));
  frame.position.set(...target.position).add(normal.multiplyScalar(FRAME_OFFSET));
  // why: 描く順を決めないと、半透明のシールの下に隠れることがある。シールより後に描く。
  frame.renderOrder = 2;
  return frame;
}

function colorMaterialOf(parts: FrameParts, color: StickerColor): MeshBasicMaterial {
  const existing = parts.colorMaterials.get(color);
  if (existing !== undefined) {
    return existing;
  }
  const created = new MeshBasicMaterial({
    color: STICKER_HEX[color],
    transparent: true,
    opacity: 0.9,
  });
  parts.colorMaterials.set(color, created);
  return created;
}
