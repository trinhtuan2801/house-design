// Draws a small picture of every catalog item from its own 3D shape.
import * as THREE from 'three';
import { CATALOG, createItem } from './catalog.js';
import { buildItem } from './meshes.js';

const SIZE = 144;

export function renderThumbnails() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(SIZE, SIZE, false);
  const scene = new THREE.Scene();
  const sun = new THREE.DirectionalLight('#ffffff', 1.8);
  sun.position.set(2, 4, 3);
  scene.add(new THREE.HemisphereLight('#ffffff', '#8a8578', 1.8), sun);
  const camera = new THREE.OrthographicCamera();
  camera.position.set(0.7, 0.75, 1).multiplyScalar(20);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();

  const pictures = {};
  for (const type of Object.keys(CATALOG)) {
    const object = buildItem(createItem(type, { y: 0 }), []);
    scene.add(object);
    object.updateMatrixWorld(true);
    // Frame the item tightly, as the camera sees it.
    const seen = new THREE.Box3().setFromObject(object).applyMatrix4(camera.matrixWorldInverse);
    const centre = seen.getCenter(new THREE.Vector3());
    const half = (Math.max(seen.max.x - seen.min.x, seen.max.y - seen.min.y) / 2) * 1.06;
    Object.assign(camera, { left: centre.x - half, right: centre.x + half, bottom: centre.y - half, top: centre.y + half });
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    pictures[type] = renderer.domElement.toDataURL();
    scene.remove(object);
  }
  renderer.dispose();
  renderer.forceContextLoss();
  return pictures;
}
