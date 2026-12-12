
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export function createFactEngine(
  canvas,
  { builder, glbUrl, onLoading, onError }
) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x061321);
  scene.fog = new THREE.Fog(0x061321, 10, 24);

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(2.6, 1.7, 3.2);

  const controls = new OrbitControls(camera, canvas);
  controls.target.set(0, 0.6, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.enablePan = false;
  controls.minDistance = 1.5;
  controls.maxDistance = 8;

  // Éclairage
  scene.add(new THREE.HemisphereLight(0x9bdfff, 0x10283b, 1.4));

  const keyLight = new THREE.DirectionalLight(0xffffff, 2);
  keyLight.position.set(3, 5, 3);
  scene.add(keyLight);

  const blueLight = new THREE.PointLight(0x00aaff, 35, 10);
  blueLight.position.set(-3, 2, -2);
  scene.add(blueLight);

  const cyanLight = new THREE.PointLight(0x00eaff, 20, 8);
  cyanLight.position.set(2, 1, 3);
  scene.add(cyanLight);

  // Grille technique au sol
  const grid = new THREE.GridHelper(20, 50, 0x087d9b, 0x16445b);
  grid.position.y = -0.015;

  grid.material.transparent = true;
  grid.material.opacity = 0.42;
  grid.material.depthWrite = false;

  scene.add(grid);

  // Socle holographique
  const hologram = new THREE.Group();
  scene.add(hologram);

  const baseMaterial = new THREE.MeshBasicMaterial({
    color: 0x087eaa,
    transparent: true,
    opacity: 0.10,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const base = new THREE.Mesh(
    new THREE.CircleGeometry(1.15, 64),
    baseMaterial
  );

  base.rotation.x = -Math.PI / 2;
  base.position.y = 0.005;
  hologram.add(base);

  // Anneaux lumineux
  const rings = [];

  [0.75, 0.95, 1.15].forEach((radius, index) => {
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: index === 1 ? 0x00eaff : 0x168fc2,
      transparent: true,
      opacity: 0.75 - index * 0.12,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius, 0.009, 8, 100),
      ringMaterial
    );

    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.025 + index * 0.012;

    hologram.add(ring);
    rings.push(ring);
  });

  // Petits repères lumineux
  const markers = new THREE.Group();
  hologram.add(markers);

  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2;
    const radius = 1.08;

    const marker = new THREE.Mesh(
      new THREE.BoxGeometry(0.018, 0.012, 0.07),
      new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? 0x00f0ff : 0x168fc2,
        transparent: true,
        opacity: 0.8,
      })
    );

    marker.position.set(
      Math.cos(angle) * radius,
      0.035,
      Math.sin(angle) * radius
    );

    marker.rotation.y = -angle;
    markers.add(marker);
  }

  // Modèle 3D
  const stage = new THREE.Group();
  scene.add(stage);

  let disposed = false;
  let updateFn = null;
  let autoRotate = true;

  function frameModel(root) {
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());

    const scale = 1.8 / Math.max(
      size.x,
      size.y,
      size.z,
      0.001
    );

    root.scale.setScalar(scale);

    box.setFromObject(root);
    const center = box.getCenter(new THREE.Vector3());

    root.position.x -= center.x;
    root.position.z -= center.z;
    root.position.y -= box.min.y;

    stage.add(root);
  }

  if (builder) {
    const built = builder();
    frameModel(built.object);
    updateFn = built.update || null;
    onLoading?.(false);
  } else if (glbUrl) {
    onLoading?.(true);

    new GLTFLoader().load(
      glbUrl,
      (gltf) => {
        if (disposed) return;

        frameModel(gltf.scene);
        onLoading?.(false);
      },
      undefined,
      (error) => {
        if (disposed) return;

        onLoading?.(false);
        onError?.(error);
      }
    );
  }

  // Animation
  const clock = new THREE.Clock();
  let raf = 0;

  function loop() {
    if (disposed) return;

    raf = requestAnimationFrame(loop);

    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    controls.update();

    if (autoRotate) {
      stage.rotation.y += dt * 0.25;
    }

    hologram.rotation.y = Math.sin(t * 0.25) * 0.04;

    rings.forEach((ring, index) => {
      ring.material.opacity =
        0.48 + Math.sin(t * 1.5 + index) * 0.18;
    });

    baseMaterial.opacity = 0.08 + Math.sin(t * 1.2) * 0.025;

    if (updateFn) updateFn(t, dt);

    renderer.render(scene, camera);
  }

  loop();

  // Adaptation à la taille du conteneur
  const resize = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    if (!width || !height) return;

    renderer.setSize(width, height, false);

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  const ro = new ResizeObserver(resize);
  ro.observe(canvas.parentElement);
  resize();

  return {
    setAutoRotate(value) {
      autoRotate = value;
    },

    dispose() {
      disposed = true;

      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();

      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();

        if (object.material) {
          const materials = Array.isArray(object.material)
            ? object.material
            : [object.material];

          materials.forEach((material) => {
            material.dispose();
          });
        }
      });

      renderer.dispose();
    },
  };
}
