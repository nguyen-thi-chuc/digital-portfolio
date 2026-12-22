/* =========================================================================
   DIGITAL PORTFOLIO — JAVASCRIPT THUẦN CHO EDITORIAL SCRAPBOOK PORTFOLIO
   Chức năng:
   1. Tải ảnh đại diện (Google Drive thumbnail + fallback tự động sang lh3 / local).
   2. Nền lưới chấm sổ tay tương tác rõ nét + họa tiết parallax trôi theo chuột & cuộn.
   3. Con trỏ Hào quang & Dải sao pastel (Magic Ring + Glowing Comet Ribbon + Click Ripple Burst).
   4. Hero Collage: Parallax 3D, bấm lá thư mở nắp -> rút giấy giữa màn hình -> phóng to full viewport -> chuyển 01 / Giới thiệu -> fade-out.
   5. Chuyển tab bằng máy bay giấy lướt ngang & hiệu ứng thẻ 3D tilt + spotlight pastel.
   6. Modal 6 bài tập + nút "Xem trực tiếp" PDF gradient nổi bật (tự mở & cuộn tới iframe).
   7. Linh vật mèo hoạt hình SVG liếc mắt theo chuột & bật nhảy khi cuộn.
   8. Nút Xuất PDF chuẩn A4 (tắt hiệu ứng, tự đóng Modal & bung đủ nội dung).
   ========================================================================= */

(function () {
  'use strict';

  const header = document.getElementById('siteHeader');
  const scrollProgressBar = document.getElementById('scrollProgressBar');
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = Array.from(
    document.querySelectorAll('main section#gioi-thieu, main section#du-an, main section#tong-ket')
  );

  const heroSection = document.getElementById('hero');
  const heroCollage = document.getElementById('heroCollage');
  const heroEnvelopeStage = document.getElementById('heroEnvelopeStage');
  const collageItems = Array.from(document.querySelectorAll('.collage-item'));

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
  const catSvg = catMascot ? catMascot.querySelector('.cat-svg') : null;
  const catHead = document.getElementById('catHead');
  const catPupilLeft = document.getElementById('catPupilLeft');
  const catPupilRight = document.getElementById('catPupilRight');

  const tabTransitionOverlay = document.getElementById('tabTransitionOverlay');
  const letterZoomOverlay = document.getElementById('letterZoomOverlay');
  const letterZoomSheet = document.getElementById('letterZoomSheet');
  const dotGridCanvas = document.getElementById('dotGridCanvas');
  const floatingDoodles = Array.from(document.querySelectorAll('.bg-doodle'));
  const cursorRing = document.getElementById('cursorRing');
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

  let isTabTransitioning = false;
  let isEnvelopeAnimating = false;

  /* -----------------------------------------------------------------------
     1. TẢI ẢNH ĐẠI DIỆN GOOGLE DRIVE KÈM FALLBACK TỰ ĐỘNG (NAVBAR & POLAROID)
     ----------------------------------------------------------------------- */
  function initAvatarImages() {
    const avatarImgs = Array.from(document.querySelectorAll('img[data-avatar-src]'));
    avatarImgs.forEach(function (img) {
      const driveId = img.getAttribute('data-avatar-src');
      const container = img.closest('.avatar-frame, .brand-mark');
      if (!driveId || !container) return;

      const fallbacks = [
        'https://drive.google.com/thumbnail?id=' + driveId + '&sz=w1000',
        'https://lh3.googleusercontent.com/d/' + driveId + '=w1000',
        'assets/images/avatar.jpg'
      ];
      let attempt = 0;

      function markLoaded() {
        container.classList.add('has-avatar-loaded');
        container.classList.remove('is-avatar-error');
      }

      function handleError() {
        attempt += 1;
        if (attempt < fallbacks.length) {
          img.src = fallbacks[attempt];
        } else {
          container.classList.remove('has-avatar-loaded');
          container.classList.add('is-avatar-error');
        }
      }

      img.addEventListener('load', function () {
        if (img.naturalWidth > 0) {
          markLoaded();
        } else {
          handleError();
        }
      });

      img.addEventListener('error', handleError);

      if (img.complete) {
        if (img.naturalWidth > 0) {
          markLoaded();
        } else {
          handleError();
        }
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

      for (let r = 0; r < rows; r += 1) {
        const baseY = r * spacing + offsetY;
        for (let c = 0; c < cols; c += 1) {
          const baseX = c * spacing;
          let drawX = baseX;
          let drawY = baseY;
          let dotR = 1.45;
          let fill = 'rgba(48, 38, 82, 0.17)';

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

              dotR = 1.45 + smooth * 2.0;

              const hueMix = (c + r) % 4;
              const alpha = (0.22 + smooth * 0.74).toFixed(3);
              if (hueMix === 0) {
                fill = 'rgba(138, 108, 224, ' + alpha + ')';
              } else if (hueMix === 1) {
                fill = 'rgba(244, 178, 48, ' + alpha + ')';
              } else if (hueMix === 2) {
                fill = 'rgba(238, 118, 190, ' + alpha + ')';
              } else {
                fill = 'rgba(92, 206, 178, ' + alpha + ')';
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
     3. CON TRỎ HÀO QUANG & DẢI SAO PASTEL NỔI BẬT (COMET RIBBON + MAGIC RING)
     ----------------------------------------------------------------------- */
  if (!prefersReducedMotion && !isTouchDevice && cursorRing && cursorCanvas) {
    const ctx = cursorCanvas.getContext('2d');
    const sparkleColors = ['#9376E6', '#F482C4', '#F8B944', '#75D6BF', '#D49BD1'];
    const particles = [];
    const ribbonPoints = [];
    const ripples = [];

    const pointer = {
      tgtX: -120,
      tgtY: -120,
      curX: -120,
      curY: -120,
      lastSparkleX: -120,
      lastSparkleY: -120,
      visible: false
    };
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

    function spawnStar(x, y, burst) {
      if (particles.length >= 84) particles.shift();
      const angle = Math.random() * Math.PI * 2;
      const speed = burst ? 1.8 + Math.random() * 3.0 : 0.45 + Math.random() * 0.95;

      particles.push({
        x: x + (Math.random() - 0.5) * (burst ? 6 : 12),
        y: y + (Math.random() - 0.5) * (burst ? 6 : 12),
        vx: burst ? Math.cos(angle) * speed : (Math.random() - 0.5) * 0.9,
        vy: burst ? Math.sin(angle) * speed : 0.35 + Math.random() * 0.85,
        size: burst ? 5.6 + Math.random() * 4.6 : 4.8 + Math.random() * 4.4,
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.13,
        alpha: 0.98,
        decay: burst ? 0.022 + Math.random() * 0.012 : 0.02 + Math.random() * 0.014,
        color: sparkleColors[Math.floor(Math.random() * sparkleColors.length)]
      });
    }

    function drawFourPointStar(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 10;
      ctx.fillStyle = p.color;

      const rOuter = p.size;
      const rInner = p.size * 0.34;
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

      // Tâm sáng trắng lấp lánh bên trong ngôi sao
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(1.2, p.size * 0.22), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function animateCometCursor() {
      const dx = (pointer.tgtX - pointer.curX) * 0.28;
      const dy = (pointer.tgtY - pointer.curY) * 0.28;
      pointer.curX += dx;
      pointer.curY += dy;

      cursorRing.style.transform =
        'translate3d(' +
        pointer.curX.toFixed(1) +
        'px, ' +
        pointer.curY.toFixed(1) +
        'px, 0) translate(-50%, -50%)';

      if (pointer.visible && Math.hypot(dx, dy) > 0.45) {
        ribbonPoints.push({ x: pointer.curX, y: pointer.curY, life: 1.0 });
        if (ribbonPoints.length > 26) ribbonPoints.shift();
      }

      if (ctx) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        // 1. Vẽ dải ánh sáng mượt (Glowing Comet Ribbon) chuyển sắc Tím -> Hồng -> Vàng
        for (let i = ribbonPoints.length - 1; i >= 0; i -= 1) {
          ribbonPoints[i].life -= 0.048;
          if (ribbonPoints[i].life <= 0.02) {
            ribbonPoints.splice(i, 1);
          }
        }

        if (ribbonPoints.length > 1) {
          ctx.save();
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          for (let i = 1; i < ribbonPoints.length; i += 1) {
            const p0 = ribbonPoints[i - 1];
            const p1 = ribbonPoints[i];
            const ratio = i / ribbonPoints.length;
            const alpha = Math.min(1, p1.life * ratio * 0.88);
            const width = Math.max(1, ratio * 7.5 * p1.life);

            // Chuyển sắc mượt từ tím oải hương -> hồng phấn -> vàng mật
            let strokeColor;
            if (ratio < 0.38) {
              strokeColor = 'rgba(142, 114, 227, ' + alpha.toFixed(3) + ')';
            } else if (ratio < 0.72) {
              strokeColor = 'rgba(245, 132, 198, ' + alpha.toFixed(3) + ')';
            } else {
              strokeColor = 'rgba(249, 186, 66, ' + alpha.toFixed(3) + ')';
            }

            ctx.shadowColor = strokeColor;
            ctx.shadowBlur = 12;
            ctx.strokeStyle = strokeColor;
            ctx.lineWidth = width;
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
          ctx.restore();
        }

        // 2. Vẽ vòng sóng lan tỏa khi click chuột (Ripple Burst)
        for (let i = ripples.length - 1; i >= 0; i -= 1) {
          const rp = ripples[i];
          rp.r += (rp.maxR - rp.r) * 0.14;
          rp.alpha -= 0.032;
          if (rp.alpha <= 0.02) {
            ripples.splice(i, 1);
          } else {
            ctx.save();
            ctx.globalAlpha = rp.alpha;
            const grad = ctx.createLinearGradient(rp.x - rp.r, rp.y - rp.r, rp.x + rp.r, rp.y + rp.r);
            grad.addColorStop(0, '#8E72E3');
            grad.addColorStop(0.5, '#F584C6');
            grad.addColorStop(1, '#F9BA42');
            ctx.strokeStyle = grad;
            ctx.lineWidth = 2.6 * rp.alpha + 0.8;
            ctx.shadowColor = 'rgba(245, 132, 198, 0.7)';
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        }

        // 3. Vẽ các ngôi sao 4 cánh cỡ vừa bung tỏa theo đường lướt
        for (let i = particles.length - 1; i >= 0; i -= 1) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.96;
          p.rot += p.vRot;
          p.alpha -= p.decay;
          p.size *= 0.99;

          if (p.alpha <= 0.02) {
            particles.splice(i, 1);
          } else {
            drawFourPointStar(p);
          }
        }
      }

      const active =
        particles.length > 0 ||
        ribbonPoints.length > 0 ||
        ripples.length > 0 ||
        Math.hypot(pointer.tgtX - pointer.curX, pointer.tgtY - pointer.curY) > 0.3;

      if (active) {
        cursorRaf = window.requestAnimationFrame(animateCometCursor);
      } else {
        cursorRaf = 0;
      }
    }

    function scheduleCursorFrame() {
      if (!cursorRaf) {
        cursorRaf = window.requestAnimationFrame(animateCometCursor);
      }
    }

    window.addEventListener(
      'mousemove',
      function (event) {
        if (!pointer.visible) {
          pointer.visible = true;
          pointer.curX = event.clientX;
          pointer.curY = event.clientY;
          pointer.lastSparkleX = event.clientX;
          pointer.lastSparkleY = event.clientY;
          cursorRing.classList.add('is-visible');
        }

        pointer.tgtX = event.clientX;
        pointer.tgtY = event.clientY;

        const moveDist = Math.hypot(
          event.clientX - pointer.lastSparkleX,
          event.clientY - pointer.lastSparkleY
        );
        if (moveDist >= 15) {
          spawnStar(event.clientX, event.clientY, false);
          pointer.lastSparkleX = event.clientX;
          pointer.lastSparkleY = event.clientY;
        }

        const hoverTarget =
          event.target && event.target.closest
            ? event.target.closest('a, button, .project-card, .collage-item, .interactive-card')
            : null;
        cursorRing.classList.toggle('is-hovering', Boolean(hoverTarget));

        scheduleCursorFrame();
      },
      { passive: true }
    );

    window.addEventListener(
      'mousedown',
      function (event) {
        cursorRing.classList.add('is-clicking');
        ripples.push({ x: event.clientX, y: event.clientY, r: 10, maxR: 66, alpha: 0.95 });
        for (let i = 0; i < 10; i += 1) {
          spawnStar(event.clientX, event.clientY, true);
        }
        scheduleCursorFrame();
      },
      { passive: true }
    );

    window.addEventListener(
      'mouseup',
      function () {
        cursorRing.classList.remove('is-clicking');
      },
      { passive: true }
    );

    document.documentElement.addEventListener('mouseleave', function () {
      pointer.visible = false;
      cursorRing.classList.remove('is-visible', 'is-hovering', 'is-clicking');
    });
  }

  /* -----------------------------------------------------------------------
     4. MENU DI ĐỘNG, THANH TIẾN ĐỘ CUỘN, SCROLL SPY & CHUYỂN TAB MÁY BAY GIẤY
     ----------------------------------------------------------------------- */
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

  function setActiveNav(sectionId) {
    navLinks.forEach(function (link) {
      const isMatch = link.getAttribute('data-section') === sectionId;
      link.classList.toggle('active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function getTargetTop(selector) {
    if (!selector || selector === '#top') return 0;
    const targetEl = document.querySelector(selector);
    if (!targetEl) return 0;
    const navOffset = header ? header.offsetHeight + 8 : 78;
    return Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - navOffset);
  }

  function scrollSmoothToSection(selector) {
    const top = getTargetTop(selector);
    window.scrollTo({ top: top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    if (selector && selector.charAt(0) === '#' && selector !== '#top') {
      setActiveNav(selector.slice(1));
    }
    triggerCatHop(true);
  }

  function navigateWithPaperPlane(selector) {
    if (!selector) return;
    setMobileMenu(false);

    if (prefersReducedMotion || !tabTransitionOverlay) {
      scrollSmoothToSection(selector);
      return;
    }

    if (isTabTransitioning || isEnvelopeAnimating) return;
    isTabTransitioning = true;

    tabTransitionOverlay.classList.remove('is-active');
    void tabTransitionOverlay.offsetWidth;
    tabTransitionOverlay.classList.add('is-active');

    window.setTimeout(function () {
      const top = getTargetTop(selector);
      window.scrollTo({ top: top, behavior: 'auto' });
      updateScrollProgress();
      redrawBackdropOnScroll();
      if (selector.charAt(0) === '#' && selector !== '#top') {
        setActiveNav(selector.slice(1));
      }
      lastHopScrollY = window.scrollY;
      triggerCatHop(true);
    }, 310);

    window.setTimeout(function () {
      tabTransitionOverlay.classList.remove('is-active');
      isTabTransitioning = false;
    }, 760);
  }

  navLinks.forEach(function (link) {
    link.addEventListener('click', function (event) {
      const href = link.getAttribute('href');
      if (!href || href.charAt(0) !== '#') return;
      event.preventDefault();
      navigateWithPaperPlane(href);
    });
  });

  Array.from(document.querySelectorAll('.btn-explore')).forEach(function (btn) {
    btn.addEventListener('click', function (event) {
      const href = btn.getAttribute('href');
      if (!href || href.charAt(0) !== '#') return;
      event.preventDefault();
      navigateWithPaperPlane(href);
    });
  });

  Array.from(document.querySelectorAll('a[href="#top"]')).forEach(function (anchor) {
    anchor.addEventListener('click', function (event) {
      event.preventDefault();
      scrollSmoothToSection('#top');
    });
  });

  function updateScrollProgress() {
    if (!scrollProgressBar) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    scrollProgressBar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
  }

  function handleScroll() {
    if (header) {
      header.classList.toggle('scrolled', window.scrollY > 12);
    }

    updateScrollProgress();
    redrawBackdropOnScroll();

    if (window.scrollY < 160) {
      setActiveNav('gioi-thieu');
    } else if (
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 40
    ) {
      setActiveNav('tong-ket');
      revealAllImmediately();
    }

    const now = Date.now();
    if (Math.abs(window.scrollY - lastHopScrollY) >= 95 && now - lastHopTime >= 620) {
      lastHopScrollY = window.scrollY;
      lastHopTime = now;
      triggerCatHop(false);
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('resize', updateScrollProgress, { passive: true });
  handleScroll();

  if ('IntersectionObserver' in window && sections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      function (entries) {
        if (isTabTransitioning || isEnvelopeAnimating) return;
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-28% 0px -56% 0px',
        threshold: 0.01
      }
    );

    sections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  /* -----------------------------------------------------------------------
     5. HERO COLLAGE: BẤM LÁ THƯ MỞ NẮP -> RÚT GIẤY -> PHÓNG TO FULL MÀN HÌNH -> GIỚI THIỆU
     ----------------------------------------------------------------------- */
  function playEnvelopeZoomToIntro(targetSelector) {
    if (prefersReducedMotion || !heroEnvelopeStage || !letterZoomOverlay || !letterZoomSheet) {
      scrollSmoothToSection(targetSelector);
      return;
    }

    if (isEnvelopeAnimating || isTabTransitioning) return;
    isEnvelopeAnimating = true;

    const cardEl = heroEnvelopeStage.querySelector('.envelope-card');
    const rect = cardEl
      ? cardEl.getBoundingClientRect()
      : heroEnvelopeStage.getBoundingClientRect();

    // Bước 1: Mở nắp phong bì và đặt tờ giấy zoom trùng khít tọa độ tấm thiệp
    heroEnvelopeStage.classList.add('is-opening', 'is-card-pulled');
    triggerCatHop(true);

    letterZoomSheet.className = 'letter-zoom-sheet';
    letterZoomSheet.style.left = rect.left + 'px';
    letterZoomSheet.style.top = rect.top + 'px';
    letterZoomSheet.style.width = rect.width + 'px';
    letterZoomSheet.style.height = rect.height + 'px';
    letterZoomSheet.style.borderRadius = '12px';

    letterZoomOverlay.classList.add('is-active');
    void letterZoomSheet.offsetWidth;

    // Bước 2 (~0.35s): Tờ giấy trượt rút hẳn lên giữa màn hình
    const pullW = Math.min(480, window.innerWidth * 0.86);
    const pullH = Math.min(310, window.innerHeight * 0.44);
    letterZoomSheet.classList.add('phase-pull');
    letterZoomSheet.style.left = ((window.innerWidth - pullW) / 2).toFixed(1) + 'px';
    letterZoomSheet.style.top = ((window.innerHeight - pullH) / 2 - 14).toFixed(1) + 'px';
    letterZoomSheet.style.width = pullW.toFixed(1) + 'px';
    letterZoomSheet.style.height = pullH.toFixed(1) + 'px';

    // Bước 3 (~0.45s): Tờ giấy phóng to phủ kín toàn bộ màn hình (full viewport)
    window.setTimeout(function () {
      letterZoomSheet.classList.remove('phase-pull');
      letterZoomSheet.classList.add('phase-expand');
      letterZoomSheet.style.left = '0px';
      letterZoomSheet.style.top = '0px';
      letterZoomSheet.style.width = '100vw';
      letterZoomSheet.style.height = '100vh';
      letterZoomSheet.style.borderRadius = '0px';
    }, 360);

    // Bước 4 (~0.32s): Ngay khi phủ kín màn hình, nhảy tới 01 / Giới thiệu rồi fade-out
    window.setTimeout(function () {
      const top = getTargetTop(targetSelector);
      window.scrollTo({ top: top, behavior: 'auto' });
      updateScrollProgress();
      redrawBackdropOnScroll();
      setActiveNav('gioi-thieu');
      lastHopScrollY = window.scrollY;

      letterZoomSheet.classList.remove('phase-expand');
      letterZoomSheet.classList.add('phase-fade');
    }, 820);

    // Dọn dẹp trạng thái để người dùng có thể bấm lại nhiều lần
    window.setTimeout(function () {
      letterZoomOverlay.classList.remove('is-active');
      letterZoomSheet.className = 'letter-zoom-sheet';
      letterZoomSheet.removeAttribute('style');
      heroEnvelopeStage.classList.remove('is-opening', 'is-card-pulled');
      isEnvelopeAnimating = false;
    }, 1160);
  }

  function activateCollageItem(item, event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    const target = item.getAttribute('data-scroll-target');
    if (!target) return;

    if (item.getAttribute('data-envelope-trigger') === 'true') {
      playEnvelopeZoomToIntro(target);
      return;
    }

    navigateWithPaperPlane(target);
  }

  collageItems.forEach(function (item) {
    item.addEventListener('click', function (event) {
      activateCollageItem(item, event);
    });

    item.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        activateCollageItem(item, event);
      }
    });
  });

  if (!prefersReducedMotion && !isTouchDevice && heroSection && heroCollage && collageItems.length > 0) {
    const parallax = { curX: 0, curY: 0, tgtX: 0, tgtY: 0 };
    let parallaxRaf = 0;

    function animateParallax() {
      const ease = 0.1;
      parallax.curX += (parallax.tgtX - parallax.curX) * ease;
      parallax.curY += (parallax.tgtY - parallax.curY) * ease;

      collageItems.forEach(function (item) {
        const depth = parseFloat(item.getAttribute('data-depth') || '14');
        const tx = parallax.curX * depth;
        const ty = parallax.curY * (depth * 0.72);
        const rx = -parallax.curY * (depth * 0.22);
        const ry = parallax.curX * (depth * 0.28);

        item.style.setProperty('--px', tx.toFixed(2) + 'px');
        item.style.setProperty('--py', ty.toFixed(2) + 'px');
        item.style.setProperty('--rx', rx.toFixed(2) + 'deg');
        item.style.setProperty('--ry', ry.toFixed(2) + 'deg');
      });

      const diff = Math.abs(parallax.tgtX - parallax.curX) + Math.abs(parallax.tgtY - parallax.curY);
      if (diff > 0.002) {
        parallaxRaf = window.requestAnimationFrame(animateParallax);
      } else {
        parallaxRaf = 0;
      }
    }

    function scheduleParallax() {
      if (!parallaxRaf) {
        parallaxRaf = window.requestAnimationFrame(animateParallax);
      }
    }

    heroSection.addEventListener(
      'mousemove',
      function (event) {
        const rect = heroSection.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        parallax.tgtX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
        parallax.tgtY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
        scheduleParallax();
      },
      { passive: true }
    );

    heroSection.addEventListener('mouseleave', function () {
      parallax.tgtX = 0;
      parallax.tgtY = 0;
      scheduleParallax();
    });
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
  }

  if (!prefersReducedMotion && 'IntersectionObserver' in window && revealItems.length > 0) {
    document.documentElement.classList.add('js-reveal-ready');

    const revealObserver = new IntersectionObserver(
      function (entries) {
        const visibleBatch = entries
          .filter(function (entry) {
            return entry.isIntersecting;
          })
          .sort(function (a, b) {
            return revealItems.indexOf(a.target) - revealItems.indexOf(b.target);
          });

        visibleBatch.forEach(function (entry, batchIdx) {
          const el = entry.target;
          const delay = Math.min(batchIdx * 85, 480);
          el.style.setProperty('--reveal-delay', delay + 'ms');
          el.classList.add('is-revealed');
          revealObserver.unobserve(el);

          window.setTimeout(function () {
            el.classList.add('reveal-done');
            el.style.removeProperty('--reveal-delay');
          }, delay + 680);
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -24px 0px'
      }
    );

    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  }

  /* -----------------------------------------------------------------------
     8. CỬA SỔ CHI TIẾT (MODAL) CHO 6 BÀI TẬP & NÚT "XEM TRỰC TIẾP" PDF
     ----------------------------------------------------------------------- */
  function clearModalIframes() {
    if (!modalBody) return;
    Array.from(modalBody.querySelectorAll('iframe')).forEach(function (frame) {
      frame.removeAttribute('src');
    });
  }

  function renderProjectModal(index) {
    const card = projectCards[index];
    if (!card || !modal) return;

    clearModalIframes();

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

    // Nạp ngay trình xem PDF trực tiếp (<iframe>) khi mở chi tiết Bài 1 → Bài 6
    Array.from(modalBody.querySelectorAll('iframe[data-pdf-src]')).forEach(function (frame) {
      const pdfUrl = frame.getAttribute('data-pdf-src');
      if (pdfUrl) {
        frame.src = pdfUrl + '#view=FitH';
      }
    });

    modalProgress.textContent = 'BÀI ' + (index + 1) + ' / ' + projectCards.length;
    modalPrev.disabled = index === 0;
    modalNext.disabled = index === projectCards.length - 1;
  }

  function openModal(index, triggerEl) {
    if (!modal) return;
    lastTriggerEl = triggerEl || document.activeElement;
    renderProjectModal(index);

    modal.hidden = false;
    document.body.classList.add('modal-open');
    if (modalClose) {
      modalClose.focus();
    }
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    clearModalIframes();
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    activeProjectIndex = -1;

    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  if (modalBody) {
    modalBody.addEventListener('click', function (event) {
      // Nút "Xem trực tiếp" nổi bật: mở rộng khung PDF (nếu đang thu gọn), đảm bảo nạp iframe & cuộn mượt tới khung xem
      const focusBtn = event.target.closest('[data-focus-preview]');
      if (focusBtn) {
        const listEl = focusBtn.closest('.assignment-file-list');
        const previewBox = listEl ? listEl.querySelector('.inline-pdf-preview') : null;
        if (!previewBox) return;

        previewBox.classList.remove('is-collapsed');
        const toggleBtn = previewBox.querySelector('[data-toggle-preview]');
        if (toggleBtn) toggleBtn.textContent = 'Thu gọn';

        const frame = previewBox.querySelector('iframe[data-pdf-src]');
        if (frame && !frame.getAttribute('src')) {
          frame.src = frame.getAttribute('data-pdf-src') + '#view=FitH';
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
        renderProjectModal(activeProjectIndex - 1);
      }
    });
  }

  if (modalNext) {
    modalNext.addEventListener('click', function () {
      if (activeProjectIndex < projectCards.length - 1) {
        renderProjectModal(activeProjectIndex + 1);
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
      renderProjectModal(activeProjectIndex - 1);
    } else if (event.key === 'ArrowRight' && activeProjectIndex < projectCards.length - 1) {
      renderProjectModal(activeProjectIndex + 1);
    }
  });

  /* -----------------------------------------------------------------------
     9. LINH VẬT MÈO HOẠT HÌNH SVG: LIẾC MẮT THEO CHUỘT & BẬT NHẢY KHI CUỘN
     ----------------------------------------------------------------------- */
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
