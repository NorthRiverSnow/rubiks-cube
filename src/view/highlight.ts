import { AdditiveBlending, Color, NormalBlending } from "three";
import { faceOf, type FaceName, type Sticker } from "../cube/stickers";
import { STICKER_HEX } from "./colors";
import type { CubeMeshes } from "./cubeMeshes";

/** 光らせるシールの見せ方。pulse は明るさが脈打つ、outline はシールの縁に重ねる枠、both は両方。 */
export type TrackStyle = "pulse" | "outline" | "both";

/** そろった面の見せ方。glow は面のシールを明るくする、none は何もしない。 */
export type SolvedStyle = "glow" | "none";

export type HighlightSettings = {
  readonly highlightedIds: ReadonlySet<number>;
  readonly emphasizedIds: ReadonlySet<number>;
  readonly solvedFaces: readonly FaceName[];
  readonly trackStyle: TrackStyle;
  readonly solvedStyle: SolvedStyle;
  /** キューブを透かして、奥の面のシールも見せるか。 */
  readonly seeThrough: boolean;
};

const PULSE_PER_SECOND = 1.2;
const PULSE_SCALE = 0.04;
const GLOW_PER_SECOND = 0.5;
const GLOW_MIN = 0.3;
const GLOW_RANGE = 0.5;
const SEE_THROUGH_STICKER_OPACITY = 0.45;
const EMPHASIZED_STICKER_OPACITY = 0.85;
const WIRE_OPACITY = 0.55;
const SEE_THROUGH_WIRE_OPACITY = 1;
const WIRE_GLOW_OPACITY = 0.12;
const SEE_THROUGH_WIRE_GLOW_OPACITY = 0.16;
const WHITE = new Color("#ffffff");
const BLACK = new Color("#000000");

/** 毎フレーム呼び、光らせ方を時刻に合わせて変える。 */
export function updateHighlights(
  meshes: CubeMeshes,
  current: readonly Sticker[],
  settings: HighlightSettings,
  timeMs: number,
): void {
  const pulse = (Math.sin((timeMs / 1000) * PULSE_PER_SECOND * 2 * Math.PI) + 1) / 2;
  const glow = (Math.sin((timeMs / 1000) * GLOW_PER_SECOND * 2 * Math.PI) + 1) / 2;
  const pulses = settings.trackStyle !== "outline";
  const outlines = settings.trackStyle !== "pulse";
  // why: 本体の面は不透明で、透かすときに残すと、奥の面のシールが本体に隠れる。
  // 透かすときは本体の面を描かず、輪郭の線だけで小さな立方体の形と並びを見せる。
  meshes.bodyMaterial.visible = !settings.seeThrough;
  meshes.wireMaterial.opacity = settings.seeThrough ? SEE_THROUGH_WIRE_OPACITY : WIRE_OPACITY;
  meshes.wireGlowMaterial.opacity = settings.seeThrough
    ? SEE_THROUGH_WIRE_GLOW_OPACITY
    : WIRE_GLOW_OPACITY;
  for (const sticker of current) {
    const part = meshes.stickers.get(sticker.id);
    if (part === undefined) {
      continue;
    }
    const isHighlighted = settings.highlightedIds.has(sticker.id);
    const glows = settings.solvedStyle === "glow" && settings.solvedFaces.includes(faceOf(sticker));
    const material = part.mesh.material;
    if (isHighlighted && pulses) {
      material.emissive.copy(WHITE);
      material.emissiveIntensity = 0.15 + 0.6 * pulse;
    } else if (glows) {
      material.emissive.set(STICKER_HEX[sticker.color]);
      material.emissiveIntensity = GLOW_MIN + GLOW_RANGE * glow;
    } else {
      material.emissive.copy(BLACK);
    }
    // why: 透かしても、光らせるシールは濃いまま見せ、ほかのシールと見分けられるようにする。
    const isTranslucent = settings.seeThrough && !isHighlighted;
    const isEmphasized = settings.emphasizedIds.has(sticker.id);
    material.opacity = opacityOf(isTranslucent, isEmphasized);
    // why: 透かして描くシールが深度を書き込むと、奥のシールが隠れる。
    material.depthWrite = !isTranslucent;
    // why: AdditiveBlending にすると、重なったシール同士の色が足し合わされ、重なるほど明るくなるので、
    // 奥のシールも暗い背景の中で見える。濃く見せるシールまで足し合わせると、奥の色と混ざって
    // 元の色に見えなくなるので、NormalBlending で重ねる。
    material.blending = isTranslucent && !isEmphasized ? AdditiveBlending : NormalBlending;
    // why: シールが面のほぼ全体を埋めるので、大きく膨らませると隣のシールに重なる。少しだけ膨らませる。
    part.mesh.scale.setScalar(isHighlighted && pulses ? 1 + PULSE_SCALE * pulse : 1);
    part.outline.visible = isHighlighted && outlines;
  }
}

function opacityOf(isTranslucent: boolean, isEmphasized: boolean): number {
  if (!isTranslucent) {
    return 1;
  }
  return isEmphasized ? EMPHASIZED_STICKER_OPACITY : SEE_THROUGH_STICKER_OPACITY;
}
