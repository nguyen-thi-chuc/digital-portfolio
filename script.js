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
  const env3dTiltStage = document.getElementById('env3dTiltStage');
  const envLandingShadow = document.getElementById('envLandingShadow');
  const sealBurstLayer = document.getElementById('sealBurstLayer');
  const letterFan = document.getElementById('letterFan');
  const fanSheets = Array.from(document.querySelectorAll('.fan-sheet'));

  const projectCards = Array.from(document.querySelectorAll('.project-card'));
  const interactiveCards = Array.from(document.querySelectorAll('.interactive-card'));
  const revealItems = Array.from(document.querySelectorAll('.reveal-item'));

  const modal = document.getElementById('projectModal');
  const modalBadge = document.getElementById('modalBadge');
  const modalTitle = document.getElementById('modalTitle');
  const modalTabsBar = document.getElementById('modalTabsBar');
  const modalTabBtns = modalTabsBar ? Array.from(modalTabsBar.querySelectorAll('[data-modal-tab]')) : [];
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
      badge: '01 · HỒ SƠ SINH VIÊN',
      title: 'NGUYỄN THỊ CHÚC',
      sub: 'VNU-USSH · VNU1001 · K70 13 · MSV 25031436'
    },
    'du-an': {
      theme: 'lavender',
      badge: '02 · 06 BÀI TẬP DỰ ÁN',
      title: '06 BÀI TẬP & MINI-LAB',
      sub: 'MỤC TIÊU · CHI TIẾT · THỰC HÀNH · PDF TOÀN VĂN'
    },
    'tong-ket': {
      theme: 'pink',
      badge: '03 · NHẬT KÝ TỔNG KẾT',
      title: 'TỔNG KẾT HỌC PHẦN',
      sub: 'RADAR NĂNG LỰC · HÀNH TRÌNH · ĐỊNH HƯỚNG'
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

  function triggerEnvelopeFlyIn() {
    if (!envelopeTheater || prefersReducedMotion) return;
    envelopeTheater.classList.remove('is-flying-in');
    void envelopeTheater.offsetWidth;
    envelopeTheater.classList.add('is-flying-in');
    scheduleEnvelopeTimer(function () {
      if (envelopeTheater) {
        envelopeTheater.classList.remove('is-flying-in');
      }
    }, 1050);
  }

  function resetEnvelopeToClosed(playFlyIn) {
    clearTimerList(envelopeTimers);
    if (!envelopeTheater) return;

    envelopeTheater.setAttribute('data-state', 'closed');
    envelopeTheater.classList.remove(
      'is-flying-in',
      'is-anticipation',
      'is-seal-popped',
      'is-flap-open',
      'is-flap-behind',
      'is-sheets-fanned'
    );

    if (env3dTiltStage) {
      env3dTiltStage.style.setProperty('--env-rx', '0deg');
      env3dTiltStage.style.setProperty('--env-ry', '0deg');
      env3dTiltStage.style.setProperty('--env-glare-x', '50%');
      env3dTiltStage.style.setProperty('--env-glare-y', '50%');
      env3dTiltStage.style.setProperty('--env-glare-opacity', '0');
    }
    if (envLandingShadow) {
      envLandingShadow.style.setProperty('--env-shadow-x', '0px');
      envLandingShadow.style.setProperty('--env-shadow-y', '0px');
    }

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
    if (playFlyIn) {
      triggerEnvelopeFlyIn();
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

    // Nhịp 1 (0s -> 0.25s): Phong bì 3D nhún nhẹ tạo đà + nhãn BẤM ĐỂ MỞ mờ tan + chùm sao vàng–hồng bung từ dấu sáp C
    envelopeTheater.classList.remove('is-flying-in');
    envelopeTheater.setAttribute('data-state', 'opening');
    envelopeTheater.classList.add('is-anticipation', 'is-seal-popped');
    if (env3dTiltStage) {
      env3dTiltStage.style.setProperty('--env-rx', '0deg');
      env3dTiltStage.style.setProperty('--env-ry', '0deg');
      env3dTiltStage.style.setProperty('--env-glare-x', '50%');
      env3dTiltStage.style.setProperty('--env-glare-y', '50%');
      env3dTiltStage.style.setProperty('--env-glare-opacity', '0');
    }
    if (envLandingShadow) {
      envLandingShadow.style.setProperty('--env-shadow-x', '0px');
      envLandingShadow.style.setProperty('--env-shadow-y', '0px');
    }
    spawnWaxSealBurst();
    triggerCatHop(true);
    syncCatSpeechIfOpen();

    // Đo tọa độ gốc tại khe mở của phong bì 3D sau khi theater nhận chiều cao mở rộng
    computeSheetOriginsFromEnvelope();

    // Nhịp 2 (0.20s -> 0.65s): Lớp nắp trên ảnh phong bì 3D lật mở ngược 170° + thân phong bì trượt nhẹ xuống dưới
    scheduleEnvelopeTimer(function () {
      envelopeTheater.classList.remove('is-anticipation');
      envelopeTheater.classList.add('is-flap-open');
    }, 200);

    // Đúng lúc nắp đi qua góc 90° (~0.42s): đưa nắp ra sau khe để 3 tờ giấy trồi ra phía trước
    scheduleEnvelopeTimer(function () {
      envelopeTheater.classList.add('is-flap-behind');
    }, 420);

    // Nhịp 3 (0.45s -> 1.15s): 3 tờ giấy trượt trồi từ đúng khe mở của phong bì 3D rồi tách xòe mượt ra 3 hướng
    scheduleEnvelopeTimer(function () {
      envelopeTheater.classList.add('is-sheets-fanned');
      if (letterFan) letterFan.setAttribute('aria-hidden', 'false');
    }, 450);

    // Ổn định hoàn toàn (~1.15s): mở khóa hover & bấm phóng to từng tờ giấy
    scheduleEnvelopeTimer(function () {
      envelopeTheater.setAttribute('data-state', 'opened');
      fanSheets.forEach(function (sheet) {
        sheet.setAttribute('tabindex', '0');
      });
      syncCatSpeechIfOpen();
    }, 1150);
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
      resetEnvelopeToClosed(true);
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
    if (window.Portfolio3D && typeof window.Portfolio3D.setView === 'function') {
      window.Portfolio3D.setView(targetViewName);
    }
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
    if (window.Portfolio3D && typeof window.Portfolio3D.setView === 'function') {
      window.Portfolio3D.setView(targetViewName);
    }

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
        resetEnvelopeToClosed(true);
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
    if (window.Portfolio3D && typeof window.Portfolio3D.setView === 'function') {
      window.Portfolio3D.setView(targetView);
    }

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

  // Gắn sự kiện mở phong bì 3D & nghiêng 3D tinh tế khi rê chuột trên máy tính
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

    if (!prefersReducedMotion && !isTouchDevice && env3dTiltStage) {
      const envTilt = {
        tgtRx: 0,
        tgtRy: 0,
        curRx: 0,
        curRy: 0,
        tgtSx: 0,
        tgtSy: 0,
        curSx: 0,
        curSy: 0,
        glareX: 50,
        glareY: 50,
        glareOp: 0,
        rafId: 0
      };

      function stepEnvTilt() {
        envTilt.curRx += (envTilt.tgtRx - envTilt.curRx) * 0.14;
        envTilt.curRy += (envTilt.tgtRy - envTilt.curRy) * 0.14;
        envTilt.curSx += (envTilt.tgtSx - envTilt.curSx) * 0.14;
        envTilt.curSy += (envTilt.tgtSy - envTilt.curSy) * 0.14;

        env3dTiltStage.style.setProperty('--env-rx', envTilt.curRx.toFixed(2) + 'deg');
        env3dTiltStage.style.setProperty('--env-ry', envTilt.curRy.toFixed(2) + 'deg');
        env3dTiltStage.style.setProperty('--env-glare-x', envTilt.glareX.toFixed(1) + '%');
        env3dTiltStage.style.setProperty('--env-glare-y', envTilt.glareY.toFixed(1) + '%');
        env3dTiltStage.style.setProperty('--env-glare-opacity', String(envTilt.glareOp));
        if (envLandingShadow) {
          envLandingShadow.style.setProperty('--env-shadow-x', envTilt.curSx.toFixed(1) + 'px');
          envLandingShadow.style.setProperty('--env-shadow-y', envTilt.curSy.toFixed(1) + 'px');
        }

        const stillMoving =
          Math.abs(envTilt.tgtRx - envTilt.curRx) > 0.03 ||
          Math.abs(envTilt.tgtRy - envTilt.curRy) > 0.03 ||
          Math.abs(envTilt.tgtSx - envTilt.curSx) > 0.08 ||
          Math.abs(envTilt.tgtSy - envTilt.curSy) > 0.08;

        if (stillMoving) {
          envTilt.rafId = window.requestAnimationFrame(stepEnvTilt);
        } else {
          envTilt.rafId = 0;
        }
      }

      function scheduleEnvTilt() {
        if (!envTilt.rafId) {
          envTilt.rafId = window.requestAnimationFrame(stepEnvTilt);
        }
      }

      envelopeVessel.addEventListener(
        'mousemove',
        function (event) {
          if (!envelopeTheater || envelopeTheater.getAttribute('data-state') !== 'closed') return;
          if (envelopeTheater.classList.contains('is-flying-in')) return;
          const rect = envelopeVessel.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const nx = (event.clientX - rect.left) / rect.width - 0.5;
          const ny = (event.clientY - rect.top) / rect.height - 0.5;
          envTilt.tgtRx = -ny * 11;
          envTilt.tgtRy = nx * 13;
          envTilt.tgtSx = -nx * 26;
          envTilt.tgtSy = -ny * 14;
          envTilt.glareX = (nx + 0.5) * 100;
          envTilt.glareY = (ny + 0.5) * 100;
          envTilt.glareOp = 1;
          scheduleEnvTilt();
        },
        { passive: true }
      );

      envelopeVessel.addEventListener('mouseleave', function () {
        envTilt.tgtRx = 0;
        envTilt.tgtRy = 0;
        envTilt.tgtSx = 0;
        envTilt.tgtSy = 0;
        envTilt.glareOp = 0;
        scheduleEnvTilt();
      });
    }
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

  // Khởi tạo trạng thái ban đầu: mở ở Trang bìa + phong bì 3D bay lượn theo đường cong từ góc trên phải đáp xuống giữa màn hình (~1.0s)
  setActiveNav('hero');

  if (!prefersReducedMotion && viewsByName.hero) {
    viewsByName.hero.classList.add('intro-animate');
    triggerEnvelopeFlyIn();
    window.setTimeout(function () {
      viewsByName.hero.classList.remove('intro-animate');
    }, 1150);
  }

  /* -----------------------------------------------------------------------
     6. HIỆU ỨNG HOVER 3D TILT + SPOTLIGHT PASTEL CHO TOÀN BỘ Ô/THẺ
     ----------------------------------------------------------------------- */
  if (!prefersReducedMotion && !isTouchDevice && interactiveCards.length > 0) {
    interactiveCards.forEach(function (card) {
      const maxTilt = card.classList.contains('project-card')
        ? 7.5
        : card.classList.contains('skill-pill')
        ? 6
        : 4.5;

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

  /* -----------------------------------------------------------------------
     8B. DỮ LIỆU 4 TAB & 6 MINI-LAB TƯƠNG TÁC CHO 6 BÀI TẬP (BIÊN TẬP TỪ PDF)
     ----------------------------------------------------------------------- */
  let activeModalTab = 'overview';

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const ZETTEL_SOURCES = [
    {
      id: 1,
      title: 'How to Take Smart Notes',
      type: 'Sách chuyên khảo',
      author: 'Sönke Ahrens (TS Giáo dục học)',
      venue: 'Tự xuất bản, ISBN',
      year: '2022',
      score: 9.0,
      tier: 'high',
      tierLabel: 'Rất cao',
      harvard:
        'Ahrens, S. (2022) How to Take Smart Notes: One Simple Technique to Boost Writing, Learning and Thinking. 2nd edn. Hamburg: Independently published.'
    },
    {
      id: 2,
      title: 'Enhancing research practices: digital technologies in the social sciences and practical tools for doctoral students',
      type: 'Bài báo khoa học',
      author: 'M.W. Romaniuk và cs. (ĐH APS, Ba Lan)',
      venue: 'Tạp chí IJET (có bình duyệt, DOI)',
      year: '2025',
      score: 9.5,
      tier: 'high',
      tierLabel: 'Rất cao',
      harvard:
        "Romaniuk, M.W., Mika, P., Apanasewicz, J. and Duda-Maciejewska, E. (2025) 'Enhancing research practices: digital technologies in the social sciences and practical tools for doctoral students', International Journal of Electronics and Telecommunications, 71(1), pp. 181–188. Available at: https://doi.org/10.24425/tjet.2025.153560 (Accessed: 23 October 2026)."
    },
    {
      id: 3,
      title: 'Tips for Creating a Functional Personal Knowledge Management System in Academia',
      type: 'Bài báo khoa học',
      author: 'Rebecca M. Reck (GS ĐH Illinois, Mỹ)',
      venue: 'Kỷ yếu hội thảo ASEE 2023 (ORCID)',
      year: '6/2023',
      score: 8.5,
      tier: 'good',
      tierLabel: 'Cao',
      harvard:
        "Reck, R.M. (2023) 'Tips for Creating a Functional Personal Knowledge Management System in Academia', in 2023 ASEE Annual Conference & Exposition. Baltimore, Maryland: ASEE Conferences. Available at: https://peer.asee.org/tips-for-creating-a-functional-personal-knowledge-management-system-in-academia (Accessed: 23 October 2026)."
    },
    {
      id: 4,
      title: 'The rating Brain of Bureaucrats and Luhrmann\'s Zettelkasten: two versions of the "Machine Man" in the age of digitalization',
      type: 'Bài báo khoa học',
      author: 'S. Korolev, I. Lyalina (NCV KHXH&NV)',
      venue: 'SHS Web of Conferences (DOI)',
      year: '5/2021',
      score: 8.5,
      tier: 'good',
      tierLabel: 'Cao',
      harvard:
        "Korolev, S. and Lyalina, I. (2021) 'The rating Brain of Bureaucrats and Luhrmann's Zettelkasten: two versions of the \"Machine Man\" in the age of digitalization', in SHS Web of Conferences, 106, p. 04008. Available at: https://doi.org/10.1051/shsconf/202110604008 (Accessed: 23 October 2026)."
    },
    {
      id: 5,
      title: 'What is zettelkasten and how to write "papers" using zettelkasten?',
      type: 'Bài báo khoa học',
      author: 'Arindam Basu (ĐH Canterbury, New Zealand)',
      venue: 'Qeios (Bình duyệt mở, DOI)',
      year: '6/2020',
      score: 8.0,
      tier: 'good',
      tierLabel: 'Khá - Tốt',
      harvard:
        "Basu, A. (2020) 'What is zettelkasten and how to write \"papers\" using zettelkasten?', Qeios, Article, 14 June. Available at: https://doi.org/10.32388/CQ6A0I (Accessed: 23 October 2026)."
    },
    {
      id: 6,
      title: 'Digital Zettelkasten: Principles, Methods, & Examples',
      type: 'Sách hướng dẫn kỹ thuật',
      author: 'David Kadavy',
      venue: 'Kadavy, Inc.',
      year: '2021',
      score: 7.5,
      tier: 'fair',
      tierLabel: 'Khá',
      harvard: 'Kadavy, D. (2021) Digital Zettelkasten: Principles, Methods, & Examples. s.l.: Kadavy, Inc.'
    },
    {
      id: 7,
      title: 'Employing the Zettelkasten Note-taking Method to Foster Socio-Technical Thinking in Engineering Educational Spaces',
      type: 'Bài báo khoa học',
      author: 'C. LaSalle và cs. (ĐH Illinois & Duquesne, Mỹ)',
      venue: 'Kỷ yếu ASEE 2026',
      year: '6/2026',
      score: 9.0,
      tier: 'high',
      tierLabel: 'Rất cao',
      harvard:
        "LaSalle, C., Lawson-Bulten, E., Witmer, A.-P. and Reed, B. (2026) 'Employing the Zettelkasten Note-taking Method to Foster Socio-Technical Thinking in Engineering Educational Spaces', in 2026 ASEE Annual Conference & Exposition. Charlotte, North Carolina: ASEE Conferences. Available at: https://peer.asee.org/employing-the-zettelkasten-note-taking-method-to-foster-socio-technical-thinking-in-engineering-educational-spaces (Accessed: 23 October 2026)."
    },
    {
      id: 8,
      title: 'Own the Context, Rent the Model: Design Principles for a Local, Auditable Research Assistant',
      type: 'Preprint / Nghiên cứu',
      author: 'F.S. Neuberger (Viện DJI, Đức)',
      venue: 'SSRN Electronic Journal (PlumX)',
      year: '8/2026',
      score: 8.5,
      tier: 'good',
      tierLabel: 'Cao',
      harvard:
        "Neuberger, F.S. (2026b) 'Own the Context, Rent the Model: Design Principles for a Local, Auditable Research Assistant for Literature Synthesis and Statistical Analysis', SSRN Electronic Journal, 5 August. Available at: https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7171998 (Accessed: 23 October 2026)."
    },
    {
      id: 9,
      title: 'Permanently Under Construction: Hypertextual Friction in an AI-Augmented Zettelkasten',
      type: 'Bài báo khoa học',
      author: 'David E. Millard (ĐH Southampton, Anh)',
      venue: "ACM HT '26 (DOI)",
      year: '9/2026',
      score: 9.5,
      tier: 'high',
      tierLabel: 'Rất cao',
      harvard:
        "Millard, D.E. (2026) 'Permanently Under Construction: Hypertextual Friction in an AI-Augmented Zettelkasten', in HT '26: Proceedings of the 37th ACM Conference on Hypertext and Social Media, pp. 383–393. Available at: https://doi.org/10.1145/3800935.3830837 (Accessed: 23 October 2026)."
    },
    {
      id: 10,
      title: 'The AI Zettelkasten: An Intermediate Memory for the Literature of a Sociological Subfield',
      type: 'Báo cáo nghiên cứu',
      author: 'Franz Neuberger (Viện DJI, Đức)',
      venue: 'Working Paper DJI / ResearchGate',
      year: '8/2026',
      score: 8.0,
      tier: 'good',
      tierLabel: 'Khá - Tốt',
      harvard:
        'Neuberger, F. (2026a) The AI Zettelkasten: An Intermediate Memory for the Literature of a Sociological Subfield (A Field Report and How-To). Working Paper. Munich: German Youth Institute (DJI). Available at: https://www.researchgate.net/publication/411356580 (Accessed: 23 October 2026).'
    },
    {
      id: 11,
      title: 'A personal knowledge system for responsible learning with artificial intelligence in tourism and hospitality education',
      type: 'Bài báo khoa học',
      author: 'C. Whiting, H. Zhu (ĐH York St John, Anh)',
      venue: 'J. of Teaching in Travel & Tourism (T&F, DOI)',
      year: '5/2026',
      score: 9.5,
      tier: 'high',
      tierLabel: 'Rất cao',
      harvard:
        "Whiting, C. and Zhu, H. (2026) 'A personal knowledge system for responsible learning with artificial intelligence in tourism and hospitality education', Journal of Teaching in Travel & Tourism, pp. 1–9. Available at: https://doi.org/10.1080/15313220.2026.2675273 (Accessed: 23 October 2026)."
    }
  ];

  const PROMPT_TASKS = [
    {
      id: 'zettelkasten',
      label: '1. Tóm tắt The AI Zettelkasten',
      context: 'Bài báo dài 18.622 token của Franz Neuberger (2026) về quản trị tri thức cá nhân kết hợp AI.',
      levels: [
        {
          name: 'Cơ bản',
          badge: 'Vòng 1 · Câu lệnh mở',
          prompt: 'Tóm tắt bài báo "The AI Zettelkasten" của Franz Neuberger.',
          techniques: ['Chưa gán vai trò', 'Chưa giới hạn độ dài', 'Chưa định dạng đầu ra'],
          eval:
            'Đầu ra dài khoảng 950 từ chia thành 7 mục nhỏ. AI nêu được 5 nguyên tắc cốt lõi và số liệu cơ bản (530 bản tóm tắt, 498 PDF, 5.497 wiki-links) nhưng diễn giải còn lan man, khó quét nhanh trọng tâm nghiên cứu.'
        },
        {
          name: 'Cải tiến',
          badge: 'Vòng 2 · Phân cấu trúc',
          prompt:
            'Hãy tóm tắt bài báo "The AI Zettelkasten" của Franz Neuberger và chia thành 3 phần rõ ràng: mục tiêu nghiên cứu, quy trình thực hiện và hạn chế.',
          techniques: ['Chỉ định 3 phần rõ ràng', 'Thu hẹp nội dung trọng tâm'],
          eval:
            'Độ dài rút xuống khoảng 650 từ, bám sát 3 mục yêu cầu và làm rõ mô hình bộ nhớ trung gian với 5 bước trên Obsidian + Claude Code. Tuy nhiên văn bản vẫn thiên về liệt kê và chưa trích xuất các chỉ số kinh tế token.'
        },
        {
          name: 'Nâng cao',
          badge: 'Vòng 3 · Role + CoT + Bảng <350 từ',
          prompt:
            'Đóng vai là một trợ lý nghiên cứu khoa học cấp cao chuyên về Quản trị Tri thức Cá nhân (PKM)... Bước 1: Xác định vấn đề cốt lõi... Bước 2: Tóm lược "The Workflow" nhấn mạnh tương tác Người – AI... Bước 3: Kết luận khả thi (Token Economics) & hạn chế... Trình bày dạng bảng 2 cột (Tiêu chí | Nội dung chính), văn phong học thuật, tối đa 350 từ.',
          techniques: ['Role Prompting', 'Chain-of-Thought (3 bước)', 'Output Constraints (<350 từ, bảng 2 cột)'],
          eval:
            'Tối ưu nhất (~290 từ, bảng 2 cột cô đọng). AI trích xuất chính xác chỉ số Token Economics (nén từ 18.622 xuống 2.164 token — gấp 9,1 lần; chi phí 0,20–1,60 USD/bài) và kết quả kiểm toán lỗi (tỷ lệ bịa đặt giảm từ 6,8% xuống 2,4%, vẫn còn 10,4% nhận định sai).'
        }
      ]
    },
    {
      id: 'llm',
      label: '2. Giải thích khái niệm LLM',
      context: 'Giải thích Mô hình ngôn ngữ lớn (Large Language Model) trực quan cho sinh viên Quản lý thông tin.',
      levels: [
        {
          name: 'Cơ bản',
          badge: 'Vòng 1 · Hỏi định nghĩa thuần',
          prompt: 'Giải thích Mô hình ngôn ngữ lớn (LLM) là gì.',
          techniques: ['Câu hỏi khái quát', 'Chưa định vị người đọc'],
          eval:
            'Đầu ra dài khoảng 150 từ, liệt kê đúng các đại diện như ChatGPT, Gemini, Claude và nhắc tới hiện tượng ảo giác (hallucination), nhưng cách diễn đạt còn khô khan, thiên về định nghĩa kỹ thuật chung.'
        },
        {
          name: 'Cải tiến',
          badge: 'Vòng 2 · Xác định đối tượng',
          prompt:
            'Hãy giải thích khái niệm Mô hình ngôn ngữ lớn (LLM) cho một sinh viên đại học không học chuyên ngành IT. Hãy sử dụng từ ngữ đơn giản và đưa ra một ví dụ minh họa về cách nó hoạt động.',
          techniques: ['Audience Framing (sinh viên không chuyên IT)', 'Yêu cầu ví dụ minh họa'],
          eval:
            'Bố cục 3 phần dễ tiếp cận hơn, song ví dụ về chủ đề "chuyển đổi số" mới dừng ở bề mặt hỏi – đáp giao tiếp, chưa giúp người đọc hiểu bản chất dự đoán từ tiếp theo bên trong mô hình.'
        },
        {
          name: 'Nâng cao',
          badge: 'Vòng 3 · Role + Few-shot + Ẩn dụ',
          prompt:
            'Đóng vai giáo sư môn "Nhập môn Trí tuệ nhân tạo"... giải thích LLM cho sinh viên Quản lý thông tin bằng phép ẩn dụ tương đồng... Ví dụ mẫu: Điện toán đám mây như thuê kho chứa đồ... Cấu trúc: phép ẩn dụ chính + cơ chế dự đoán từ theo xác suất thống kê + 2 ứng dụng thực tế ngành Quản lý thông tin.',
          techniques: ['Role Prompting', 'Few-shot & Analogy', 'Gắn 2 nghiệp vụ Quản lý thông tin'],
          eval:
            'Trực quan và sâu sắc: ví LLM như "người đọc hàng triệu cuốn sách để đoán chữ", minh họa xác suất thống kê qua câu "Hôm nay trời rất..." ("đẹp"/"nóng" so với "quyển sách") và liên hệ trực tiếp 2 ứng dụng ngành Quản lý thông tin (phân loại/lập chỉ mục & tìm kiếm bằng ngôn ngữ tự nhiên).'
        }
      ]
    },
    {
      id: 'cnxkh',
      label: '3. Đề ôn tập CNXHKH',
      context: 'Tạo đề ôn tập chương "Sứ mệnh lịch sử của giai cấp công nhân" môn Chủ nghĩa xã hội khoa học.',
      levels: [
        {
          name: 'Cơ bản',
          badge: 'Vòng 1 · Yêu cầu chung',
          prompt: 'Tạo danh sách 5 câu hỏi trắc nghiệm môn Chủ nghĩa xã hội khoa học.',
          techniques: ['Không khoanh vùng chương', 'Không yêu cầu đáp án/giải thích'],
          eval:
            'Câu hỏi trải dàn toàn môn ở mức độ nhận biết đơn giản, không có đáp án chuẩn kèm giải thích nên ít giá trị tự ôn luyện chuyên sâu.'
        },
        {
          name: 'Cải tiến',
          badge: 'Vòng 2 · Khoanh vùng chương',
          prompt:
            'Hãy tạo 5 câu hỏi trắc nghiệm môn Chủ nghĩa xã hội khoa học, tập trung chương "Sứ mệnh lịch sử của giai cấp công nhân". Cung cấp 4 đáp án và chỉ rõ đáp án đúng.',
          techniques: ['Giới hạn đúng chương', 'Yêu cầu 4 đáp án & đáp án đúng'],
          eval:
            'Bám sát trọng tâm chương và có đáp án giải thích, nhưng các phương án nhiễu còn lộ liễu, người học dễ loại trừ bằng cảm tính thay vì hiểu bản chất lý luận.'
        },
        {
          name: 'Nâng cao',
          badge: 'Vòng 3 · Role + CoT + Tách đề/đáp án',
          prompt:
            'Đóng vai giảng viên đại học kỳ cựu môn Lý luận chính trị... Bước 1: 3 câu trắc nghiệm mức "Thông hiểu" với 3 phương án nhiễu độ lừa cao... Bước 2: 1 câu tự luận mở mức "Vận dụng cao" về giai cấp công nhân Việt Nam hiện nay... Bước 3: Định dạng 2 phần tách biệt ĐỀ BÀI và ĐÁP ÁN (giải thích đúng & phân tích lỗi sai 3 phương án còn lại).',
          techniques: ['Role Prompting', 'Chain-of-Thought', 'Phân mức Bloom (Thông hiểu & Vận dụng cao)'],
          eval:
            'Đạt chuẩn đề thi đại học: phương án nhiễu sắc bén giúp kiểm tra đúng độ hiểu sâu, câu tự luận gắn thực tiễn giai cấp công nhân Việt Nam hiện nay và phần ĐÁP ÁN tách riêng giải thích rõ cả phương án đúng lẫn lỗi sai của 3 phương án còn lại.'
        }
      ]
    }
  ];

  const BAI5_EDITS = [
    {
      id: 'cover',
      title: '1. Trang bìa & Chuẩn hóa font tiếng Việt',
      share: '20% đóng góp cá nhân',
      before:
        'Canva AI tạo trang bìa nhồi nhét nhiều đoạn chữ thừa, dùng font quốc tế bị lỗi dấu tiếng Việt và bảng màu lạnh chưa đồng nhất.',
      after:
        'Em rút gọn toàn bộ chữ thừa trên trang bìa để làm nổi bật tiêu đề "Phát triển kĩ năng mềm cho sinh viên KHXH&NV", đổi sang bộ font hỗ trợ đầy đủ tiếng Việt và phân cấp rõ tiêu đề – nội dung.'
    },
    {
      id: 'content',
      title: '2. Biên tập nội dung gắn thực tế KHXH&NV',
      share: '20% đóng góp cá nhân',
      before:
        'Dàn ý ban đầu từ ChatGPT còn thiên về lý thuyết chung, nhiều câu chữ rập khuôn và thiếu ví dụ sát với sinh viên khối ngành Khoa học Xã hội và Nhân văn.',
      after:
        'Em lược bỏ câu chữ chung chung, viết lại ngắn gọn theo đúng thế mạnh Ngôn ngữ – Thấu cảm – Văn hóa – Tư duy, bổ sung công cụ thực tế (Trello, Google Workspace, Notion) và lộ trình hành động 4 bước.'
    },
    {
      id: 'visual',
      title: '3. Tích hợp ảnh Gemini & Cân đối bố cục',
      share: '20% đóng góp cá nhân',
      before:
        'Đồ họa tự chèn của Canva AI bị lệch tông, một số ảnh Gemini vẫn còn viền nền sáng cần hòa trộn lại lên nền giấy kem ấm.',
      after:
        'Em xóa toàn bộ hình mặc định lạc tông của Canva AI, thay bằng bộ hình minh họa vector đồng bộ tạo từ Google Gemini, xử lý nền và căn chỉnh khoảng trắng – tỷ lệ chữ/hình thoáng mắt trên cả 10 slide.'
    }
  ];

  const BAI6_PRINCIPLES = [
    {
      num: '01',
      title: 'Tư duy độc lập',
      ref: 'Liên hệ Mục 3.3 · Chống lệ thuộc',
      desc: 'Em luôn tự phác thảo luận điểm, dàn ý và góc nhìn cá nhân trước khi đặt câu hỏi cho AI; chỉ dùng AI như công cụ phản biện để tránh thui chột kỹ năng đọc hiểu và viết độc lập.'
    },
    {
      num: '02',
      title: 'Kiểm chứng thông tin',
      ref: 'Liên hệ Mục 3.2 · Tránh ảo giác',
      desc: 'Mọi số liệu, văn bản pháp quy hay nguồn tài liệu AI gợi ý đều được em đối chiếu trực tiếp với cơ sở dữ liệu học thuật uy tín và cổng thông tin chính thống để loại bỏ ảo giác trích dẫn.'
    },
    {
      num: '03',
      title: 'Minh bạch và trích dẫn',
      ref: 'Liên hệ Mục 3.1 · Thông tư 49/2026',
      desc: 'Ghi nhật ký câu lệnh Prompt, khai báo rõ công cụ AI và mục đích sử dụng trong tuyên bố minh bạch để giữ vững ranh giới giữa hỗ trợ học tập hợp lý và gian lận học thuật.'
    },
    {
      num: '04',
      title: 'Bảo mật dữ liệu',
      ref: 'Liên hệ Phần 1 · Chính sách ĐHQGHN',
      desc: 'Tuyệt đối không tải lên hay nhập thông tin cá nhân nhạy cảm, dữ liệu nghiên cứu chưa công bố hoặc tài liệu nội bộ lên các công cụ AI công cộng.'
    },
    {
      num: '05',
      title: 'Tôn trọng bản quyền',
      ref: 'Liên hệ Mục 3.2 · Sở hữu trí tuệ',
      desc: 'Không sao chép nguyên văn đầu ra của AI để nộp bài; luôn diễn giải lại bằng lập luận của bản thân, tôn trọng quyền tác giả và dẫn nguồn tài liệu sơ cấp chuẩn mực.'
    },
    {
      num: '06',
      title: 'Chịu trách nhiệm cuối cùng',
      ref: 'Cam kết cá nhân · Liêm chính',
      desc: 'AI không thể đứng tên tác giả hay gánh trách nhiệm học thuật. Em là người kiểm duyệt cuối cùng và chịu trách nhiệm toàn diện về tính xác thực, đạo đức của mọi sản phẩm nộp.'
    }
  ];

  const ASSIGNMENTS_DATA = [
    /* ====================== BÀI 1 ====================== */
    {
      overviewHtml:
        '<div class="m-overview-grid">' +
          '<div class="m-card">' +
            '<span class="m-card-eyebrow">MỤC TIÊU BÀI TẬP</span>' +
            '<h4>LÀM CHỦ QUẢN LÝ TỆP TIN &amp; THƯ MỤC</h4>' +
            '<p>Rèn luyện thành thạo 12 thao tác nền tảng trên <strong>Windows 11 File Explorer</strong>: khởi tạo thư mục ngoài ổ đĩa hệ thống, tạo – đổi tên tệp chuẩn hóa, phân biệt bản chất giữa <em>Copy</em> và <em>Cut</em>, xử lý xóa tạm thời, xóa vĩnh viễn và khôi phục dữ liệu từ Thùng rác (Recycle Bin).</p>' +
          '</div>' +
          '<div class="m-card">' +
            '<span class="m-card-eyebrow">BỐI CẢNH &amp; CHỦ ĐỀ THỰC HIỆN</span>' +
            '<h4>THỰC HÀNH TRỰC TIẾP TRÊN Ổ ĐĨA D:</h4>' +
            '<p>Em thực hành xây dựng cấu trúc <code>D:\\ThucHanh_NguyenThiChuc\\TaiLieu</code>, thao tác tuần tự trên hai tệp văn bản <code>GhiChuQuanTrong.txt</code> và <code>DiChuyen.txt</code>, đồng thời ghi lại đầy đủ ảnh chụp minh chứng từng bước cho học phần <strong>VNU1001 K70 13</strong>.</p>' +
          '</div>' +
        '</div>' +
        '<div class="m-reflection-box">' +
          '<h4>&#10022; BÀI HỌC RÚT RA &amp; TỰ PHẢN TƯ CÁ NHÂN</h4>' +
          '<p>Qua bài thực hành đầu tiên, em nhận ra việc tổ chức tệp tin ngoài ổ đĩa hệ thống (ổ D:) và đặt tên không dấu liền mạch (<code>ThucHanh_NguyenThiChuc</code>) không chỉ giúp tìm kiếm nhanh mà còn bảo vệ dữ liệu học tập an toàn khi máy tính gặp sự cố hệ điều hành. Đặc biệt, thao tác thử nghiệm <code>Delete</code> so với <code>Shift + Delete</code> giúp em hình thành thói quen kiểm tra kỹ trước khi xóa vĩnh viễn tài liệu quan trọng.</p>' +
          '<div class="m-tags-row">' +
            '<span class="m-chip">Windows 11 File Explorer</span>' +
            '<span class="m-chip">Quy tắc đặt tên tệp</span>' +
            '<span class="m-chip">Copy vs Cut</span>' +
            '<span class="m-chip">Delete vs Shift+Delete</span>' +
          '</div>' +
        '</div>',
      detailsHtml:
        '<div class="m-section-block">' +
          '<h4><span class="step-num">1</span> 12 BƯỚC THỰC HÀNH CHUẨN TRÊN WINDOWS 11 FILE EXPLORER</h4>' +
          '<ol class="m-step-grid">' +
            '<li class="m-step-item"><span class="m-step-num">01</span><span>Mở <strong>File Explorer</strong> bằng tổ hợp phím <code>Windows + E</code> hoặc biểu tượng thư mục trên thanh tác vụ.</span></li>' +
            '<li class="m-step-item"><span class="m-step-num">02</span><span>Vào <code>This PC</code> &rarr; chọn ổ đĩa dữ liệu không phải ổ hệ thống (<code>New Volume (D:)</code>).</span></li>' +
            '<li class="m-step-item"><span class="m-step-num">03</span><span>Tạo thư mục mới (<code>New &rarr; Folder</code>) đặt tên <code>ThucHanh_NguyenThiChuc</code>.</span></li>' +
            '<li class="m-step-item"><span class="m-step-num">04</span><span>Nhấp đúp mở vào bên trong <code>D:\\ThucHanh_NguyenThiChuc</code>.</span></li>' +
            '<li class="m-step-item"><span class="m-step-num">05</span><span>Tạo tệp văn bản mới (<code>New &rarr; Text Document</code>) đặt tên <code>GhiChu.txt</code>.</span></li>' +
            '<li class="m-step-item"><span class="m-step-num">06</span><span>Đổi tên (<code>F2</code> / Rename) tệp <code>GhiChu.txt</code> thành <code>GhiChuQuanTrong.txt</code>.</span></li>' +
            '<li class="m-step-item"><span class="m-step-num">07</span><span>Tạo thư mục con <code>TaiLieu</code> ngay bên trong <code>ThucHanh_NguyenThiChuc</code>.</span></li>' +
            '<li class="m-step-item"><span class="m-step-num">08</span><span><strong>Copy</strong> (<code>Ctrl+C</code>) và <strong>Paste</strong> (<code>Ctrl+V</code>) <code>GhiChuQuanTrong.txt</code> vào <code>TaiLieu</code> (giữ nguyên bản gốc).</span></li>' +
            '<li class="m-step-item"><span class="m-step-num">09</span><span>Tạo tệp <code>DiChuyen.txt</code> ở thư mục gốc, dùng <strong>Cut</strong> (<code>Ctrl+X</code>) &amp; <strong>Paste</strong> chuyển hẳn vào <code>TaiLieu</code>.</span></li>' +
            '<li class="m-step-item"><span class="m-step-num">10</span><span>Xóa thường (<code>Delete</code>) tệp <code>GhiChuQuanTrong.txt</code> trong <code>TaiLieu</code> &rarr; tệp chuyển vào <strong>Recycle Bin</strong>.</span></li>' +
            '<li class="m-step-item"><span class="m-step-num">11</span><span>Xóa vĩnh viễn (<code>Shift + Delete</code>) <code>DiChuyen.txt</code> &rarr; xác nhận cảnh báo, xóa hẳn không qua Thùng rác.</span></li>' +
            '<li class="m-step-item"><span class="m-step-num">12</span><span>Mở <strong>Recycle Bin</strong>, nhấp chuột phải vào <code>GhiChuQuanTrong.txt</code> chọn <strong>Restore</strong> &rarr; tệp trở về đúng <code>TaiLieu</code>.</span></li>' +
          '</ol>' +
        '</div>' +
        '<div class="m-section-block">' +
          '<h4><span class="step-num">2</span> PHÂN BIỆT 2 CẶP THAO TÁC CỐT LÕI</h4>' +
          '<div class="m-table-wrap">' +
            '<table class="m-table">' +
              '<thead><tr><th>Cặp thao tác</th><th>Phím tắt</th><th>Tác động thực tế</th><th>Ứng dụng quản lý học liệu</th></tr></thead>' +
              '<tbody>' +
                '<tr><td><strong>Copy vs Cut</strong></td><td><code>Ctrl+C</code> / <code>Ctrl+X</code></td><td>Copy nhân bản tệp ở cả 2 nơi; Cut chuyển hẳn tệp sang thư mục đích và xóa ở nguồn.</td><td>Dùng Copy khi sao lưu dự phòng; dùng Cut khi sắp xếp lại tài liệu môn học.</td></tr>' +
                '<tr><td><strong>Delete vs Shift + Delete</strong></td><td><code>Del</code> / <code>Shift+Del</code></td><td>Delete đưa tệp vào Recycle Bin (có thể Restore); Shift+Delete xóa vĩnh viễn ngay lập tức.</td><td>Ưu tiên xóa thường để an toàn; chỉ dùng Shift+Delete cho tệp rác dung lượng lớn đã kiểm tra kỹ.</td></tr>' +
              '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>',
      labHtml:
        '<div class="minilab-shell">' +
          '<div class="minilab-header">' +
            '<div>' +
              '<span class="minilab-badge">MINI-LAB TƯƠNG TÁC · BÀI 1</span>' +
              '<h4 class="minilab-title">MÔ PHỎNG WINDOWS 11 FILE EXPLORER</h4>' +
              '<p class="minilab-sub">Bấm các nút thao tác bên dưới để kiểm chứng trực tiếp sự khác biệt giữa Copy, Cut, Xóa thường, Shift + Delete và Restore.</p>' +
            '</div>' +
            '<button type="button" class="win-act-btn" data-w1-act="reset">&#8635; Làm lại từ đầu</button>' +
          '</div>' +
          '<p class="minilab-guide-tip"><strong>Gợi ý:</strong> Hãy bấm <strong>&ldquo;Copy vào TaiLieu&rdquo;</strong> hoặc <strong>&ldquo;Cut DiChuyen.txt&rdquo;</strong> trước để kích hoạt các nút Xóa / Khôi phục.</p>' +
          '<div class="win-window">' +
            '<div class="win-titlebar">' +
              '<span>&#128193; File Explorer &mdash; D:\\ThucHanh_NguyenThiChuc</span>' +
              '<span class="win-dots"><i style="background:#FEE686"></i><i style="background:#BFAEE3"></i><i style="background:#FEC5E6"></i></span>' +
            '</div>' +
            '<div class="win-addressbar"><span>This PC &rsaquo; New Volume (D:) &rsaquo; ThucHanh_NguyenThiChuc &rsaquo; TaiLieu</span></div>' +
            '<div class="win-toolbar">' +
              '<button type="button" class="win-act-btn" data-w1-act="copy">&#128203; Copy vào TaiLieu</button>' +
              '<button type="button" class="win-act-btn" data-w1-act="cut">&#9986; Cut DiChuyen.txt</button>' +
              '<button type="button" class="win-act-btn win-act-danger" data-w1-act="del">&#128465; Xóa vào Thùng rác</button>' +
              '<button type="button" class="win-act-btn win-act-danger" data-w1-act="shiftdel">&#9888; Shift + Delete</button>' +
              '<button type="button" class="win-act-btn win-act-restore" data-w1-act="restore">&#8634; Khôi phục (Restore)</button>' +
            '</div>' +
            '<div class="win-panes">' +
              '<div class="win-pane"><div class="win-pane-head">D:\\ThucHanh_NguyenThiChuc</div><div data-w1-pane="root"></div></div>' +
              '<div class="win-pane"><div class="win-pane-head">...\\TaiLieu (Thư mục con)</div><div data-w1-pane="tailieu"></div></div>' +
              '<div class="win-pane"><div class="win-pane-head">&#128465; Recycle Bin (Thùng rác)</div><div data-w1-pane="recycle"></div></div>' +
            '</div>' +
            '<div class="win-log-bar" data-w1-log>Trạng thái ban đầu: Em đã tạo sẵn GhiChuQuanTrong.txt, DiChuyen.txt và thư mục con TaiLieu. Hãy bấm thử từng thao tác!</div>' +
          '</div>' +
        '</div>',
      bindLab: function (container) {
        const state = {
          root: ['GhiChuQuanTrong.txt', 'DiChuyen.txt'],
          tailieu: [],
          recycle: [],
          log: 'Trạng thái ban đầu: Em đã tạo sẵn GhiChuQuanTrong.txt, DiChuyen.txt và thư mục con TaiLieu. Hãy bấm thử từng thao tác!'
        };

        function renderFiles(list, emptyText) {
          if (list.length === 0) return '<span class="win-empty">' + emptyText + '</span>';
          return list
            .map(function (name) {
              return '<div class="win-file-chip"><span>&#128196; ' + escapeHtml(name) + '</span><span>TXT</span></div>';
            })
            .join('');
        }

        function update() {
          const rootEl = container.querySelector('[data-w1-pane="root"]');
          const tlEl = container.querySelector('[data-w1-pane="tailieu"]');
          const rcEl = container.querySelector('[data-w1-pane="recycle"]');
          const logEl = container.querySelector('[data-w1-log]');

          if (rootEl) rootEl.innerHTML = renderFiles(state.root, '(Trống)');
          if (tlEl) tlEl.innerHTML = renderFiles(state.tailieu, '(Chưa có tệp nào)');
          if (rcEl) rcEl.innerHTML = renderFiles(state.recycle, '(Thùng rác trống)');
          if (logEl) logEl.textContent = state.log;

          const copyBtn = container.querySelector('[data-w1-act="copy"]');
          const cutBtn = container.querySelector('[data-w1-act="cut"]');
          const delBtn = container.querySelector('[data-w1-act="del"]');
          const shiftBtn = container.querySelector('[data-w1-act="shiftdel"]');
          const restoreBtn = container.querySelector('[data-w1-act="restore"]');

          if (copyBtn) copyBtn.disabled = state.tailieu.indexOf('GhiChuQuanTrong.txt') !== -1;
          if (cutBtn) cutBtn.disabled = state.root.indexOf('DiChuyen.txt') === -1;
          if (delBtn) delBtn.disabled = state.tailieu.indexOf('GhiChuQuanTrong.txt') === -1;
          if (shiftBtn) shiftBtn.disabled = state.tailieu.indexOf('DiChuyen.txt') === -1;
          if (restoreBtn) restoreBtn.disabled = state.recycle.indexOf('GhiChuQuanTrong.txt') === -1;
        }

        container.addEventListener('click', function (ev) {
          const btn = ev.target.closest('[data-w1-act]');
          if (!btn || btn.disabled) return;
          const act = btn.getAttribute('data-w1-act');

          if (act === 'copy') {
            if (state.tailieu.indexOf('GhiChuQuanTrong.txt') === -1) {
              state.tailieu.push('GhiChuQuanTrong.txt');
              state.log = '✓ Copy (Ctrl+C -> Ctrl+V): Đã sao chép GhiChuQuanTrong.txt vào TaiLieu. Bản gốc trong thư mục cha vẫn được giữ nguyên!';
            }
          } else if (act === 'cut') {
            const idx = state.root.indexOf('DiChuyen.txt');
            if (idx !== -1) {
              state.root.splice(idx, 1);
              if (state.tailieu.indexOf('DiChuyen.txt') === -1) state.tailieu.push('DiChuyen.txt');
              state.log = '✓ Cut (Ctrl+X -> Ctrl+V): Đã di chuyển hẳn DiChuyen.txt sang TaiLieu (tệp biến mất khỏi thư mục gốc).';
            }
          } else if (act === 'del') {
            const idx = state.tailieu.indexOf('GhiChuQuanTrong.txt');
            if (idx !== -1) {
              state.tailieu.splice(idx, 1);
              if (state.recycle.indexOf('GhiChuQuanTrong.txt') === -1) state.recycle.push('GhiChuQuanTrong.txt');
              state.log = '✓ Delete: Đã xóa tạm GhiChuQuanTrong.txt khỏi TaiLieu và chuyển vào Recycle Bin (vẫn có thể khôi phục).';
            }
          } else if (act === 'shiftdel') {
            const idx = state.tailieu.indexOf('DiChuyen.txt');
            if (idx !== -1) {
              state.tailieu.splice(idx, 1);
              state.log = '⚠ Shift + Delete: Đã xóa VĨNH VIỄN DiChuyen.txt khỏi hệ thống — không đi qua Recycle Bin nên không thể Restore!';
            }
          } else if (act === 'restore') {
            const idx = state.recycle.indexOf('GhiChuQuanTrong.txt');
            if (idx !== -1) {
              state.recycle.splice(idx, 1);
              if (state.tailieu.indexOf('GhiChuQuanTrong.txt') === -1) state.tailieu.push('GhiChuQuanTrong.txt');
              state.log = '✓ Restore: Đã khôi phục thành công GhiChuQuanTrong.txt từ Recycle Bin trở lại đúng D:\\ThucHanh_NguyenThiChuc\\TaiLieu!';
            }
          } else if (act === 'reset') {
            state.root = ['GhiChuQuanTrong.txt', 'DiChuyen.txt'];
            state.tailieu = [];
            state.recycle = [];
            state.log = '↺ Đã đặt lại mô phỏng về trạng thái ban đầu.';
          }

          update();
        });

        update();
      }
    },

    /* ====================== BÀI 2 ====================== */
    {
      overviewHtml:
        '<div class="m-overview-grid">' +
          '<div class="m-card">' +
            '<span class="m-card-eyebrow">MỤC TIÊU BÀI TẬP</span>' +
            '<h4>TÌM KIẾM &amp; THẨM ĐỊNH NGUỒN HỌC THUẬT</h4>' +
            '<p>Thành thạo chiến lược tìm kiếm tài liệu khoa học bằng toán tử Boolean và cụm từ chính xác, chấm điểm độ tin cậy nguồn tin theo tiêu chí học thuật và lập danh mục tài liệu tham khảo chuẩn <strong>Harvard</strong>.</p>' +
          '</div>' +
          '<div class="m-card">' +
            '<span class="m-card-eyebrow">CHỦ ĐỀ NGHIÊN CỨU</span>' +
            '<h4>PHƯƠNG PHÁP ZETTELKASTEN CHO SINH VIÊN QLTT</h4>' +
            '<p>Đề tài: <em>&ldquo;Áp dụng phương pháp ghi chú mạng lưới Zettelkasten nhằm khắc phục tình trạng phân mảnh kiến thức của sinh viên ngành Quản lý thông tin, Trường ĐH KHXH&amp;NV – ĐHQGHN&rdquo;</em> (giai đoạn tài liệu <strong>2020–2026</strong>).</p>' +
          '</div>' +
        '</div>' +
        '<div class="m-reflection-box">' +
          '<h4>&#10022; BÀI HỌC RÚT RA &amp; TỰ PHẢN TƯ CÁ NHÂN</h4>' +
          '<p>Quá trình sàng lọc 11 nguồn tài liệu quốc tế giúp em hiểu rõ sự khác biệt giữa bài báo có phản biện kín (peer-reviewed có DOI trên ACM, IJET, Taylor &amp; Francis) với nguồn preprint (SSRN, Qeios) hay sách hướng dẫn thực hành. Em rèn được kỹ năng đánh giá nguồn tin bằng chứng cứ khách quan thay vì tin vào thứ hạng tìm kiếm mặc định.</p>' +
          '<div class="m-tags-row">' +
            '<span class="m-chip">Google Scholar</span>' +
            '<span class="m-chip">ACM · ASEE · SSRN</span>' +
            '<span class="m-chip">11 nguồn học thuật (7.5–9.5/10)</span>' +
            '<span class="m-chip">Trích dẫn chuẩn Harvard</span>' +
          '</div>' +
        '</div>',
      detailsHtml:
        '<div class="m-section-block">' +
          '<h4><span class="step-num">1</span> CHIẾN LƯỢC TỪ KHÓA &amp; 5 NHÓM NGUỒN HỌC THUẬT</h4>' +
          '<p style="font-size:0.88rem;margin-bottom:10px;">Từ khóa &amp; toán tử chính: <code>"Zettelkasten"</code>, <code>"Digital Zettelkasten" AND "Personal Knowledge Management"</code>, <code>"AI Zettelkasten"</code> (ưu tiên tiếng Anh giai đoạn 2020–2026).</p>' +
          '<div class="m-insight-grid">' +
            '<div class="m-insight-card"><strong>CSDL &amp; Tạp chí chuyên ngành</strong><p>Google Scholar, <em>International Journal of Electronics and Telecommunications (IJET)</em>, <em>Journal of Teaching in Travel &amp; Tourism (T&amp;F)</em>.</p></div>' +
            '<div class="m-insight-card"><strong>Kỷ yếu hội thảo quốc tế</strong><p>ACM Digital Library (HT \'26), ASEE Annual Conference (2023 &amp; 2026), SHS Web of Conferences.</p></div>' +
            '<div class="m-insight-card"><strong>Sách chuyên khảo &amp; Nguồn mở</strong><p>Sách của Sönke Ahrens &amp; David Kadavy; nguồn học thuật mở SSRN, Qeios và ResearchGate (Viện DJI Đức).</p></div>' +
          '</div>' +
        '</div>' +
        '<div class="m-section-block">' +
          '<h4><span class="step-num">2</span> ĐÁNH GIÁ 3 NHÓM ĐỘ TIN CẬY TRONG 11 TÀI LIỆU</h4>' +
          '<div class="m-insight-grid">' +
            '<div class="m-insight-card"><strong>Nhóm Rất cao (9.0–9.5/10 · 5 nguồn)</strong><p>Phản biện kín khắt khe, tác giả là GS/TS đại học lớn, cập nhật 2025–2026 (Romaniuk, Millard, Whiting &amp; Zhu, Ahrens, LaSalle). Hạn chế: một số bài hẹp bối cảnh ngành.</p></div>' +
            '<div class="m-insight-card"><strong>Nhóm Cao &amp; Khá tốt (8.0–8.5/10 · 5 nguồn)</strong><p>Dữ liệu rất mới về AI + Zettelkasten từ Viện DJI (Đức), ĐH Illinois, ĐH Canterbury. Hạn chế: preprint/bình duyệt mở chưa qua kiểm duyệt tạp chí lần cuối.</p></div>' +
            '<div class="m-insight-card"><strong>Nhóm Khá (7.5/10 · 1 nguồn)</strong><p>Sách hướng dẫn kỹ thuật của David Kadavy trực quan, dễ áp dụng thiết lập phần mềm; hạn chế là thiên về kinh nghiệm cá nhân và thiếu khảo sát thực nghiệm rộng.</p></div>' +
          '</div>' +
        '</div>',
      labHtml:
        '<div class="minilab-shell">' +
          '<div class="minilab-header">' +
            '<div>' +
              '<span class="minilab-badge">MINI-LAB TƯƠNG TÁC · BÀI 2</span>' +
              '<h4 class="minilab-title">TRA CỨU &amp; LỌC 11 NGUỒN ZETTELKASTEN + TRÍCH DẪN HARVARD</h4>' +
              '<p class="minilab-sub">Chọn bộ lọc mức độ tin cậy bên dưới và bấm <strong>Trích dẫn</strong> ở từng dòng để xem trích dẫn chuẩn Harvard chính xác từ báo cáo.</p>' +
            '</div>' +
          '</div>' +
          '<div class="zettel-filter-bar">' +
            '<button type="button" class="zettel-filter-btn is-active" data-z-filter="all">Tất cả (11)</button>' +
            '<button type="button" class="zettel-filter-btn" data-z-filter="high">Rất cao 9.0&ndash;9.5 (5)</button>' +
            '<button type="button" class="zettel-filter-btn" data-z-filter="good">Cao &amp; Khá tốt 8.0&ndash;8.5 (5)</button>' +
            '<button type="button" class="zettel-filter-btn" data-z-filter="fair">Khá 7.5 (1)</button>' +
          '</div>' +
          '<div class="m-table-wrap">' +
            '<table class="m-table zettel-table">' +
              '<thead><tr><th>#</th><th>Tên tài liệu</th><th>Tác giả &amp; Nguồn / DOI</th><th>Năm</th><th>Điểm</th><th>Harvard</th></tr></thead>' +
              '<tbody data-z-tbody></tbody>' +
            '</table>' +
          '</div>' +
        '</div>',
      bindLab: function (container) {
        let currentFilter = 'all';
        let selectedCiteId = null;

        function renderRows() {
          const tbody = container.querySelector('[data-z-tbody]');
          if (!tbody) return;
          const filtered = ZETTEL_SOURCES.filter(function (s) {
            return currentFilter === 'all' || s.tier === currentFilter;
          });

          tbody.innerHTML = filtered
            .map(function (s) {
              const scoreCls = s.tier === 'high' ? 'score-high' : s.tier === 'good' ? 'score-good' : 'score-fair';
              const isOpen = selectedCiteId === s.id;
              const mainRow =
                '<tr class="' + (isOpen ? 'zettel-row-active' : '') + '">' +
                  '<td><strong>' + s.id + '</strong></td>' +
                  '<td><strong>' + escapeHtml(s.title) + '</strong><br><span style="font-size:0.75rem;color:var(--ink-muted);">' + escapeHtml(s.type) + '</span></td>' +
                  '<td>' + escapeHtml(s.author) + '<br><span style="font-size:0.76rem;color:var(--ink-muted);">' + escapeHtml(s.venue) + '</span></td>' +
                  '<td style="white-space:nowrap;">' + escapeHtml(s.year) + '</td>' +
                  '<td><span class="zettel-score-pill ' + scoreCls + '">' + s.score.toFixed(1) + '/10</span></td>' +
                  '<td><button type="button" class="zettel-cite-btn' + (isOpen ? ' is-open' : '') + '" data-z-cite="' + s.id + '">' + (isOpen ? 'Ẩn trích dẫn' : 'Xem trích dẫn') + '</button></td>' +
                '</tr>';

              if (!isOpen) return mainRow;

              const citeRow =
                '<tr class="zettel-cite-row">' +
                  '<td colspan="6">' +
                    '<div class="zettel-cite-inline">' +
                      '<div class="zettel-cite-inline-head">' +
                        '<strong>TRÍCH DẪN CHUẨN HARVARD &middot; TÀI LIỆU #' + s.id + '</strong>' +
                        '<button type="button" class="zettel-copy-btn" data-z-copy="' + s.id + '">Sao chép trích dẫn</button>' +
                      '</div>' +
                      '<div class="zettel-cite-inline-text">[' + s.id + '] ' + escapeHtml(s.harvard) + '</div>' +
                    '</div>' +
                  '</td>' +
                '</tr>';

              return mainRow + citeRow;
            })
            .join('');
        }

        container.addEventListener('click', function (ev) {
          const filterBtn = ev.target.closest('[data-z-filter]');
          if (filterBtn) {
            currentFilter = filterBtn.getAttribute('data-z-filter') || 'all';
            Array.from(container.querySelectorAll('[data-z-filter]')).forEach(function (b) {
              b.classList.toggle('is-active', b === filterBtn);
            });
            renderRows();
            return;
          }

          const copyBtn = ev.target.closest('[data-z-copy]');
          if (copyBtn) {
            const copyId = parseInt(copyBtn.getAttribute('data-z-copy') || '0', 10);
            const found = ZETTEL_SOURCES.find(function (s) {
              return s.id === copyId;
            });
            if (found) {
              const citeStr = found.harvard;
              const onCopied = function () {
                copyBtn.textContent = 'Đã sao chép ✓';
                copyBtn.classList.add('is-copied');
                window.setTimeout(function () {
                  copyBtn.textContent = 'Sao chép trích dẫn';
                  copyBtn.classList.remove('is-copied');
                }, 1800);
              };
              if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(citeStr).then(onCopied).catch(onCopied);
              } else {
                const ta = document.createElement('textarea');
                ta.value = citeStr;
                ta.style.position = 'fixed';
                ta.style.opacity = '0';
                document.body.appendChild(ta);
                ta.select();
                try {
                  document.execCommand('copy');
                } catch (e) {}
                document.body.removeChild(ta);
                onCopied();
              }
            }
            return;
          }

          const citeBtn = ev.target.closest('[data-z-cite]');
          if (citeBtn) {
            const id = parseInt(citeBtn.getAttribute('data-z-cite') || '0', 10);
            selectedCiteId = selectedCiteId === id ? null : id;
            renderRows();
          }
        });

        renderRows();
      }
    },

    /* ====================== BÀI 3 ====================== */
    {
      overviewHtml:
        '<div class="m-overview-grid">' +
          '<div class="m-card">' +
            '<span class="m-card-eyebrow">MỤC TIÊU BÀI TẬP</span>' +
            '<h4>TINH CHỈNH PROMPT QUA 3 CẤP ĐỘ</h4>' +
            '<p>Thực nghiệm quy trình cải tiến câu lệnh Prompt lặp lại qua 3 phiên bản (<strong>Cơ bản &rarr; Cải tiến &rarr; Nâng cao</strong>) trên ChatGPT, phân tích nguyên nhân nâng cao chất lượng đầu ra và đúc kết bộ nguyên tắc viết Prompt cá nhân.</p>' +
          '</div>' +
          '<div class="m-card">' +
            '<span class="m-card-eyebrow">3 TÁC VỤ THỰC NGHIỆM</span>' +
            '<h4>TÓM TẮT · GIẢI THÍCH · RA ĐỀ ÔN TẬP</h4>' +
            '<p>Em áp dụng thực tế cho 3 bài toán học tập đại học: (1) Tóm tắt bài báo <em>The AI Zettelkasten</em> (18.622 token); (2) Giải thích khái niệm <em>LLM</em> cho sinh viên Quản lý thông tin; (3) Thiết kế bộ câu hỏi ôn tập môn <em>Chủ nghĩa xã hội khoa học</em>.</p>' +
          '</div>' +
        '</div>' +
        '<div class="m-reflection-box">' +
          '<h4>&#10022; BÀI HỌC RÚT RA &amp; TỰ PHẢN TƯ CÁ NHÂN</h4>' +
          '<p>Bài thực hành giúp em thay đổi hoàn toàn cách giao tiếp với AI: chất lượng câu trả lời phụ thuộc trực tiếp vào độ rõ của vai trò, đối tượng đọc, tư duy từng bước (Chain-of-Thought) và ràng buộc định dạng. Đồng thời, số liệu kiểm toán từ bài báo <em>The AI Zettelkasten</em> (2,4% bịa đặt, 10,4% nhận định sai) nhắc nhở em luôn giữ vai trò <strong>Human-in-the-loop</strong> để kiểm chứng chéo.</p>' +
          '<div class="m-tags-row">' +
            '<span class="m-chip">Role &amp; Audience</span>' +
            '<span class="m-chip">Chain-of-Thought</span>' +
            '<span class="m-chip">Few-shot &amp; Analogy</span>' +
            '<span class="m-chip">Output Constraints</span>' +
          '</div>' +
        '</div>',
      detailsHtml:
        '<div class="m-section-block">' +
          '<h4><span class="step-num">1</span> 3 LÝ DO PROMPT NÂNG CAO VƯỢT TRỘI</h4>' +
          '<div class="m-insight-grid">' +
            '<div class="m-insight-card"><strong>1. Thu hẹp không gian ngữ nghĩa</strong><p>Gán vai trò (Role) và định vị người đọc (Audience Framing) giúp AI chọn đúng giọng văn học thuật, thuật ngữ ngành và mức độ chuyên sâu.</p></div>' +
            '<div class="m-insight-card"><strong>2. Kiểm soát chiều sâu lập luận</strong><p>Kết hợp Chain-of-Thought (chia 3 bước tư duy) và Few-shot/Analogy buộc mô hình xử lý logic từng tầng thay vì trả lời hời hợt.</p></div>' +
            '<div class="m-insight-card"><strong>3. Ràng buộc định dạng &amp; Phản biện</strong><p>Đặt giới hạn từ (&lt;350 từ), bảng 2 cột hoặc tách đề – đáp án giúp kết quả sắc nét, đồng thời luôn kiểm chứng trước giới hạn sai số của AI.</p></div>' +
          '</div>' +
        '</div>' +
        '<div class="m-section-block">' +
          '<h4><span class="step-num">2</span> BỘ 5 NGUYÊN TẮC VIẾT PROMPT CỐT LÕI CỦA EM</h4>' +
          '<ol class="m-step-grid">' +
            '<li class="m-step-item"><span class="m-step-num">01</span><span><strong>R-A (Role &amp; Audience):</strong> Xác định rõ AI đóng vai chuyên gia nào và đang viết cho đối tượng nào.</span></li>' +
            '<li class="m-step-item"><span class="m-step-num">02</span><span><strong>CoT (Chain-of-Thought):</strong> Chia tác vụ phức tạp thành từng bước tuần tự (Bước 1 &rarr; Bước 2 &rarr; Bước 3).</span></li>' +
            '<li class="m-step-item"><span class="m-step-num">03</span><span><strong>Few-shot &amp; Analogy:</strong> Cung cấp ví dụ mẫu hoặc phép ẩn dụ tương đồng để định hướng phong cách diễn đạt.</span></li>' +
            '<li class="m-step-item"><span class="m-step-num">04</span><span><strong>F-C (Format &amp; Constraints):</strong> Ràng buộc cấu trúc trình bày (bảng, tách đề/đáp án, giới hạn số từ).</span></li>' +
            '<li class="m-step-item"><span class="m-step-num">05</span><span><strong>Human-in-the-loop:</strong> Tinh chỉnh lặp qua 3 vòng và kiểm chứng chéo mọi con số, trích dẫn do AI xuất ra.</span></li>' +
          '</ol>' +
        '</div>',
      labHtml:
        '<div class="minilab-shell minilab-shell-p3">' +
          '<div class="minilab-header">' +
            '<div>' +
              '<span class="minilab-badge">MINI-LAB TƯƠNG TÁC · BÀI 3</span>' +
              '<h4 class="minilab-title">SO SÁNH TIẾN HÓA PROMPT 3 CẤP ĐỘ &times; 3 TÁC VỤ</h4>' +
              '<p class="minilab-sub">Chọn tác vụ học tập và bấm chuyển giữa <strong>Cơ bản &rarr; Cải tiến &rarr; Nâng cao</strong> để đối chiếu nguyên văn Prompt và đánh giá kết quả từ ChatGPT.</p>' +
            '</div>' +
          '</div>' +
          '<div class="prompt-task-bar" data-p3-tasks></div>' +
          '<div class="prompt-level-bar" data-p3-levels></div>' +
          '<div data-p3-stage></div>' +
        '</div>',
      bindLab: function (container) {
        let taskIdx = 0;
        let levelIdx = 2;

        function render() {
          const task = PROMPT_TASKS[taskIdx];
          const lvl = task.levels[levelIdx];

          const tasksBar = container.querySelector('[data-p3-tasks]');
          const levelsBar = container.querySelector('[data-p3-levels]');
          const stage = container.querySelector('[data-p3-stage]');

          if (tasksBar) {
            tasksBar.innerHTML = PROMPT_TASKS.map(function (t, i) {
              return (
                '<button type="button" class="prompt-switch-btn' +
                (i === taskIdx ? ' is-active' : '') +
                '" data-p3-task="' +
                i +
                '">' +
                escapeHtml(t.label) +
                '</button>'
              );
            }).join('');
          }

          if (levelsBar) {
            levelsBar.innerHTML = task.levels
              .map(function (l, i) {
                return (
                  '<button type="button" class="prompt-level-btn' +
                  (i === levelIdx ? ' is-active' : '') +
                  '" data-p3-level="' +
                  i +
                  '">Cấp ' +
                  (i + 1) +
                  ': ' +
                  escapeHtml(l.name) +
                  '</button>'
                );
              })
              .join('');
          }

          if (stage) {
            stage.innerHTML =
              '<p style="font-size:0.84rem;color:var(--ink-muted);margin-bottom:10px;"><strong>Bối cảnh:</strong> ' +
              escapeHtml(task.context) +
              '</p>' +
              '<div class="prompt-stage-grid">' +
                '<div class="prompt-code-card">' +
                  '<span class="m-card-eyebrow">' + escapeHtml(lvl.badge) + '</span>' +
                  '<h4 style="font-size:0.8rem;margin:0 0 6px;">CÂU LỆNH PROMPT ĐÃ DÙNG</h4>' +
                  '<div class="prompt-quote">&ldquo;' + escapeHtml(lvl.prompt) + '&rdquo;</div>' +
                  '<div class="m-tags-row">' +
                    lvl.techniques
                      .map(function (tech) {
                        return '<span class="m-chip">' + escapeHtml(tech) + '</span>';
                      })
                      .join('') +
                  '</div>' +
                '</div>' +
                '<div class="prompt-eval-card">' +
                  '<span class="m-card-eyebrow">ĐÁNH GIÁ ĐẦU RA CHATGPT</span>' +
                  '<h4 style="font-size:0.8rem;margin:0 0 8px;">CHẤT LƯỢNG &amp; ĐIỂM CẢI THIỆN</h4>' +
                  '<p style="font-size:0.88rem;line-height:1.62;margin:0;">' + escapeHtml(lvl.eval) + '</p>' +
                '</div>' +
              '</div>';
          }
        }

        container.addEventListener('click', function (ev) {
          const tBtn = ev.target.closest('[data-p3-task]');
          if (tBtn) {
            taskIdx = parseInt(tBtn.getAttribute('data-p3-task') || '0', 10);
            render();
            return;
          }
          const lBtn = ev.target.closest('[data-p3-level]');
          if (lBtn) {
            levelIdx = parseInt(lBtn.getAttribute('data-p3-level') || '0', 10);
            render();
          }
        });

        render();
      }
    },

    /* ====================== BÀI 4 ====================== */
    {
      overviewHtml:
        '<div class="m-overview-grid">' +
          '<div class="m-card">' +
            '<span class="m-card-eyebrow">MỤC TIÊU BÀI TẬP</span>' +
            '<h4>VẬN DỤNG ĐỒNG BỘ CÔNG CỤ HỢP TÁC SỐ</h4>' +
            '<p>Phối hợp nhịp nhàng hệ sinh thái <strong>Google Workspace</strong> (Docs, Meet, Drive) để đồng biên tập tài liệu, điều phối họp nhóm trực tuyến và xây dựng cây thư mục 4 cấp chuẩn hóa cho dự án nhóm.</p>' +
          '</div>' +
          '<div class="m-card">' +
            '<span class="m-card-eyebrow">DỰ ÁN NHÓM THỰC TẾ</span>' +
            '<h4>QUẢN LÝ DỰ ÁN NHỎ TRÊN TRELLO (NHÓM 26)</h4>' +
            '<p>Cùng 5 thành viên trong Nhóm 26 triển khai chủ đề <em>&ldquo;Thiết lập và quản lý một dự án nhỏ trên Trello&rdquo;</em> trong 4 mốc tiến độ rõ ràng từ <strong>09/11/2026</strong> đến <strong>12/11/2026</strong>.</p>' +
          '</div>' +
        '</div>' +
        '<div class="m-reflection-box">' +
          '<h4>&#10022; BÀI HỌC RÚT RA &amp; TỰ PHẢN TƯ CÁ NHÂN</h4>' +
          '<p>Làm việc nhóm trực tuyến chỉ thực sự hiệu quả khi đi kèm kỷ luật quy ước chung: khóa khung định dạng trên Google Docs và gom ý kiến qua Comments, áp dụng quy tắc Giơ tay khi họp Google Meet, và chuẩn hóa tên thư mục bằng dấu <code>*</code> kèm lịch học trên Google Drive để tránh thất lạc tài liệu của cả 6 học phần.</p>' +
          '<div class="m-tags-row">' +
            '<span class="m-chip">Google Docs (Comments)</span>' +
            '<span class="m-chip">Google Meet</span>' +
            '<span class="m-chip">Google Drive (4 cấp)</span>' +
            '<span class="m-chip">Trello · Nhóm 26</span>' +
          '</div>' +
        '</div>',
      detailsHtml:
        '<div class="m-section-block">' +
          '<h4><span class="step-num">1</span> ĐÁNH GIÁ BỘ 3 CÔNG CỤ HỢP TÁC GOOGLE WORKSPACE</h4>' +
          '<div class="m-table-wrap">' +
            '<table class="m-table">' +
              '<thead><tr><th>Công cụ</th><th>Ưu điểm nổi bật</th><th>Hạn chế gặp phải</th><th>Giải pháp khắc phục của em</th></tr></thead>' +
              '<tbody>' +
                '<tr><td><strong>Google Docs</strong></td><td>Cộng tác thời gian thực, gắn câu hỏi bằng Comments, tự động lưu lịch sử.</td><td>Nhiều thành viên gõ trực tiếp cùng lúc dễ làm nhảy bullets và lệch cỡ chữ.</td><td>Khóa khung gốc (Times New Roman 13), yêu cầu góp ý qua Nhận xét bên lề phải trước khi hợp nhất.</td></tr>' +
                '<tr><td><strong>Google Meet</strong></td><td>Truy cập nhanh, trình chiếu slide Canva sắc nét, có nút Giơ tay &amp; Thả tim.</td><td>Không tự lưu thảo luận miệng; thành viên mới dễ e ngại bật mic hoặc ngắt lời.</td><td>Mở song song Google Docs để chốt biên bản trực tiếp; dùng quy tắc Giơ tay &amp; biểu quyết cảm xúc.</td></tr>' +
                '<tr><td><strong>Google Drive</strong></td><td>Đồng bộ tức thời với Docs, phân cấp thư mục sâu và phân quyền truy cập chi tiết.</td><td>Thiếu quy tắc đặt tên sẽ sắp xếp A–Z lộn xộn, khó tìm bài giảng 6 môn.</td><td>Đặt dấu <code>*</code> đầu thư mục trọng tâm, ghi <code>[Tên môn] ([Thứ-Tiết] | [Phòng])</code> và <code>BUỔI 1–8</code>.</td></tr>' +
              '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>',
      labHtml:
        '<div class="minilab-shell">' +
          '<div class="minilab-header">' +
            '<div>' +
              '<span class="minilab-badge">MINI-LAB TƯƠNG TÁC · BÀI 4</span>' +
              '<h4 class="minilab-title">CÂY THƯ MỤC GOOGLE DRIVE 4 CẤP &amp; 4 MỐC TIẾN ĐỘ NHÓM 26</h4>' +
              '<p class="minilab-sub">Bấm vào từng thư mục bên trái để đóng/mở cấu trúc 4 cấp thực tế trên Google Drive, kết hợp theo dõi bảng 4 mốc triển khai (09/11 &rarr; 12/11/2026).</p>' +
            '</div>' +
            '<button type="button" class="win-act-btn" data-d4-toggle-all="open">Mở hết thư mục</button>' +
          '</div>' +
          '<div class="drive-lab-grid">' +
            '<div class="drive-tree-panel">' +
              '<div class="drive-tree-node">' +
                '<button type="button" class="drive-node-toggle" aria-expanded="true" data-d4-node><span class="drive-caret">&#9656;</span><span>&#128193; Cấp 1: ĐẠI HỌC</span></button>' +
                '<div class="drive-children">' +
                  '<div class="drive-tree-node">' +
                    '<button type="button" class="drive-node-toggle" aria-expanded="true" data-d4-node><span class="drive-caret">&#9656;</span><span>&#11088; Cấp 2: *MÔN HK 1 - 2026 (NĂM 2)</span></button>' +
                    '<div class="drive-children">' +
                      '<div class="drive-tree-node">' +
                        '<button type="button" class="drive-node-toggle" aria-expanded="true" data-d4-node><span class="drive-caret">&#9656;</span><span>&#128194; CNXHKH (T4 7-9 | G105)</span></button>' +
                        '<div class="drive-children">' +
                          '<div class="drive-leaf">&#128196; BUỔI 1 &rarr; BUỔI 8 (Ghi chú bài giảng kèm ngày học)</div>' +
                          '<div class="drive-leaf">&#128214; ĐỀ CƯƠNG ÔN TẬP</div>' +
                        '</div>' +
                      '</div>' +
                      '<div class="drive-tree-node">' +
                        '<button type="button" class="drive-node-toggle" aria-expanded="false" data-d4-node><span class="drive-caret">&#9656;</span><span>&#128194; HỆ THỐNG TỔ CHỨC TRI THỨC</span></button>' +
                        '<div class="drive-children" hidden><div class="drive-leaf">&#128196; BUỔI 1 &rarr; BUỔI 8 &amp; ĐỀ CƯƠNG ÔN TẬP</div></div>' +
                      '</div>' +
                      '<div class="drive-tree-node">' +
                        '<button type="button" class="drive-node-toggle" aria-expanded="false" data-d4-node><span class="drive-caret">&#9656;</span><span>&#128194; MARKETING SỐ</span></button>' +
                        '<div class="drive-children" hidden><div class="drive-leaf">&#128196; BUỔI 1 &rarr; BUỔI 8 &amp; TÀI LIỆU NHÓM</div></div>' +
                      '</div>' +
                      '<div class="drive-tree-node">' +
                        '<button type="button" class="drive-node-toggle" aria-expanded="false" data-d4-node><span class="drive-caret">&#9656;</span><span>&#128194; NHẬP MÔN CÔNG NGHỆ SỐ (VNU1001)</span></button>' +
                        '<div class="drive-children" hidden><div class="drive-leaf">&#128196; 06 BÀI THỰC HÀNH &amp; HỒ SƠ PORTFOLIO</div></div>' +
                      '</div>' +
                      '<div class="drive-tree-node">' +
                        '<button type="button" class="drive-node-toggle" aria-expanded="false" data-d4-node><span class="drive-caret">&#9656;</span><span>&#128194; PYTHON (T6 1-3 | E30...)</span></button>' +
                        '<div class="drive-children" hidden><div class="drive-leaf">&#128196; BUỔI 1 &rarr; BUỔI 8 &amp; BÀI TẬP CODE</div></div>' +
                      '</div>' +
                      '<div class="drive-tree-node">' +
                        '<button type="button" class="drive-node-toggle" aria-expanded="false" data-d4-node><span class="drive-caret">&#9656;</span><span>&#128194; TRUYỀN THÔNG ĐẠI CHÚNG</span></button>' +
                        '<div class="drive-children" hidden><div class="drive-leaf">&#128196; BUỔI 1 &rarr; BUỔI 8 &amp; ĐỀ CƯƠNG ÔN TẬP</div></div>' +
                      '</div>' +
                    '</div>' +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="m-table-wrap">' +
              '<table class="m-table">' +
                '<thead><tr><th>Mốc thời gian</th><th>Hoạt động &amp; Kết quả (Nhóm 26)</th></tr></thead>' +
                '<tbody>' +
                  '<tr><td><strong>09/11/2026</strong><br><span style="font-size:0.75rem;color:var(--ink-muted);">20h00</span></td><td>Soạn đề cương thảo luận trên <strong>Google Docs</strong> (khung 5 mục &amp; 4 câu hỏi, mở quyền Comments).</td></tr>' +
                  '<tr><td><strong>10/11/2026</strong><br><span style="font-size:0.75rem;color:var(--ink-muted);">21h00</span></td><td>Phản hồi &amp; tổng hợp toàn bộ Comments &rarr; Chốt tên dự án &amp; 5 danh sách (Lists) Trello.</td></tr>' +
                  '<tr><td><strong>11/11/2026</strong><br><span style="font-size:0.75rem;color:var(--ink-muted);">14h00</span></td><td>Chủ trì họp &amp; chia sẻ slide Canva trên <strong>Google Meet</strong>, điều phối Giơ tay &rarr; Thống nhất 100%.</td></tr>' +
                  '<tr><td><strong>12/11/2026</strong><br><span style="font-size:0.75rem;color:var(--ink-muted);">14h00</span></td><td>Tổ chức cây thư mục 4 cấp trên <strong>Google Drive</strong>, chuẩn hóa tên &amp; phân quyền bảo mật.</td></tr>' +
                '</tbody>' +
              '</table>' +
            '</div>' +
          '</div>' +
        '</div>',
      bindLab: function (container) {
        container.addEventListener('click', function (ev) {
          const toggleAllBtn = ev.target.closest('[data-d4-toggle-all]');
          if (toggleAllBtn) {
            const mode = toggleAllBtn.getAttribute('data-d4-toggle-all');
            const shouldOpen = mode === 'open';
            Array.from(container.querySelectorAll('[data-d4-node]')).forEach(function (nodeBtn) {
              nodeBtn.setAttribute('aria-expanded', String(shouldOpen));
              const childBox = nodeBtn.nextElementSibling;
              if (childBox && childBox.classList.contains('drive-children')) {
                childBox.hidden = !shouldOpen;
              }
            });
            toggleAllBtn.setAttribute('data-d4-toggle-all', shouldOpen ? 'close' : 'open');
            toggleAllBtn.textContent = shouldOpen ? 'Thu gọn cây thư mục' : 'Mở hết thư mục';
            return;
          }

          const nodeBtn = ev.target.closest('[data-d4-node]');
          if (!nodeBtn) return;
          const expanded = nodeBtn.getAttribute('aria-expanded') === 'true';
          nodeBtn.setAttribute('aria-expanded', String(!expanded));
          const childBox = nodeBtn.nextElementSibling;
          if (childBox && childBox.classList.contains('drive-children')) {
            childBox.hidden = expanded;
          }
        });
      }
    },

    /* ====================== BÀI 5 ====================== */
    {
      overviewHtml:
        '<div class="m-overview-grid">' +
          '<div class="m-card">' +
            '<span class="m-card-eyebrow">MỤC TIÊU BÀI TẬP</span>' +
            '<h4>KẾT HỢP AI TẠO SINH &amp; SÁNG TẠO CÁ NHÂN (&gt;50%)</h4>' +
            '<p>Điều phối đồng thời 3 công cụ AI tạo sinh (<strong>ChatGPT</strong>, <strong>Google Gemini</strong>, <strong>Canva AI</strong>) với tỷ trọng <strong>60% biên tập thủ công của cá nhân</strong> để hoàn thiện sản phẩm thuyết trình số thẩm mỹ và có chiều sâu học thuật.</p>' +
          '</div>' +
          '<div class="m-card">' +
            '<span class="m-card-eyebrow">SẢN PHẨM ĐA PHƯƠNG TIỆN</span>' +
            '<h4>BỘ 10 SLIDE KỸ NĂNG MỀM SINH VIÊN KHXH&amp;NV</h4>' +
            '<p>Chủ đề: <em>&ldquo;Phát triển kỹ năng mềm cho sinh viên khối ngành Khoa học Xã hội và Nhân văn trong kỷ nguyên số&rdquo;</em> — bảng màu kem ấm, cam san hô &amp; xanh lá xô thơm, thiết kế hoàn thiện trên Canva.</p>' +
          '</div>' +
        '</div>' +
        '<div class="m-reflection-box">' +
          '<h4>&#10022; BÀI HỌC RÚT RA &amp; TỰ PHẢN TƯ CÁ NHÂN</h4>' +
          '<p>Mỗi công cụ AI chỉ mạnh ở một khâu riêng biệt và không thể tự tạo ra sản phẩm hoàn chỉnh nếu thiếu bàn tay điều phối của con người. AI giúp em chuyển quy trình từ tuyến tính tốn thời gian sang mô hình cộng tác lặp (<em>Prompt định hướng &rarr; Đánh giá phản biện &rarr; Biên tập cá nhân hóa</em>), dành nhiều thời gian hơn cho bản sắc và sự thấu cảm của sinh viên KHXH&amp;NV.</p>' +
          '<div class="m-tags-row">' +
            '<span class="m-chip">ChatGPT (Dàn ý 10 slide)</span>' +
            '<span class="m-chip">Google Gemini (Vector đồng bộ)</span>' +
            '<span class="m-chip">Canva AI (Khung bố cục)</span>' +
            '<span class="m-chip">40% AI · 60% Cá nhân</span>' +
          '</div>' +
        '</div>',
      detailsHtml:
        '<div class="m-section-block">' +
          '<h4><span class="step-num">1</span> SO SÁNH HIỆU QUẢ 3 CÔNG CỤ AI TẠO SINH ĐÃ SỬ DỤNG</h4>' +
          '<div class="m-table-wrap">' +
            '<table class="m-table">' +
              '<thead><tr><th>Công cụ</th><th>Vai trò</th><th>Điểm mạnh nổi bật</th><th>Hạn chế thực tế gặp phải</th></tr></thead>' +
              '<tbody>' +
                '<tr><td><strong>ChatGPT</strong></td><td>Tạo dàn ý &amp; nội dung</td><td>Lập cấu trúc 10 slide chặt chẽ, văn phong tiếng Việt tự nhiên, tự gợi ý thời lượng 9 phút và ý tưởng ảnh.</td><td>Nội dung còn lý thuyết chung, thiếu ví dụ đặc thù KHXH&amp;NV; màu đề xuất (xanh navy) chưa ấm áp.</td></tr>' +
                '<tr><td><strong>Google Gemini</strong></td><td>Tạo hình minh họa</td><td>Hiểu prompt tiếng Việt tốt; tạo bộ ảnh vector phẳng đồng bộ bảng màu ấm, đúng sinh viên Việt Nam, không lỗi chữ.</td><td>Cần mô tả rất kỹ bố cục &amp; nền trắng; vẫn phải xử lý tách nền hoặc hòa trộn màu lên nền kem.</td></tr>' +
                '<tr><td><strong>Canva AI</strong></td><td>Khởi tạo bố cục slide</td><td>Chuyển nhanh văn bản thành bộ 10 slide hoàn chỉnh trong vài phút, tiết kiệm thời gian dựng khung ban đầu.</td><td>Lỗi font tiếng Việt, trang bìa nhồi nhét nhiều chữ, hình mặc định lạc tông phải chỉnh thủ công phần lớn.</td></tr>' +
              '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>' +
        '<div class="m-section-block">' +
          '<h4><span class="step-num">2</span> CẤU TRÚC 10 SLIDE HOÀN THIỆN &amp; 3 VẤN ĐỀ ĐẠO ĐỨC SÁNG TẠO SỐ</h4>' +
          '<div class="m-insight-grid">' +
            '<div class="m-insight-card"><strong>Nội dung 10 Slide hoàn thiện</strong><p>Bìa chủ đề &rarr; Thế mạnh SV Nhân văn &rarr; Lý do phát triển &rarr; 5 kỹ năng cốt lõi (Tư duy phản biện, Giao tiếp, Cộng tác số, EQ, Tự học suốt đời) &rarr; Lộ trình 4 bước &rarr; Slide Cảm ơn.</p></div>' +
            '<div class="m-insight-card"><strong>Trung thực &amp; Bản quyền</strong><p>Ghi nhận rõ vai trò hỗ trợ của AI, không nộp nguyên bản thô và thận trọng bản quyền hình ảnh tổng hợp khi công khai.</p></div>' +
            '<div class="m-insight-card"><strong>Chống lệ thuộc nhận thức</strong><p>Không ủy thác hoàn toàn tư duy cho AI để bảo vệ bản sắc, tư duy phản biện và sự thấu cảm cốt lõi của sinh viên KHXH&amp;NV.</p></div>' +
          '</div>' +
        '</div>',
      labHtml:
        '<div class="minilab-shell">' +
          '<div class="minilab-header">' +
            '<div>' +
              '<span class="minilab-badge">MINI-LAB TƯƠNG TÁC · BÀI 5</span>' +
              '<h4 class="minilab-title">BIỂU ĐỒ ĐÓNG GÓP 40% AI &ndash; 60% BIÊN TẬP CÁ NHÂN &amp; SLIDE CANVA</h4>' +
              '<p class="minilab-sub">Bấm vào từng hạng mục biên tập thủ công bên dưới để xem chi tiết phần cải thiện từ bản nháp AI sang sản phẩm hoàn thiện.</p>' +
            '</div>' +
          '</div>' +
          '<div class="contrib-visual">' +
            '<div class="contrib-ring">' +
              '<div class="contrib-ring-hole"><strong>60% / 40%</strong><span>CÁ NHÂN / AI</span></div>' +
            '</div>' +
            '<div>' +
              '<div style="display:flex;justify-content:space-between;font-size:0.78rem;font-weight:700;">' +
                '<span>&#9679; 40% Khởi tạo AI (ChatGPT · Gemini · Canva AI)</span>' +
                '<span>&#9679; 60% Biên tập cá nhân</span>' +
              '</div>' +
              '<div class="contrib-bar-track"><span class="contrib-seg-ai"></span><span class="contrib-seg-human"></span></div>' +
              '<p style="font-size:0.84rem;color:var(--ink-muted);margin:0;">AI hỗ trợ phá vỡ bế tắc ở khâu khởi tạo, còn em trực tiếp quyết định cấu trúc, chuẩn hóa tiếng Việt, ví dụ ngành học và thẩm mỹ tổng thể trên cả 10 slide.</p>' +
            '</div>' +
          '</div>' +
          '<div class="contrib-pick-grid" data-b5-picks></div>' +
          '<div class="contrib-detail-panel" data-b5-detail></div>' +
          '<div class="canva-cta-row">' +
            '<div>' +
              '<strong style="display:block;font-size:0.82rem;">SẢN PHẨM THUYẾT TRÌNH CANVA HOÀN THIỆN (10 SLIDE)</strong>' +
              '<span style="font-size:0.8rem;color:var(--ink-muted);">Phát triển kỹ năng mềm cho sinh viên KHXH&amp;NV trong kỷ nguyên số</span>' +
            '</div>' +
            '<a href="https://canva.link/3v4brt3ewmuipx8" target="_blank" rel="noopener" class="canva-cta-btn">MỞ SLIDE CANVA HOÀN THIỆN &#8599;</a>' +
          '</div>' +
        '</div>',
      bindLab: function (container) {
        let activeIdx = 0;

        function render() {
          const picksEl = container.querySelector('[data-b5-picks]');
          const detailEl = container.querySelector('[data-b5-detail]');
          const item = BAI5_EDITS[activeIdx];

          if (picksEl) {
            picksEl.innerHTML = BAI5_EDITS.map(function (ed, i) {
              return (
                '<button type="button" class="contrib-pick-btn' +
                (i === activeIdx ? ' is-active' : '') +
                '" data-b5-idx="' +
                i +
                '"><strong>' +
                escapeHtml(ed.title) +
                '</strong><span>' +
                escapeHtml(ed.share) +
                '</span></button>'
              );
            }).join('');
          }

          if (detailEl && item) {
            detailEl.innerHTML =
              '<p style="margin-bottom:8px;"><strong>Đầu ra thô từ AI:</strong> ' +
              escapeHtml(item.before) +
              '</p>' +
              '<p style="margin:0;"><strong>Chỉnh sửa thủ công của em:</strong> ' +
              escapeHtml(item.after) +
              '</p>';
          }
        }

        container.addEventListener('click', function (ev) {
          const btn = ev.target.closest('[data-b5-idx]');
          if (!btn) return;
          activeIdx = parseInt(btn.getAttribute('data-b5-idx') || '0', 10);
          render();
        });

        render();
      }
    },

    /* ====================== BÀI 6 ====================== */
    {
      overviewHtml:
        '<div class="m-overview-grid">' +
          '<div class="m-card">' +
            '<span class="m-card-eyebrow">MỤC TIÊU BÀI TẬP</span>' +
            '<h4>LIÊM CHÍNH HỌC THUẬT &amp; ĐẠO ĐỨC AI</h4>' +
            '<p>Nghiên cứu khung chính sách AI tại <strong>ĐHQGHN</strong>, <strong>Trường ĐH KHXH&amp;NV</strong> và <strong>Thông tư 49/2026/TT-BGDĐT</strong>; thực hành ghi nhật ký 3 Prompt kèm tuyên bố minh bạch và xây dựng bộ 6 nguyên tắc sử dụng AI có trách nhiệm.</p>' +
          '</div>' +
          '<div class="m-card">' +
            '<span class="m-card-eyebrow">THỰC HÀNH MINH BẠCH AI</span>' +
            '<h4>NHẬT KÝ CHATGPT CHO ĐỀ TÀI THƯ VIỆN SỐ</h4>' +
            '<p>Áp dụng trực tiếp cho bài luận <em>&ldquo;Ứng dụng AI trong quản trị tri thức số tại thư viện đại học Việt Nam&rdquo;</em> (ngày <strong>09/12/2026</strong>), đối chiếu thực tế tại <strong>VNU-LIC</strong> và Luật Sở hữu trí tuệ Việt Nam.</p>' +
          '</div>' +
        '</div>' +
        '<div class="m-reflection-box">' +
          '<h4>&#10022; BÀI HỌC RÚT RA &amp; TỰ PHẢN TƯ CÁ NHÂN</h4>' +
          '<p>AI không thay thế tư duy mà chỉ mở rộng năng lực khi người học làm chủ được đạo đức và trách nhiệm số. Qua bài học cuối cùng này, em xây dựng cho mình kim chỉ nam gồm 6 nguyên tắc rõ ràng — từ tư duy độc lập, kiểm chứng nguồn tin đến minh bạch khai báo AI — để đồng hành xuyên suốt 4 năm đại học và công việc chuyên môn ngành Quản lý thông tin.</p>' +
          '<div class="m-tags-row">' +
            '<span class="m-chip">Thông tư 49/2026/TT-BGDĐT</span>' +
            '<span class="m-chip">VNU-USSH &amp; Meta (5/2026)</span>' +
            '<span class="m-chip">Nhật ký 3 Prompt + Khai báo</span>' +
            '<span class="m-chip">6 Nguyên tắc AI cá nhân</span>' +
          '</div>' +
        '</div>',
      detailsHtml:
        '<div class="m-section-block">' +
          '<h4><span class="step-num">1</span> CHÍNH SÁCH AI BẬC ĐẠI HỌC &amp; NHẬN ĐỊNH CÁ NHÂN</h4>' +
          '<div class="m-insight-grid">' +
            '<div class="m-insight-card"><strong>ĐHQGHN &amp; VNU-USSH</strong><p>Bắt buộc môn VNU1001 từ năm học 2025–2026; tháng 5/2026 USSH phối hợp Meta công bố bộ ba ấn phẩm mở về AI, tập huấn 100% giảng viên theo định hướng <em>&ldquo;AI mở rộng năng lực người học&rdquo;</em>.</p></div>' +
            '<div class="m-insight-card"><strong>Thông tư 49/2026/TT-BGDĐT</strong><p>Hiệu lực từ 15/8/2026, xác lập khung pháp lý về liêm chính học thuật và ranh giới giữa hỗ trợ hợp lý với gian lận khi sử dụng AI trong đào tạo đại học.</p></div>' +
            '<div class="m-insight-card"><strong>Kiến nghị của em</strong><p>Đánh giá chính sách nhân văn và hiện đại; kiến nghị nhà trường ban hành thêm biểu mẫu khai báo sử dụng AI thống nhất cho từng dạng bài luận, tiểu luận và khóa luận.</p></div>' +
          '</div>' +
        '</div>' +
        '<div class="m-section-block">' +
          '<h4><span class="step-num">2</span> NHẬT KÝ 3 PROMPT &amp; TUYÊN BỐ MINH BẠCH CHATGPT (09/12/2026)</h4>' +
          '<div class="m-table-wrap">' +
            '<table class="m-table">' +
              '<thead><tr><th>Bước</th><th>Prompt gửi ChatGPT (OpenAI)</th><th>Kiểm chứng &amp; Biên tập của em</th></tr></thead>' +
              '<tbody>' +
                '<tr><td><strong>Prompt 1</strong><br>Lập dàn ý</td><td>&ldquo;Đề xuất dàn ý 3 phần cho bài luận về ứng dụng AI trong quản trị tri thức số tại thư viện đại học Việt Nam, giọng văn học thuật.&rdquo;</td><td>Rút gọn phần lý do chọn đề tài, bổ sung thực trạng số hóa học liệu tại <strong>VNU-LIC</strong>.</td></tr>' +
                '<tr><td><strong>Prompt 2</strong><br>Ứng dụng</td><td>&ldquo;Liệt kê 3 ứng dụng nổi bật của AI trong xử lý học liệu số tại thư viện kèm ví dụ minh họa cụ thể.&rdquo;</td><td>Kiểm chứng thông tin VNU-LIC trực tiếp trên cổng chính thức; biên tập cô đọng 3 nhóm (OCR+AI, Metadata, NLP/LLM).</td></tr>' +
                '<tr><td><strong>Prompt 3</strong><br>Thách thức</td><td>&ldquo;Phân tích 3 thách thức về bản quyền, bảo mật và chi phí khi triển khai AI tại thư viện đại học Việt Nam, gợi ý giải pháp.&rdquo;</td><td>Đối chiếu với <strong>Luật Sở hữu trí tuệ Việt Nam</strong> và bổ sung giải pháp sử dụng công cụ mã nguồn mở.</td></tr>' +
              '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>',
      labHtml:
        '<div class="minilab-shell">' +
          '<div class="minilab-header">' +
            '<div>' +
              '<span class="minilab-badge">MINI-LAB TƯƠNG TÁC · BÀI 6</span>' +
              '<h4 class="minilab-title">6 THẺ LẬT 3D &mdash; BỘ NGUYÊN TẮC SỬ DỤNG AI CÓ TRÁCH NHIỆM</h4>' +
              '<p class="minilab-sub">Bấm vào từng thẻ bên dưới để lật 3D 180&deg; và đọc chi tiết từng nguyên tắc đạo đức AI mà em cam kết thực hiện.</p>' +
            '</div>' +
            '<button type="button" class="win-act-btn" data-b6-flip-all="open">Lật tất cả thẻ &#8635;</button>' +
          '</div>' +
          '<div class="ethics-flip-grid" data-b6-grid></div>' +
        '</div>',
      bindLab: function (container) {
        const grid = container.querySelector('[data-b6-grid]');
        if (grid) {
          grid.innerHTML = BAI6_PRINCIPLES.map(function (p) {
            return (
              '<button type="button" class="ethics-flip-card" aria-pressed="false">' +
                '<div class="ethics-flip-inner">' +
                  '<div class="ethics-face ethics-face-front">' +
                    '<span class="ethics-num">' + p.num + '</span>' +
                    '<span class="ethics-front-title">' + escapeHtml(p.title) + '</span>' +
                    '<span class="ethics-flip-hint">Bấm để lật xem chi tiết &#8635;</span>' +
                  '</div>' +
                  '<div class="ethics-face ethics-face-back">' +
                    '<p class="ethics-back-text">' + escapeHtml(p.desc) + '</p>' +
                    '<span class="ethics-back-ref">' + escapeHtml(p.ref) + '</span>' +
                  '</div>' +
                '</div>' +
              '</button>'
            );
          }).join('');
        }

        container.addEventListener('click', function (ev) {
          const flipAllBtn = ev.target.closest('[data-b6-flip-all]');
          if (flipAllBtn) {
            const shouldFlip = flipAllBtn.getAttribute('data-b6-flip-all') === 'open';
            Array.from(container.querySelectorAll('.ethics-flip-card')).forEach(function (card) {
              card.classList.toggle('is-flipped', shouldFlip);
              card.setAttribute('aria-pressed', String(shouldFlip));
            });
            flipAllBtn.setAttribute('data-b6-flip-all', shouldFlip ? 'close' : 'open');
            flipAllBtn.textContent = shouldFlip ? 'Úp lại tất cả thẻ ↺' : 'Lật tất cả thẻ ↻';
            return;
          }

          const card = ev.target.closest('.ethics-flip-card');
          if (!card) return;
          const flipped = card.classList.toggle('is-flipped');
          card.setAttribute('aria-pressed', String(flipped));
        });
      }
    }
  ];

  let modalSlideTimer = null;

  function syncModalTabButtons(tabName) {
    modalTabBtns.forEach(function (btn) {
      const isMatch = btn.getAttribute('data-modal-tab') === tabName;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
    });
  }

  function renderActiveModalTab(index, tabName) {
    const card = projectCards[index];
    const data = ASSIGNMENTS_DATA[index];
    if (!card || !data || !modalBody) return;

    destroyActivePdfSession();
    activeModalTab = tabName;
    syncModalTabButtons(tabName);

    const panel = document.createElement('div');
    panel.className = 'modal-tab-panel';

    if (tabName === 'overview') {
      panel.innerHTML = data.overviewHtml;
      modalBody.innerHTML = '';
      modalBody.appendChild(panel);
    } else if (tabName === 'details') {
      panel.innerHTML = data.detailsHtml;
      modalBody.innerHTML = '';
      modalBody.appendChild(panel);
    } else if (tabName === 'lab') {
      panel.innerHTML = data.labHtml;
      modalBody.innerHTML = '';
      modalBody.appendChild(panel);
      if (typeof data.bindLab === 'function') {
        data.bindLab(panel);
      }
    } else if (tabName === 'pdf') {
      const detailsEl = card.querySelector('.project-details');
      const boxes = detailsEl ? detailsEl.querySelectorAll('.empty-box') : null;
      const pdfBox = boxes && boxes.length > 0 ? boxes[boxes.length - 1] : null;
      panel.innerHTML = pdfBox ? pdfBox.outerHTML : '<p>Không tìm thấy tệp PDF đính kèm.</p>';
      modalBody.innerHTML = '';
      modalBody.appendChild(panel);

      // Chỉ nạp PDF.js (lazy-load) khi người dùng bấm sang Tab 4 "Xem PDF toàn văn"
      const previewBox = modalBody.querySelector('.inline-pdf-preview');
      if (previewBox) {
        window.requestAnimationFrame(function () {
          mountPdfViewer(previewBox);
        });
      }
    }

    modalBody.scrollTop = 0;
  }

  function populateProjectModalContent(index) {
    const card = projectCards[index];
    if (!card || !modal) return;

    destroyActivePdfSession();

    const codeEl = card.querySelector('.project-code');
    const tagEl = card.querySelector('.project-section-tag');
    const titleEl = card.querySelector('.project-title');

    activeProjectIndex = index;
    const badgeText =
      (codeEl ? codeEl.textContent.trim() : 'BÀI ' + (index + 1)) +
      (tagEl ? ' · ' + tagEl.textContent.trim() : '');

    modalBadge.textContent = badgeText;
    modalTitle.textContent = titleEl ? titleEl.textContent.trim() : '';

    modalProgress.textContent = 'BÀI ' + (index + 1) + ' / ' + projectCards.length;
    modalPrev.disabled = index === 0;
    modalNext.disabled = index === projectCards.length - 1;

    renderActiveModalTab(index, 'overview');
  }

  if (modalTabsBar) {
    modalTabsBar.addEventListener('click', function (event) {
      const tabBtn = event.target.closest('[data-modal-tab]');
      if (!tabBtn || activeProjectIndex < 0) return;
      const nextTab = tabBtn.getAttribute('data-modal-tab');
      if (!nextTab || nextTab === activeModalTab) return;
      renderActiveModalTab(activeProjectIndex, nextTab);
    });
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
    hideCatSpeech();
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
     8C. THẺ ẢNH POLAROID 3D XOAY TỰ DO 360° (KÉO CHUỘT / VUỐT CẢM ỨNG + QUÁN TÍNH + LẬT NHANH 180°)
     ----------------------------------------------------------------------- */
  if (avatarPolaroid) {
    const polaroidFlipper = document.getElementById('polaroidFlipper') || avatarPolaroid.querySelector('.polaroid-flipper');

    const p3d = {
      rotX: 0,
      rotY: 0,
      velX: 0,
      velY: 0,
      isDragging: false,
      pointerId: null,
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
      movedDist: 0,
      animatingFlip: false,
      targetX: 0,
      targetY: 0,
      rafId: 0
    };

    function syncPolaroidFlippedState() {
      const normY = ((p3d.rotY % 360) + 360) % 360;
      const isBack = normY > 90 && normY < 270;
      avatarPolaroid.classList.toggle('is-flipped', isBack);
      avatarPolaroid.setAttribute('aria-pressed', String(isBack));
    }

    function applyPolaroidTransform() {
      if (!polaroidFlipper) return;
      polaroidFlipper.style.transform =
        'rotateX(' + p3d.rotX.toFixed(2) + 'deg) rotateY(' + p3d.rotY.toFixed(2) + 'deg)';
      syncPolaroidFlippedState();
    }

    function stepPolaroidMotion() {
      if (p3d.isDragging) {
        p3d.rafId = 0;
        return;
      }

      if (p3d.animatingFlip) {
        p3d.rotX += (p3d.targetX - p3d.rotX) * 0.14;
        p3d.rotY += (p3d.targetY - p3d.rotY) * 0.14;
        applyPolaroidTransform();

        if (Math.abs(p3d.targetX - p3d.rotX) < 0.18 && Math.abs(p3d.targetY - p3d.rotY) < 0.18) {
          p3d.rotX = p3d.targetX;
          p3d.rotY = p3d.targetY;
          p3d.animatingFlip = false;
          applyPolaroidTransform();
          p3d.rafId = 0;
          return;
        }
        p3d.rafId = window.requestAnimationFrame(stepPolaroidMotion);
        return;
      }

      // Quán tính mượt (damping) sau khi thả tay
      p3d.rotX += p3d.velX;
      p3d.rotY += p3d.velY;
      p3d.velX *= 0.92;
      p3d.velY *= 0.92;
      applyPolaroidTransform();

      if (Math.abs(p3d.velX) > 0.04 || Math.abs(p3d.velY) > 0.04) {
        p3d.rafId = window.requestAnimationFrame(stepPolaroidMotion);
      } else {
        p3d.velX = 0;
        p3d.velY = 0;
        p3d.rafId = 0;
      }
    }

    function startPolaroidRaf() {
      if (!p3d.rafId) {
        p3d.rafId = window.requestAnimationFrame(stepPolaroidMotion);
      }
    }

    function togglePolaroidFlip() {
      hideCatSpeech();
      const normY = ((p3d.rotY % 360) + 360) % 360;
      const isBack = normY > 90 && normY < 270;
      const nearestFull = Math.round(p3d.rotY / 360) * 360;
      const targetY = isBack ? nearestFull : nearestFull + 180;

      if (prefersReducedMotion) {
        p3d.rotX = 0;
        p3d.rotY = targetY;
        p3d.velX = 0;
        p3d.velY = 0;
        p3d.animatingFlip = false;
        applyPolaroidTransform();
      } else {
        p3d.velX = 0;
        p3d.velY = 0;
        p3d.targetX = 0;
        p3d.targetY = targetY;
        p3d.animatingFlip = true;
        startPolaroidRaf();
      }
      triggerCatHop(true);
    }

    avatarPolaroid.addEventListener('mouseenter', function () {
      hideCatSpeech();
    });

    avatarPolaroid.addEventListener('pointerdown', function (event) {
      if (event.button !== undefined && event.button !== 0) return;
      hideCatSpeech();
      p3d.isDragging = true;
      p3d.animatingFlip = false;
      p3d.velX = 0;
      p3d.velY = 0;
      p3d.pointerId = event.pointerId;
      p3d.startX = event.clientX;
      p3d.startY = event.clientY;
      p3d.lastX = event.clientX;
      p3d.lastY = event.clientY;
      p3d.movedDist = 0;
      avatarPolaroid.classList.add('is-dragging');
      if (avatarPolaroid.setPointerCapture) {
        try {
          avatarPolaroid.setPointerCapture(event.pointerId);
        } catch (e) {}
      }
    });

    avatarPolaroid.addEventListener('pointermove', function (event) {
      if (!p3d.isDragging || event.pointerId !== p3d.pointerId) return;
      const dx = event.clientX - p3d.lastX;
      const dy = event.clientY - p3d.lastY;
      p3d.lastX = event.clientX;
      p3d.lastY = event.clientY;
      p3d.movedDist += Math.hypot(dx, dy);

      const dRotY = dx * 0.56;
      const dRotX = -dy * 0.48;
      p3d.rotY += dRotY;
      p3d.rotX += dRotX;
      p3d.velY = dRotY * 0.72;
      p3d.velX = dRotX * 0.72;
      applyPolaroidTransform();
    });

    function finishPolaroidPointer(event) {
      if (!p3d.isDragging) return;
      if (event && p3d.pointerId !== null && event.pointerId !== p3d.pointerId) return;
      p3d.isDragging = false;
      avatarPolaroid.classList.remove('is-dragging');
      if (avatarPolaroid.releasePointerCapture && p3d.pointerId !== null) {
        try {
          avatarPolaroid.releasePointerCapture(p3d.pointerId);
        } catch (e) {}
      }
      p3d.pointerId = null;

      if (p3d.movedDist < 6) {
        togglePolaroidFlip();
      } else if (!prefersReducedMotion) {
        startPolaroidRaf();
      }
    }

    avatarPolaroid.addEventListener('pointerup', finishPolaroidPointer);
    avatarPolaroid.addEventListener('pointercancel', finishPolaroidPointer);
    avatarPolaroid.addEventListener('lostpointercapture', function () {
      if (!p3d.isDragging) return;
      p3d.isDragging = false;
      p3d.pointerId = null;
      avatarPolaroid.classList.remove('is-dragging');
      if (!prefersReducedMotion) startPolaroidRaf();
    });

    avatarPolaroid.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        togglePolaroidFlip();
      }
    });
  }

  /* -----------------------------------------------------------------------
     8C-2. THANH BOOKMARK GOOGLE DRIVE DÍNH (STICKY) TRÊN TRANG 02 / DỰ ÁN
     ----------------------------------------------------------------------- */
  const driveStickyBookmark = document.getElementById('driveStickyBookmark');
  const driveBookmarkSentinel = document.getElementById('driveBookmarkSentinel');
  if (driveStickyBookmark && driveBookmarkSentinel && 'IntersectionObserver' in window) {
    const driveStickyObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          const isStuck = !entry.isIntersecting && entry.boundingClientRect.top < 90;
          driveStickyBookmark.classList.toggle('is-stuck', isStuck);
        });
      },
      {
        rootMargin: '-76px 0px 0px 0px',
        threshold: 0
      }
    );
    driveStickyObserver.observe(driveBookmarkSentinel);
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
    if (window.Portfolio3D && typeof window.Portfolio3D.setTheme === 'function') {
      window.Portfolio3D.setTheme(isNight);
    }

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
      document.querySelectorAll('.card-open-btn, .sheet-cta-pill, .js-print-btn, #theEndBtn, .drive-archive-btn')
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
        theEndMessage.textContent = 'Hành trình VNU1001 khép lại — Cảm ơn thầy cô đã đồng hành cùng em!';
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
    aboutFront: 'Giữ chuột kéo ảnh đại diện để xoay 3D mọi góc, hoặc bấm để lật mặt sau!',
    aboutBack: 'Giữ chuột kéo ảnh đại diện để xoay 3D mọi góc, hoặc bấm để lật mặt sau!',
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
    '.project-card',
    '.drive-archive-banner',
    '.tools-stack-card',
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
