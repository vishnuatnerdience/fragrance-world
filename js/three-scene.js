/**
 * FRAGRANCE WORLD | Minimalist Architectural Three.js Background
 * Ultra-subtle neutral silver-grey geometric wave plane for light theme.
 */
(function () {
  const canvas = document.getElementById('three-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 2.5, 9);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const geom = new THREE.PlaneGeometry(24, 16, 36, 24);
  const mat = new THREE.MeshBasicMaterial({
    color: 0xd4d4d8,
    wireframe: true,
    transparent: true,
    opacity: 0.25,
  });

  const plane = new THREE.Mesh(geom, mat);
  plane.rotation.x = -Math.PI / 2.3;
  plane.position.y = -2.2;
  scene.add(plane);

  const posAttr = geom.attributes.position;
  const baseZ = new Float32Array(posAttr.count);
  for (let i = 0; i < posAttr.count; i++) {
    baseZ[i] = posAttr.getZ(i);
  }

  let mouseX = 0;
  window.addEventListener('pointermove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 0.4;
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime() * 0.45;

    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);
      posAttr.setZ(i, baseZ[i] + Math.sin(x * 0.35 + t) * 0.22 + Math.cos(y * 0.35 + t) * 0.18);
    }
    posAttr.needsUpdate = true;

    plane.rotation.z += (mouseX * 0.12 - plane.rotation.z) * 0.03;
    renderer.render(scene, camera);
  }

  animate();
})();
