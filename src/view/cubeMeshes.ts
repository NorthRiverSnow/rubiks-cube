import {
  BoxGeometry,
  DoubleSide,
  EdgesGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NormalBlending,
  Quaternion,
  type ShapeGeometry,
  Vector3,
} from "three";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import type { Sticker } from "../cube/stickers";
import type { Vec3 } from "../cube/vectors";
import { HIGHLIGHT_OUTLINE_HEX, STICKER_HEX } from "./colors";
import { roundedFrameGeometry, roundedSquareGeometry } from "./roundedShapes";

const BODY_SIZE = 0.96;
const WIRE_SIZE = 1.0;
const STICKER_SIZE = BODY_SIZE;
const STICKER_RADIUS = 0.08;
export const STICKER_OFFSET = BODY_SIZE / 2 + 0.006;
const OUTLINE_THICKNESS = 0.09;
const OUTLINE_LIFT = 0.004;
export const PLANE_FACING = new Vector3(0, 0, 1);

/** 小さな立方体の本体。gridPosition は、回し終わったときに戻る座標。 */
export type BodyPart = { readonly mesh: Mesh; readonly gridPosition: Vec3 };

/** シールの板。outline は、光らせ方が「枠」のときに、シールの縁の上に重ねて見せる枠。 */
export type StickerPart = {
  readonly id: number;
  readonly mesh: Mesh<ShapeGeometry, MeshStandardMaterial>;
  readonly outline: Mesh<ShapeGeometry, MeshBasicMaterial>;
};

export type CubeMeshes = {
  readonly root: Group;
  readonly bodies: readonly BodyPart[];
  /** 本体のすべてが共有する材質。材質を 1 つ隠すと、本体をまとめて隠せる。 */
  readonly bodyMaterial: MeshStandardMaterial;
  /** 本体の輪郭の線のすべてが共有する材質。 */
  readonly wireMaterial: LineMaterial;
  /** 輪郭の線のまわりの、ぼんやりした光の材質。太く薄い線を、細い線と同じ場所に重ねる。 */
  readonly wireGlowMaterial: LineMaterial;
  readonly stickers: ReadonlyMap<number, StickerPart>;
};

export function createCubeMeshes(stickers: readonly Sticker[]): CubeMeshes {
  const root = new Group();
  const bodyMaterial = new MeshStandardMaterial({
    color: "#0b0e18",
    roughness: 0.6,
  });
  const wireMaterial = new LineMaterial({ color: "#7fe6ff", linewidth: 4, transparent: true });
  const wireGlowMaterial = new LineMaterial({
    color: "#00c8ff",
    linewidth: 14,
    transparent: true,
    // why: 内側の線は、隣り合う 4 つの立方体の線が重なる。AdditiveBlending にすると、
    // 重なった線の色が足し合わされて白くなる。NormalBlending で重ねる。
    blending: NormalBlending,
    // why: 太い光の線が深度を書き込むと、線の奥のシールが、太い線の幅だけ隠れる。
    depthWrite: false,
  });
  const bodies = createBodies(bodyMaterial, [wireGlowMaterial, wireMaterial]);
  root.add(...bodies.map((body) => body.mesh));
  const stickerParts = new Map(
    stickers.map((sticker) => [sticker.id, createStickerPart(sticker)] as const),
  );
  root.add(...[...stickerParts.values()].map((part) => part.mesh));
  placeStickers(stickerParts, stickers);
  return {
    root,
    bodies,
    bodyMaterial,
    wireMaterial,
    wireGlowMaterial,
    stickers: stickerParts,
  };
}

/** wireMaterials は、輪郭の線を描く材質。材質ごとに 1 本ずつ、同じ場所に線を重ねる。 */
function createBodies(
  bodyMaterial: MeshStandardMaterial,
  wireMaterials: readonly LineMaterial[],
): BodyPart[] {
  const geometry = new BoxGeometry(BODY_SIZE, BODY_SIZE, BODY_SIZE);
  // why: 輪郭の線を、小さな立方体を並べる間隔と同じ大きさにすると、隣り合う立方体の線が重なり、全体が 1 つの格子に見える。
  const edges = new LineSegmentsGeometry().fromEdgesGeometry(
    new EdgesGeometry(new BoxGeometry(WIRE_SIZE, WIRE_SIZE, WIRE_SIZE)),
  );
  const coordinates = [-1, 0, 1];
  return coordinates.flatMap((x) =>
    coordinates.flatMap((y) =>
      coordinates
        .filter((z) => x !== 0 || y !== 0 || z !== 0)
        .map((z) => {
          const mesh = new Mesh(geometry, bodyMaterial);
          mesh.position.set(x, y, z);
          // why: 線を本体の子にすると、層を回すときに本体と一緒に回る。
          mesh.add(...wireMaterials.map((material) => new LineSegments2(edges, material)));
          return { mesh, gridPosition: [x, y, z] as const };
        }),
    ),
  );
}

function createStickerPart(sticker: Sticker): StickerPart {
  const material = new MeshStandardMaterial({
    color: STICKER_HEX[sticker.color],
    roughness: 0.35,
    // why: 透かしたときに、奥の面のシールは裏側から見える。裏側も描かないと、奥の面のシールが消える。
    side: DoubleSide,
    transparent: true,
  });
  const mesh = new Mesh(roundedSquareGeometry(STICKER_SIZE, STICKER_RADIUS), material);
  const outline = new Mesh(
    roundedFrameGeometry(STICKER_SIZE, OUTLINE_THICKNESS, STICKER_RADIUS),
    new MeshBasicMaterial({ color: HIGHLIGHT_OUTLINE_HEX, side: DoubleSide }),
  );
  // why: シールが面のほぼ全体を埋めるので、シールより大きい枠は隣のシールに重なる。枠はシールの縁の上に置く。
  // シールと同じ面に置くと、枠とシールのどちらが手前に描かれるかが決まらずにちらつくので、少し浮かせる。
  outline.position.z = OUTLINE_LIFT;
  outline.visible = false;
  mesh.add(outline);
  return { id: sticker.id, mesh, outline };
}

/** シールの板を、状態のとおりの場所と向きに置く。 */
export function placeStickers(
  parts: ReadonlyMap<number, StickerPart>,
  stickers: readonly Sticker[],
): void {
  for (const sticker of stickers) {
    const part = parts.get(sticker.id);
    if (part === undefined) {
      continue;
    }
    const normal = new Vector3(...sticker.normal);
    part.mesh.quaternion.copy(new Quaternion().setFromUnitVectors(PLANE_FACING, normal));
    part.mesh.position.set(...sticker.position).add(normal.multiplyScalar(STICKER_OFFSET));
  }
}

/** 小さな立方体の本体を、回す前の格子の位置と向きに戻す。本体はどの向きでも同じ見た目なので、向きは戻してよい。 */
export function resetBodies(bodies: readonly BodyPart[]): void {
  for (const body of bodies) {
    body.mesh.position.set(...body.gridPosition);
    body.mesh.rotation.set(0, 0, 0);
  }
}
