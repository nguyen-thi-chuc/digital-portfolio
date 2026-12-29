/* =========================================================================
   DIGITAL PORTFOLIO — SÂN KHẤU 3D TƯƠNG TÁC (THREE.JS WEBGL)
   1. Lớp không gian 3D nền mềm mại (Pastel Clay 3D): ngôi sao, trái tim,
      khối cầu & vòng tròn pastel lơ lửng, xoay mượt theo chuột (Camera Parallax),
      lướt góc camera theo 4 trang & biến đổi ánh sáng + trăng lưỡi liềm 3D
      khi bật Chế độ Sổ tay ban đêm.
   2. Mô hình Khối Tri Thức Số 3D tương tác xoay 360° bằng chuột/chạm tay
      với quán tính mượt (damping) ở Trang 03 / Tổng kết.
   3. Tối ưu 60fps: giới hạn pixelRatio <= 2, tạm dừng khi ẩn tab
      (visibilitychange), giảm vật thể trên màn hình nhỏ.
   ========================================================================= */

(function () {
  'use strict';

  if (typeof window === 'undefined' || typeof window.THREE === 'undefined') {
    window.Portfolio3D = {
      setView: function () {},
      setTheme: function () {}
    };
    return;
  }

  const THREE = window.THREE;
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobileViewport = function () {
    return window.innerWidth < 768;
  };

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  /* -----------------------------------------------------------------------
     HÌNH HỌC TÙY CHỈNH: NGÔI SAO BO TRÒN 3D, TRÁI TIM 3D, TRĂNG LƯỠI LIỀM 3D
     ----------------------------------------------------------------------- */
  function createStarGeometry(points, outerR, innerR, depth) {
    const shape = new THREE.Shape();
    const step = Math.PI / points;
    for (let i = 0; i < points * 2; i += 1) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = i * step - Math.PI / 2;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth || 0.22,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.12,
      bevelThickness: 0.14,
      curveSegments: 16
    });
    geo.center();
    return geo;
  }

  function createHeartGeometry(scale) {
    const s = scale || 1;
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.58 * s);
    shape.bezierCurveTo(0.05 * s, -0.55 * s, 0.72 * s, -0.1 * s, 0.72 * s, 0.32 * s);
    shape.bezierCurveTo(0.72 * s, 0.68 * s, 0.34 * s, 0.78 * s, 0, 0.44 * s);
    shape.bezierCurveTo(-0.34 * s, 0.78 * s, -0.72 * s, 0.68 * s, -0.72 * s, 0.32 * s);
    shape.bezierCurveTo(-0.72 * s, -0.1 * s, -0.05 * s, -0.55 * s, 0, -0.58 * s);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.22 * s,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: 0.13 * s,
      bevelThickness: 0.15 * s,
      curveSegments: 22
    });
    geo.center();
    return geo;
  }

  function createCrescentMoonGeometry() {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, 1.12, 0.42, Math.PI * 2 - 0.42, false);
    shape.absarc(0.42, 0.08, 0.88, Math.PI * 2 - 0.66, 0.66, true);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.26,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: 0.11,
      bevelThickness: 0.13,
      curveSegments: 28
    });
    geo.center();
    return geo;
  }

  function createClayMaterial(hexColor, options) {
    const opts = options || {};
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(hexColor),
      roughness: typeof opts.roughness === 'number' ? opts.roughness : 0.28,
      metalness: typeof opts.metalness === 'number' ? opts.metalness : 0.04,
      clearcoat: typeof opts.clearcoat === 'number' ? opts.clearcoat : 0.6,
      clearcoatRoughness: typeof opts.clearcoatRoughness === 'number' ? opts.clearcoatRoughness : 0.22,
      emissive: new THREE.Color(opts.emissive || 0x000000),
      emissiveIntensity: typeof opts.emissiveIntensity === 'number' ? opts.emissiveIntensity : 0
    });
  }

  /* =======================================================================
     1. SÂN KHẤU 3D NỀN TOÀN TRANG (#threeBgCanvas)
     ======================================================================= */
  const bgCanvas = document.getElementById('threeBgCanvas');
  let bgController = null;

  function initBackgroundStage() {
    if (!bgCanvas) return null;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: bgCanvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
    } catch (err) {
      return null;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    if ('outputEncoding' in renderer && THREE.sRGBEncoding) {
      renderer.outputEncoding = THREE.sRGBEncoding;
    }
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 60);
    camera.position.set(0, 0.15, 14);

    // Hệ thống ánh sáng mềm có độ tương phản nổi khối đất sét 3D
    const ambientLight = new THREE.AmbientLight(0xfff9f2, 0.68);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xd9c6f4, 0.5);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4de, 0.98);
    keyLight.position.set(7, 9, 10);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xfec5e6, 0.82, 32);
    rimLight.position.set(-9, -4, 6);
    scene.add(rimLight);

    const accentLight = new THREE.PointLight(0xbfaee3, 0.72, 30);
    accentLight.position.set(8, -5, 5);
    scene.add(accentLight);

    // Nhóm vật thể Pastel Clay 3D
    const clayGroup = new THREE.Group();
    scene.add(clayGroup);

    const star4Geo = createStarGeometry(4, 0.68, 0.28, 0.18);
    const star5Geo = createStarGeometry(5, 0.62, 0.3, 0.18);
    const heartGeo = createHeartGeometry(0.76);
    const sphereGeo = new THREE.SphereGeometry(0.46, 28, 28);
    const torusGeo = new THREE.TorusGeometry(0.56, 0.19, 20, 42);
    const pillGeo = new THREE.OctahedronGeometry(0.48, 1);

    const matLavender = createClayMaterial('#A994DC');
    const matPink = createClayMaterial('#F8A6D5');
    const matButter = createClayMaterial('#FDD868');
    const matHoney = createClayMaterial('#FFC24B');
    const matMint = createClayMaterial('#7CE2C8');
    const matOrchid = createClayMaterial('#D59EC8');

    // Danh sách vật thể bố trí quanh viền để làm nổi bật khung sổ tay mà không che chữ
    const objectSpecs = [
      { geo: star4Geo, mat: matButter, pos: [-6.4, 3.1, -1.6], scale: 0.86, rot: [0.2, 0.3, 0.15], spd: 0.75, amp: 0.32, mobile: true },
      { geo: heartGeo, mat: matPink, pos: [6.5, 2.7, -1.4], scale: 0.82, rot: [0.15, -0.35, -0.18], spd: 0.68, amp: 0.3, mobile: true },
      { geo: torusGeo, mat: matLavender, pos: [-7.2, -1.4, -2.5], scale: 0.92, rot: [0.65, 0.4, 0.2], spd: 0.56, amp: 0.36, mobile: true },
      { geo: sphereGeo, mat: matMint, pos: [7.1, -2.2, -2.1], scale: 0.96, rot: [0, 0, 0], spd: 0.82, amp: 0.28, mobile: true },
      { geo: star5Geo, mat: matHoney, pos: [-5.6, -3.4, -1.2], scale: 0.72, rot: [0.25, 0.15, 0.4], spd: 0.7, amp: 0.26, mobile: true },
      { geo: torusGeo, mat: matPink, pos: [5.9, -3.6, -2.6], scale: 0.74, rot: [0.5, -0.5, 0.2], spd: 0.62, amp: 0.34, mobile: false },
      { geo: sphereGeo, mat: matLavender, pos: [-3.9, 4.2, -3.6], scale: 0.72, rot: [0, 0, 0], spd: 0.66, amp: 0.25, mobile: true },
      { geo: heartGeo, mat: matOrchid, pos: [4.2, 4.1, -3.4], scale: 0.64, rot: [-0.1, 0.3, 0.2], spd: 0.74, amp: 0.24, mobile: false },
      { geo: pillGeo, mat: matMint, pos: [-8.1, 1.0, -3.8], scale: 0.78, rot: [0.4, 0.6, 0.1], spd: 0.52, amp: 0.32, mobile: false },
      { geo: star4Geo, mat: matLavender, pos: [8.0, 0.6, -3.5], scale: 0.78, rot: [0.2, -0.4, 0.3], spd: 0.64, amp: 0.3, mobile: true },
      { geo: sphereGeo, mat: matButter, pos: [-2.4, -4.3, -3.8], scale: 0.62, rot: [0, 0, 0], spd: 0.78, amp: 0.22, mobile: false },
      { geo: torusGeo, mat: matMint, pos: [2.6, -4.5, -4.1], scale: 0.66, rot: [0.8, 0.2, -0.3], spd: 0.58, amp: 0.28, mobile: false },
      { geo: star5Geo, mat: matPink, pos: [0.1, 4.6, -4.4], scale: 0.6, rot: [0.2, 0.1, 0.5], spd: 0.6, amp: 0.22, mobile: false }
    ];

    const floatingItems = [];
    const mobileNow = isMobileViewport();

    objectSpecs.forEach(function (spec, idx) {
      if (mobileNow && !spec.mobile) return;
      const mesh = new THREE.Mesh(spec.geo, spec.mat);
      const xSpread = mobileNow ? 0.56 : 1;
      mesh.position.set(spec.pos[0] * xSpread, spec.pos[1], spec.pos[2]);
      mesh.scale.setScalar(spec.scale * (mobileNow ? 0.78 : 1));
      mesh.rotation.set(spec.rot[0], spec.rot[1], spec.rot[2]);
      clayGroup.add(mesh);

      floatingItems.push({
        mesh: mesh,
        baseX: spec.pos[0],
        baseY: spec.pos[1],
        baseZ: spec.pos[2],
        baseScale: spec.scale,
        speed: spec.spd,
        amp: spec.amp,
        phase: idx * 0.95,
        rotSpeedX: (idx % 2 === 0 ? 1 : -1) * (0.0022 + (idx % 3) * 0.0008),
        rotSpeedY: (idx % 3 === 0 ? -1 : 1) * (0.003 + (idx % 4) * 0.0007)
      });
    });

    // Nhóm bầu trời đêm 3D: Mặt trăng lưỡi liềm phát sáng dịu + Tinh thể sao 3D (chỉ hiện ở Night Mode)
    const nightGroup = new THREE.Group();
    scene.add(nightGroup);

    const moonGeo = createCrescentMoonGeometry();
    const moonMat = createClayMaterial('#FEE686', {
      roughness: 0.22,
      metalness: 0.08,
      clearcoat: 0.75,
      emissive: '#FFD273',
      emissiveIntensity: 0.52
    });
    const moonMesh = new THREE.Mesh(moonGeo, moonMat);
    moonMesh.position.set(mobileNow ? 2.6 : 5.6, 3.25, -2.0);
    moonMesh.rotation.set(0.12, -0.32, 0.28);
    moonMesh.scale.setScalar(0.001);
    nightGroup.add(moonMesh);

    const moonGlowLight = new THREE.PointLight(0xfee686, 0, 18);
    moonGlowLight.position.set(5.4, 3.2, -0.5);
    nightGroup.add(moonGlowLight);

    const crystalGeo = new THREE.OctahedronGeometry(0.24, 0);
    const crystalColors = ['#FEE686', '#FEC5E6', '#CBB7FA', '#A4ECDA', '#FFFDF5'];
    const crystalPositions = [
      [-5.2, 3.6, -2.4],
      [-6.8, 0.4, -3.1],
      [-4.4, -2.9, -2.5],
      [4.2, 3.9, -2.8],
      [6.8, -0.8, -2.9],
      [3.9, -3.2, -2.6],
      [-1.8, 4.1, -3.6],
      [1.9, -3.9, -3.4]
    ];

    const nightCrystals = [];
    crystalPositions.forEach(function (pos, i) {
      if (mobileNow && i >= 5) return;
      const cMat = createClayMaterial(crystalColors[i % crystalColors.length], {
        roughness: 0.16,
        metalness: 0.12,
        clearcoat: 0.9,
        emissive: crystalColors[i % crystalColors.length],
        emissiveIntensity: 0.58
      });
      const cMesh = new THREE.Mesh(crystalGeo, cMat);
      cMesh.position.set(pos[0] * (mobileNow ? 0.58 : 1), pos[1], pos[2]);
      cMesh.scale.setScalar(0.001);
      nightGroup.add(cMesh);
      nightCrystals.push({
        mesh: cMesh,
        baseX: pos[0],
        baseY: pos[1],
        phase: i * 1.15,
        baseScale: 0.72 + (i % 3) * 0.22
      });
    });

    // Góc máy Camera 3D đồng bộ 4 màn hình: Trang bìa -> Giới thiệu -> Dự án -> Tổng kết
    const VIEW_CAMERAS = {
      hero: { x: 0, y: 0.15, z: 14.0, lookX: 0, lookY: 0 },
      'gioi-thieu': { x: -1.65, y: 0.85, z: 13.0, lookX: 0.35, lookY: 0.12 },
      'du-an': { x: 1.75, y: -0.45, z: 12.5, lookX: -0.35, lookY: -0.1 },
      'tong-ket': { x: 0.25, y: 1.25, z: 13.1, lookX: 0, lookY: 0.2 }
    };

    const state = {
      view: 'hero',
      isNight: document.documentElement.getAttribute('data-theme') === 'night',
      nightMix: document.documentElement.getAttribute('data-theme') === 'night' ? 1 : 0,
      mouseX: 0,
      mouseY: 0,
      curMouseX: 0,
      curMouseY: 0,
      camX: 0,
      camY: 0.15,
      camZ: 14.0,
      lookX: 0,
      lookY: 0,
      rafId: 0,
      running: false,
      lastTime: 0,
      elapsed: 0
    };

    const dayAmbient = new THREE.Color('#FFF9F2');
    const nightAmbient = new THREE.Color('#4A3B7A');
    const dayKey = new THREE.Color('#FFF4DE');
    const nightKey = new THREE.Color('#FEE686');
    const dayRim = new THREE.Color('#FEC5E6');
    const nightRim = new THREE.Color('#BFAEE3');

    function handleResize() {
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      const compact = w < 768;
      const xSpread = compact ? 0.56 : 1;
      const scaleFactor = compact ? 0.78 : 1;

      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);

      floatingItems.forEach(function (item) {
        item.mesh.position.x = item.baseX * xSpread;
        item.mesh.scale.setScalar(item.baseScale * scaleFactor);
      });
      moonMesh.position.x = compact ? 2.6 : 5.6;
      nightCrystals.forEach(function (c) {
        c.mesh.position.x = c.baseX * (compact ? 0.58 : 1);
      });

      if (prefersReducedMotion) {
        renderSingleFrame(0);
      }
    }

    function renderSingleFrame(dt) {
      state.elapsed += dt;
      const t = state.elapsed;

      // Nội suy mượt trạng thái chuột (Camera Parallax)
      state.curMouseX = lerp(state.curMouseX, state.mouseX, 0.06);
      state.curMouseY = lerp(state.curMouseY, state.mouseY, 0.06);

      // Nội suy góc camera theo trang đang xem
      const preset = VIEW_CAMERAS[state.view] || VIEW_CAMERAS.hero;
      const targetCamX = preset.x + state.curMouseX * 1.15;
      const targetCamY = preset.y - state.curMouseY * 0.75;
      const targetCamZ = preset.z;

      state.camX = lerp(state.camX, targetCamX, 0.055);
      state.camY = lerp(state.camY, targetCamY, 0.055);
      state.camZ = lerp(state.camZ, targetCamZ, 0.055);
      state.lookX = lerp(state.lookX, preset.lookX + state.curMouseX * 0.35, 0.055);
      state.lookY = lerp(state.lookY, preset.lookY - state.curMouseY * 0.25, 0.055);

      camera.position.set(state.camX, state.camY, state.camZ);
      camera.lookAt(state.lookX, state.lookY, -1.5);

      // Nội suy ánh sáng & vật thể Chế độ Ban đêm (Pastel Night Mode)
      const targetNight = state.isNight ? 1 : 0;
      state.nightMix = lerp(state.nightMix, targetNight, 0.06);

      ambientLight.color.copy(dayAmbient).lerp(nightAmbient, state.nightMix);
      ambientLight.intensity = lerp(0.68, 0.56, state.nightMix);
      keyLight.color.copy(dayKey).lerp(nightKey, state.nightMix);
      keyLight.intensity = lerp(0.92, 1.08, state.nightMix);
      rimLight.color.copy(dayRim).lerp(nightRim, state.nightMix);
      rimLight.intensity = lerp(0.85, 1.18, state.nightMix);
      moonGlowLight.intensity = state.nightMix * 1.45;

      // Chuyển động lơ lửng & xoay nhẹ các vật thể Pastel Clay 3D
      for (let i = 0; i < floatingItems.length; i += 1) {
        const item = floatingItems[i];
        item.mesh.position.y = item.baseY + Math.sin(t * item.speed + item.phase) * item.amp;
        item.mesh.rotation.x += item.rotSpeedX;
        item.mesh.rotation.y += item.rotSpeedY;
      }

      // Mặt trăng lưỡi liềm 3D & tinh thể sao đêm
      const moonTargetScale = Math.max(0.001, state.nightMix * (isMobileViewport() ? 0.68 : 0.92));
      moonMesh.scale.setScalar(moonTargetScale);
      moonMesh.visible = state.nightMix > 0.02;
      if (moonMesh.visible) {
        moonMesh.position.y = 3.25 + Math.sin(t * 0.9) * 0.22;
        moonMesh.rotation.y = -0.32 + Math.sin(t * 0.55) * 0.18 + state.curMouseX * 0.22;
        moonMesh.rotation.z = 0.28 + Math.cos(t * 0.45) * 0.08;
      }

      for (let j = 0; j < nightCrystals.length; j += 1) {
        const c = nightCrystals[j];
        const twinkle = 0.85 + 0.25 * Math.sin(t * 2.1 + c.phase);
        const s = Math.max(0.001, state.nightMix * c.baseScale * twinkle);
        c.mesh.scale.setScalar(s);
        c.mesh.visible = state.nightMix > 0.02;
        if (c.mesh.visible) {
          c.mesh.position.y = c.baseY + Math.sin(t * 1.05 + c.phase) * 0.18;
          c.mesh.rotation.y += 0.012;
          c.mesh.rotation.x += 0.006;
        }
      }

      renderer.render(scene, camera);
    }

    function animate(now) {
      if (!state.running) return;
      const dt = state.lastTime ? Math.min(0.05, (now - state.lastTime) / 1000) : 0.016;
      state.lastTime = now;
      renderSingleFrame(dt);
      state.rafId = window.requestAnimationFrame(animate);
    }

    function start() {
      if (prefersReducedMotion) {
        state.nightMix = state.isNight ? 1 : 0;
        renderSingleFrame(0);
        return;
      }
      if (state.running || document.hidden) return;
      state.running = true;
      state.lastTime = 0;
      state.rafId = window.requestAnimationFrame(animate);
    }

    function stop() {
      state.running = false;
      if (state.rafId) {
        window.cancelAnimationFrame(state.rafId);
        state.rafId = 0;
      }
    }

    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener(
      'mousemove',
      function (event) {
        state.mouseX = (event.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        state.mouseY = (event.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      },
      { passive: true }
    );
    document.documentElement.addEventListener('mouseleave', function () {
      state.mouseX = 0;
      state.mouseY = 0;
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    });

    start();

    return {
      setView: function (viewName) {
        if (VIEW_CAMERAS[viewName]) {
          state.view = viewName;
          if (prefersReducedMotion) {
            renderSingleFrame(0);
          }
        }
      },
      setTheme: function (isNight) {
        state.isNight = Boolean(isNight);
        if (prefersReducedMotion) {
          state.nightMix = state.isNight ? 1 : 0;
          renderSingleFrame(0);
        }
      }
    };
  }

  /* =======================================================================
     2. MÔ HÌNH 3D TƯƠNG TÁC XOAY 360° — KHỐI TRI THỨC SỐ 3D (#interactive3dCanvas)
     ======================================================================= */
  const orbCanvas = document.getElementById('interactive3dCanvas');
  let orbController = null;

  function createSkillFaceTexture(num, title, subtitle, bgTop, bgBottom, accentColor, borderDark) {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    // Nền pastel đậm sắc độ hơn để rõ nét trên màn hình sáng và máy chiếu
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, bgTop);
    grad.addColorStop(1, bgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Chấm lưới sổ tay tinh tế
    ctx.fillStyle = 'rgba(37, 32, 56, 0.11)';
    for (let y = 20; y < size; y += 22) {
      for (let x = 20; x < size; x += 22) {
        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Viền cạnh khối rõ nét 2 lớp (trắng nổi + viền màu đậm)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 9;
    ctx.strokeRect(11, 11, size - 22, size - 22);

    ctx.strokeStyle = borderDark || accentColor;
    ctx.lineWidth = 4.5;
    ctx.strokeRect(19, 19, size - 38, size - 38);

    // Huy hiệu số thứ tự sắc nét
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.arc(size / 2, 74, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = borderDark || '#252038';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.beginPath();
    ctx.arc(size / 2 - 10, 63, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#19142B';
    ctx.font = '800 28px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(num, size / 2, 76);

    // Tiêu đề kỹ năng đậm nét, tương phản cao
    ctx.fillStyle = '#19142B';
    ctx.font = '800 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(title, size / 2, 144);

    // Dòng phụ rõ chữ trên máy chiếu
    ctx.fillStyle = '#383052';
    ctx.font = '700 16.5px "Quicksand", sans-serif';
    ctx.fillText(subtitle, size / 2, 179);

    // Ngôi sao nhỏ trang trí
    ctx.fillStyle = borderDark || accentColor;
    ctx.font = '800 18px serif';
    ctx.fillText('✦   ✦   ✦', size / 2, 214);

    const texture = new THREE.CanvasTexture(canvas);
    if (THREE.sRGBEncoding) {
      texture.encoding = THREE.sRGBEncoding;
    }
    texture.anisotropy = 4;
    return texture;
  }

  function initInteractiveKnowledgeCube() {
    if (!orbCanvas) return null;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: orbCanvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
    } catch (err) {
      return null;
    }

    const getBoxSize = function () {
      const rect = orbCanvas.getBoundingClientRect();
      return {
        w: Math.max(200, Math.round(rect.width || 280)),
        h: Math.max(200, Math.round(rect.height || 260))
      };
    };

    const initialSize = getBoxSize();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initialSize.w, initialSize.h, false);
    if ('outputEncoding' in renderer && THREE.sRGBEncoding) {
      renderer.outputEncoding = THREE.sRGBEncoding;
    }
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, initialSize.w / initialSize.h, 0.1, 40);
    camera.position.set(0, 0.35, 6.2);
    camera.lookAt(0, 0, 0);

    // Ánh sáng studio pastel cho mô hình
    const ambient = new THREE.AmbientLight(0xffffff, 0.92);
    scene.add(ambient);

    const key = new THREE.DirectionalLight(0xfff6e5, 0.85);
    key.position.set(5, 6, 7);
    scene.add(key);

    const fill = new THREE.PointLight(0xfec5e6, 0.72, 18);
    fill.position.set(-5, -3, 5);
    scene.add(fill);

    const rim = new THREE.PointLight(0xbfaee3, 0.78, 18);
    rim.position.set(4, -4, -4);
    scene.add(rim);

    // Nhóm chính có thể xoay 360°
    const pivotGroup = new THREE.Group();
    pivotGroup.rotation.set(0.32, -0.58, 0.08);
    scene.add(pivotGroup);

    // 6 mặt Khối Tri Thức Số (tăng sắc độ pastel & độ đậm chữ cho máy chiếu/màn hình sáng)
    const faceConfigs = [
      ['01', 'TỔ CHỨC TỆP', 'Windows Explorer', '#EAE0FF', '#CEBCF8', '#A990E2', '#5A4396'],
      ['02', 'HỌC THUẬT', 'Google Scholar', '#FFE2F1', '#FBBAD9', '#F59BCA', '#A9417B'],
      ['03', 'VIẾT PROMPT', 'ChatGPT & AI', '#FFF2C2', '#FCD678', '#F6BF4A', '#9A6510'],
      ['04', 'HỢP TÁC SỐ', 'Workspace · Trello', '#D4F8EC', '#9FEAD2', '#74DBBA', '#1E7A61'],
      ['05', 'AI SÁNG TẠO', 'Gemini · Canva AI', '#F7DDF1', '#E2B4D9', '#CF92C4', '#85427A'],
      ['06', 'ĐẠO ĐỨC AI', 'Liêm chính số', '#FFEDBE', '#F9D376', '#F4C14F', '#94610F']
    ];

    const cubeMaterials = faceConfigs.map(function (cfg) {
      const tex = createSkillFaceTexture(cfg[0], cfg[1], cfg[2], cfg[3], cfg[4], cfg[5], cfg[6]);
      return new THREE.MeshPhysicalMaterial({
        map: tex,
        roughness: 0.24,
        metalness: 0.03,
        clearcoat: 0.58,
        clearcoatRoughness: 0.22
      });
    });

    const cubeGeo = new THREE.BoxGeometry(1.94, 1.94, 1.94);
    const cubeMesh = new THREE.Mesh(cubeGeo, cubeMaterials);
    pivotGroup.add(cubeMesh);

    // Đường viền cạnh khối sắc nét giúp dễ nhận diện hình khối 3D khi xoay
    const edgesGeo = new THREE.EdgesGeometry(cubeGeo);
    const edgesMat = new THREE.LineBasicMaterial({
      color: 0x3b2e66,
      transparent: true,
      opacity: 0.48
    });
    const cubeEdges = new THREE.LineSegments(edgesGeo, edgesMat);
    cubeEdges.scale.setScalar(1.004);
    pivotGroup.add(cubeEdges);

    // 8 viên bi đất sét pastel bo góc khối lập phương tạo cảm giác Claymorphism mềm mại
    const cornerGeo = new THREE.SphereGeometry(0.14, 16, 16);
    const cornerMat = createClayMaterial('#FFFDF9', { roughness: 0.2, clearcoat: 0.85 });
    const cOffset = 0.94;
    [
      [-cOffset, -cOffset, -cOffset],
      [-cOffset, -cOffset, cOffset],
      [-cOffset, cOffset, -cOffset],
      [-cOffset, cOffset, cOffset],
      [cOffset, -cOffset, -cOffset],
      [cOffset, -cOffset, cOffset],
      [cOffset, cOffset, -cOffset],
      [cOffset, cOffset, cOffset]
    ].forEach(function (pt) {
      const dot = new THREE.Mesh(cornerGeo, cornerMat);
      dot.position.set(pt[0], pt[1], pt[2]);
      pivotGroup.add(dot);
    });

    // Vòng quỹ đạo pastel & 6 vệ tinh đại diện 6 năng lực số
    const orbitGroup = new THREE.Group();
    orbitGroup.rotation.set(0.55, 0.2, -0.35);
    pivotGroup.add(orbitGroup);

    const ringGeo = new THREE.TorusGeometry(1.78, 0.032, 14, 64);
    const ringMat = createClayMaterial('#FFD273', {
      roughness: 0.2,
      metalness: 0.15,
      clearcoat: 0.9,
      emissive: '#FFD273',
      emissiveIntensity: 0.18
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    orbitGroup.add(ringMesh);

    const satColors = ['#BFAEE3', '#FEC5E6', '#FFD273', '#A4ECDA', '#DEB5D7', '#FEE686'];
    const satGeo = new THREE.SphereGeometry(0.16, 20, 20);
    const satellites = [];

    for (let i = 0; i < 6; i += 1) {
      const angle = (Math.PI * 2 * i) / 6;
      const sMesh = new THREE.Mesh(
        satGeo,
        createClayMaterial(satColors[i], {
          roughness: 0.2,
          clearcoat: 0.8,
          emissive: satColors[i],
          emissiveIntensity: 0.14
        })
      );
      sMesh.position.set(Math.cos(angle) * 1.78, Math.sin(angle) * 1.78, 0);
      orbitGroup.add(sMesh);
      satellites.push({ mesh: sMesh, angle: angle });
    }

    // Trạng thái xoay & quán tính mượt (damping)
    const drag = {
      active: false,
      pointerId: null,
      lastX: 0,
      lastY: 0,
      velX: 0,
      velY: 0,
      isVisible: true,
      rafId: 0,
      running: false,
      elapsed: 0
    };

    orbCanvas.addEventListener('pointerdown', function (event) {
      drag.active = true;
      drag.pointerId = event.pointerId;
      drag.lastX = event.clientX;
      drag.lastY = event.clientY;
      orbCanvas.classList.add('is-dragging');
      if (orbCanvas.setPointerCapture) {
        try {
          orbCanvas.setPointerCapture(event.pointerId);
        } catch (e) {}
      }
    });

    orbCanvas.addEventListener('pointermove', function (event) {
      if (!drag.active || event.pointerId !== drag.pointerId) return;
      const dx = event.clientX - drag.lastX;
      const dy = event.clientY - drag.lastY;
      drag.lastX = event.clientX;
      drag.lastY = event.clientY;

      drag.velY = dx * 0.0085;
      drag.velX = dy * 0.0085;
      pivotGroup.rotation.y += drag.velY;
      pivotGroup.rotation.x += drag.velX;
    });

    function endDrag(event) {
      if (!drag.active) return;
      if (event && drag.pointerId !== null && event.pointerId !== drag.pointerId) return;
      drag.active = false;
      orbCanvas.classList.remove('is-dragging');
      if (orbCanvas.releasePointerCapture && drag.pointerId !== null) {
        try {
          orbCanvas.releasePointerCapture(drag.pointerId);
        } catch (e) {}
      }
      drag.pointerId = null;
    }

    orbCanvas.addEventListener('pointerup', endDrag);
    orbCanvas.addEventListener('pointercancel', endDrag);
    orbCanvas.addEventListener('lostpointercapture', function () {
      drag.active = false;
      drag.pointerId = null;
      orbCanvas.classList.remove('is-dragging');
    });

    function resizeOrb() {
      const sz = getBoxSize();
      camera.aspect = sz.w / sz.h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(sz.w, sz.h, false);
      renderer.render(scene, camera);
    }

    function renderOrbFrame() {
      if (!drag.running) return;
      drag.elapsed += 0.016;

      if (!drag.active) {
        pivotGroup.rotation.y += drag.velY + (prefersReducedMotion ? 0 : 0.0048);
        pivotGroup.rotation.x += drag.velX;
        drag.velX *= 0.93;
        drag.velY *= 0.93;
      }

      // Chuyển động bồng bềnh nhẹ và xoay vòng quỹ đạo vệ tinh
      if (!prefersReducedMotion) {
        pivotGroup.position.y = Math.sin(drag.elapsed * 1.45) * 0.09;
        orbitGroup.rotation.z += 0.007;
      }

      renderer.render(scene, camera);
      drag.rafId = window.requestAnimationFrame(renderOrbFrame);
    }

    function startOrb() {
      if (drag.running || document.hidden || !drag.isVisible) return;
      resizeOrb();
      drag.running = true;
      drag.rafId = window.requestAnimationFrame(renderOrbFrame);
    }

    function stopOrb() {
      drag.running = false;
      if (drag.rafId) {
        window.cancelAnimationFrame(drag.rafId);
        drag.rafId = 0;
      }
    }

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            drag.isVisible = entry.isIntersecting;
            if (drag.isVisible) {
              startOrb();
            } else {
              stopOrb();
            }
          });
        },
        { threshold: 0.05 }
      );
      observer.observe(orbCanvas);
    }

    window.addEventListener('resize', resizeOrb, { passive: true });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        stopOrb();
      } else if (drag.isVisible) {
        startOrb();
      }
    });

    function syncOrbTheme(isNight) {
      ambient.intensity = isNight ? 0.8 : 0.92;
      key.color.set(isNight ? '#FEE686' : '#FFF6E5');
      fill.color.set(isNight ? '#CBB7FA' : '#FEC5E6');
      ringMat.emissiveIntensity = isNight ? 0.42 : 0.18;
    }

    syncOrbTheme(document.documentElement.getAttribute('data-theme') === 'night');
    renderer.render(scene, camera);
    startOrb();

    return {
      setTheme: syncOrbTheme,
      refreshSize: function () {
        window.requestAnimationFrame(function () {
          resizeOrb();
          if (drag.isVisible) startOrb();
        });
      }
    };
  }

  bgController = initBackgroundStage();
  orbController = initInteractiveKnowledgeCube();

  window.Portfolio3D = {
    setView: function (viewName) {
      if (bgController) bgController.setView(viewName);
      if (orbController && viewName === 'tong-ket') {
        orbController.refreshSize();
      }
    },
    setTheme: function (isNight) {
      if (bgController) bgController.setTheme(isNight);
      if (orbController) orbController.setTheme(isNight);
    }
  };
})();
