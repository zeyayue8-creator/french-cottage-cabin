// ============================================================================
// 365 DAYS OF FLOWERS · 花卉图鉴互动书本模块（共 13 页）
// 以后更换单页海报只需替换 assets/flowers/01.jpg ～ 13.jpg 同名文件即可
// ============================================================================

import * as T from './vendor/three.module.js';

export const FLOWER_PAGES = [
  { page: 1,  code: '01', name: '玫瑰',      en: 'Rose',           src: './assets/flowers/01.jpg' },
  { page: 2,  code: '02', name: '郁金香',    en: 'Tulip',          src: './assets/flowers/02.jpg' },
  { page: 3,  code: '03', name: '牡丹/芍药',  en: 'Peony',          src: './assets/flowers/03.jpg' },
  { page: 4,  code: '04', name: '樱花',      en: 'Cherry Blossom', src: './assets/flowers/04.jpg' },
  { page: 5,  code: '05', name: '薰衣草',    en: 'Lavender',       src: './assets/flowers/05.jpg' },
  { page: 6,  code: '06', name: '向日葵',    en: 'Sunflower',      src: './assets/flowers/06.jpg' },
  { page: 7,  code: '07', name: '百合',      en: 'Lily',           src: './assets/flowers/07.jpg' },
  { page: 8,  code: '08', name: '绣球花',    en: 'Hydrangea',      src: './assets/flowers/08.jpg' },
  { page: 9,  code: '09', name: '洋牡丹',    en: 'Ranunculus',     src: './assets/flowers/09.jpg' },
  { page: 10, code: '10', name: '银莲花',    en: 'Anemone',        src: './assets/flowers/10.jpg' },
  { page: 11, code: '11', name: '康乃馨',    en: 'Carnation',      src: './assets/flowers/11.jpg' },
  { page: 12, code: '12', name: '兰花',      en: 'Orchid',         src: './assets/flowers/12.jpg' },
  { page: 13, code: '13', name: '茉莉花',    en: 'Jasmine',        src: './assets/flowers/13.jpg' },
];

const TOTAL_PAGES = FLOWER_PAGES.length; // 13
// Desktop 7 spreads: [0,1], [2,3], [4,5], [6,7], [8,9], [10,11], [null(endpaper), 12(Jasmine)]
const DESKTOP_SPREADS = [
  { left: 0,    right: 1  },
  { left: 2,    right: 3  },
  { left: 4,    right: 5  },
  { left: 6,    right: 7  },
  { left: 8,    right: 9  },
  { left: 10,   right: 11 },
  { left: null, right: 12 },
];

const FLIP_MS_DESKTOP = 750;
const FLIP_MS_SINGLE = 560;
const MOBILE_BREAKPOINT = 760;

// Soft Web Audio synthesized cotton-paper page rustle (no external audio files)
let pageAudioCtx = null;
function playPaperFlipSound(muted) {
  if (muted) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!pageAudioCtx) pageAudioCtx = new Ctx();
    if (pageAudioCtx.state === 'suspended') {
      pageAudioCtx.resume().catch(() => {});
    }
    const ctx = pageAudioCtx;
    const now = ctx.currentTime;
    const dur = 0.36;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const u = i / len;
      const env = Math.sin(u * Math.PI) * (0.62 + 0.38 * Math.sin(u * 21));
      ch[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1150, now);
    filter.frequency.linearRampToValueAtTime(2200, now + dur * 0.65);
    filter.frequency.linearRampToValueAtTime(980, now + dur);
    filter.Q.value = 1.25;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(now);
  } catch {
    // Silent fallback when browser audio is locked
  }
}

export function buildFlowerBookSystem({
  bookGroup,
  camera,
  canvas,
  getCameraState,
  setCameraPose,
  wakeScene,
  isBlocked,
}) {
  const raycaster = new T.Raycaster();
  const ptrNdc = new T.Vector2();

  // 1. Add generous invisible hitbox to the 3D coffee-table botanical book
  const hitMat = new T.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
    colorWrite: false,
  });
  const bookHitbox = new T.Mesh(new T.BoxGeometry(0.56, 0.14, 0.42), hitMat);
  bookHitbox.name = 'flowerBookHitbox';
  bookHitbox.position.set(0, 0.05, 0);
  bookHitbox.userData.action = 'openFlowerBook';
  if (bookGroup) {
    bookGroup.userData.action = 'openFlowerBook';
    bookGroup.traverse((o) => {
      if (o.isMesh) o.userData.action = 'openFlowerBook';
    });
    bookGroup.add(bookHitbox);
  }
  const hitTargets = bookGroup ? [bookGroup] : [];

  // 2. Build Hover Tooltip + Reader Modal + Lightbox DOM
  const hoverTip = document.createElement('div');
  hoverTip.id = 'flowerBookHoverTip';
  hoverTip.hidden = true;
  hoverTip.textContent = '点击阅读花卉图鉴';
  document.body.appendChild(hoverTip);

  const overlay = document.createElement('div');
  overlay.id = 'flowerBookOverlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', '365 DAYS OF FLOWERS 花卉图鉴');
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="fb-shell">
      <div class="fb-topbar">
        <h2 class="fb-title">365 DAYS OF FLOWERS · 花卉图鉴</h2>
        <div class="fb-top-actions">
          <button type="button" class="fb-pill" id="fbTocBtn" aria-expanded="false">目录</button>
          <button type="button" class="fb-pill" id="fbSoundBtn" aria-pressed="true">🔊 翻页声</button>
          <button type="button" class="fb-pill fb-close" id="fbCloseBtn" aria-label="关闭图鉴">×</button>
        </div>
      </div>

      <div class="fb-toc-drawer" id="fbTocDrawer" hidden>
        <div class="fb-toc-head">
          <span>目录 · 共 ${TOTAL_PAGES} 页</span>
          <button type="button" class="fb-pill" id="fbTocClose" style="padding:3px 9px;font-size:12px">收起</button>
        </div>
        <ul class="fb-toc-list" id="fbTocList"></ul>
      </div>

      <div class="fb-book-stage">
        <div class="fb-leather-cover">
          <div class="fb-spread" id="fbSpread">
            <div class="fb-page fb-page-left" id="fbLeftPage"></div>
            <div class="fb-page fb-page-right" id="fbRightPage"></div>
            <div class="fb-spine-shadow" aria-hidden="true"></div>
            <div class="fb-edge-zone fb-edge-left" id="fbEdgePrev" title="上一页"></div>
            <div class="fb-edge-zone fb-edge-right" id="fbEdgeNext" title="下一页"></div>
          </div>
        </div>
      </div>

      <div class="fb-toolbar">
        <button type="button" class="fb-pill" id="fbPrevBtn">← 上一页</button>
        <div class="fb-toolbar-center">
          <span class="fb-page-indicator" id="fbPageLabel">第 1–2 页 / 共 ${TOTAL_PAGES} 页</span>
          <button type="button" class="fb-pill" id="fbZoomLeftBtn">🔍 放大左页</button>
          <button type="button" class="fb-pill" id="fbZoomRightBtn">🔍 放大右页</button>
        </div>
        <button type="button" class="fb-pill" id="fbNextBtn">下一页 →</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  // Full-screen zoom lightbox
  const lightbox = document.createElement('div');
  lightbox.id = 'fbLightbox';
  lightbox.setAttribute('role', 'dialog');
  lightbox.setAttribute('aria-modal', 'true');
  lightbox.setAttribute('aria-label', '放大查看花卉海报');
  lightbox.hidden = true;
  lightbox.innerHTML = `
    <div class="fb-lb-topbar">
      <span class="fb-lb-caption" id="fbLbCaption"></span>
      <button type="button" class="fb-pill fb-close" id="fbLbClose" aria-label="关闭大图">×</button>
    </div>
    <div class="fb-lb-viewport" id="fbLbViewport">
      <img class="fb-lb-img" id="fbLbImg" alt="花卉图鉴大图" draggable="false">
    </div>
    <div class="fb-lb-controls">
      <button type="button" class="fb-pill" id="fbLbOut">－ 缩小</button>
      <span class="fb-lb-zoom-pct" id="fbLbPct">100%</span>
      <button type="button" class="fb-pill" id="fbLbIn">＋ 放大</button>
      <button type="button" class="fb-pill" id="fbLbReset">还原</button>
    </div>
  `;
  document.body.appendChild(lightbox);

  // DOM refs
  const $ = (id) => document.getElementById(id);
  const spreadEl = $('fbSpread');
  const leftPageEl = $('fbLeftPage');
  const rightPageEl = $('fbRightPage');
  const edgePrevEl = $('fbEdgePrev');
  const edgeNextEl = $('fbEdgeNext');
  const prevBtn = $('fbPrevBtn');
  const nextBtn = $('fbNextBtn');
  const pageLabelEl = $('fbPageLabel');
  const zoomLeftBtn = $('fbZoomLeftBtn');
  const zoomRightBtn = $('fbZoomRightBtn');
  const tocBtn = $('fbTocBtn');
  const tocDrawer = $('fbTocDrawer');
  const tocCloseBtn = $('fbTocClose');
  const tocListEl = $('fbTocList');
  const soundBtn = $('fbSoundBtn');
  const closeBtn = $('fbCloseBtn');

  const lbCaption = $('fbLbCaption');
  const lbViewport = $('fbLbViewport');
  const lbImg = $('fbLbImg');
  const lbPct = $('fbLbPct');
  const lbIn = $('fbLbIn');
  const lbOut = $('fbLbOut');
  const lbReset = $('fbLbReset');
  const lbClose = $('fbLbClose');

  // 3. State
  let isOpen = false;
  let isOpeningDelay = false;
  let openDelayTimer = 0;
  let isSingleMode = window.innerWidth <= MOBILE_BREAKPOINT;
  let spreadIdx = 0;     // Desktop: 0..6
  let singlePageIdx = 0; // Mobile: 0..12
  let isFlipping = false;
  let flipTimer = 0;
  let activeFlipSheet = null;
  let soundMuted = false;
  let savedCam = null;
  let preloaded = false;
  const failedSrcs = new Set();

  // Lightbox zoom/pan state
  let lbOpen = false;
  let lbScale = 1;
  let lbX = 0;
  let lbY = 0;
  let lbDrag = null;

  // Build TOC once (strictly 13 items: 01 玫瑰 .. 13 茉莉花)
  const tocButtons = FLOWER_PAGES.map((item, idx) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'fb-toc-item';
    btn.dataset.pageIndex = String(idx);
    btn.innerHTML = `<span>${item.code} ${item.name}</span><span class="fb-toc-en">${item.en}</span>`;
    btn.onclick = () => {
      jumpToPage(idx);
      setTocOpen(false);
    };
    li.appendChild(btn);
    tocListEl.appendChild(li);
    return btn;
  });

  // Image preloading (priority first 2 pages, remaining 11 in background)
  function preloadPoster(item) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        failedSrcs.delete(item.src);
        resolve(true);
      };
      img.onerror = () => {
        failedSrcs.add(item.src);
        resolve(false);
      };
      img.src = item.src;
    });
  }

  function startPreloading() {
    if (preloaded) return;
    preloaded = true;
    Promise.all([preloadPoster(FLOWER_PAGES[0]), preloadPoster(FLOWER_PAGES[1])]).then(() => {
      let i = 2;
      function loadNext() {
        if (i >= FLOWER_PAGES.length) return;
        const item = FLOWER_PAGES[i++];
        preloadPoster(item).then(() => setTimeout(loadNext, 35));
      }
      loadNext();
    });
  }

  // Render a single page slot (pageIdx: 0..12, or null for clean vintage cream endpaper)
  function fillPageNode(container, pageIdx, includeZoomBtn = true) {
    container.replaceChildren();
    if (pageIdx === null || pageIdx === undefined) {
      const end = document.createElement('div');
      end.className = 'fb-endpaper';
      end.innerHTML = `<div class="fb-endpaper-line"></div><div class="fb-endpaper-ornament">✿</div><div class="fb-endpaper-line"></div>`;
      container.appendChild(end);
      return;
    }

    const item = FLOWER_PAGES[pageIdx];
    const renderMissing = () => {
      container.replaceChildren();
      const card = document.createElement('div');
      card.className = 'fb-missing-card';
      card.innerHTML = `
        <strong>${item.code} ${item.name} · ${item.en}</strong>
        <span>缺少图片文件：${item.src.replace(/^\.\//, '')}</span>
      `;
      container.appendChild(card);
    };

    if (failedSrcs.has(item.src)) {
      renderMissing();
      return;
    }

    const img = document.createElement('img');
    img.className = 'fb-page-img';
    img.alt = `${item.code} ${item.name} ${item.en}`;
    img.draggable = false;
    img.decoding = 'async';
    img.onerror = () => {
      failedSrcs.add(item.src);
      renderMissing();
      syncControls();
    };
    img.src = item.src;
    container.appendChild(img);

    if (includeZoomBtn) {
      const zBtn = document.createElement('button');
      zBtn.type = 'button';
      zBtn.className = 'fb-page-zoom-btn';
      zBtn.title = `放大查看：${item.code} ${item.name}`;
      zBtn.setAttribute('aria-label', `放大查看第 ${item.page} 页 ${item.name}`);
      zBtn.textContent = '🔍';
      zBtn.onclick = (e) => {
        e.stopPropagation();
        openLightbox(pageIdx);
      };
      container.appendChild(zBtn);
    }
  }

  function currentLeftIdx() {
    return isSingleMode ? singlePageIdx : DESKTOP_SPREADS[spreadIdx].left;
  }

  function currentRightIdx() {
    return isSingleMode ? null : DESKTOP_SPREADS[spreadIdx].right;
  }

  function renderCurrentSpread() {
    overlay.classList.toggle('fb-single', isSingleMode);
    if (isSingleMode) {
      fillPageNode(leftPageEl, singlePageIdx, true);
      rightPageEl.replaceChildren();
    } else {
      const sp = DESKTOP_SPREADS[spreadIdx];
      fillPageNode(leftPageEl, sp.left, sp.left !== null);
      fillPageNode(rightPageEl, sp.right, sp.right !== null);
    }
    syncControls();
  }

  function syncControls() {
    const atStart = isSingleMode ? singlePageIdx <= 0 : spreadIdx <= 0;
    const atEnd = isSingleMode ? singlePageIdx >= TOTAL_PAGES - 1 : spreadIdx >= DESKTOP_SPREADS.length - 1;
    prevBtn.disabled = atStart || isFlipping;
    nextBtn.disabled = atEnd || isFlipping;
    edgePrevEl.dataset.disabled = String(atStart || isFlipping);
    edgeNextEl.dataset.disabled = String(atEnd || isFlipping);

    const lIdx = currentLeftIdx();
    const rIdx = currentRightIdx();

    if (isSingleMode) {
      pageLabelEl.textContent = `第 ${singlePageIdx + 1} 页 / 共 ${TOTAL_PAGES} 页`;
      zoomLeftBtn.textContent = '🔍 放大看图';
      zoomLeftBtn.hidden = false;
      zoomLeftBtn.disabled = failedSrcs.has(FLOWER_PAGES[singlePageIdx].src);
      zoomRightBtn.hidden = true;
    } else {
      const sp = DESKTOP_SPREADS[spreadIdx];
      if (sp.left === null) {
        pageLabelEl.textContent = `第 ${sp.right + 1} 页 / 共 ${TOTAL_PAGES} 页`;
      } else {
        pageLabelEl.textContent = `第 ${sp.left + 1}–${sp.right + 1} 页 / 共 ${TOTAL_PAGES} 页`;
      }
      zoomLeftBtn.textContent = '🔍 放大左页';
      zoomLeftBtn.hidden = sp.left === null;
      zoomLeftBtn.disabled = sp.left === null || failedSrcs.has(FLOWER_PAGES[sp.left].src);
      zoomRightBtn.hidden = sp.right === null;
      zoomRightBtn.disabled = sp.right === null || failedSrcs.has(FLOWER_PAGES[sp.right].src);
    }

    // Highlight current page(s) in TOC
    tocButtons.forEach((btn, idx) => {
      const active = idx === lIdx || idx === rIdx;
      btn.classList.toggle('current', active);
    });
  }

  function clearFlipSheet() {
    clearTimeout(flipTimer);
    if (activeFlipSheet) {
      activeFlipSheet.remove();
      activeFlipSheet = null;
    }
    isFlipping = false;
  }

  function flipBy(delta) {
    if (!isOpen || lbOpen || isFlipping) return;
    setTocOpen(false);

    if (isSingleMode) {
      const target = singlePageIdx + delta;
      if (target < 0 || target >= TOTAL_PAGES) return;
      isFlipping = true;
      syncControls();
      playPaperFlipSound(soundMuted);

      const sheet = document.createElement('div');
      sheet.className = `fb-flip-sheet ${delta > 0 ? 'dir-next' : 'dir-prev'}`;
      const front = document.createElement('div');
      front.className = 'fb-flip-face fb-flip-front';
      const shade = document.createElement('div');
      shade.className = 'fb-flip-shade';

      if (delta > 0) {
        // Reveal target page underneath while current page peels left
        fillPageNode(leftPageEl, target, true);
        fillPageNode(front, singlePageIdx, false);
      } else {
        // Keep current page underneath while previous page lands back from left
        fillPageNode(front, target, false);
      }
      front.appendChild(shade);
      sheet.appendChild(front);
      spreadEl.appendChild(sheet);
      activeFlipSheet = sheet;

      flipTimer = setTimeout(() => {
        singlePageIdx = target;
        spreadIdx = pageToSpread(singlePageIdx);
        clearFlipSheet();
        renderCurrentSpread();
      }, FLIP_MS_SINGLE);
      return;
    }

    // Desktop 2-page 3D flip
    const targetSpread = spreadIdx + delta;
    if (targetSpread < 0 || targetSpread >= DESKTOP_SPREADS.length) return;
    const cur = DESKTOP_SPREADS[spreadIdx];
    const nxt = DESKTOP_SPREADS[targetSpread];

    isFlipping = true;
    syncControls();
    playPaperFlipSound(soundMuted);

    const sheet = document.createElement('div');
    sheet.className = `fb-flip-sheet ${delta > 0 ? 'dir-next' : 'dir-prev'}`;
    const front = document.createElement('div');
    front.className = 'fb-flip-face fb-flip-front';
    const back = document.createElement('div');
    back.className = 'fb-flip-face fb-flip-back';
    const shadeF = document.createElement('div');
    shadeF.className = 'fb-flip-shade';
    const shadeB = document.createElement('div');
    shadeB.className = 'fb-flip-shade';

    if (delta > 0) {
      // Right page turns leftward (0deg -> -180deg):
      // Static left stays cur.left; static right becomes nxt.right;
      // Turning sheet front = cur.right, back = nxt.left!
      fillPageNode(rightPageEl, nxt.right, nxt.right !== null);
      fillPageNode(front, cur.right, false);
      fillPageNode(back, nxt.left, false);
    } else {
      // Left page turns rightward (0deg -> +180deg):
      // Static left becomes nxt.left; static right stays cur.right;
      // Turning sheet front = cur.left, back = nxt.right!
      fillPageNode(leftPageEl, nxt.left, nxt.left !== null);
      fillPageNode(front, cur.left, false);
      fillPageNode(back, nxt.right, false);
    }

    front.appendChild(shadeF);
    back.appendChild(shadeB);
    sheet.append(front, back);
    spreadEl.appendChild(sheet);
    activeFlipSheet = sheet;

    flipTimer = setTimeout(() => {
      spreadIdx = targetSpread;
      singlePageIdx = nxt.left !== null ? nxt.left : nxt.right;
      clearFlipSheet();
      renderCurrentSpread();
    }, FLIP_MS_DESKTOP);
  }

  function pageToSpread(pageIdx) {
    const found = DESKTOP_SPREADS.findIndex((sp) => sp.left === pageIdx || sp.right === pageIdx);
    return found >= 0 ? found : 0;
  }

  function jumpToPage(pageIdx) {
    if (isFlipping) return;
    const clamped = Math.max(0, Math.min(TOTAL_PAGES - 1, pageIdx));
    singlePageIdx = clamped;
    spreadIdx = pageToSpread(clamped);
    playPaperFlipSound(soundMuted);
    renderCurrentSpread();
  }

  function setTocOpen(show) {
    tocDrawer.hidden = !show;
    tocBtn.classList.toggle('active', show);
    tocBtn.setAttribute('aria-expanded', String(show));
  }

  // 4. Lightbox Zoom & Pan
  function applyLbTransform() {
    lbImg.style.transform = `translate(${lbX}px, ${lbY}px) scale(${lbScale})`;
    lbPct.textContent = `${Math.round(lbScale * 100)}%`;
    lbOut.disabled = lbScale <= 1;
    lbIn.disabled = lbScale >= 3.5;
  }

  function setLbZoom(nextScale) {
    lbScale = Math.max(1, Math.min(3.5, Math.round(nextScale * 20) / 20));
    if (lbScale <= 1) {
      lbX = 0;
      lbY = 0;
    } else {
      const maxPan = (lbScale - 1) * 340;
      lbX = Math.max(-maxPan, Math.min(maxPan, lbX));
      lbY = Math.max(-maxPan, Math.min(maxPan, lbY));
    }
    applyLbTransform();
  }

  function openLightbox(pageIdx) {
    if (pageIdx === null || pageIdx === undefined) return;
    const item = FLOWER_PAGES[pageIdx];
    if (!item || failedSrcs.has(item.src)) return;
    setTocOpen(false);
    lbOpen = true;
    lbScale = 1;
    lbX = 0;
    lbY = 0;
    lbCaption.textContent = `第 ${item.page} 页 / 共 ${TOTAL_PAGES} 页 · ${item.name} ${item.en}`;
    lbImg.src = item.src;
    lbImg.alt = `${item.code} ${item.name} ${item.en}`;
    applyLbTransform();
    lightbox.hidden = false;
  }

  function closeLightbox() {
    if (!lbOpen) return;
    lbOpen = false;
    lbDrag = null;
    lightbox.hidden = true;
  }

  lbIn.onclick = () => setLbZoom(lbScale + 0.4);
  lbOut.onclick = () => setLbZoom(lbScale - 0.4);
  lbReset.onclick = () => setLbZoom(1);
  lbClose.onclick = closeLightbox;
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox || (e.target === lbViewport && !lbDrag?.moved)) {
      closeLightbox();
    }
  });
  lbViewport.addEventListener('wheel', (e) => {
    if (!lbOpen) return;
    e.preventDefault();
    setLbZoom(lbScale + (e.deltaY < 0 ? 0.25 : -0.25));
  }, { passive: false });
  lbViewport.addEventListener('pointerdown', (e) => {
    if (!lbOpen) return;
    lbViewport.setPointerCapture(e.pointerId);
    lbDrag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, bx: lbX, by: lbY, moved: false };
    lbViewport.classList.add('dragging');
  });
  lbViewport.addEventListener('pointermove', (e) => {
    if (!lbDrag || e.pointerId !== lbDrag.id) return;
    const dx = e.clientX - lbDrag.sx;
    const dy = e.clientY - lbDrag.sy;
    if (Math.hypot(dx, dy) > 4) lbDrag.moved = true;
    if (lbScale > 1) {
      const maxPan = (lbScale - 1) * 380;
      lbX = Math.max(-maxPan, Math.min(maxPan, lbDrag.bx + dx));
      lbY = Math.max(-maxPan, Math.min(maxPan, lbDrag.by + dy));
      applyLbTransform();
    }
  });
  const endLbDrag = (e) => {
    if (!lbDrag || e.pointerId !== lbDrag.id) return;
    lbViewport.classList.remove('dragging');
    const wasMoved = lbDrag.moved;
    setTimeout(() => { if (lbDrag && lbDrag.moved === wasMoved) lbDrag = null; }, 0);
  };
  lbViewport.addEventListener('pointerup', endLbDrag);
  lbViewport.addEventListener('pointercancel', endLbDrag);

  // 5. Open & Close Reader with Smooth Camera Glide to/from 3D Book
  function openBookReader() {
    if (isOpen || isOpeningDelay) return;
    hoverTip.hidden = true;
    canvas.style.cursor = 'default';
    wakeScene?.();
    startPreloading();

    // Save current camera state before gliding to the coffee-table book
    savedCam = getCameraState?.() || null;

    // Glide camera closely over the botanical book on the coffee table
    if (bookGroup && setCameraPose) {
      const bookWorld = new T.Vector3();
      bookGroup.getWorldPosition(bookWorld);
      const camPos = new T.Vector3(bookWorld.x + 0.04, bookWorld.y + 0.62, bookWorld.z + 0.56);
      setCameraPose(camPos, bookWorld);
    }

    isOpeningDelay = true;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    openDelayTimer = setTimeout(() => {
      isOpeningDelay = false;
      isOpen = true;
      isSingleMode = window.innerWidth <= MOBILE_BREAKPOINT;
      spreadIdx = 0;
      singlePageIdx = 0;
      clearFlipSheet();
      setTocOpen(false);
      renderCurrentSpread();
      overlay.hidden = false;
    }, reduce ? 40 : 420);
  }

  function closeBookReader(restoreCamera = true) {
    clearTimeout(openDelayTimer);
    isOpeningDelay = false;
    closeLightbox();
    clearFlipSheet();
    setTocOpen(false);
    if (!isOpen) return;
    isOpen = false;
    overlay.hidden = true;
    if (restoreCamera && savedCam && setCameraPose) {
      setCameraPose(savedCam.goal, null, savedCam);
    }
    savedCam = null;
  }

  // 6. Wire Reader UI Events (Buttons, Edges, Swipe, Keyboard, Resize)
  prevBtn.onclick = () => flipBy(-1);
  nextBtn.onclick = () => flipBy(1);
  edgePrevEl.onclick = () => flipBy(-1);
  edgeNextEl.onclick = () => flipBy(1);

  zoomLeftBtn.onclick = () => {
    const idx = currentLeftIdx();
    if (idx !== null) openLightbox(idx);
  };
  zoomRightBtn.onclick = () => {
    const idx = currentRightIdx();
    if (idx !== null) openLightbox(idx);
  };

  tocBtn.onclick = (e) => {
    e.stopPropagation();
    setTocOpen(tocDrawer.hidden);
  };
  tocCloseBtn.onclick = () => setTocOpen(false);

  soundBtn.onclick = () => {
    soundMuted = !soundMuted;
    soundBtn.textContent = soundMuted ? '🔇 静音' : '🔊 翻页声';
    soundBtn.setAttribute('aria-pressed', String(!soundMuted));
  };

  closeBtn.onclick = () => closeBookReader(true);

  // Clicking empty dark backdrop closes reader; clicking outside TOC closes TOC
  overlay.addEventListener('click', (e) => {
    if (!tocDrawer.hidden && !e.target.closest('#fbTocDrawer') && !e.target.closest('#fbTocBtn')) {
      setTocOpen(false);
      return;
    }
    if (e.target === overlay || e.target.classList.contains('fb-book-stage')) {
      closeBookReader(true);
    }
  });

  // Touch swipe left / right on the book spread
  let swipeStart = null;
  spreadEl.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    swipeStart = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  spreadEl.addEventListener('pointerup', (e) => {
    if (!swipeStart || e.pointerId !== swipeStart.id) return;
    const dx = e.clientX - swipeStart.x;
    const dy = e.clientY - swipeStart.y;
    swipeStart = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      flipBy(dx < 0 ? 1 : -1);
    }
  });
  spreadEl.addEventListener('pointercancel', () => { swipeStart = null; });

  // Keyboard navigation (ArrowLeft / ArrowRight / Escape)
  window.addEventListener('keydown', (e) => {
    if (!isOpen) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (lbOpen) closeLightbox();
      else closeBookReader(true);
      return;
    }
    if (lbOpen) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      flipBy(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      flipBy(-1);
    }
  }, true);

  // Responsive switch between Desktop 2-page and Mobile 1-page
  window.addEventListener('resize', () => {
    const nextSingle = window.innerWidth <= MOBILE_BREAKPOINT;
    if (nextSingle !== isSingleMode) {
      isSingleMode = nextSingle;
      if (isOpen) {
        clearFlipSheet();
        if (!isSingleMode) spreadIdx = pageToSpread(singlePageIdx);
        renderCurrentSpread();
      }
    }
  });

  // 7. 3D Canvas Hover & Raycaster Click Detection on the Coffee-Table Book
  function hitTestBook(clientX, clientY) {
    if (!hitTargets.length || !camera) return false;
    ptrNdc.set((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1);
    raycaster.setFromCamera(ptrNdc, camera);
    const hits = raycaster.intersectObjects(hitTargets, true);
    return hits.length > 0;
  }

  let bookHovered = false;
  canvas.addEventListener('pointermove', (e) => {
    if (isOpen || isOpeningDelay || isBlocked?.()) {
      if (bookHovered) {
        bookHovered = false;
        hoverTip.hidden = true;
      }
      return;
    }
    const over = hitTestBook(e.clientX, e.clientY);
    if (over) {
      bookHovered = true;
      canvas.style.cursor = 'pointer';
      hoverTip.hidden = false;
      hoverTip.style.left = `${Math.min(window.innerWidth - 150, e.clientX + 14)}px`;
      hoverTip.style.top = `${Math.max(12, e.clientY - 34)}px`;
    } else if (bookHovered) {
      bookHovered = false;
      hoverTip.hidden = true;
      if (canvas.style.cursor === 'pointer') canvas.style.cursor = '';
    }
  });

  canvas.addEventListener('pointerleave', () => {
    if (bookHovered) {
      bookHovered = false;
      hoverTip.hidden = true;
    }
  });

  function handleTap(e) {
    if (isOpen || isOpeningDelay || isBlocked?.()) return false;
    if (!hitTestBook(e.clientX, e.clientY)) return false;
    openBookReader();
    return true;
  }

  return {
    handleTap,
    openBookReader,
    closeBookReader,
    isOpen: () => isOpen || isOpeningDelay,
    isReaderVisible: () => isOpen,
    isLightboxOpen: () => lbOpen,
    bookHitbox,
  };
}
