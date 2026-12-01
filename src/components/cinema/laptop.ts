/* The laptop model. It only draws when render() is called, so it costs nothing at rest. */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const OPEN = THREE.MathUtils.degToRad(105);
const WIDTH = 4;
const THICK = 0.1;
const { lerp, smoothstep } = THREE.MathUtils;

export type Point = { x: number; y: number };

export function createLaptop(canvas: HTMLCanvasElement, mobile: boolean) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.7;
  const emerald = new THREE.DirectionalLight(0x6366f1, 5);
  emerald.position.set(-5, 1.6, -2);
  const cyan = new THREE.DirectionalLight(0x22d3ee, 4);
  cyan.position.set(5, 1.6, -2);
  const top = new THREE.DirectionalLight(0xffffff, 0.8);
  top.position.set(0, 5, 3);
  scene.add(emerald, cyan, top);

  const metal = new THREE.MeshStandardMaterial({ color: 0xc3cbdc, metalness: 0.85, roughness: 0.32 });
  const black = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.2, roughness: 0.6 });

  // screen picture: a bright wallpaper painted on a canvas, same colours as the hero
  const art = document.createElement("canvas");
  art.width = art.height = 512;
  const g = art.getContext("2d")!;
  g.fillStyle = "#f6f8ff";
  g.fillRect(0, 0, 512, 512);
  for (const [x, y, color] of [[130, 120, "rgba(147,197,253,.16)"], [400, 390, "rgba(252,211,77,.1)"]] as const) {
    const glow = g.createRadialGradient(x, y, 0, x, y, 340);
    glow.addColorStop(0, color);
    glow.addColorStop(1, "transparent");
    g.fillStyle = glow;
    g.fillRect(0, 0, 512, 512);
  }
  const wallpaper = new THREE.CanvasTexture(art);
  wallpaper.colorSpace = THREE.SRGBColorSpace;
  const screenMaterial = new THREE.MeshBasicMaterial({ map: wallpaper, color: 0x000000, toneMapped: false });

  const laptop = new THREE.Group();
  const lid = new THREE.Group();
  scene.add(laptop);
  let screenW = 3.8;
  let screenH = 2.4;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), screenMaterial);
  let view = { w: 1, h: 1 };

  /* Rebuilt on resize so the screen keeps roughly the shape of the window. */
  function build(aspect: number) {
    laptop.traverse((o) => o instanceof THREE.Mesh && o.geometry.dispose());
    laptop.clear();
    lid.clear();
    screenW = WIDTH - 0.2;
    screenH = screenW / THREE.MathUtils.clamp(aspect, 0.92, 1.9);
    const depth = screenH + 0.28;

    const base = new THREE.Mesh(new RoundedBoxGeometry(WIDTH, THICK, depth, 4, 0.045), metal);
    base.position.y = -THICK / 2;
    const deck = new THREE.Mesh(new THREE.PlaneGeometry(WIDTH - 0.35, depth * 0.52), black);
    deck.rotation.x = -Math.PI / 2;
    deck.position.set(0, 0.002, -depth * 0.17);
    const pad = new THREE.Mesh(new THREE.PlaneGeometry(1.35, depth * 0.24), new THREE.MeshStandardMaterial({ color: 0xaab4c8, metalness: 0.7, roughness: 0.3 }));
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(0, 0.002, depth * 0.28);

    const cols = mobile ? 10 : 14;
    const rows = mobile ? 4 : 6;
    const keyW = (WIDTH - 0.5) / cols;
    const keyD = (depth * 0.48) / rows;
    const keys = new THREE.InstancedMesh(
      new RoundedBoxGeometry(keyW * 0.84, 0.03, keyD * 0.78, 2, 0.012),
      new THREE.MeshStandardMaterial({ color: 0x273248, metalness: 0.3, roughness: 0.55 }),
      cols * rows,
    );
    const m = new THREE.Matrix4();
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++)
        keys.setMatrixAt(r * cols + c, m.makeTranslation((c - (cols - 1) / 2) * keyW, 0.014, -depth * 0.41 + r * keyD + keyD / 2));

    // the lid turns around the back edge of the base
    lid.position.set(0, 0.006, -depth / 2);
    const shell = new THREE.Mesh(new RoundedBoxGeometry(WIDTH, THICK * 0.7, depth, 4, 0.03), metal);
    shell.position.set(0, THICK * 0.35, depth / 2);
    const bezel = new THREE.Mesh(new THREE.PlaneGeometry(WIDTH - 0.07, depth - 0.07), black);
    bezel.rotation.x = Math.PI / 2;
    bezel.position.set(0, -0.001, depth / 2);
    screen.geometry = new THREE.PlaneGeometry(screenW, screenH);
    screen.rotation.x = Math.PI / 2;
    screen.position.set(0, -0.003, 0.16 + screenH / 2);
    lid.add(shell, bezel, screen);
    // thin accent light along the front edge
    const edge = new THREE.Mesh(new THREE.BoxGeometry(WIDTH * 0.82, 0.012, 0.012), new THREE.MeshBasicMaterial({ color: 0xa5b4fc, toneMapped: false }));
    edge.position.set(0, -THICK / 2, depth / 2 + 0.004);
    laptop.add(base, deck, pad, keys, lid, edge);
  }

  function resize(w: number, h: number) {
    view = { w, h };
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    build(w / h);
  }

  /*
   * p is the intro progress from 0 to 1.
   * Returns where the corners of the HTML hero must go so that it covers the
   * laptop screen, and how much to trim from its sides so it stays inside it.
   */
  function render(p: number): { quad: Point[]; trim: Point } {
    const open = smoothstep(p, 0, 0.35);
    const zoom = smoothstep(p, 0.6, 1);
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    // distance at which the whole laptop width fits comfortably
    const fit = Math.max(10, (WIDTH * 1.2) / (2 * tan * camera.aspect));

    lid.rotation.x = -OPEN * open;
    laptop.scale.setScalar(lerp(0.62, 1, open));
    laptop.position.set(0, lerp(-0.45, -0.75, open), 0);
    screenMaterial.color.setScalar(smoothstep(p, 0.32, 0.55));
    laptop.updateMatrixWorld(true);

    const center = screen.getWorldPosition(new THREE.Vector3());
    const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(screen.getWorldQuaternion(new THREE.Quaternion()));
    const cover = Math.min(screenH / 2 / tan, screenW / 2 / (tan * camera.aspect));
    const start = new THREE.Vector3(0, fit * 0.17, fit);
    const end = center.clone().addScaledVector(normal, cover);
    camera.position.lerpVectors(start, end, zoom);
    camera.lookAt(new THREE.Vector3(0, lerp(-0.1, 0.25, open), 0).lerp(center, zoom));
    camera.updateMatrixWorld();
    renderer.render(scene, camera);

    // a window-shaped rectangle just big enough to cover the whole screen
    const unit = Math.max(screenW / view.w, screenH / view.h); // screen units per pixel
    const w = (view.w * unit) / 2;
    const h = (view.h * unit) / 2;
    const settle = smoothstep(p, 0.78, 0.99);
    const quad = [[-w, h, 0, 0], [w, h, view.w, 0], [w, -h, view.w, view.h], [-w, -h, 0, view.h]].map(([x, y, fx, fy]) => {
      const v = new THREE.Vector3(x, y, 0).applyMatrix4(screen.matrixWorld).project(camera);
      return { x: lerp(((v.x + 1) / 2) * view.w, fx, settle), y: lerp(((1 - v.y) / 2) * view.h, fy, settle) };
    });
    // the part outside the screen is hidden, and comes back as the hero takes over
    const trim = {
      x: Math.max(0, (view.w - screenW / unit) / 2) * (1 - settle),
      y: Math.max(0, (view.h - screenH / unit) / 2) * (1 - settle),
    };
    return { quad, trim };
  }

  function dispose() {
    laptop.traverse((o) => o instanceof THREE.Mesh && o.geometry.dispose());
    environment.dispose();
    wallpaper.dispose();
    pmrem.dispose();
    renderer.dispose();
  }

  return { resize, render, dispose };
}

/* CSS matrix3d that maps a w × h element onto the four corner points. */
export function quadMatrix(w: number, h: number, q: Point[]) {
  const [a, b, c, d] = q;
  const dx1 = b.x - c.x, dx2 = d.x - c.x, dx3 = a.x - b.x + c.x - d.x;
  const dy1 = b.y - c.y, dy2 = d.y - c.y, dy3 = a.y - b.y + c.y - d.y;
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / det;
  const k = (dx1 * dy3 - dx3 * dy1) / det;
  const values = [
    (b.x - a.x + g * b.x) / w, (b.y - a.y + g * b.y) / w, 0, g / w,
    (d.x - a.x + k * d.x) / h, (d.y - a.y + k * d.y) / h, 0, k / h,
    0, 0, 1, 0,
    a.x, a.y, 0, 1,
  ];
  return `matrix3d(${values.map((v) => v.toFixed(8)).join(",")})`;
}
