import {
  AmbientLight,
  DirectionalLight,
  MathUtils,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

/** 描く場所が横長か正方形のときの、カメラが上下に写す角度（度）。 */
const CAMERA_FOV = 35;

export type FrameListener = (timeMs: number) => void;

export type CubeScene = {
  readonly scene: Scene;
  readonly camera: PerspectiveCamera;
  /** 毎フレーム呼ばれる関数を登録する。返した関数を呼ぶと、登録を外す。 */
  readonly addFrameListener: (listener: FrameListener) => () => void;
  dispose(): void;
};

/** canvas に 3D を描く準備をして、描き続ける。canvas の親の大きさが変わったら、描く大きさを合わせる。 */
export function createCubeScene(canvas: HTMLCanvasElement): CubeScene {
  // why: 背景を透明にして描くと、canvas の後ろの CSS の背景が見える。
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new Scene();
  const camera = new PerspectiveCamera(CAMERA_FOV, 1, 0.1, 100);
  camera.position.set(5.5, 4.5, 7);
  addLights(scene);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 6;
  controls.maxDistance = 16;

  const listeners = new Set<FrameListener>();
  renderer.setAnimationLoop((timeMs) => {
    for (const listener of listeners) {
      listener(timeMs);
    }
    controls.update();
    renderer.render(scene, camera);
  });

  const stopResizing = fitToParent(canvas, renderer, camera);
  return {
    scene,
    camera,
    addFrameListener: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    dispose() {
      stopResizing();
      renderer.setAnimationLoop(null);
      controls.dispose();
      renderer.dispose();
    },
  };
}

function addLights(scene: Scene): void {
  scene.add(new AmbientLight("#ffffff", 1.6));
  const keyLight = new DirectionalLight("#ffffff", 1.8);
  keyLight.position.set(4, 8, 6);
  scene.add(keyLight);
  const fillLight = new DirectionalLight("#ffffff", 0.8);
  fillLight.position.set(-6, -3, -4);
  scene.add(fillLight);
}

function fitToParent(
  canvas: HTMLCanvasElement,
  renderer: WebGLRenderer,
  camera: PerspectiveCamera,
): () => void {
  const parent = canvas.parentElement;
  if (parent === null) {
    return () => {};
  }
  const observer = new ResizeObserver(() => {
    const { clientWidth, clientHeight } = parent;
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / Math.max(clientHeight, 1);
    camera.fov = fovOf(camera.aspect);
    camera.updateProjectionMatrix();
  });
  observer.observe(parent);
  return () => observer.disconnect();
}

/**
 * 描く場所の横と縦の比が aspect のときの、カメラが上下に写す角度（度）。
 * 縦長のときは、左右に写す角度が、正方形のときの CAMERA_FOV と同じになるように、上下の角度を広げる。
 */
function fovOf(aspect: number): number {
  // why: PerspectiveCamera の fov は上下の角度なので、縦長の場所では左右の角度が狭くなり、キューブの左右が切れる。
  if (aspect >= 1) {
    return CAMERA_FOV;
  }
  const halfTan = Math.tan(MathUtils.degToRad(CAMERA_FOV / 2)) / aspect;
  return MathUtils.radToDeg(2 * Math.atan(halfTan));
}
