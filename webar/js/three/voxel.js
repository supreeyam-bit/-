// ตัวช่วยสร้างวัตถุแบบ Voxel (บล็อกสามมิติ) — ใช้ InstancedMesh ชิ้นเดียวต่อวัตถุ เพื่อให้ลื่นบนมือถือ
import * as THREE from 'three';

const boxGeo = new THREE.BoxGeometry(1, 1, 1);
const sharedMat = new THREE.MeshLambertMaterial({ color: 0xffffff });

export class Vox {
  /** @param {number} size ขนาดบล็อก 1 ช่อง (หน่วย = ขนาด Marker) */
  constructor(size = 0.06) {
    this.s = size;
    this.map = new Map();
  }

  set(x, y, z, color) {
    if (color == null) { this.map.delete(`${x},${y},${z}`); return this; }
    this.map.set(`${x},${y},${z}`, [x, y, z, color]);
    return this;
  }

  /** กล่องทึบ (รวมขอบทั้งสองด้าน) — color เป็นสี หรือฟังก์ชัน (x,y,z) => สี|null */
  box(x0, y0, z0, x1, y1, z1, color) {
    for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) {
      for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) {
        for (let z = Math.min(z0, z1); z <= Math.max(z0, z1); z++) {
          const c = typeof color === 'function' ? color(x, y, z) : color;
          if (c != null) this.set(x, y, z, c);
        }
      }
    }
    return this;
  }

  /** สร้าง Mesh — jitter = ความต่างของสีแต่ละบล็อกเล็กน้อย ให้ดูเป็นบล็อกจริง */
  build({ jitter = 0.05, center = false, material = sharedMat } = {}) {
    const list = [...this.map.values()];
    const mesh = new THREE.InstancedMesh(boxGeo, material, Math.max(list.length, 1));
    const m = new THREE.Matrix4();
    const col = new THREE.Color();
    let cx = 0, cz = 0;
    if (center && list.length) {
      const xs = list.map((v) => v[0]), zs = list.map((v) => v[2]);
      cx = (Math.min(...xs) + Math.max(...xs) + 1) / 2;
      cz = (Math.min(...zs) + Math.max(...zs) + 1) / 2;
    }
    list.forEach(([x, y, z, c], i) => {
      m.makeScale(this.s, this.s, this.s);
      m.setPosition((x + 0.5 - cx) * this.s, (y + 0.5) * this.s, (z + 0.5 - cz) * this.s);
      mesh.setMatrixAt(i, m);
      col.set(c);
      if (jitter) {
        const n = (Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453) % 1;
        col.offsetHSL(0, 0, (n - 0.5) * jitter);
      }
      mesh.setColorAt(i, col);
    });
    if (!list.length) mesh.count = 0;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    return mesh;
  }
}

/** สร้างกลุ่มที่มีจุดหมุน (pivot) ที่ตำแหน่ง px,py,pz ในหน่วยบล็อก — ใช้ทำแขน ขา หาง ที่ขยับได้ */
export function part(vox, pivot, size) {
  const g = new THREE.Group();
  const mesh = vox.build();
  mesh.position.set(-pivot[0] * size, -pivot[1] * size, -pivot[2] * size);
  g.add(mesh);
  g.position.set(pivot[0] * size, pivot[1] * size, pivot[2] * size);
  return g;
}

export function lights() {
  const g = new THREE.Group();
  g.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 1.6));
  const d = new THREE.DirectionalLight(0xffffff, 1.6);
  d.position.set(1.5, 3, 2);
  g.add(d);
  return g;
}

/** หมุนวัตถุรอบแกน Y ให้หันหน้าเข้าหากล้อง (ใช้กับการ์ดและป้ายข้อความ) */
const _m = new THREE.Matrix4();
const _v = new THREE.Vector3();
export function faceCamera(obj, camera) {
  if (!obj.parent) return;
  camera.updateMatrixWorld();
  _v.setFromMatrixPosition(camera.matrixWorld);
  _m.copy(obj.parent.matrixWorld).invert();
  _v.applyMatrix4(_m);
  obj.rotation.y = Math.atan2(_v.x - obj.position.x, _v.z - obj.position.z);
}

export const ease = {
  outBack: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2; },
  inOut: (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2),
  clamp: (t) => Math.max(0, Math.min(1, t)),
};
