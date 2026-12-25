/* =========================================================================
   DIGITAL PORTFOLIO — JAVASCRIPT THUẦN CHO EDITORIAL SCRAPBOOK PORTFOLIO
   Chức năng:
   1. Ảnh đại diện lưu cục bộ tại ./assets/images/avatar.jpg (tải thẳng không cần Google Drive).
   2. Nền lưới chấm sổ tay tương tác rõ nét + họa tiết parallax trôi theo chuột & cuộn.
   3. Hiệu ứng hạt lấp lánh & sao 4 cánh pastel theo con trỏ chuột mặc định (không vòng tròn, không vệt kéo).
   4. Kiến trúc 4 màn hình độc lập (Trang chủ Phong bì thư -> Mở nắp 3D + 3 tờ giấy bay tỏa ra -> 3 trang nội dung).
   5. Chuyển trang mượt giữa 3 mục lục trên Navbar & hiệu ứng phóng tờ giấy khi chọn từ phong bì.
   6. Modal 6 bài tập + trình xem PDF.js đa trang bằng Canvas (hỗ trợ zoom & fit màn hình trên mọi thiết bị + fallback iframe).
   7. Linh vật mèo hoạt hình SVG liếc mắt theo chuột & bật nhảy khi cuộn.
   8. Nút Xuất PDF chuẩn A4 (tắt hiệu ứng, tự đóng Modal & bung đủ nội dung).
   ========================================================================= */

(function () {
  'use strict';

  const header = document.getElementById('siteHeader');
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const qrButtons = Array.from(document.querySelectorAll('.js-qr-btn'));
  const qrModal = document.getElementById('qrModal');
  const qrModalClose = document.getElementById('qrModalClose');
  const qrCodeMount = document.getElementById('qrCodeMount');
  const copyPortfolioLinkBtn = document.getElementById('copyPortfolioLinkBtn');
  const copyLinkBtnText = document.getElementById('copyLinkBtnText');
  const radarCard = document.getElementById('competencyRadarCard');
  const radarNodes = Array.from(document.querySelectorAll('.radar-node'));
  const radarLabels = Array.from(document.querySelectorAll('.radar-axis-label'));
  const radarTooltip = document.getElementById('radarTooltip');
  const radarTipBadge = document.getElementById('radarTipBadge');
  const radarTipTitle = document.getElementById('radarTipTitle');
  const radarTipDesc = document.getElementById('radarTipDesc');
  const journeyStops = Array.from(document.querySelectorAll('.journey-stop[data-journey-index]'));
  const avatarPolaroid = document.getElementById('avatarPolaroid');
  const polaroidWaxSeal = document.getElementById('polaroidWaxSeal');
  const theEndBtn = document.getElementById('theEndBtn');
  const theEndMessage = document.getElementById('theEndMessage');
  const confettiCanvas = document.getElementById('confettiBurstCanvas');
  const highlightMarks = Array.from(document.querySelectorAll('.hl'));
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const viewTargets = Array.from(document.querySelectorAll('[data-view-target]'));
  const pageViews = Array.from(document.querySelectorAll('.page-view[data-view]'));
  const viewsByName = {};
  pageViews.forEach(function (v) {
    viewsByName[v.getAttribute('data-view')] = v;
  });

  const envelopeTheater = document.getElementById('envelopeTheater');
  const envelopeVessel = document.getElementById('envelopeVessel');
  const sealBurstLayer = document.getElementById('sealBurstLayer');
  const letterFan = document.getElementById('letterFan');
  const fanSheets = Array.from(document.querySelectorAll('.fan-sheet'));

  const projectCards = Array.from(document.querySelectorAll('.project-card'));
  const interactiveCards = Array.from(document.querySelectorAll('.interactive-card'));
  const revealItems = Array.from(document.querySelectorAll('.reveal-item'));

  const modal = document.getElementById('projectModal');
  const modalBadge = document.getElementById('modalBadge');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const modalClose = document.getElementById('modalClose');
  const modalPrev = document.getElementById('modalPrev');
  const modalNext = document.getElementById('modalNext');
  const modalProgress = document.getElementById('modalProgress');

  const printButtons = Array.from(document.querySelectorAll('.js-print-btn'));
  const toastEl = document.getElementById('toast');

  const catMascot = document.getElementById('catMascot');
  const catTrigger = document.getElementById('catTrigger');
  const catSpeechBubble = document.getElementById('catSpeechBubble');
  const catSpeechText = document.getElementById('catSpeechText');
  const catFxLayer = document.getElementById('catFxLayer');
  const catSvg = catMascot ? catMascot.querySelector('.cat-svg') : null;
  const catHead = document.getElementById('catHead');
  const catPupilLeft = document.getElementById('catPupilLeft');
  const catPupilRight = document.getElementById('catPupilRight');

  const sheetZoomOverlay = document.getElementById('sheetZoomOverlay');
  const sheetZoomCard = document.getElementById('sheetZoomCard');
  const sheetZoomBadge = document.getElementById('sheetZoomBadge');
  const sheetZoomTitle = document.getElementById('sheetZoomTitle');
  const sheetZoomSub = document.getElementById('sheetZoomSub');
  const pageTurnOverlay = document.getElementById('pageTurnOverlay');
  const dotGridCanvas = document.getElementById('dotGridCanvas');
  const shootingStarsLayer = document.getElementById('shootingStarsLayer');
  const envOpenPrompt = document.getElementById('envOpenPrompt');
  const floatingDoodles = Array.from(document.querySelectorAll('.bg-doodle'));
  const cursorCanvas = document.getElementById('cursorSparkleCanvas');

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice =
    (window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse)').matches) ||
    ('ontouchstart' in window &&
      navigator.maxTouchPoints > 0 &&
      !(window.matchMedia && window.matchMedia('(pointer: fine)').matches));

  let activeProjectIndex = -1;
  let lastTriggerEl = null;
  let toastTimer = null;

  let catHopTimer = null;
  let lastHopScrollY = window.scrollY || 0;
  let lastHopTime = 0;

  const VIEW_ORDER = ['hero', 'gioi-thieu', 'du-an', 'tong-ket'];
  let currentViewName = 'hero';
  let isViewTransitioning = false;
  let envelopeTimers = [];
  let viewTimers = [];

  /* -----------------------------------------------------------------------
     1. ẢNH ĐẠI DIỆN CỤC BỘ (NAVBAR & POLAROID — CHỈ HIỆN FALLBACK NẾU LỖI TẢI)
     ----------------------------------------------------------------------- */
  function initAvatarImages() {
    const avatarImgs = Array.from(document.querySelectorAll('.brand-avatar-img, .avatar-img'));
    avatarImgs.forEach(function (img) {
      const container = img.closest('.avatar-frame, .brand-mark');
      if (!container) return;

      img.addEventListener('error', function () {
        container.classList.add('is-avatar-error');
      });

      img.addEventListener('load', function () {
        if (img.naturalWidth > 0) {
          container.classList.remove('is-avatar-error');
        }
      });

      if (img.complete && img.naturalWidth === 0) {
        container.classList.add('is-avatar-error');
      }
    });
  }

  initAvatarImages();

  /* -----------------------------------------------------------------------
     2. NỀN LƯỚI CHẤM SỔ TAY TƯƠNG TÁC RÕ NÉT + HỌA TIẾT PARALLAX
     ----------------------------------------------------------------------- */
  let redrawBackdropOnScroll = function () {};

  if (dotGridCanvas) {
    const dgCtx = dotGridCanvas.getContext('2d');
    const spacing = 28;
    const radius = 165;
    const dgState = {
      w: window.innerWidth,
      h: window.innerHeight,
      tgtX: -999,
      tgtY: -999,
      curX: -999,
      curY: -999,
      tgtStrength: 0,
      curStrength: 0,
      normX: 0,
      normY: 0,
      curNormX: 0,
      curNormY: 0
    };
    let dgRaf = 0;

    function updateDoodles() {
      if (floatingDoodles.length === 0 || prefersReducedMotion) return;
      const scrollRatio = (window.scrollY || 0) * 0.04;
      floatingDoodles.forEach(function (el, idx) {
        const speed = parseFloat(el.getAttribute('data-parallax') || '18');
        const dir = idx % 2 === 0 ? 1 : -1;
        const dx = dgState.curNormX * speed;
        const dy = dgState.curNormY * (speed * 0.8) + Math.sin(scrollRatio * 0.05 + idx) * 14 * dir;
        el.style.setProperty('--dx', dx.toFixed(1) + 'px');
        el.style.setProperty('--dy', dy.toFixed(1) + 'px');
      });
    }

    function renderDotGridFrame() {
      if (!dgCtx) return;

      dgState.curX += (dgState.tgtX - dgState.curX) * 0.17;
      dgState.curY += (dgState.tgtY - dgState.curY) * 0.17;
      dgState.curStrength += (dgState.tgtStrength - dgState.curStrength) * 0.13;
      dgState.curNormX += (dgState.normX - dgState.curNormX) * 0.08;
      dgState.curNormY += (dgState.normY - dgState.curNormY) * 0.08;

      updateDoodles();

      dgCtx.clearRect(0, 0, dgState.w, dgState.h);

      const offsetY = -((window.scrollY || 0) % spacing);
      const cols = Math.ceil(dgState.w / spacing) + 2;
      const rows = Math.ceil(dgState.h / spacing) + 2;
      const strength = dgState.curStrength;
      const radiusSq = radius * radius;
      const isNight = document.documentElement.getAttribute('data-theme') === 'night';

      for (let r = 0; r < rows; r += 1) {
        const baseY = r * spacing + offsetY;
        for (let c = 0; c < cols; c += 1) {
          const baseX = c * spacing;
          let drawX = baseX;
          let drawY = baseY;
          let dotR = 1.45;
          let fill = 'rgba(48, 38, 82, 0.17)';

          if (isNight) {
            // Chế độ Sổ tay ban đêm: các chấm lưới biến thành ánh sao nhỏ phát sáng dịu
            const starSeed = (c * 17 + r * 31) % 11;
            if (starSeed === 0) {
              dotR = 1.95;
              fill = 'rgba(254, 230, 134, 0.56)';
            } else if (starSeed === 3) {
              dotR = 1.75;
              fill = 'rgba(254, 197, 230, 0.48)';
            } else if (starSeed === 7) {
              dotR = 1.8;
              fill = 'rgba(164, 236, 218, 0.44)';
            } else {
              dotR = 1.3;
              fill = 'rgba(218, 206, 255, 0.24)';
            }
          }

          if (strength > 0.008 && !prefersReducedMotion && !isTouchDevice) {
            const dx = baseX - dgState.curX;
            const dy = baseY - dgState.curY;
            const distSq = dx * dx + dy * dy;

            if (distSq < radiusSq) {
              const dist = Math.sqrt(distSq);
              const t = 1 - dist / radius;
              const smooth = t * t * strength;

              if (dist > 0.5) {
                const push = smooth * 13.5;
                drawX += (dx / dist) * push;
                drawY += (dy / dist) * push;
              }

              dotR = (isNight ? 1.55 : 1.45) + smooth * 2.1;

              const hueMix = (c + r) % 4;
              const alpha = (isNight ? 0.34 + smooth * 0.66 : 0.22 + smooth * 0.74).toFixed(3);
              if (hueMix === 0) {
                fill = isNight ? 'rgba(203, 183, 250, ' + alpha + ')' : 'rgba(138, 108, 224, ' + alpha + ')';
              } else if (hueMix === 1) {
                fill = isNight ? 'rgba(254, 230, 134, ' + alpha + ')' : 'rgba(244, 178, 48, ' + alpha + ')';
              } else if (hueMix === 2) {
                fill = isNight ? 'rgba(254, 197, 230, ' + alpha + ')' : 'rgba(238, 118, 190, ' + alpha + ')';
              } else {
                fill = isNight ? 'rgba(164, 236, 218, ' + alpha + ')' : 'rgba(92, 206, 178, ' + alpha + ')';
              }
            }
          }

          dgCtx.fillStyle = fill;
          dgCtx.beginPath();
          dgCtx.arc(drawX, drawY, dotR, 0, Math.PI * 2);
          dgCtx.fill();
        }
      }

      const moving =
        Math.abs(dgState.tgtStrength - dgState.curStrength) > 0.005 ||
        Math.abs(dgState.normX - dgState.curNormX) > 0.004 ||
        (dgState.curStrength > 0.008 &&
          Math.hypot(dgState.tgtX - dgState.curX, dgState.tgtY - dgState.curY) > 0.4);

      if (moving) {
        dgRaf = window.requestAnimationFrame(renderDotGridFrame);
      } else {
        dgRaf = 0;
      }
    }

    function scheduleDotGrid() {
      if (!dgRaf) {
        dgRaf = window.requestAnimationFrame(renderDotGridFrame);
      }
    }

    function resizeDotGrid() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      dgState.w = window.innerWidth;
      dgState.h = window.innerHeight;
      dotGridCanvas.width = Math.floor(dgState.w * dpr);
      dotGridCanvas.height = Math.floor(dgState.h * dpr);
      if (dgCtx) {
        dgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      renderDotGridFrame();
    }

    resizeDotGrid();
    window.addEventListener('resize', resizeDotGrid, { passive: true });
    redrawBackdropOnScroll = scheduleDotGrid;

    if (!prefersReducedMotion && !isTouchDevice) {
      window.addEventListener(
        'mousemove',
        function (event) {
          if (dgState.curX < -500) {
            dgState.curX = event.clientX;
            dgState.curY = event.clientY;
          }
          dgState.tgtX = event.clientX;
          dgState.tgtY = event.clientY;
          dgState.tgtStrength = 1;
          dgState.normX = (event.clientX / Math.max(1, dgState.w) - 0.5) * 2;
          dgState.normY = (event.clientY / Math.max(1, dgState.h) - 0.5) * 2;
          scheduleDotGrid();
        },
        { passive: true }
      );

      document.documentElement.addEventListener('mouseleave', function () {
        dgState.tgtStrength = 0;
        dgState.normX = 0;
        dgState.normY = 0;
        scheduleDotGrid();
      });
    }
  }

  /* -----------------------------------------------------------------------
     3. HIỆU ỨNG HẠT LẤP LÁNH & SAO 4 CÁNH PASTEL THEO CHUỘT (GIỮ CON TRỎ MẶC ĐỊNH)
     ----------------------------------------------------------------------- */
  if (!prefersReducedMotion && !isTouchDevice && cursorCanvas) {
    const ctx = cursorCanvas.getContext('2d');
    const sparkleColors = ['#BFAEE3', '#9B82E6', '#FEC5E6', '#F48BC7', '#FEE686', '#FFD273', '#A4ECDA', '#76D6BE'];
    const particles = [];
    let lastSparkleX = -120;
    let lastSparkleY = -120;
    let cursorRaf = 0;

    function resizeCursorCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cursorCanvas.width = Math.floor(window.innerWidth * dpr);
      cursorCanvas.height = Math.floor(window.innerHeight * dpr);
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }

    resizeCursorCanvas();
    window.addEventListener('resize', resizeCursorCanvas, { passive: true });

    function spawnSparkle(x, y, burst) {
      if (particles.length >= 90) particles.shift();
      const angle = Math.random() * Math.PI * 2;
      const speed = burst ? 1.5 + Math.random() * 2.8 : 0.35 + Math.random() * 0.9;
      const isDot = !burst && Math.random() < 0.32;

      particles.push({
        x: x + (Math.random() - 0.5) * (burst ? 8 : 14),
        y: y + (Math.random() - 0.5) * (burst ? 8 : 14),
        vx: burst ? Math.cos(angle) * speed : (Math.random() - 0.5) * 0.85,
        vy: burst ? Math.sin(angle) * speed : 0.32 + Math.random() * 0.8,
        size: isDot
          ? 2.2 + Math.random() * 2.1
          : burst
          ? 5.0 + Math.random() * 4.4
          : 4.4 + Math.random() * 4.2,
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.12,
        alpha: 0.96,
        decay: burst ? 0.022 + Math.random() * 0.012 : 0.02 + Math.random() * 0.014,
        isDot: isDot,
        color: sparkleColors[Math.floor(Math.random() * sparkleColors.length)]
      });
    }

    function drawSparkleParticle(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 9;
      ctx.fillStyle = p.color;

      if (p.isDot) {
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.rotate(p.rot);
        const rOuter = p.size;
        const rInner = p.size * 0.32;
        ctx.beginPath();
        for (let i = 0; i < 8; i += 1) {
          const r = i % 2 === 0 ? rOuter : rInner;
          const a = (i * Math.PI) / 4;
          const px = Math.cos(a) * r;
          const py = Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();

        // Tâm sáng trắng nhẹ tạo độ lấp lánh
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(1.1, p.size * 0.2), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    function animateSparkles() {
      if (ctx) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        for (let i = particles.length - 1; i >= 0; i -= 1) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.965;
          p.rot += p.vRot;
          p.alpha -= p.decay;
          p.size *= 0.99;

          if (p.alpha <= 0.02) {
            particles.splice(i, 1);
          } else {
            drawSparkleParticle(p);
          }
        }
      }

      if (particles.length > 0) {
        cursorRaf = window.requestAnimationFrame(animateSparkles);
      } else {
        cursorRaf = 0;
      }
    }

    function scheduleSparkleFrame() {
      if (!cursorRaf) {
        cursorRaf = window.requestAnimationFrame(animateSparkles);
      }
    }

    window.addEventListener(
      'mousemove',
      function (event) {
        const moveDist = Math.hypot(event.clientX - lastSparkleX, event.clientY - lastSparkleY);
        if (moveDist >= 14) {
          spawnSparkle(event.clientX, event.clientY, false);
          if (moveDist >= 34) {
            spawnSparkle(event.clientX, event.clientY, false);
          }
          lastSparkleX = event.clientX;
          lastSparkleY = event.clientY;
          scheduleSparkleFrame();
        }
      },
      { passive: true }
    );

    window.addEventListener(
      'mousedown',
      function (event) {
        for (let i = 0; i < 9; i += 1) {
          spawnSparkle(event.clientX, event.clientY, true);
        }
        scheduleSparkleFrame();
      },
      { passive: true }
    );
  }

  /* -----------------------------------------------------------------------
     4. HỆ THỐNG 4 MÀN HÌNH (VIEWS), MENU DI ĐỘNG & HIỆU ỨNG MỞ PHONG BÌ 3D
     ----------------------------------------------------------------------- */
  function clearTimerList(list) {
    while (list.length > 0) {
      window.clearTimeout(list.pop());
    }
  }

  function scheduleEnvelopeTimer(fn, delay) {
    const id = window.setTimeout(fn, delay);
    envelopeTimers.push(id);
    return id;
  }

  function scheduleViewTimer(fn, delay) {
    const id = window.setTimeout(fn, delay);
    viewTimers.push(id);
    return id;
  }

  function setMobileMenu(isOpen) {
    if (!navToggle || !mainNav) return;
    navToggle.setAttribute('aria-expanded', String(isOpen));
    mainNav.classList.toggle('open', isOpen);
  }

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      setMobileMenu(!isOpen);
    });

    document.addEventListener('click', function (event) {
      if (
        mainNav.classList.contains('open') &&
        !mainNav.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        setMobileMenu(false);
      }
    });
  }

  function setActiveNav(viewName) {
    navLinks.forEach(function (link) {
      const isMatch = link.getAttribute('data-view-target') === viewName;
      link.classList.toggle('active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function animateViewEntranceItems(viewEl) {
    if (!viewEl) return;
    const viewReveals = Array.from(viewEl.querySelectorAll('.reveal-item'));
    const viewHighlights = Array.from(viewEl.querySelectorAll('.hl'));
    const viewSeal = viewEl.querySelector('#polaroidWaxSeal');
    const viewRadar = viewEl.querySelector('#competencyRadarCard');

    if (prefersReducedMotion) {
      viewReveals.forEach(function (el) {
        el.classList.add('is-revealed', 'reveal-done');
      });
      viewHighlights.forEach(function (mark) {
        mark.classList.add('is-highlighted');
      });
      if (viewSeal) {
        viewSeal.classList.add('is-stamped', 'stamp-done');
      }
      if (viewRadar) {
        viewRadar.classList.add('is-bloomed');
      }
      return;
    }

    // Đặt lại rồi cho các khối trượt êm nối tiếp (staggered fade-up) khi mở trang mới
    viewReveals.forEach(function (el) {
      el.classList.remove('is-revealed', 'reveal-done');
      el.style.removeProperty('--reveal-delay');
    });
    viewHighlights.forEach(function (mark) {
      mark.classList.remove('is-highlighted');
      mark.style.removeProperty('--hl-delay');
    });
    if (viewSeal) {
      viewSeal.classList.remove('is-stamped', 'stamp-done');
    }
    if (viewRadar) {
      viewRadar.classList.remove('is-bloomed');
    }

    window.requestAnimationFrame(function () {
      viewReveals.forEach(function (el, idx) {
        const delay = Math.min(idx * 75, 420);
        el.style.setProperty('--reveal-delay', delay + 'ms');
        el.classList.add('is-revealed');
        scheduleViewTimer(function () {
          el.classList.add('reveal-done');
          el.style.removeProperty('--reveal-delay');
        }, delay + 660);
      });

      viewHighlights.forEach(function (mark, idx) {
        mark.style.setProperty('--hl-delay', Math.min(220 + idx * 160, 760) + 'ms');
        mark.classList.add('is-highlighted');
      });

      if (viewSeal) {
        scheduleViewTimer(function () {
          viewSeal.classList.add('is-stamped');
          scheduleViewTimer(function () {
            viewSeal.classList.add('stamp-done');
          }, 760);
        }, 240);
      }

      if (viewRadar) {
        scheduleViewTimer(function () {
          viewRadar.classList.add('is-bloomed');
        }, 280);
      }
    });
  }

  const SHEET_ZOOM_META = {
    'gioi-thieu': {
      theme: 'honey',
      badge: '01 · GIỚI THIỆU',
      title: 'HỒ SƠ SINH VIÊN',
      sub: 'NGUYỄN THỊ CHÚC · MSV 25031436 · K70 QLTT.B'
    },
    'du-an': {
      theme: 'lavender',
      badge: '02 · DỰ ÁN',
      title: '06 BÀI TẬP THỰC HÀNH',
      sub: 'TÀI LIỆU PDF TRỰC TIẾP · VNU-USSH'
    },
    'tong-ket': {
      theme: 'pink',
      badge: '03 · TỔNG KẾT',
      title: 'TỔNG KẾT HỌC PHẦN',
      sub: 'TRẢI NGHIỆM · KỸ NĂNG · ĐỊNH HƯỚNG'
    }
  };

  function spawnWaxSealBurst() {
    if (!sealBurstLayer || prefersReducedMotion) return;
    sealBurstLayer.innerHTML = '';
    const colors = ['#FFD273', '#FEE686', '#F67BB5', '#FEC5E6', '#BFAEE3', '#9A82E5', '#FFFFFF'];
    const total = 24;

    for (let i = 0; i < total; i += 1) {
      const spark = document.createElement('span');
      spark.className = 'seal-spark';
      const angle = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.28;
      const dist = 54 + Math.random() * 88;
      const sx = Math.cos(angle) * dist;
      const sy = Math.sin(angle) * dist - 14;
      const size = i % 3 === 0 ? 15 + Math.random() * 5 : 9 + Math.random() * 6;
      const color = colors[i % colors.length];
      const dur = (0.58 + Math.random() * 0.32).toFixed(2) + 's';
      const rot = Math.round((Math.random() - 0.5) * 280) + 'deg';

      spark.style.setProperty('--sx', sx.toFixed(1) + 'px');
      spark.style.setProperty('--sy', sy.toFixed(1) + 'px');
      spark.style.setProperty('--sz', size.toFixed(1) + 'px');
      spark.style.setProperty('--dur', dur);
      spark.style.setProperty('--sr', rot);

      if (i % 4 === 0) {
        spark.innerHTML =
          '<svg viewBox="0 0 16 16" width="100%" height="100%" fill="none"><circle cx="8" cy="8" r="5.5" fill="' +
          color +
          '" /></svg>';
      } else {
        spark.innerHTML =
          '<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none"><path d="M12 1 C13.2 8.2 15.8 10.8 23 12 C15.8 13.2 13.2 15.8 12 23 C10.8 15.8 8.2 13.2 1 12 C8.2 10.8 10.8 8.2 12 1 Z" fill="' +
          color +
          '" stroke="rgba(37,32,56,0.18)" stroke-width="0.9" /></svg>';
      }

      sealBurstLayer.appendChild(spark);
    }

    scheduleEnvelopeTimer(function () {
      if (sealBurstLayer) sealBurstLayer.innerHTML = '';
    }, 950);
  }

  function resetEnvelopeToClosed() {
    clearTimerList(envelopeTimers);
    if (!envelopeTheater) return;

    envelopeTheater.setAttribute('data-state', 'closed');
    envelopeTheater.classList.remove(
      'is-anticipation',
      'is-seal-popped',
      'is-flap-open',
      'is-flap-behind',
      'is-sheets-fanned'
    );

    if (sealBurstLayer) {
      sealBurstLayer.innerHTML = '';
    }

    fanSheets.forEach(function (sheet) {
      sheet.classList.remove('is-dimmed', 'is-zoom-hidden');
      sheet.setAttribute('tabindex', '-1');
      sheet.style.removeProperty('--origin-x');
      sheet.style.removeProperty('--origin-y');
    });

    if (letterFan) {
      letterFan.setAttribute('aria-hidden', 'true');
    }
    if (envelopeVessel) {
      envelopeVessel.setAttribute('tabindex', '0');
    }
    syncCatSpeechIfOpen();
  }

  function computeSheetOriginsFromEnvelope() {
    if (!envelopeVessel || fanSheets.length === 0) return;
    const envRect = envelopeVessel.getBoundingClientRect();
    const envMouthX = envRect.left + envRect.width / 2;
    const envMouthY = envRect.top + envRect.height * 0.42;

    fanSheets.forEach(function (sheet) {
      const prevTransition = sheet.style.transition;
      const prevTransform = sheet.style.transform;
      sheet.style.transition = 'none';
      sheet.style.transform = 'translate3d(0, 0, 0) scale(1) rotate(0deg)';
      const rect = sheet.getBoundingClientRect();
      const dx = envMouthX - (rect.left + rect.width / 2);
      const dy = envMouthY - (rect.top + rect.height / 2);
      sheet.style.setProperty('--origin-x', dx.toFixed(1) + 'px');
      sheet.style.setProperty('--origin-y', dy.toFixed(1) + 'px');
      sheet.style.transform = prevTransform;
      void sheet.offsetWidth;
      sheet.style.transition = prevTransition;
    });
  }

  function openEnvelopeSequence() {
    if (!envelopeTheater) return;
    const state = envelopeTheater.getAttribute('data-state');
    if (state !== 'closed') return;

    clearTimerList(envelopeTimers);

    if (envelopeVessel) envelopeVessel.setAttribute('tabindex', '-1');

    if (prefersReducedMotion) {
      envelopeTheater.setAttribute('data-state', 'opened');
      envelopeTheater.classList.add('is-seal-popped', 'is-flap-open', 'is-flap-behind', 'is-sheets-fanned');
      if (letterFan) letterFan.setAttribute('aria-hidden', 'false');
      fanSheets.forEach(function (sheet) {
        sheet.setAttribute('tabindex', '0');
      });
      syncCatSpeechIfOpen();
      return;
    }

    // Nhịp 1 (0s -> 0.25s): Phong bì nhún nhẹ tạo đà + dấu sáp bật tung chùm sao vàng – hồng – tím
    envelopeTheater.setAttribute('data-state', 'opening');
    envelopeTheater.classList.add('is-anticipation', 'is-seal-popped');
    spawnWaxSealBurst();
    triggerCatHop(true);
    syncCatSpeechIfOpen();

    // Đo tọa độ gốc tại miệng phong bì sau khi theater nhận chiều cao mở rộng trên mọi thiết bị
    computeSheetOriginsFromEnvelope();

    // Nhịp 2 (0.20s -> 0.75s): Nắp phong bì lật mở 3D ngược 180° lên trên để lộ mặt lót chấm bi/sọc
    scheduleEnvelopeTimer(function () {
      envelopeTheater.classList.remove('is-anticipation');
      envelopeTheater.classList.add('is-flap-open');
    }, 200);

    // Khi nắp vừa qua góc 90° (~0.46s): đưa nắp ra sau khe để 3 tờ giấy trồi ra phía trước
    scheduleEnvelopeTimer(function () {
      envelopeTheater.classList.add('is-flap-behind');
    }, 460);

    // Nhịp 3 (0.55s -> 1.30s): 3 tờ giấy trồi cao khỏi khe và bung xòe ra 3 hướng kiểu xòe thư đàn hồi
    scheduleEnvelopeTimer(function () {
      envelopeTheater.classList.add('is-sheets-fanned');
      if (letterFan) letterFan.setAttribute('aria-hidden', 'false');
    }, 550);

    // Ổn định hoàn toàn (~1.30s): mở khóa hover phát sáng & bấm chọn từng tờ giấy
    scheduleEnvelopeTimer(function () {
      envelopeTheater.setAttribute('data-state', 'opened');
      fanSheets.forEach(function (sheet) {
        sheet.setAttribute('tabindex', '0');
      });
      syncCatSpeechIfOpen();
    }, 1300);
  }

  function cleanupTransitionOverlays() {
    if (pageTurnOverlay) {
      pageTurnOverlay.classList.remove('is-running', 'dir-next', 'dir-prev');
    }
    if (sheetZoomOverlay) {
      sheetZoomOverlay.classList.remove('is-active', 'is-fading');
    }
    if (sheetZoomCard) {
      sheetZoomCard.classList.remove('is-expanding');
      sheetZoomCard.removeAttribute('style');
    }
    fanSheets.forEach(function (sheet) {
      sheet.classList.remove('is-dimmed', 'is-zoom-hidden');
    });
  }

  function showViewImmediate(targetViewName, animateSoftEnter) {
    const nextEl = viewsByName[targetViewName];
    if (!nextEl) return;

    pageViews.forEach(function (v) {
      v.classList.remove('is-active', 'is-entering-view');
    });

    if (targetViewName === 'hero') {
      resetEnvelopeToClosed();
    }

    nextEl.classList.add('is-active');
    if (animateSoftEnter && !prefersReducedMotion) {
      nextEl.classList.add('is-entering-view');
      scheduleViewTimer(function () {
        nextEl.classList.remove('is-entering-view');
      }, 480);
    }

    currentViewName = targetViewName;
    setActiveNav(targetViewName);
    if (catSpeechBubble && !catSpeechBubble.hidden) {
      catSpeechBubble.hidden = true;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
    redrawBackdropOnScroll();
    lastHopScrollY = 0;

    if (targetViewName !== 'hero') {
      animateViewEntranceItems(nextEl);
    }
  }

  /* Chuyển qua lại các Tab trên Navbar: Lật trang sổ tay 3D mượt mà (0.65s, perspective 1800px)
     - Đi tới tab tiếp theo: lật phải -> trái (transform-origin: left center, rotateY 0 -> -180deg)
     - Lùi về tab trước: lật trái -> phải (transform-origin: right center, rotateY 0 -> 180deg)
     - Đúng giữa nhịp lật (~90deg, ~325ms): đổi sang trang mới, cuộn đầu trang & lộ trang mới êm ái */
  function runPageTurnTransition(targetViewName) {
    if (!viewsByName[targetViewName]) return;
    clearTimerList(envelopeTimers);
    clearTimerList(viewTimers);
    cleanupTransitionOverlays();

    // Cập nhật đèn active trên Navbar ngay lập tức lúc click (0ms độ trễ)
    setActiveNav(targetViewName);

    const fromIdx = VIEW_ORDER.indexOf(currentViewName);
    const toIdx = VIEW_ORDER.indexOf(targetViewName);
    const dirClass = toIdx >= fromIdx ? 'dir-next' : 'dir-prev';

    if (prefersReducedMotion || !pageTurnOverlay) {
      showViewImmediate(targetViewName, false);
      isViewTransitioning = false;
      triggerCatHop(true);
      return;
    }

    isViewTransitioning = true;
    pageTurnOverlay.classList.remove('is-running', 'dir-next', 'dir-prev');
    void pageTurnOverlay.offsetWidth;
    pageTurnOverlay.classList.add('is-running', dirClass);
    triggerCatHop(true);

    // Đúng giữa nhịp lật (~90deg, 325ms): đổi sang trang đích & cuộn lên đầu trang
    scheduleViewTimer(function () {
      showViewImmediate(targetViewName, true);
    }, 325);

    // Kết thúc nhịp lật 3D (670ms): dọn sạch lớp phủ & mở khóa click
    scheduleViewTimer(function () {
      cleanupTransitionOverlays();
      isViewTransitioning = false;
    }, 670);
  }

  function switchView(targetViewName) {
    if (!viewsByName[targetViewName]) return;
    if (isViewTransitioning) return;

    setMobileMenu(false);
    closeModal();
    closeQrModal();

    if (targetViewName === currentViewName) {
      setActiveNav(targetViewName);
      if (targetViewName === 'hero' && envelopeTheater && envelopeTheater.getAttribute('data-state') !== 'closed') {
        resetEnvelopeToClosed();
      }
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      return;
    }

    runPageTurnTransition(targetViewName);
  }

  /* Chuyển từ Trang bìa -> Trang nội dung: Phóng to chính tờ giấy được bấm ra phủ kín màn hình */
  function openViewFromFanSheet(sheetEl) {
    if (!sheetEl || !envelopeTheater) return;
    if (isViewTransitioning) return;
    if (envelopeTheater.getAttribute('data-state') !== 'opened') return;

    const targetView = sheetEl.getAttribute('data-target-view');
    if (!targetView || !viewsByName[targetView]) return;

    clearTimerList(envelopeTimers);
    clearTimerList(viewTimers);
    cleanupTransitionOverlays();

    // Sáng ngay tab tương ứng trên thanh Navbar
    setActiveNav(targetView);

    if (prefersReducedMotion || !sheetZoomOverlay || !sheetZoomCard) {
      showViewImmediate(targetView, false);
      isViewTransitioning = false;
      triggerCatHop(true);
      return;
    }

    isViewTransitioning = true;
    const cardVisualEl = sheetEl.querySelector('.fan-profile-sheet, .mini-polaroid') || sheetEl;
    const rect = cardVisualEl.getBoundingClientRect();
    const meta = SHEET_ZOOM_META[targetView] || SHEET_ZOOM_META['gioi-thieu'];

    // Nạp thông tin đồng bộ màu & nhãn của đúng tờ giấy vừa bấm vào lớp phóng to
    sheetZoomCard.setAttribute('data-theme', meta.theme);
    if (sheetZoomBadge) sheetZoomBadge.textContent = meta.badge;
    if (sheetZoomTitle) sheetZoomTitle.textContent = meta.title;
    if (sheetZoomSub) sheetZoomSub.textContent = meta.sub;

    // Đặt lớp phóng to trùng khít tọa độ tờ giấy vừa bấm (hơi nghiêng nhẹ theo góc gốc nếu đang trên thiết bị chạm)
    let startTilt = 0;
    if (isTouchDevice) {
      if (sheetEl.classList.contains('fan-sheet-left')) startTilt = -4;
      if (sheetEl.classList.contains('fan-sheet-right')) startTilt = 4;
    }

    sheetZoomCard.classList.remove('is-expanding');
    sheetZoomCard.style.left = rect.left + 'px';
    sheetZoomCard.style.top = rect.top + 'px';
    sheetZoomCard.style.width = rect.width + 'px';
    sheetZoomCard.style.height = rect.height + 'px';
    sheetZoomCard.style.borderRadius = '14px';
    sheetZoomCard.style.padding = '14px';
    sheetZoomCard.style.transform = 'rotate(' + startTilt + 'deg)';

    // Nhịp 1: Mờ lùi 2 tờ giấy còn lại + phong bì phía sau, hiện tờ phóng to trùng vị trí tờ vừa bấm
    envelopeTheater.setAttribute('data-state', 'expanding');
    fanSheets.forEach(function (other) {
      if (other === sheetEl) {
        other.classList.add('is-zoom-hidden');
      } else {
        other.classList.add('is-dimmed');
      }
    });

    sheetZoomOverlay.classList.remove('is-fading');
    sheetZoomOverlay.classList.add('is-active');
    triggerCatHop(true);

    // Nhịp 2 (0s -> 0.45s): Tờ giấy xoay thẳng góc (0deg), trượt về giữa & phóng to phủ kín toàn viewport
    void sheetZoomCard.offsetWidth;
    window.requestAnimationFrame(function () {
      sheetZoomCard.classList.add('is-expanding');
      sheetZoomCard.style.left = '0px';
      sheetZoomCard.style.top = '0px';
      sheetZoomCard.style.width = '100%';
      sheetZoomCard.style.height = '100%';
      sheetZoomCard.style.borderRadius = '0px';
      sheetZoomCard.style.padding = '0px';
      sheetZoomCard.style.transform = 'rotate(0deg)';
    });

    // Nhịp 3 (~460ms): Đổi sang trang đích, cuộn lên đầu trang, sau đó làm mờ tan lớp giấy phóng to (~260ms)
    scheduleViewTimer(function () {
      showViewImmediate(targetView, false);
      sheetZoomOverlay.classList.add('is-fading');
    }, 460);

    // Kết thúc (~740ms): Dọn sạch lớp overlay & mở khóa tương tác
    scheduleViewTimer(function () {
      cleanupTransitionOverlays();
      isViewTransitioning = false;
    }, 740);
  }

  // Gắn sự kiện mở phong bì trực tiếp trên bức thư
  if (envelopeVessel) {
    envelopeVessel.addEventListener('click', function () {
      openEnvelopeSequence();
    });
    envelopeVessel.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openEnvelopeSequence();
      }
    });
  }

  // Gắn sự kiện bấm từng tờ giấy trong 3 tờ bay ra
  fanSheets.forEach(function (sheet) {
    sheet.addEventListener('click', function (event) {
      event.preventDefault();
      event.stopPropagation();
      openViewFromFanSheet(sheet);
    });
    sheet.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openViewFromFanSheet(sheet);
      }
    });
  });

  // Gắn sự kiện chuyển trang cho Navbar, Avatar thương hiệu và nút "Về bức thư"
  viewTargets.forEach(function (el) {
    el.addEventListener('click', function (event) {
      const targetView = el.getAttribute('data-view-target');
      if (!targetView || !viewsByName[targetView]) return;
      event.preventDefault();
      switchView(targetView);
    });
  });

  Array.from(document.querySelectorAll('.js-scroll-top')).forEach(function (anchor) {
    anchor.addEventListener('click', function (event) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      triggerCatHop(true);
    });
  });

  function handleScroll() {
    if (header) {
      header.classList.toggle('scrolled', window.scrollY > 12);
    }

    redrawBackdropOnScroll();

    const now = Date.now();
    if (Math.abs(window.scrollY - lastHopScrollY) >= 95 && now - lastHopTime >= 620) {
      lastHopScrollY = window.scrollY;
      lastHopTime = now;
      triggerCatHop(false);
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // Khởi tạo trạng thái ban đầu: luôn mở ở Trang chủ phong bì đóng kín + màn chào mở đầu ~0.85s (chỉ 1 lần)
  setActiveNav('hero');

  if (!prefersReducedMotion && viewsByName.hero) {
    viewsByName.hero.classList.add('intro-animate');
    window.setTimeout(function () {
      viewsByName.hero.classList.remove('intro-animate');
    }, 950);
  }

  /* -----------------------------------------------------------------------
     6. HIỆU ỨNG HOVER 3D TILT + SPOTLIGHT PASTEL CHO TOÀN BỘ Ô/THẺ
     ----------------------------------------------------------------------- */
  if (!prefersReducedMotion && !isTouchDevice && interactiveCards.length > 0) {
    interactiveCards.forEach(function (card) {
      const maxTilt = card.classList.contains('skill-pill') ? 6 : 4.5;

      card.addEventListener('mouseenter', function () {
        card.classList.add('is-tilting');
      });

      card.addEventListener(
        'mousemove',
        function (event) {
          const rect = card.getBoundingClientRect();
          if (!rect.width || !rect.height) return;

          const x = event.clientX - rect.left;
          const y = event.clientY - rect.top;
          const nx = Math.min(1, Math.max(0, x / rect.width));
          const ny = Math.min(1, Math.max(0, y / rect.height));

          card.style.setProperty('--mx', x.toFixed(1) + 'px');
          card.style.setProperty('--my', y.toFixed(1) + 'px');
          card.style.setProperty('--tilt-x', ((0.5 - ny) * maxTilt).toFixed(2) + 'deg');
          card.style.setProperty('--tilt-y', ((nx - 0.5) * maxTilt).toFixed(2) + 'deg');
        },
        { passive: true }
      );

      card.addEventListener('mouseleave', function () {
        card.classList.remove('is-tilting');
        card.style.setProperty('--tilt-x', '0deg');
        card.style.setProperty('--tilt-y', '0deg');
      });
    });
  }

  /* -----------------------------------------------------------------------
     7. SCROLL REVEAL NỐI TIẾP (STAGGERED) CHO TOÀN BỘ THẺ
     ----------------------------------------------------------------------- */
  function revealAllImmediately() {
    revealItems.forEach(function (item) {
      item.style.removeProperty('--reveal-delay');
      item.classList.add('is-revealed', 'reveal-done');
    });
    highlightMarks.forEach(function (mark) {
      mark.style.removeProperty('--hl-delay');
      mark.classList.add('is-highlighted');
    });
    if (polaroidWaxSeal) {
      polaroidWaxSeal.classList.add('is-stamped', 'stamp-done');
    }
    if (radarCard) {
      radarCard.classList.add('is-bloomed');
    }
  }

  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-reveal-ready');

    if (revealItems.length > 0) {
      const revealObserver = new IntersectionObserver(
        function (entries) {
          const visibleBatch = entries
            .filter(function (entry) {
              return entry.isIntersecting && !entry.target.classList.contains('is-revealed');
            })
            .sort(function (a, b) {
              return revealItems.indexOf(a.target) - revealItems.indexOf(b.target);
            });

          visibleBatch.forEach(function (entry, batchIdx) {
            const el = entry.target;
            const delay = Math.min(batchIdx * 75, 420);
            el.style.setProperty('--reveal-delay', delay + 'ms');
            el.classList.add('is-revealed');

            scheduleViewTimer(function () {
              el.classList.add('reveal-done');
              el.style.removeProperty('--reveal-delay');
            }, delay + 660);
          });
        },
        {
          threshold: 0.06,
          rootMargin: '0px 0px -18px 0px'
        }
      );

      revealItems.forEach(function (item) {
        revealObserver.observe(item);
      });
    }

    // Bút nhớ dòng (Highlighter) tự tô mượt từ trái sang phải khi cuộn tới trong trang đang mở
    if (highlightMarks.length > 0) {
      const hlObserver = new IntersectionObserver(
        function (entries) {
          const batch = entries
            .filter(function (entry) {
              return entry.isIntersecting && !entry.target.classList.contains('is-highlighted');
            })
            .sort(function (a, b) {
              return highlightMarks.indexOf(a.target) - highlightMarks.indexOf(b.target);
            });

          batch.forEach(function (entry, idx) {
            const mark = entry.target;
            mark.style.setProperty('--hl-delay', Math.min(idx * 160, 520) + 'ms');
            mark.classList.add('is-highlighted');
          });
        },
        {
          threshold: 0.15,
          rootMargin: '0px 0px -20px 0px'
        }
      );

      highlightMarks.forEach(function (mark) {
        hlObserver.observe(mark);
      });
    }

    // Hiệu ứng con dấu sáp rơi xuống "đóng cộp" đàn hồi khi nhìn thấy ảnh Polaroid
    if (polaroidWaxSeal) {
      const stampObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting && !polaroidWaxSeal.classList.contains('is-stamped')) {
              scheduleViewTimer(function () {
                polaroidWaxSeal.classList.add('is-stamped');
                scheduleViewTimer(function () {
                  polaroidWaxSeal.classList.add('stamp-done');
                }, 760);
              }, 200);
            }
          });
        },
        {
          threshold: 0.25
        }
      );

      stampObserver.observe(polaroidWaxSeal);
    }

    // Biểu đồ Radar tự bung nở mượt từ tâm ra khi cuộn tới
    if (radarCard) {
      const radarObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              radarCard.classList.add('is-bloomed');
            }
          });
        },
        { threshold: 0.2 }
      );
      radarObserver.observe(radarCard);
    }
  }

  /* -----------------------------------------------------------------------
     8. CỬA SỔ CHI TIẾT (MODAL) CHO 6 BÀI TẬP & TRÌNH XEM PDF.JS ĐA THIẾT BỊ
     ----------------------------------------------------------------------- */
  const PDFJS_WORKER_SRC = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  if (window.pdfjsLib && window.pdfjsLib.GlobalWorkerOptions) {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_SRC;
  }

  let activePdfSession = null;
  let pdfResizeTimer = null;

  function destroyActivePdfSession() {
    if (activePdfSession) {
      activePdfSession.cancelled = true;
      if (activePdfSession.loadingTask && typeof activePdfSession.loadingTask.destroy === 'function') {
        try {
          activePdfSession.loadingTask.destroy();
        } catch (err) {
          // Bỏ qua lỗi dọn dẹp task cũ
        }
      }
      if (activePdfSession.pdfDoc && typeof activePdfSession.pdfDoc.destroy === 'function') {
        try {
          activePdfSession.pdfDoc.destroy();
        } catch (err) {
          // Bỏ qua lỗi dọn dẹp tài liệu cũ
        }
      }
      activePdfSession = null;
    }

    if (modalBody) {
      Array.from(modalBody.querySelectorAll('iframe')).forEach(function (frame) {
        frame.removeAttribute('src');
      });
    }
  }

  function activateFallbackIframe(previewBox, reasonText) {
    const stage = previewBox.querySelector('.pdf-canvas-stage');
    const frame = previewBox.querySelector('iframe[data-pdf-src]');
    const zoomBtns = Array.from(previewBox.querySelectorAll('[data-pdf-zoom]'));
    zoomBtns.forEach(function (btn) {
      btn.hidden = true;
    });

    if (stage) stage.hidden = true;
    if (frame) {
      frame.hidden = false;
      const pdfUrl = frame.getAttribute('data-pdf-src');
      if (pdfUrl && !frame.getAttribute('src')) {
        frame.src = pdfUrl + '#view=FitH';
      }
    }

    const countEl = previewBox.querySelector('.pdf-page-count');
    if (countEl && reasonText) {
      countEl.textContent = reasonText;
    }
  }

  function updatePdfZoomButtons(session) {
    if (!session || !session.previewBox) return;
    const fitBtn = session.previewBox.querySelector('[data-pdf-zoom="fit"]');
    const outBtn = session.previewBox.querySelector('[data-pdf-zoom="out"]');
    const inBtn = session.previewBox.querySelector('[data-pdf-zoom="in"]');

    if (fitBtn) {
      fitBtn.textContent =
        Math.abs(session.zoomFactor - 1) < 0.01
          ? 'Vừa khung'
          : Math.round(session.zoomFactor * 100) + '%';
    }
    if (outBtn) outBtn.disabled = session.zoomFactor <= 0.65;
    if (inBtn) inBtn.disabled = session.zoomFactor >= 2.15;
  }

  function renderPdfPages(session) {
    if (!session || session.cancelled || !session.pdfDoc) return;

    const renderId = ++session.renderId;
    const pagesContainer = session.pagesContainer;
    const statusEl = session.statusEl;
    const stage = session.stage;
    const totalPages = session.pdfDoc.numPages;

    pagesContainer.innerHTML = '';
    updatePdfZoomButtons(session);

    const stageStyle = window.getComputedStyle(stage);
    const padX =
      (parseFloat(stageStyle.paddingLeft) || 12) + (parseFloat(stageStyle.paddingRight) || 12);
    const availableWidth = Math.max(240, stage.clientWidth - padX - 4);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const isZoomed = session.zoomFactor > 1.01;

    if (statusEl) {
      statusEl.hidden = false;
      statusEl.innerHTML =
        '<span class="pdf-spinner" aria-hidden="true"></span><span>Đang hiển thị trang 1 / ' +
        totalPages +
        '...</span>';
    }

    let chain = Promise.resolve();

    for (let pageNum = 1; pageNum <= totalPages; pageNum += 1) {
      (function (num) {
        chain = chain.then(function () {
          if (session.cancelled || session.renderId !== renderId) return;

          return session.pdfDoc.getPage(num).then(function (page) {
            if (session.cancelled || session.renderId !== renderId) return;

            const unscaledViewport = page.getViewport({ scale: 1 });
            const fitScale = availableWidth / unscaledViewport.width;
            const cssScale = Math.max(0.35, fitScale * session.zoomFactor);
            const cssViewport = page.getViewport({ scale: cssScale });
            const renderViewport = page.getViewport({ scale: cssScale * dpr });

            const pageWrap = document.createElement('div');
            pageWrap.className = 'pdf-page-wrap' + (isZoomed ? ' is-zoomed' : '');
            pageWrap.style.width = Math.round(cssViewport.width) + 'px';

            const canvas = document.createElement('canvas');
            canvas.className = 'pdf-page-canvas';
            canvas.width = Math.max(1, Math.floor(renderViewport.width));
            canvas.height = Math.max(1, Math.floor(renderViewport.height));
            canvas.style.width = Math.round(cssViewport.width) + 'px';
            canvas.style.height = Math.round(cssViewport.height) + 'px';

            const pageLabel = document.createElement('span');
            pageLabel.className = 'pdf-page-label';
            pageLabel.textContent = 'Trang ' + num + ' / ' + totalPages;

            pageWrap.appendChild(canvas);
            pageWrap.appendChild(pageLabel);
            pagesContainer.appendChild(pageWrap);

            const ctx2d = canvas.getContext('2d', { alpha: false });
            if (!ctx2d) return;

            ctx2d.fillStyle = '#FFFFFF';
            ctx2d.fillRect(0, 0, canvas.width, canvas.height);

            const renderTask = page.render({
              canvasContext: ctx2d,
              viewport: renderViewport
            });

            return renderTask.promise.then(function () {
              if (session.cancelled || session.renderId !== renderId) return;
              if (statusEl) {
                if (num < totalPages) {
                  statusEl.innerHTML =
                    '<span class="pdf-spinner" aria-hidden="true"></span><span>Đã hiển thị ' +
                    num +
                    ' / ' +
                    totalPages +
                    ' trang...</span>';
                } else {
                  statusEl.hidden = true;
                }
              }
            });
          });
        });
      })(pageNum);
    }

    chain.catch(function () {
      if (!session.cancelled && session.renderId === renderId) {
        activateFallbackIframe(session.previewBox, 'Chế độ trình xem dự phòng');
      }
    });
  }

  function mountPdfViewer(previewBox) {
    if (!previewBox) return;
    const frame = previewBox.querySelector('iframe[data-pdf-src]');
    const pdfUrl = frame ? frame.getAttribute('data-pdf-src') : '';
    if (!pdfUrl) return;

    const existingTitle = previewBox.querySelector('.inline-preview-title');
    const titleText = existingTitle ? existingTitle.textContent.trim() : 'Trình xem trực tiếp';

    // Nâng cấp thanh công cụ + vùng canvas của PDF.js (vẫn giữ nguyên iframe làm fallback)
    const bar = previewBox.querySelector('.inline-preview-bar');
    if (bar) {
      bar.innerHTML =
        '<div class="pdf-toolbar-left">' +
          '<span class="inline-preview-title">' + titleText + '</span>' +
          '<span class="pdf-page-count">Đang tải...</span>' +
        '</div>' +
        '<div class="pdf-toolbar-controls">' +
          '<button type="button" class="pdf-tool-btn" data-pdf-zoom="out" aria-label="Thu nhỏ trang PDF" title="Thu nhỏ">&minus;</button>' +
          '<button type="button" class="pdf-tool-btn" data-pdf-zoom="fit" aria-label="Vừa chiều ngang khung xem" title="Vừa chiều ngang">Vừa khung</button>' +
          '<button type="button" class="pdf-tool-btn" data-pdf-zoom="in" aria-label="Phóng to trang PDF" title="Phóng to">+</button>' +
          '<button type="button" class="inline-preview-close" data-toggle-preview="true">Thu gọn</button>' +
        '</div>';
    }

    const stage = document.createElement('div');
    stage.className = 'pdf-canvas-stage';
    stage.innerHTML =
      '<div class="pdf-status-banner">' +
        '<span class="pdf-spinner" aria-hidden="true"></span>' +
        '<span>Đang tải tài liệu PDF...</span>' +
      '</div>' +
      '<div class="pdf-pages-container"></div>';

    if (frame) {
      frame.hidden = true;
      previewBox.insertBefore(stage, frame);
    } else {
      previewBox.appendChild(stage);
    }

    const countEl = previewBox.querySelector('.pdf-page-count');
    const statusEl = stage.querySelector('.pdf-status-banner');
    const pagesContainer = stage.querySelector('.pdf-pages-container');

    // Nếu PDF.js chưa nạp được (mất mạng hoặc mở trực tiếp file:// bị chặn CORS) -> dùng fallback iframe
    if (!window.pdfjsLib || typeof window.pdfjsLib.getDocument !== 'function') {
      activateFallbackIframe(previewBox, 'Trình xem dự phòng');
      return;
    }

    if (window.pdfjsLib.GlobalWorkerOptions && !window.pdfjsLib.GlobalWorkerOptions.workerSrc) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_SRC;
    }

    const session = {
      previewBox: previewBox,
      stage: stage,
      statusEl: statusEl,
      pagesContainer: pagesContainer,
      countEl: countEl,
      pdfUrl: pdfUrl,
      zoomFactor: 1.0,
      renderId: 0,
      cancelled: false,
      loadingTask: null,
      pdfDoc: null
    };
    activePdfSession = session;

    try {
      const loadingTask = window.pdfjsLib.getDocument({
        url: pdfUrl,
        cMapUrl: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/cmaps/',
        cMapPacked: true
      });
      session.loadingTask = loadingTask;

      loadingTask.onProgress = function (progressData) {
        if (session.cancelled || !statusEl) return;
        if (progressData && progressData.total > 0) {
          const pct = Math.min(100, Math.round((progressData.loaded / progressData.total) * 100));
          statusEl.innerHTML =
            '<span class="pdf-spinner" aria-hidden="true"></span><span>Đang tải tài liệu PDF... ' +
            pct +
            '%</span>';
        }
      };

      loadingTask.promise
        .then(function (pdfDoc) {
          if (session.cancelled) {
            if (typeof pdfDoc.destroy === 'function') pdfDoc.destroy();
            return;
          }
          session.pdfDoc = pdfDoc;
          if (countEl) {
            countEl.textContent = pdfDoc.numPages + ' trang';
          }
          renderPdfPages(session);
        })
        .catch(function () {
          if (!session.cancelled) {
            activateFallbackIframe(previewBox, 'Trình xem dự phòng');
          }
        });
    } catch (err) {
      activateFallbackIframe(previewBox, 'Trình xem dự phòng');
    }
  }

  let modalSlideTimer = null;

  function populateProjectModalContent(index) {
    const card = projectCards[index];
    if (!card || !modal) return;

    destroyActivePdfSession();

    const codeEl = card.querySelector('.project-code');
    const tagEl = card.querySelector('.project-section-tag');
    const titleEl = card.querySelector('.project-title');
    const detailsEl = card.querySelector('.project-details');
    if (!detailsEl) return;

    activeProjectIndex = index;
    const badgeText =
      (codeEl ? codeEl.textContent.trim() : 'BÀI ' + (index + 1)) +
      (tagEl ? ' · ' + tagEl.textContent.trim() : '');

    modalBadge.textContent = badgeText;
    modalTitle.textContent = titleEl ? titleEl.textContent.trim() : '';
    modalBody.innerHTML = detailsEl.innerHTML;
    modalBody.scrollTop = 0;

    modalProgress.textContent = 'BÀI ' + (index + 1) + ' / ' + projectCards.length;
    modalPrev.disabled = index === 0;
    modalNext.disabled = index === projectCards.length - 1;

    // Nạp trình xem PDF.js sau khi modal hiện ra để đo chính xác chiều rộng khung xem trên mọi thiết bị
    const previewBox = modalBody.querySelector('.inline-pdf-preview');
    if (previewBox) {
      window.requestAnimationFrame(function () {
        mountPdfViewer(previewBox);
      });
    }
  }

  function clearModalSlideClasses() {
    window.clearTimeout(modalSlideTimer);
    if (modalBody) {
      modalBody.classList.remove('slide-out-left', 'slide-out-right', 'slide-in-right', 'slide-in-left');
    }
    const headerInfo = modal ? modal.querySelector('.modal-header > div') : null;
    if (headerInfo) headerInfo.classList.remove('is-switching');
  }

  function renderProjectModal(index, slideDir) {
    const card = projectCards[index];
    if (!card || !modal) return;

    clearModalSlideClasses();

    if (!slideDir || prefersReducedMotion || !modalBody) {
      populateProjectModalContent(index);
      return;
    }

    const headerInfo = modal.querySelector('.modal-header > div');
    if (headerInfo) {
      headerInfo.classList.add('modal-header-info', 'is-switching');
    }

    const outClass = slideDir === 'next' ? 'slide-out-left' : 'slide-out-right';
    const inClass = slideDir === 'next' ? 'slide-in-right' : 'slide-in-left';

    modalBody.classList.add(outClass);

    modalSlideTimer = window.setTimeout(function () {
      modalBody.classList.remove(outClass);
      populateProjectModalContent(index);
      if (headerInfo) headerInfo.classList.remove('is-switching');

      void modalBody.offsetWidth;
      modalBody.classList.add(inClass);

      modalSlideTimer = window.setTimeout(function () {
        modalBody.classList.remove(inClass);
      }, 240);
    }, 130);
  }

  function openModal(index, triggerEl) {
    if (!modal) return;
    lastTriggerEl = triggerEl || document.activeElement;
    modal.hidden = false;
    document.body.classList.add('modal-open');
    renderProjectModal(index, null);

    if (modalClose) {
      modalClose.focus();
    }
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    clearModalSlideClasses();
    destroyActivePdfSession();
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    activeProjectIndex = -1;

    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  window.addEventListener(
    'resize',
    function () {
      if (!activePdfSession || !activePdfSession.pdfDoc || !modal || modal.hidden) return;
      window.clearTimeout(pdfResizeTimer);
      pdfResizeTimer = window.setTimeout(function () {
        if (
          activePdfSession &&
          !activePdfSession.cancelled &&
          activePdfSession.pdfDoc &&
          !activePdfSession.previewBox.classList.contains('is-collapsed')
        ) {
          renderPdfPages(activePdfSession);
        }
      }, 220);
    },
    { passive: true }
  );

  if (modalBody) {
    modalBody.addEventListener('click', function (event) {
      // Nút điều chỉnh Zoom PDF.js (− / Vừa khung / +)
      const zoomBtn = event.target.closest('[data-pdf-zoom]');
      if (zoomBtn && activePdfSession && activePdfSession.pdfDoc) {
        const mode = zoomBtn.getAttribute('data-pdf-zoom');
        if (mode === 'in') {
          activePdfSession.zoomFactor = Math.min(2.2, +(activePdfSession.zoomFactor + 0.25).toFixed(2));
        } else if (mode === 'out') {
          activePdfSession.zoomFactor = Math.max(0.6, +(activePdfSession.zoomFactor - 0.25).toFixed(2));
        } else if (mode === 'fit') {
          activePdfSession.zoomFactor = 1.0;
        }
        renderPdfPages(activePdfSession);
        return;
      }

      // Nút "Xem trực tiếp" nổi bật: mở rộng khung PDF (nếu đang thu gọn), đảm bảo nạp & cuộn mượt tới khung xem
      const focusBtn = event.target.closest('[data-focus-preview]');
      if (focusBtn) {
        const listEl = focusBtn.closest('.assignment-file-list');
        const previewBox = listEl ? listEl.querySelector('.inline-pdf-preview') : null;
        if (!previewBox) return;

        const wasCollapsed = previewBox.classList.contains('is-collapsed');
        previewBox.classList.remove('is-collapsed');
        const toggleBtn = previewBox.querySelector('[data-toggle-preview]');
        if (toggleBtn) toggleBtn.textContent = 'Thu gọn';

        if (!activePdfSession) {
          mountPdfViewer(previewBox);
        } else if (wasCollapsed && activePdfSession.pdfDoc && activePdfSession.pagesContainer.children.length === 0) {
          renderPdfPages(activePdfSession);
        }

        previewBox.classList.add('is-focused');
        previewBox.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start'
        });

        window.setTimeout(function () {
          previewBox.classList.remove('is-focused');
        }, 1200);
        return;
      }

      const toggleBtn = event.target.closest('[data-toggle-preview]');
      if (!toggleBtn) return;

      const previewBox = toggleBtn.closest('.inline-pdf-preview');
      if (!previewBox) return;

      const isCollapsed = previewBox.classList.toggle('is-collapsed');
      toggleBtn.textContent = isCollapsed ? 'Hiện trình xem PDF' : 'Thu gọn';
    });
  }

  projectCards.forEach(function (card, index) {
    const openBtn = card.querySelector('[data-open-modal]');

    card.addEventListener('click', function (event) {
      if (event.target.closest('a')) return;
      openModal(index, openBtn || card);
    });
  });

  if (modalClose) {
    modalClose.addEventListener('click', closeModal);
  }

  if (modalPrev) {
    modalPrev.addEventListener('click', function () {
      if (activeProjectIndex > 0) {
        renderProjectModal(activeProjectIndex - 1, 'prev');
      }
    });
  }

  if (modalNext) {
    modalNext.addEventListener('click', function () {
      if (activeProjectIndex < projectCards.length - 1) {
        renderProjectModal(activeProjectIndex + 1, 'next');
      }
    });
  }

  if (modal) {
    modal.addEventListener('click', function (event) {
      if (event.target === modal) {
        closeModal();
      }
    });
  }

  document.addEventListener('keydown', function (event) {
    if (!modal || modal.hidden) return;

    if (event.key === 'Escape') {
      closeModal();
    } else if (event.key === 'ArrowLeft' && activeProjectIndex > 0) {
      renderProjectModal(activeProjectIndex - 1, 'prev');
    } else if (event.key === 'ArrowRight' && activeProjectIndex < projectCards.length - 1) {
      renderProjectModal(activeProjectIndex + 1, 'next');
    }
  });

  /* -----------------------------------------------------------------------
     8C. LẬT MẶT SAU ẢNH ĐẠI DIỆN POLAROID (3D FLIP 180°)
     ----------------------------------------------------------------------- */
  if (avatarPolaroid) {
    function togglePolaroidFlip() {
      const flipped = avatarPolaroid.classList.toggle('is-flipped');
      avatarPolaroid.setAttribute('aria-pressed', String(flipped));
      syncCatSpeechIfOpen();
      triggerCatHop(true);
    }

    avatarPolaroid.addEventListener('click', function () {
      togglePolaroidFlip();
    });

    avatarPolaroid.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        togglePolaroidFlip();
      }
    });
  }

  /* -----------------------------------------------------------------------
     8D. CHẾ ĐỘ "SỔ TAY BAN ĐÊM" (VÒNG TRÒN LAN TỎA + SAO BĂNG MẢNH BAN ĐÊM)
     ----------------------------------------------------------------------- */
  const THEME_STORAGE_KEY = 'portfolio_theme_v1';
  let shootingStarTimer = null;
  let themeFallbackTimer = null;

  function clearShootingStars() {
    window.clearTimeout(shootingStarTimer);
    shootingStarTimer = null;
    if (shootingStarsLayer) {
      shootingStarsLayer.innerHTML = '';
    }
  }

  function spawnShootingStar() {
    if (
      !shootingStarsLayer ||
      prefersReducedMotion ||
      document.hidden ||
      document.documentElement.getAttribute('data-theme') !== 'night'
    ) {
      return;
    }

    const star = document.createElement('span');
    star.className = 'shooting-star';
    const startX = 24 + Math.random() * 68;
    const startY = 4 + Math.random() * 32;
    const len = Math.round(105 + Math.random() * 52);
    const angle = -(26 + Math.random() * 11).toFixed(1) + 'deg';
    const dur = (0.95 + Math.random() * 0.3).toFixed(2) + 's';
    const dist = -Math.round(320 + Math.random() * 180) + 'px';
    const useWarmTail = Math.random() > 0.45;

    star.style.left = startX.toFixed(1) + '%';
    star.style.top = startY.toFixed(1) + '%';
    star.style.setProperty('--ss-len', len + 'px');
    star.style.setProperty('--ss-angle', angle);
    star.style.setProperty('--ss-dur', dur);
    star.style.setProperty('--ss-dist', dist);
    star.style.setProperty(
      '--ss-tail',
      useWarmTail ? 'rgba(254, 230, 134, 0.76)' : 'rgba(254, 197, 230, 0.76)'
    );
    star.style.setProperty(
      '--ss-tail-end',
      useWarmTail ? 'rgba(191, 174, 227, 0.46)' : 'rgba(191, 174, 227, 0.5)'
    );

    shootingStarsLayer.appendChild(star);
    window.setTimeout(function () {
      if (star.parentNode) star.parentNode.removeChild(star);
    }, 1500);
  }

  function scheduleNextShootingStar(initialDelay) {
    window.clearTimeout(shootingStarTimer);
    if (
      prefersReducedMotion ||
      !shootingStarsLayer ||
      document.documentElement.getAttribute('data-theme') !== 'night'
    ) {
      return;
    }
    const waitMs =
      typeof initialDelay === 'number' ? initialDelay : Math.round(5000 + Math.random() * 2000);
    shootingStarTimer = window.setTimeout(function () {
      spawnShootingStar();
      scheduleNextShootingStar();
    }, waitMs);
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      window.clearTimeout(shootingStarTimer);
    } else if (document.documentElement.getAttribute('data-theme') === 'night') {
      scheduleNextShootingStar(2600);
    }
  });

  function applyTheme(themeName, persist) {
    const isNight = themeName === 'night';
    if (isNight) {
      document.documentElement.setAttribute('data-theme', 'night');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }

    if (themeToggleBtn) {
      themeToggleBtn.setAttribute('aria-pressed', String(isNight));
      themeToggleBtn.setAttribute(
        'aria-label',
        isNight ? 'Chuyển về chế độ Sổ tay ban ngày' : 'Bật chế độ Sổ tay ban đêm'
      );
      themeToggleBtn.setAttribute(
        'title',
        isNight ? 'Chuyển về chế độ Sổ tay ban ngày' : 'Chế độ Sổ tay ban đêm'
      );
    }

    if (persist) {
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, isNight ? 'night' : 'light');
      } catch (err) {
        // Bỏ qua nếu trình duyệt chặn localStorage
      }
    }

    redrawBackdropOnScroll();

    if (isNight) {
      scheduleNextShootingStar(1800);
    } else {
      clearShootingStars();
    }
  }

  function toggleThemeWithRipple() {
    const currentIsNight = document.documentElement.getAttribute('data-theme') === 'night';
    const nextTheme = currentIsNight ? 'light' : 'night';
    triggerCatHop(true);

    if (prefersReducedMotion || !themeToggleBtn) {
      applyTheme(nextTheme, true);
      return;
    }

    // Ưu tiên View Transitions API tạo hiệu ứng vòng tròn lan tỏa từ đúng nút Mặt trăng / Mặt trời (~0.55s)
    if (typeof document.startViewTransition === 'function') {
      const rect = themeToggleBtn.getBoundingClientRect();
      const originX = rect.left + rect.width / 2;
      const originY = rect.top + rect.height / 2;
      const maxRadius = Math.hypot(
        Math.max(originX, window.innerWidth - originX),
        Math.max(originY, window.innerHeight - originY)
      );

      try {
        const transition = document.startViewTransition(function () {
          applyTheme(nextTheme, true);
        });
        transition.ready
          .then(function () {
            document.documentElement.animate(
              {
                clipPath: [
                  'circle(0px at ' + originX.toFixed(1) + 'px ' + originY.toFixed(1) + 'px)',
                  'circle(' + Math.ceil(maxRadius) + 'px at ' + originX.toFixed(1) + 'px ' + originY.toFixed(1) + 'px)'
                ]
              },
              {
                duration: 550,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                pseudoElement: '::view-transition-new(root)'
              }
            );
          })
          .catch(function () {});
        return;
      } catch (err) {
        // Rơi về fallback mượt bằng CSS nếu trình duyệt từ chối startViewTransition
      }
    }

    // Fallback chuyển mượt bằng CSS
    document.documentElement.classList.add('theme-fallback-transition');
    applyTheme(nextTheme, true);
    window.clearTimeout(themeFallbackTimer);
    themeFallbackTimer = window.setTimeout(function () {
      document.documentElement.classList.remove('theme-fallback-transition');
    }, 580);
  }

  if (themeToggleBtn) {
    const initialTheme =
      document.documentElement.getAttribute('data-theme') === 'night' ? 'night' : 'light';
    applyTheme(initialTheme, false);

    themeToggleBtn.addEventListener('click', function () {
      toggleThemeWithRipple();
    });
  }

  /* -----------------------------------------------------------------------
     8F. HIỆU ỨNG NÚT BẤM "NAM CHÂM NHẸ" (3–4PX) & GỢN SÓNG PASTEL KHI CLICK
     ----------------------------------------------------------------------- */
  function spawnButtonRipple(btn, clientX, clientY) {
    if (!btn || prefersReducedMotion) return;
    const rect = btn.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const localX =
      typeof clientX === 'number' && clientX > 0 ? clientX - rect.left : rect.width / 2;
    const localY =
      typeof clientY === 'number' && clientY > 0 ? clientY - rect.top : rect.height / 2;
    const diameter = Math.max(rect.width, rect.height) * 2.2;

    const wave = document.createElement('span');
    wave.className = 'btn-ripple-wave';
    wave.style.width = diameter.toFixed(0) + 'px';
    wave.style.height = diameter.toFixed(0) + 'px';
    wave.style.left = localX.toFixed(1) + 'px';
    wave.style.top = localY.toFixed(1) + 'px';
    btn.appendChild(wave);

    window.setTimeout(function () {
      if (wave.parentNode) wave.parentNode.removeChild(wave);
    }, 600);
  }

  function initMagneticAndRippleButtons() {
    const rippleAndMagButtons = Array.from(
      document.querySelectorAll('.card-open-btn, .sheet-cta-pill, .js-print-btn, #theEndBtn')
    );
    const canMagnet =
      !prefersReducedMotion &&
      !isTouchDevice &&
      window.matchMedia &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    rippleAndMagButtons.forEach(function (btn) {
      btn.classList.add('is-ripple-host');

      btn.addEventListener('pointerdown', function (event) {
        spawnButtonRipple(btn, event.clientX, event.clientY);
      });

      if (canMagnet) {
        btn.classList.add('is-magnetic-btn');
        const maxShift = 3.5;

        btn.addEventListener(
          'mousemove',
          function (event) {
            const rect = btn.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
            const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
            const dx = Math.max(-maxShift, Math.min(maxShift, nx * maxShift));
            const dy = Math.max(-maxShift, Math.min(maxShift, ny * maxShift));
            btn.classList.add('is-magnetic-active');
            btn.style.setProperty('--mag-x', dx.toFixed(2) + 'px');
            btn.style.setProperty('--mag-y', dy.toFixed(2) + 'px');
          },
          { passive: true }
        );

        btn.addEventListener('mouseleave', function () {
          btn.classList.remove('is-magnetic-active');
          btn.style.setProperty('--mag-x', '0px');
          btn.style.setProperty('--mag-y', '0px');
        });
      }
    });

    // Áp dụng nam châm nhẹ & ripple cho nhãn "✦ BẤM ĐỂ MỞ ✦" thông qua phong bì (tránh cản click phong bì)
    if (envOpenPrompt && envelopeVessel) {
      envOpenPrompt.classList.add('is-ripple-host');
      if (canMagnet) {
        envOpenPrompt.classList.add('is-magnetic-btn');
        envelopeVessel.addEventListener(
          'mousemove',
          function (event) {
            if (!envelopeTheater || envelopeTheater.getAttribute('data-state') !== 'closed') return;
            const rect = envOpenPrompt.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            const nx = (event.clientX - (rect.left + rect.width / 2)) / 140;
            const ny = (event.clientY - (rect.top + rect.height / 2)) / 90;
            const dx = Math.max(-3.5, Math.min(3.5, nx * 3.5));
            const dy = Math.max(-3.5, Math.min(3.5, ny * 3.5));
            envOpenPrompt.classList.add('is-magnetic-active');
            envOpenPrompt.style.setProperty('--mag-x', dx.toFixed(2) + 'px');
            envOpenPrompt.style.setProperty('--mag-y', dy.toFixed(2) + 'px');
          },
          { passive: true }
        );
        envelopeVessel.addEventListener('mouseleave', function () {
          envOpenPrompt.classList.remove('is-magnetic-active');
          envOpenPrompt.style.setProperty('--mag-x', '0px');
          envOpenPrompt.style.setProperty('--mag-y', '0px');
        });
      }
      envelopeVessel.addEventListener('pointerdown', function (event) {
        if (envelopeTheater && envelopeTheater.getAttribute('data-state') === 'closed') {
          spawnButtonRipple(envOpenPrompt, event.clientX, event.clientY);
        }
      });
    }
  }

  initMagneticAndRippleButtons();

  /* -----------------------------------------------------------------------
     8E. NÚT "✦ THE END ✦" BẮN PHÁO GIẤY & SAO PASTEL Ở CUỐI TRANG TỔNG KẾT
     ----------------------------------------------------------------------- */
  if (theEndBtn) {
    const confettiParticles = [];
    let confettiRaf = 0;

    function resizeConfettiCanvas() {
      if (!confettiCanvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      confettiCanvas.width = Math.floor(window.innerWidth * dpr);
      confettiCanvas.height = Math.floor(window.innerHeight * dpr);
      const cCtx = confettiCanvas.getContext('2d');
      if (cCtx) cCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resizeConfettiCanvas();
    window.addEventListener('resize', resizeConfettiCanvas, { passive: true });

    function drawFourPointStar(cCtx, radius) {
      cCtx.beginPath();
      cCtx.moveTo(0, -radius);
      cCtx.quadraticCurveTo(0, 0, radius, 0);
      cCtx.quadraticCurveTo(0, 0, 0, radius);
      cCtx.quadraticCurveTo(0, 0, -radius, 0);
      cCtx.quadraticCurveTo(0, 0, 0, -radius);
      cCtx.closePath();
      cCtx.fill();
    }

    function stepConfetti() {
      if (!confettiCanvas) return;
      const cCtx = confettiCanvas.getContext('2d');
      if (!cCtx) return;

      cCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = confettiParticles.length - 1; i >= 0; i -= 1) {
        const p = confettiParticles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.985;
        p.rot += p.vRot;
        p.life -= 1;

        if (p.life <= 0) {
          confettiParticles.splice(i, 1);
          continue;
        }

        const alpha = Math.min(1, p.life / 24);
        cCtx.save();
        cCtx.globalAlpha = alpha;
        cCtx.translate(p.x, p.y);
        cCtx.rotate(p.rot);
        cCtx.fillStyle = p.color;

        if (p.kind === 'star') {
          drawFourPointStar(cCtx, p.size);
        } else if (p.kind === 'circle') {
          cCtx.beginPath();
          cCtx.arc(0, 0, p.size * 0.48, 0, Math.PI * 2);
          cCtx.fill();
        } else {
          const flutter = Math.cos(p.rot * 2.2);
          cCtx.fillRect(-p.size * 0.6, -p.size * 0.32 * flutter, p.size * 1.2, p.size * 0.64);
        }
        cCtx.restore();
      }

      if (confettiParticles.length > 0) {
        confettiRaf = window.requestAnimationFrame(stepConfetti);
      } else {
        cCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        confettiRaf = 0;
      }
    }

    function launchPastelConfetti(originX, originY) {
      if (!confettiCanvas || prefersReducedMotion) return;
      const palette = ['#BFAEE3', '#FEC5E6', '#FEE686', '#FFD273', '#A4ECDA', '#DEB5D7', '#FFFDF9'];
      const total = 44;

      for (let i = 0; i < total; i += 1) {
        const spreadAngle = -Math.PI / 2 + (Math.random() - 0.5) * 1.65;
        const speed = 4.6 + Math.random() * 6.8;
        const kindRoll = i % 5;
        confettiParticles.push({
          x: originX + (Math.random() - 0.5) * 34,
          y: originY + (Math.random() - 0.5) * 8,
          vx: Math.cos(spreadAngle) * speed,
          vy: Math.sin(spreadAngle) * speed - 1.5,
          gravity: 0.16 + Math.random() * 0.08,
          size: kindRoll < 2 ? 7 + Math.random() * 5 : 6 + Math.random() * 4.5,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.24,
          color: palette[i % palette.length],
          kind: kindRoll < 2 ? 'star' : kindRoll === 2 ? 'circle' : 'ribbon',
          life: 62 + Math.floor(Math.random() * 34)
        });
      }

      if (!confettiRaf) {
        confettiRaf = window.requestAnimationFrame(stepConfetti);
      }
    }

    theEndBtn.addEventListener('click', function () {
      const rect = theEndBtn.getBoundingClientRect();
      launchPastelConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2);
      triggerCatHop(true);

      if (theEndMessage) {
        theEndMessage.textContent = 'Cảm ơn thầy cô và các bạn đã ghé thăm portfolio của em! ✨';
        theEndMessage.classList.add('is-visible');
      }
    });
  }

  /* -----------------------------------------------------------------------
     8G. BIỂU ĐỒ RADAR TƯƠNG TÁC, BẢN ĐỒ HÀNH TRÌNH 6 BÀI & POPUP MÃ QR THẬT
     ----------------------------------------------------------------------- */
  // 1. Biểu đồ Radar 6 trục: làm nổi bật đỉnh/trục + hiện tooltip tên kỹ năng & bài tập tương ứng
  if (radarCard && radarNodes.length > 0) {
    const skillPillsByAxis = Array.from(document.querySelectorAll('.skill-pill[data-skill-axis]'));

    function setActiveRadarAxis(axisIdx, nodeEl) {
      radarNodes.forEach(function (n) {
        n.classList.toggle('is-active', n === nodeEl);
      });
      radarLabels.forEach(function (lbl) {
        lbl.classList.toggle('is-active', lbl.getAttribute('data-axis-label') === String(axisIdx));
      });
      skillPillsByAxis.forEach(function (pill) {
        pill.classList.toggle('is-radar-linked', pill.getAttribute('data-skill-axis') === String(axisIdx));
      });

      if (radarTooltip && nodeEl) {
        if (radarTipBadge) radarTipBadge.textContent = nodeEl.getAttribute('data-lesson') || '';
        if (radarTipTitle) radarTipTitle.textContent = nodeEl.getAttribute('data-skill') || '';
        if (radarTipDesc) radarTipDesc.textContent = nodeEl.getAttribute('data-desc') || '';
        radarTooltip.hidden = false;
      }
    }

    function clearActiveRadarAxis() {
      radarNodes.forEach(function (n) {
        n.classList.remove('is-active');
      });
      radarLabels.forEach(function (lbl) {
        lbl.classList.remove('is-active');
      });
      skillPillsByAxis.forEach(function (pill) {
        pill.classList.remove('is-radar-linked');
      });
      if (radarTooltip) {
        radarTooltip.hidden = true;
      }
    }

    radarNodes.forEach(function (node) {
      const axisIdx = node.getAttribute('data-axis');
      node.addEventListener('mouseenter', function () {
        setActiveRadarAxis(axisIdx, node);
      });
      node.addEventListener('focus', function () {
        setActiveRadarAxis(axisIdx, node);
      });
      node.addEventListener('click', function (event) {
        event.stopPropagation();
        setActiveRadarAxis(axisIdx, node);
      });
      node.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          const projIdx = parseInt(node.getAttribute('data-project-index') || '-1', 10);
          if (projIdx >= 0) openModal(projIdx, node);
        }
      });
    });

    radarCard.addEventListener('mouseleave', clearActiveRadarAxis);
  }

  // 2. Bản đồ hành trình 6 bài tập: bấm trực tiếp vào bất kỳ mốc nào -> mở ngay Modal PDF bài đó
  journeyStops.forEach(function (stopBtn) {
    stopBtn.addEventListener('click', function (event) {
      event.stopPropagation();
      const idx = parseInt(stopBtn.getAttribute('data-journey-index') || '-1', 10);
      if (idx >= 0 && idx < projectCards.length) {
        openModal(idx, stopBtn);
      }
    });
  });

  // 3. Popup Mã QR thật (tạo trực tiếp SVG bằng qrcode-generator + fallback ảnh QR) & nút Sao chép link
  const PORTFOLIO_LIVE_URL = 'https://nguyen-thi-chuc.github.io/digital-portfolio/';
  let qrRendered = false;
  let copyResetTimer = null;

  function renderRealQrCode() {
    if (qrRendered || !qrCodeMount) return;
    if (typeof window.qrcode === 'function') {
      try {
        const qr = window.qrcode(0, 'M');
        qr.addData(PORTFOLIO_LIVE_URL);
        qr.make();
        const count = qr.getModuleCount();
        const quiet = 2;
        const size = count + quiet * 2;
        let rects = '';
        for (let r = 0; r < count; r += 1) {
          for (let c = 0; c < count; c += 1) {
            if (qr.isDark(r, c)) {
              rects +=
                '<rect x="' + (c + quiet) + '" y="' + (r + quiet) + '" width="1.02" height="1.02" rx="0.18" fill="#252038" />';
            }
          }
        }
        qrCodeMount.innerHTML =
          '<svg viewBox="0 0 ' +
          size +
          ' ' +
          size +
          '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Mã QR dẫn tới ' +
          PORTFOLIO_LIVE_URL +
          '"><rect width="' +
          size +
          '" height="' +
          size +
          '" fill="#FFFFFF" />' +
          rects +
          '</svg>';
        qrRendered = true;
        return;
      } catch (err) {
        // Rơi về ảnh QR dự phòng bên dưới
      }
    }

    qrCodeMount.innerHTML =
      '<img src="https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&color=252038&bgcolor=FFFFFF&data=' +
      encodeURIComponent(PORTFOLIO_LIVE_URL) +
      '" alt="Mã QR dẫn tới ' +
      PORTFOLIO_LIVE_URL +
      '" />';
    qrRendered = true;
  }

  function openQrModal() {
    if (!qrModal) return;
    setMobileMenu(false);
    renderRealQrCode();
    qrModal.hidden = false;
    document.body.classList.add('modal-open');
    if (qrModalClose) qrModalClose.focus();
  }

  function closeQrModal() {
    if (!qrModal || qrModal.hidden) return;
    qrModal.hidden = true;
    if (!modal || modal.hidden) {
      document.body.classList.remove('modal-open');
    }
  }

  qrButtons.forEach(function (btn) {
    btn.addEventListener('click', function (event) {
      event.stopPropagation();
      openQrModal();
    });
  });

  if (qrModalClose) {
    qrModalClose.addEventListener('click', closeQrModal);
  }

  if (qrModal) {
    qrModal.addEventListener('click', function (event) {
      if (event.target === qrModal) {
        closeQrModal();
      }
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && qrModal && !qrModal.hidden) {
      closeQrModal();
    }
  });

  if (copyPortfolioLinkBtn) {
    copyPortfolioLinkBtn.addEventListener('click', function () {
      function showCopiedFeedback() {
        copyPortfolioLinkBtn.classList.add('is-copied');
        if (copyLinkBtnText) copyLinkBtnText.textContent = '✓ Đã sao chép!';
        window.clearTimeout(copyResetTimer);
        copyResetTimer = window.setTimeout(function () {
          copyPortfolioLinkBtn.classList.remove('is-copied');
          if (copyLinkBtnText) copyLinkBtnText.textContent = 'Sao chép link';
        }, 2000);
      }

      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard
          .writeText(PORTFOLIO_LIVE_URL)
          .then(showCopiedFeedback)
          .catch(function () {
            const tmp = document.createElement('textarea');
            tmp.value = PORTFOLIO_LIVE_URL;
            tmp.style.position = 'fixed';
            tmp.style.opacity = '0';
            document.body.appendChild(tmp);
            tmp.select();
            try {
              document.execCommand('copy');
            } catch (e) {}
            document.body.removeChild(tmp);
            showCopiedFeedback();
          });
      } else {
        const tmp = document.createElement('textarea');
        tmp.value = PORTFOLIO_LIVE_URL;
        tmp.style.position = 'fixed';
        tmp.style.opacity = '0';
        document.body.appendChild(tmp);
        tmp.select();
        try {
          document.execCommand('copy');
        } catch (e) {}
        document.body.removeChild(tmp);
        showCopiedFeedback();
      }
    });
  }

  /* -----------------------------------------------------------------------
     9. LINH VẬT MÈO HOẠT HÌNH SVG: LIẾC MẮT, VẪY TAY & 6 CÂU THOẠI THEO TRẠNG THÁI
     ----------------------------------------------------------------------- */
  const CAT_DIALOGUES = {
    heroClosed: 'Bấm mở thư để xem các phần trong portfolio!',
    heroOpened: 'Bấm vào từng lá thư để chuyển sang các phần tương ứng!',
    aboutFront: 'Bấm vào ảnh đại diện để lật mở mặt sau!',
    aboutBack: 'Bấm vào ảnh đại diện để lật mở về mặt trước!',
    projects: 'Bấm MỞ BÀI để xem chi tiết các bài tập dự án!',
    reflection: 'Em cảm ơn thầy cô đã xem hết portfolio!'
  };
  let catBubbleTimer = null;

  function getCurrentCatDialogue() {
    if (currentViewName === 'hero') {
      const envState = envelopeTheater ? envelopeTheater.getAttribute('data-state') : 'closed';
      return envState && envState !== 'closed' ? CAT_DIALOGUES.heroOpened : CAT_DIALOGUES.heroClosed;
    }
    if (currentViewName === 'gioi-thieu') {
      const isFlipped = avatarPolaroid ? avatarPolaroid.classList.contains('is-flipped') : false;
      return isFlipped ? CAT_DIALOGUES.aboutBack : CAT_DIALOGUES.aboutFront;
    }
    if (currentViewName === 'du-an') {
      return CAT_DIALOGUES.projects;
    }
    if (currentViewName === 'tong-ket') {
      return CAT_DIALOGUES.reflection;
    }
    return CAT_DIALOGUES.heroClosed;
  }

  function syncCatSpeechIfOpen() {
    if (!catSpeechBubble || catSpeechBubble.hidden || !catSpeechText) return;
    catSpeechText.textContent = getCurrentCatDialogue();
    window.clearTimeout(catBubbleTimer);
    catBubbleTimer = window.setTimeout(function () {
      hideCatSpeech();
    }, 4500);
  }

  function spawnCatLoveParticles() {
    if (!catFxLayer || prefersReducedMotion) return;
    const colors = ['#FEC5E6', '#F48BC7', '#FEE686', '#BFAEE3', '#A4ECDA'];
    const total = 6;

    for (let i = 0; i < total; i += 1) {
      const el = document.createElement('span');
      el.className = 'cat-float-fx';
      const offsetX = (i - 2.5) * 14 + (Math.random() - 0.5) * 10;
      const offsetY = -(52 + Math.random() * 36);
      const rot = Math.round((Math.random() - 0.5) * 44) + 'deg';
      const size = (13 + Math.random() * 6).toFixed(1) + 'px';
      const dur = (0.85 + Math.random() * 0.35).toFixed(2) + 's';
      const color = colors[i % colors.length];

      el.style.setProperty('--fx-x', offsetX.toFixed(1) + 'px');
      el.style.setProperty('--fx-y', offsetY.toFixed(1) + 'px');
      el.style.setProperty('--fx-r', rot);
      el.style.setProperty('--fx-sz', size);
      el.style.setProperty('--fx-dur', dur);

      if (i % 2 === 0) {
        el.innerHTML =
          '<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none"><path d="M12 20.5 C12 20.5 3.5 14.8 3.5 8.8 C3.5 5.8 5.8 3.8 8.4 3.8 C10.1 3.8 11.4 4.8 12 6.2 C12.6 4.8 13.9 3.8 15.6 3.8 C18.2 3.8 20.5 5.8 20.5 8.8 C20.5 14.8 12 20.5 12 20.5 Z" fill="' +
          color +
          '" stroke="#252038" stroke-width="1.3" /></svg>';
      } else {
        el.innerHTML =
          '<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none"><path d="M12 2 C13.2 8.8 15.2 10.8 22 12 C15.2 13.2 13.2 15.2 12 22 C10.8 15.2 8.8 13.2 2 12 C8.8 10.8 10.8 8.8 12 2 Z" fill="' +
          color +
          '" stroke="#252038" stroke-width="1.2" /></svg>';
      }

      catFxLayer.appendChild(el);
      window.setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 1250);
    }
  }

  function hideCatSpeech() {
    if (!catSpeechBubble) return;
    catSpeechBubble.hidden = true;
    window.clearTimeout(catBubbleTimer);
  }

  function showCatSpeech(durationMs) {
    if (!catSpeechBubble || !catSpeechText) return;
    catSpeechText.textContent = getCurrentCatDialogue();
    catSpeechBubble.hidden = false;
    spawnCatLoveParticles();
    triggerCatHop(true);

    window.clearTimeout(catBubbleTimer);
    catBubbleTimer = window.setTimeout(function () {
      hideCatSpeech();
    }, typeof durationMs === 'number' ? durationMs : 4500);
  }

  function toggleCatSpeech() {
    if (!catSpeechBubble || !catSpeechText) return;
    if (!catSpeechBubble.hidden) {
      hideCatSpeech();
      return;
    }
    showCatSpeech(4500);
  }

  if (catTrigger) {
    catTrigger.addEventListener('click', function (event) {
      event.stopPropagation();
      toggleCatSpeech();
    });
  }

  if (catSpeechBubble) {
    catSpeechBubble.addEventListener('click', function (event) {
      event.stopPropagation();
      hideCatSpeech();
    });
  }

  // Bấm vào vùng khoảng trống màn hình -> chú mèo tự nhún nhẹ & hiện bong bóng thoại đúng trạng thái (~4s)
  const NON_EMPTY_CLICK_SELECTOR = [
    'a',
    'button',
    'input',
    'textarea',
    'select',
    'label',
    '[role="button"]',
    '.site-header',
    '.main-nav',
    '.envelope-vessel',
    '.fan-sheet',
    '.avatar-polaroid',
    '.vintage-library-card',
    '.project-card',
    '.journey-stop',
    '.radar-node',
    '.radar-card',
    '.modal-overlay',
    '.modal-dialog',
    '.qr-modal-overlay',
    '.qr-modal-card',
    '.cat-mascot',
    '.site-footer'
  ].join(', ');

  document.addEventListener('click', function (event) {
    if (isViewTransitioning) return;
    if (modal && !modal.hidden) return;
    if (qrModal && !qrModal.hidden) return;
    if (mainNav && mainNav.classList.contains('open')) return;
    if (event.target && event.target.closest(NON_EMPTY_CLICK_SELECTOR)) return;

    const sel = window.getSelection ? window.getSelection().toString().trim() : '';
    if (sel.length > 0) return;

    showCatSpeech(4000);
  });

  function triggerCatHop(forceRestart) {
    if (!catMascot || prefersReducedMotion) return;

    if (catMascot.classList.contains('is-hopping')) {
      if (!forceRestart) return;
      catMascot.classList.remove('is-hopping');
      void catMascot.offsetWidth;
    }

    catMascot.classList.add('is-hopping');
    window.clearTimeout(catHopTimer);
    catHopTimer = window.setTimeout(function () {
      catMascot.classList.remove('is-hopping');
    }, 640);
  }

  if (!prefersReducedMotion && catSvg && catPupilLeft && catPupilRight) {
    const eyeState = {
      curLX: 0, curLY: 0, tgtLX: 0, tgtLY: 0,
      curRX: 0, curRY: 0, tgtRX: 0, tgtRY: 0,
      curHeadX: 0, curHeadY: 0, curHeadRot: 0,
      tgtHeadX: 0, tgtHeadY: 0, tgtHeadRot: 0
    };
    let eyeRafId = 0;

    function animateCatEyes() {
      const ease = 0.2;
      eyeState.curLX += (eyeState.tgtLX - eyeState.curLX) * ease;
      eyeState.curLY += (eyeState.tgtLY - eyeState.curLY) * ease;
      eyeState.curRX += (eyeState.tgtRX - eyeState.curRX) * ease;
      eyeState.curRY += (eyeState.tgtRY - eyeState.curRY) * ease;
      eyeState.curHeadX += (eyeState.tgtHeadX - eyeState.curHeadX) * ease;
      eyeState.curHeadY += (eyeState.tgtHeadY - eyeState.curHeadY) * ease;
      eyeState.curHeadRot += (eyeState.tgtHeadRot - eyeState.curHeadRot) * ease;

      catPupilLeft.setAttribute(
        'transform',
        'translate(' + eyeState.curLX.toFixed(2) + ' ' + eyeState.curLY.toFixed(2) + ')'
      );
      catPupilRight.setAttribute(
        'transform',
        'translate(' + eyeState.curRX.toFixed(2) + ' ' + eyeState.curRY.toFixed(2) + ')'
      );

      if (catHead) {
        catHead.setAttribute(
          'transform',
          'translate(' +
            eyeState.curHeadX.toFixed(2) +
            ' ' +
            eyeState.curHeadY.toFixed(2) +
            ') rotate(' +
            eyeState.curHeadRot.toFixed(2) +
            ' 60 64)'
        );
      }

      const remaining =
        Math.abs(eyeState.tgtLX - eyeState.curLX) +
        Math.abs(eyeState.tgtLY - eyeState.curLY) +
        Math.abs(eyeState.tgtRX - eyeState.curRX) +
        Math.abs(eyeState.tgtRY - eyeState.curRY) +
        Math.abs(eyeState.tgtHeadRot - eyeState.curHeadRot);

      if (remaining > 0.025) {
        eyeRafId = window.requestAnimationFrame(animateCatEyes);
      } else {
        eyeRafId = 0;
      }
    }

    function scheduleEyeFrame() {
      if (!eyeRafId) {
        eyeRafId = window.requestAnimationFrame(animateCatEyes);
      }
    }

    function calcPupilOffset(mouseX, mouseY, eyeX, eyeY) {
      const dx = mouseX - eyeX;
      const dy = mouseY - eyeY;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.001) return { x: 0, y: 0 };
      const angle = Math.atan2(dy, dx);
      const travel = Math.min(3.0, dist / 42);
      return {
        x: Math.cos(angle) * travel,
        y: Math.sin(angle) * travel
      };
    }

    window.addEventListener(
      'mousemove',
      function (event) {
        const rect = catSvg.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const leftEyeX = rect.left + (46 / 120) * rect.width;
        const leftEyeY = rect.top + (50 / 130) * rect.height;
        const rightEyeX = rect.left + (74 / 120) * rect.width;
        const rightEyeY = rect.top + (50 / 130) * rect.height;
        const headCenterX = rect.left + (60 / 120) * rect.width;
        const headCenterY = rect.top + (51 / 130) * rect.height;

        const leftOffset = calcPupilOffset(event.clientX, event.clientY, leftEyeX, leftEyeY);
        const rightOffset = calcPupilOffset(event.clientX, event.clientY, rightEyeX, rightEyeY);

        eyeState.tgtLX = leftOffset.x;
        eyeState.tgtLY = leftOffset.y;
        eyeState.tgtRX = rightOffset.x;
        eyeState.tgtRY = rightOffset.y;

        const hdx = event.clientX - headCenterX;
        const hdy = event.clientY - headCenterY;
        eyeState.tgtHeadRot = Math.max(-5.5, Math.min(5.5, hdx / 120));
        eyeState.tgtHeadX = Math.max(-1.8, Math.min(1.8, hdx / 320));
        eyeState.tgtHeadY = Math.max(-1.4, Math.min(1.4, hdy / 340));

        scheduleEyeFrame();
      },
      { passive: true }
    );

    document.documentElement.addEventListener('mouseleave', function () {
      eyeState.tgtLX = 0;
      eyeState.tgtLY = 0;
      eyeState.tgtRX = 0;
      eyeState.tgtRY = 0;
      eyeState.tgtHeadX = 0;
      eyeState.tgtHeadY = 0;
      eyeState.tgtHeadRot = 0;
      scheduleEyeFrame();
    });
  }

  /* -----------------------------------------------------------------------
     10. XUẤT PDF CHUẨN A4 & THÔNG BÁO LIÊN KẾT GIỮ CHỖ
     ----------------------------------------------------------------------- */
  function prepareForPrint() {
    setMobileMenu(false);
    closeModal();
    closeQrModal();
    revealAllImmediately();
  }

  window.addEventListener('beforeprint', prepareForPrint);

  printButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      prepareForPrint();
      window.setTimeout(function () {
        window.print();
      }, 110);
    });
  });

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;

    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.hidden = true;
    }, 4200);
  }

  document.addEventListener('click', function (event) {
    const placeholderLink = event.target.closest('a[data-placeholder-link="true"]');
    if (!placeholderLink) return;

    const href = placeholderLink.getAttribute('href');
    if (!href || href === '#') {
      event.preventDefault();
      showToast('Chưa gắn đường dẫn cho mục này. Mở index.html để dán URL thực tế.');
    }
  });
})();
