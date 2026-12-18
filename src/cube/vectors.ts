/** キューブの中心を原点にした整数の座標。各成分は -1、0、1 のどれか。 */
export type Vec3 = readonly [number, number, number];

export type Axis = "x" | "y" | "z";

export const AXIS_INDEX: Record<Axis, 0 | 1 | 2> = { x: 0, y: 1, z: 2 };

/**
 * 軸のまわりに 90 度ずつ回した座標を返す。
 * turns が正なら、軸の正の向きから見て反時計回り（右手の法則の向き）に回す。
 */
export function rotateQuarter(vector: Vec3, axis: Axis, turns: number): Vec3 {
  const quarterTurns = ((turns % 4) + 4) % 4;
  let rotated = vector;
  for (let count = 0; count < quarterTurns; count += 1) {
    rotated = rotateOnceCounterClockwise(rotated, axis);
  }
  return rotated;
}

function rotateOnceCounterClockwise([x, y, z]: Vec3, axis: Axis): Vec3 {
  switch (axis) {
    case "x":
      return [x, -z, y];
    case "y":
      return [z, y, -x];
    case "z":
      return [-y, x, z];
  }
}

export function isSameVector(a: Vec3, b: Vec3): boolean {
  return a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
}
