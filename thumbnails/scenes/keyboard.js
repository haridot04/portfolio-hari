// 1. Tools I built: a keyboard turning slowly in 3D.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const duration = 10; // seconds per full turn

// Rows of key widths in key units (a compact 60% layout, 15 units wide).
const ROWS = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
  [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
  [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25],
  [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.75],
  [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25],
];

export function create(w, h) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(w, h, false);
  renderer.setClearColor(0x000000, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, w / h, 0.1, 100);
  camera.position.set(0, 13, 13.4);
  camera.lookAt(0, -0.4, 0);

  const U = 0.62; // one key unit in world space
  const GAP = 0.2;
  const width = 15 * U;
  const depth = ROWS.length * U;

  const keyboard = new THREE.Group();

  const caseMat = new THREE.MeshStandardMaterial({ color: 0x2e2e2e, roughness: 0.55, metalness: 0.1 });
  const base = new THREE.Mesh(new RoundedBoxGeometry(width + 0.45, 0.42, depth + 0.45, 4, 0.16), caseMat);
  base.position.y = -0.21;
  keyboard.add(base);

  const keyMat = new THREE.MeshStandardMaterial({ color: 0xd9d9d9, roughness: 0.5 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0x9a9a9a, roughness: 0.5 });

  ROWS.forEach((row, r) => {
    let x = -width / 2;
    const z = -depth / 2 + U * (r + 0.5);
    row.forEach((units, i) => {
      const kw = units * U - GAP;
      const geo = new RoundedBoxGeometry(kw, 0.36, U - GAP, 3, 0.07);
      const isMod = units !== 1 && !(r === 4 && i === 3);
      const key = new THREE.Mesh(geo, isMod ? accentMat : keyMat);
      key.position.set(x + (units * U) / 2, 0.15, z);
      keyboard.add(key);
      x += units * U;
    });
  });

  keyboard.rotation.x = 0.12;
  scene.add(keyboard);

  // Light mostly from above: key tops bright, key sides in shadow, so each key reads.
  scene.add(new THREE.AmbientLight(0xffffff, 0.12));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(-1.5, 12, 2);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 0.5);
  rim.position.set(6, 3, -6);
  scene.add(rim);

  return {
    canvas: renderer.domElement,
    draw(t) {
      const p = (t % duration) / duration;
      keyboard.rotation.y = p * Math.PI * 2;
      keyboard.position.y = Math.sin(p * Math.PI * 4) * 0.12; // gentle float
      renderer.render(scene, camera);
    },
  };
}
