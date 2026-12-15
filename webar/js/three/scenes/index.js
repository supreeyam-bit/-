// ระบบสื่อ 3 มิติ: เลือกฉากของแต่ละด่าน
// - ถ้ามีไฟล์โมเดล GLB/GLTF ตาม config (media.json) → โหลดโมเดลนั้นแทนฉากบล็อก (การ์ดตัวอย่างยังแสดงเหมือนเดิม)
// - ถ้ายังไม่มี → ใช้ฉาก Voxel ที่สร้างด้วยโค้ด
import * as THREE from 'three';
import { lights, faceCamera, ease } from '../voxel.js';
import { buildHome } from './home.js';
import { buildGarden } from './garden.js';
import { buildCommunity } from './community.js';

const BUILDERS = { home: buildHome, garden: buildGarden, community: buildCommunity };

let gltfLoaderPromise;
async function loadGLB(url) {
  gltfLoaderPromise ||= import('three/addons/loaders/GLTFLoader.js').then((m) => new m.GLTFLoader());
  const loader = await gltfLoaderPromise;
  const gltf = await loader.loadAsync(url);
  return gltf;
}

/** สร้างฉากของด่าน — คืน { root, update(t, dt, camera), actions, source: 'voxel'|'glb' } */
export async function createStageScene(cfg, stageId) {
  const stageCfg = cfg.app.stages[stageId];
  const content = cfg.content.stages[stageId];
  const build = BUILDERS[stageCfg.scene];
  if (!build) throw new Error(`ไม่รู้จักฉาก ${stageCfg.scene}`);
  const scene = build(cfg, content);
  scene.root.add(lights());
  scene.source = 'voxel';
  addSituationCard(cfg, stageId, scene);
  addCoinReward(scene);

  const model = cfg.mediaFor(stageCfg.media?.model);
  if (model) {
    try {
      const gltf = await loadGLB(model.src);
      const obj = gltf.scene;
      // ปรับขนาดให้พอดีฐานกว้างประมาณ 2 หน่วย (2 เท่าของ Marker) และวางบนพื้น Marker
      const box = new THREE.Box3().setFromObject(obj);
      const size = box.getSize(new THREE.Vector3());
      const k = (2 / Math.max(size.x, size.z || 1)) * (cfg.app.ar.modelScale || 1);
      obj.scale.setScalar(k);
      const c = box.getCenter(new THREE.Vector3());
      obj.position.set(-c.x * k, -box.min.y * k, -c.z * k);
      scene.env.visible = false;
      scene.root.add(obj);
      if (gltf.animations?.length) {
        const mixer = new THREE.AnimationMixer(obj);
        gltf.animations.forEach((a) => mixer.clipAction(a).play());
        const base = scene.update;
        scene.update = (t, dt, cam) => { mixer.update(dt); base(t, dt, cam); };
      }
      scene.source = 'glb';
    } catch (e) {
      console.warn('โหลดโมเดล GLB ไม่สำเร็จ ใช้ฉากบล็อกแทน', e);
    }
  }
  return scene;
}

const texLoader = new THREE.TextureLoader();
const _camPos = new THREE.Vector3();

/** บัตรสถานการณ์ปัญหาของจริง (ภาพจาก 1.การ์ดสถานการณ์.pdf) ลอยอยู่ด้านหลังฉาก หันหน้าเข้าหากล้องเสมอ */
function addSituationCard(cfg, stageId, scene) {
  const item = cfg.mediaFor(cfg.app.stages[stageId].media?.situationImage);
  if (!item) return; // ยังไม่มีไฟล์ → ไม่แสดง (ไม่สร้างภาพแทน)
  const W = 1.5, H = W * 1049 / 1499;
  const tex = texLoader.load(item.src);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const card = new THREE.Group();
  const front = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: tex }));
  const back = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.02, H * 1.03), new THREE.MeshBasicMaterial({ color: 0x7b2fd0, side: THREE.BackSide }));
  card.add(front, back);
  card.position.set(0, 1.75, -0.9);
  card.name = 'situation-card';
  scene.root.add(card);
  let target = 1, k = 1;
  const base = scene.update;
  scene.update = (t, dt, cam) => {
    base(t, dt, cam);
    k += (target - k) * Math.min(1, dt * 8);
    card.visible = k > 0.02;
    card.scale.setScalar(Math.max(0.001, k));
    card.position.y = 1.75 + Math.sin(t * 1.3) * 0.03;
    if (cam) { cam.updateMatrixWorld(); card.lookAt(_camPos.setFromMatrixPosition(cam.matrixWorld)); } // หันหน้าเข้าหากล้องเต็มที่ อ่านง่ายทุกมุม
  };
  scene.actions.showSituation = (on = true) => { target = on ? 1 : 0; };
  scene.actions.toggleSituation = () => { target = target ? 0 : 1; return !!target; };
}

/** เหรียญพิชิตภารกิจ (ภาพจาก 4.เหรียญภารกิจด่าน.pdf) เด้งขึ้นเหนือ Marker แล้วหมุน */
function addCoinReward(scene) {
  const coin = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.05 });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.32, 48), mat);
  const backMat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.05, side: THREE.BackSide });
  const discB = new THREE.Mesh(new THREE.CircleGeometry(0.32, 48), backMat);
  coin.add(disc, discB);
  coin.visible = false;
  scene.root.add(coin);
  let start = -1, cur = '';
  const base = scene.update;
  scene.update = (t, dt, cam) => {
    base(t, dt, cam);
    if (!coin.visible) return;
    if (start < 0) start = t;
    const a = t - start;
    const s = ease.outBack(ease.clamp(a / 0.6));
    coin.scale.setScalar(Math.max(0.001, s));
    coin.position.set(0, 0.9 + Math.min(a, 0.6) * 0.8 + Math.sin(t * 2) * 0.03, 0.3);
    coin.rotation.y = a < 1.6 ? a * Math.PI * 2.5 : (cam ? 0 : coin.rotation.y);
    if (a >= 1.6 && cam) faceCamera(coin, cam);
    if (a > 6) coin.visible = false;
  };
  scene.actions.showCoin = (file) => {
    if (file !== cur) {
      const tex = texLoader.load(file); tex.colorSpace = THREE.SRGBColorSpace;
      mat.map = tex; backMat.map = tex; mat.needsUpdate = backMat.needsUpdate = true; cur = file;
    }
    start = -1; coin.visible = true;
  };
  scene.actions.hideCoin = () => { coin.visible = false; };
}
