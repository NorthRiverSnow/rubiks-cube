import { Path, Shape, ShapeGeometry } from "three";

/** 角の丸い正方形の板。中心は原点で、+z の向きを向く。 */
export function roundedSquareGeometry(size: number, radius: number): ShapeGeometry {
  return new ShapeGeometry(traceRoundedSquare(new Shape(), size, radius));
}

/**
 * 角の丸い正方形の枠。size は外側の一辺、thickness は枠の太さ、radius は外側の角の半径。
 * 内側の角の半径は、radius から thickness を引いた値で、0 より小さくならない。
 */
export function roundedFrameGeometry(
  size: number,
  thickness: number,
  radius: number,
): ShapeGeometry {
  const outer = traceRoundedSquare(new Shape(), size, radius);
  const innerRadius = Math.max(radius - thickness, 0);
  outer.holes.push(traceRoundedSquare(new Path(), size - thickness * 2, innerRadius));
  return new ShapeGeometry(outer);
}

/** path に、角の丸い正方形の線を書き加える。 */
function traceRoundedSquare<T extends Path>(path: T, size: number, radius: number): T {
  const half = size / 2;
  path.moveTo(-half + radius, -half);
  path.lineTo(half - radius, -half);
  path.quadraticCurveTo(half, -half, half, -half + radius);
  path.lineTo(half, half - radius);
  path.quadraticCurveTo(half, half, half - radius, half);
  path.lineTo(-half + radius, half);
  path.quadraticCurveTo(-half, half, -half, half - radius);
  path.lineTo(-half, -half + radius);
  path.quadraticCurveTo(-half, -half, -half + radius, -half);
  return path;
}
