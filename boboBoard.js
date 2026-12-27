// ============================================================================
// BoBo's Message Board · 茶几手绘卡片 3D 替换 + 温柔法式互动留言板
// 以后更换封面图片：替换 assets/bobo-card.jpg 或修改下方 BOBO_CARD_IMAGE_URL 常量
// 留言与收藏数据持久化在 localStorage['bobo_message_board_v1']
// ============================================================================

import * as T from './vendor/three.module.js';
import { RoundedBoxGeometry } from './vendor/round.js';

export const BOBO_CARD_IMAGE_URL = './assets/bobo-card.jpg'; // 茶几手绘卡片原图路径
export const BOBO_STORAGE_KEY = 'bobo_message_board_v1';     // localStorage 存储键名

// 预置温柔留言（始终作为基础保留，不重复累加，不可误删）
export const PRESET_MESSAGES = [
  {
    id: 'preset-mimi-1',
    author: '米米',
    date: '2026.12.28',
    body: `To：双双
小宝呀，我不在的时候你要想我的😭我也会非常非常非常的想念🥰呀！你要好好吃饭的，老强调我吃咯你也不能忘，要吃饱饱哒哈哈，答应我照顾好自己的身体，我一直都会在你的身边，最近天冷，早上晚上得添衣，中午热一点可以稍微脱一点，你得和我一起早睡！不能再熬夜了！要保持好的睡觉质量，身体才会变得健健康康的，注重赚钱的时候也不要忘了拥有健康的身体状态，身体健康是对双方的负责呢，我们要互相监督对方才能共同成长进步，我也想与你携手同行，我希望能帮到你，小宝，我希望我们是稳稳，普普通通也好平平凡凡也好，淡淡的幸福已经够了，你觉得呢？哈哈和你总有说不完的话，我希望我的存在能让你的生活多一份色彩，那色彩是鲜艳的是独特的，我也希望你能开开心心的，我不知道你是否会因为我的存在而感到幸福自豪，但我已经感受到了，无比的温馨舒适，在你面前，我接受了平庸的自己，可以说任何的心里话，你无条件的包容我的缺点和不足，你可能觉得我还很天真，但我也有那一刻想变成熟稳重，那成为你的依靠，你世界里的顶梁柱，我爱你任涌波
言不及义，我想用行动告诉你
                                      ——米米`,
    isPreset: true,
  },
  {
    id: 'preset-1',
    author: 'Bobo',
    date: '2026.12.28',
    body: 'Welcome back to our little home. 每次推开这扇小木门，闻到壁炉和热可可的味道，就觉得所有路途都值得了。',
    isPreset: true,
  },
  {
    id: 'preset-2',
    author: '小屋住客',
    date: '2026.12.26',
    body: '今天也给壁炉添了木柴，茶几上的花换了一轮。希望你回来的时候，屋子里刚好暖洋洋的。',
    isPreset: true,
  },
  {
    id: 'preset-3',
    author: 'Miya',
    date: '2026.12.27',
    body: '柠檬树又结了新果子，白鸽落在窗台边。记得喝一杯热茶，再慢慢告诉我你最近遇到的事。',
    isPreset: true,
  },
  {
    id: 'preset-4',
    author: 'Bobo',
    date: '2026.12.27',
    body: '把想说的话写进这张小卡片里，塞进法式乡村小屋的信箱。无论隔多远，这里都有一盏灯为你留着。',
    isPreset: true,
  },
  {
    id: 'preset-5',
    author: '小屋住客',
    date: '2026.12.28',
    body: '不要急着长大，也不要急着赶路。在这间小屋里，你可以只负责晒太阳、读书和发呆。',
    isPreset: true,
  },
  {
    id: 'preset-6',
    author: 'Bobo',
    date: '2026.12.28',
    body: '2026.12.28 留念。谢谢你把平凡的一天过成了温柔的童话，下一次见面也要好好拥抱。',
    isPreset: true,
  },
];

// 原图宽高比：1088 : 1505 ≈ 0.7229
const CARD_ASPECT = 1088 / 1505;
const CARD_W = 0.236;
const CARD_H = CARD_W / CARD_ASPECT; // ≈ 0.3265
const CARD_THICK = 0.0085;

// ============================================================================
// 1. 离屏 Canvas 兜底封面纹理（当 bobo-card.jpg 暂缺时温柔展示，避免破图）
// ============================================================================
function createFallbackCardTexture() {
  const c = document.createElement('canvas');
  c.width = 720;
  c.height = 996;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#fbf8f0';
  ctx.fillRect(0, 0, c.width, c.height);

  // Delicate misty-blue border
  ctx.strokeStyle = '#9FB8CE';
  ctx.lineWidth = 6;
  ctx.strokeRect(34, 34, c.width - 68, c.height - 68);
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, c.width - 96, c.height - 96);

  // Subtle top bow emblem
  ctx.fillStyle = '#9FB8CE';
  ctx.beginPath();
  ctx.arc(c.width / 2, 130, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#4a6984';
  ctx.textAlign = 'center';
  ctx.font = 'italic 54px Georgia, serif';
  ctx.fillText("BoBo's", c.width / 2, 420);
  ctx.fillText('Message Board', c.width / 2, 495);

  ctx.fillStyle = '#5F6B4A';
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText('请放入 assets/bobo-card.jpg', c.width / 2, 600);

  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function createCreamPaperBackTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f8f3e8';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const x = (i * 73) % 256;
    const y = (i * 139) % 256;
    ctx.fillStyle = i % 2 ? 'rgba(176,158,132,0.12)' : 'rgba(255,255,255,0.28)';
    ctx.fillRect(x, y, 2, 2);
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

// ============================================================================
// 2. localStorage 读写（安全 try-catch，兼容隐私模式，预置 6 条不重复累加）
// ============================================================================
function loadBoardStore() {
  const fallback = { userMessages: [], favorites: [] };
  try {
    const raw = window.localStorage.getItem(BOBO_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    const userMessages = Array.isArray(parsed?.userMessages)
      ? parsed.userMessages.filter(
          (m) => m && typeof m.id === 'string' && !m.isPreset && typeof m.body === 'string' && m.body.trim()
        )
      : [];
    const favorites = Array.isArray(parsed?.favorites)
      ? parsed.favorites.filter((id) => typeof id === 'string')
      : [];
    return { userMessages, favorites };
  } catch {
    return fallback;
  }
}

function saveBoardStore(store) {
  try {
    window.localStorage.setItem(
      BOBO_STORAGE_KEY,
      JSON.stringify({
        userMessages: store.userMessages,
        favorites: store.favorites,
      })
    );
  } catch {
    // Silent fallback in private browsing / quota restricted environments
  }
}

function formatTodayDate() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}.${m}.${day}`;
}

// ============================================================================
// 3. 主模块：在茶几原旧卡片位构建 3D boboCardGroup + Raycaster 互动 + 法式留言册弹窗
// ============================================================================
export function buildBoboMessageBoard({
  table,
  camera,
  canvas,
  renderer,
  shadow,
  getCameraState,
  setCameraPose,
  wakeScene,
  isBlocked,
}) {
  // 防止重复初始化叠加实例
  if (table.getObjectByName('boboCardGroup')) {
    const old = table.getObjectByName('boboCardGroup');
    table.remove(old);
  }

  // ---------- A. 3D 卡片建模（取代旧绿色 LISETTE 卡片） ----------
  const boboCardGroup = new T.Group();
  boboCardGroup.name = 'boboCardGroup';
  // 位于原 LISETTE 卡片处：旋转木马右下方、密码盒左下方、摊开玫瑰花书左侧，紧贴桌面并留 0.003 防穿模
  boboCardGroup.position.set(-0.94, 0.718, 0.45);
  boboCardGroup.rotation.y = -0.18;
  table.add(boboCardGroup);

  // 柔和桌面投影
  if (shadow) {
    const sh = shadow(table, -0.94, 0.716, 0.45, 0.30, 0.39);
    if (sh) sh.rotation.z = -0.18;
  }

  // 奶油色卡纸侧边与背面
  const backTex = createCreamPaperBackTexture();
  const bodyMat = new T.MeshStandardMaterial({
    color: 0xfbf7ee,
    map: backTex,
    roughness: 0.86,
    metalness: 0,
  });
  const bodyGeo = new RoundedBoxGeometry(CARD_W, CARD_THICK, CARD_H, 2, 0.0022);
  const bodyMesh = new T.Mesh(bodyGeo, bodyMat);
  bodyMesh.name = 'boboCardBody';
  bodyMesh.position.y = CARD_THICK / 2;
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  boboCardGroup.add(bodyMesh);

  // 正面上表面（先用兜底纹理初始化，再异步加载真实手绘原图 bobo-card.jpg）
  const fallbackTex = createFallbackCardTexture();
  const coverMat = new T.MeshStandardMaterial({
    color: 0xffffff,
    map: fallbackTex,
    roughness: 0.76,
    metalness: 0,
  });
  // PlaneGeometry 绕 X 旋转 -PI/2：UV 顶部朝向 -Z（卡片上方），底部朝向 +Z（朝向镜头），完全正向不镜像
  const coverGeo = new T.PlaneGeometry(CARD_W - 0.005, CARD_H - 0.005);
  const coverMesh = new T.Mesh(coverGeo, coverMat);
  coverMesh.name = 'boboCardCover';
  coverMesh.rotation.x = -Math.PI / 2;
  coverMesh.position.y = CARD_THICK + 0.0008;
  coverMesh.receiveShadow = true;
  boboCardGroup.add(coverMesh);

  // 加载本地高清原图 assets/bobo-card.jpg（保留原图全部手绘插画与文字）
  let imageLoadFailed = false;
  const loader = new T.TextureLoader();
  loader.load(
    BOBO_CARD_IMAGE_URL,
    (tex) => {
      tex.colorSpace = T.SRGBColorSpace;
      const maxAniso = renderer?.capabilities?.getMaxAnisotropy?.() || 4;
      tex.anisotropy = Math.min(8, maxAniso);
      tex.needsUpdate = true;
      const prev = coverMat.map;
      coverMat.map = tex;
      coverMat.needsUpdate = true;
      if (prev && prev !== tex) prev.dispose();
      wakeScene?.();
    },
    undefined,
    () => {
      imageLoadFailed = true;
      console.warn(`[BoBo留言板] 未找到封面原图 ${BOBO_CARD_IMAGE_URL}，已使用奶油色占位封面。`);
      renderCoverPanel();
    }
  );

  // 专属透明碰撞盒 hitbox（只覆盖新卡片本身，绝不误触玫瑰花书或密码盒）
  const hitMat = new T.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
    colorWrite: false,
  });
  const cardHitbox = new T.Mesh(new T.BoxGeometry(CARD_W + 0.025, 0.065, CARD_H + 0.025), hitMat);
  cardHitbox.name = 'boboCardHitbox';
  cardHitbox.position.y = 0.028;
  cardHitbox.userData.action = 'openBoboBoard';
  boboCardGroup.userData.action = 'openBoboBoard';
  boboCardGroup.add(cardHitbox);

  // ---------- B. 构建悬停小提示与留言板弹窗 DOM（单例，复用不重复创建） ----------
  const hoverTip = document.createElement('div');
  hoverTip.id = 'boboCardHoverTip';
  hoverTip.hidden = true;
  hoverTip.textContent = '点击阅读 BoBo 的留言板 💌';
  document.body.appendChild(hoverTip);

  const overlay = document.createElement('div');
  overlay.id = 'boboBoardOverlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', "BoBo's Message Board 互动留言板");
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="bobo-album">
      <button type="button" class="bobo-close" id="boboCloseBtn" aria-label="关闭留言板">×</button>
      <div class="bobo-spread">
        <aside class="bobo-left">
          <div class="bobo-cover-frame" id="boboCoverFrame"></div>
          <p class="bobo-cover-caption">Welcome back to our little home.</p>
        </aside>

        <section class="bobo-right">
          <div class="bobo-header">
            <h2 class="bobo-heading">
              BoBo's Message Board
              <span class="bobo-badge" id="boboTotalBadge">6 封信</span>
            </h2>
            <div class="bobo-tabs" role="tablist" aria-label="留言板视图切换">
              <button type="button" class="bobo-tab" role="tab" id="boboTabRead" data-tab="read" aria-selected="true">读留言</button>
              <button type="button" class="bobo-tab" role="tab" id="boboTabList" data-tab="list" aria-selected="false">留言列表</button>
              <button type="button" class="bobo-tab" role="tab" id="boboTabWrite" data-tab="write" aria-selected="false">写留言</button>
            </div>
          </div>

          <!-- Tab 1: 读留言 -->
          <div class="bobo-panel" id="boboPanelRead" role="tabpanel">
            <div class="bobo-read-wrap">
              <article class="bobo-letter-card" id="boboLetterCard">
                <div class="bobo-letter-top">
                  <div class="bobo-letter-meta">
                    <span class="bobo-letter-seq"><span class="bobo-ribbon-dot"></span><span id="boboLetterSeq">第 1 封</span></span>
                    <span class="bobo-letter-author" id="boboLetterAuthor">Bobo</span>
                  </div>
                  <button type="button" class="bobo-fav-btn" id="boboFavBtn">☆ 收藏</button>
                </div>
                <p class="bobo-letter-body" id="boboLetterBody"></p>
                <div class="bobo-letter-foot">
                  <span class="bobo-seal-mark">✿ 法国乡村小屋 · 留声信笺</span>
                  <span id="boboLetterDate">2026.12.28</span>
                </div>
              </article>

              <div class="bobo-read-nav">
                <button type="button" class="bobo-nav-btn" id="boboPrevBtn">← 上一封</button>
                <span class="bobo-counter" id="boboCounter">1 / 6</span>
                <button type="button" class="bobo-nav-btn" id="boboNextBtn">下一封 →</button>
              </div>
            </div>
          </div>

          <!-- Tab 2: 留言列表 -->
          <div class="bobo-panel" id="boboPanelList" role="tabpanel" hidden>
            <ul class="bobo-list" id="boboListEl"></ul>
          </div>

          <!-- Tab 3: 写留言 -->
          <div class="bobo-panel" id="boboPanelWrite" role="tabpanel" hidden>
            <form class="bobo-form" id="boboWriteForm" novalidate>
              <div class="bobo-field">
                <label for="boboAuthorInput">
                  <span>你的昵称</span>
                  <span class="bobo-char-count">留空默认“一位住客” · 最多 20 字</span>
                </label>
                <input id="boboAuthorInput" class="bobo-input" type="text" maxlength="20" placeholder="例如：Bobo / Miya / 一位住客">
              </div>

              <div class="bobo-field" style="flex:1 1 auto">
                <label for="boboBodyInput">
                  <span>写下想留在小屋的话</span>
                  <span class="bobo-char-count" id="boboCharCount">0/300</span>
                </label>
                <textarea id="boboBodyInput" class="bobo-textarea" maxlength="300" placeholder="在这里写一封温暖的小留言吧…"></textarea>
              </div>

              <button type="submit" class="bobo-submit-btn" id="boboSubmitBtn">投递留言 💌</button>
            </form>
          </div>

          <div class="bobo-toast" id="boboToast" hidden role="status"></div>
        </section>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  // DOM refs
  const $ = (id) => document.getElementById(id);
  const closeBtn = $('boboCloseBtn');
  const coverFrame = $('boboCoverFrame');
  const totalBadge = $('boboTotalBadge');
  const tabBtns = [...overlay.querySelectorAll('.bobo-tab')];
  const panelRead = $('boboPanelRead');
  const panelList = $('boboPanelList');
  const panelWrite = $('boboPanelWrite');

  const letterCard = $('boboLetterCard');
  const letterSeq = $('boboLetterSeq');
  const letterAuthor = $('boboLetterAuthor');
  const letterBody = $('boboLetterBody');
  const letterDate = $('boboLetterDate');
  const favBtn = $('boboFavBtn');
  const prevBtn = $('boboPrevBtn');
  const nextBtn = $('boboNextBtn');
  const counterEl = $('boboCounter');
  const listEl = $('boboListEl');

  const writeForm = $('boboWriteForm');
  const authorInput = $('boboAuthorInput');
  const bodyInput = $('boboBodyInput');
  const charCountEl = $('boboCharCount');
  const toastEl = $('boboToast');

  // ---------- C. 数据与状态管理 ----------
  const store = loadBoardStore();
  let activeTab = 'read';
  let currentIdx = 0;
  let isOpen = false;
  let isOpeningDelay = false;
  let openDelayTimer = 0;
  let switchTimer = 0;
  let toastTimer = 0;
  let savedCam = null;

  function getAllMessages() {
    // 米米给双双的信永远置顶在第 1 封，用户新写的紧随其后，其余预置信依次保留
    return [PRESET_MESSAGES[0], ...store.userMessages, ...PRESET_MESSAGES.slice(1)];
  }

  function isFavorited(id) {
    return store.favorites.includes(id);
  }

  function showToast(msg) {
    clearTimeout(toastTimer);
    toastEl.textContent = msg;
    toastEl.hidden = false;
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2200);
  }

  // 左侧封面原图渲染（含 404 温柔占位兜底）
  function renderCoverPanel() {
    coverFrame.replaceChildren();
    if (imageLoadFailed) {
      const fb = document.createElement('div');
      fb.className = 'bobo-cover-fallback';
      fb.innerHTML = `
        <strong>BoBo's Message Board</strong>
        <span>封面原图尚未放入项目目录<br>请将插画保存为 <code>assets/bobo-card.jpg</code></span>
      `;
      coverFrame.appendChild(fb);
      return;
    }
    const img = document.createElement('img');
    img.className = 'bobo-cover-img';
    img.src = BOBO_CARD_IMAGE_URL;
    img.alt = "Welcome back to our little home. Give bobo's message board. 2026.12.28";
    img.draggable = false;
    img.onerror = () => {
      imageLoadFailed = true;
      renderCoverPanel();
    };
    coverFrame.appendChild(img);
  }
  renderCoverPanel();

  function setTab(tab) {
    activeTab = tab;
    tabBtns.forEach((btn) => {
      btn.setAttribute('aria-selected', String(btn.dataset.tab === tab));
    });
    panelRead.hidden = tab !== 'read';
    panelList.hidden = tab !== 'list';
    panelWrite.hidden = tab !== 'write';
    if (tab === 'list') renderList();
    if (tab === 'read') renderCurrentLetter(false);
  }

  function renderCurrentLetter(animate = false) {
    const all = getAllMessages();
    if (!all.length) return;
    currentIdx = ((currentIdx % all.length) + all.length) % all.length;
    const item = all[currentIdx];

    totalBadge.textContent = `${all.length} 封信`;
    counterEl.textContent = `${currentIdx + 1} / ${all.length}`;

    const applyContent = () => {
      letterSeq.textContent = `第 ${currentIdx + 1} 封`;
      letterAuthor.textContent = item.author;
      letterBody.textContent = item.body;
      letterDate.textContent = item.date;
      const faved = isFavorited(item.id);
      favBtn.classList.toggle('faved', faved);
      favBtn.textContent = faved ? '★ 已收藏' : '☆ 收藏';
      favBtn.setAttribute('aria-pressed', String(faved));
    };

    if (!animate) {
      clearTimeout(switchTimer);
      letterCard.classList.remove('switching');
      applyContent();
      return;
    }

    clearTimeout(switchTimer);
    letterCard.classList.add('switching');
    switchTimer = setTimeout(() => {
      applyContent();
      letterCard.classList.remove('switching');
    }, 150);
  }

  function renderList() {
    const all = getAllMessages();
    totalBadge.textContent = `${all.length} 封信`;
    listEl.replaceChildren();

    all.forEach((item, idx) => {
      const li = document.createElement('li');
      li.className = `bobo-list-row${idx === currentIdx ? ' active' : ''}`;
      li.tabIndex = 0;

      const main = document.createElement('div');
      main.className = 'bobo-list-main';

      const head = document.createElement('div');
      head.className = 'bobo-list-head';
      const authorSpan = document.createElement('span');
      authorSpan.textContent = `✉ ${item.author}`;
      const dateSpan = document.createElement('span');
      dateSpan.className = 'bobo-list-date';
      dateSpan.textContent = item.date;
      head.append(authorSpan, dateSpan);

      const snippet = document.createElement('div');
      snippet.className = 'bobo-list-snippet';
      const trimmed = item.body.replace(/\s+/g, ' ').trim();
      snippet.textContent = trimmed.length > 22 ? `${trimmed.slice(0, 22)}…` : trimmed;

      main.append(head, snippet);
      li.appendChild(main);

      if (isFavorited(item.id)) {
        const star = document.createElement('span');
        star.className = 'bobo-list-star';
        star.title = '已收藏';
        star.textContent = '★';
        li.appendChild(star);
      }

      // 仅用户新增留言显示“删除”按钮（预置 6 条不可删除）
      if (!item.isPreset) {
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'bobo-del-btn';
        delBtn.textContent = '删除';
        delBtn.onclick = (e) => {
          e.stopPropagation();
          const uIdx = store.userMessages.findIndex((m) => m.id === item.id);
          if (uIdx >= 0) {
            store.userMessages.splice(uIdx, 1);
            store.favorites = store.favorites.filter((fid) => fid !== item.id);
            saveBoardStore(store);
            const nextAll = getAllMessages();
            if (currentIdx >= nextAll.length) currentIdx = Math.max(0, nextAll.length - 1);
            renderList();
            renderCurrentLetter(false);
            showToast('已删除这条留言');
          }
        };
        li.appendChild(delBtn);
      }

      const openThis = () => {
        currentIdx = idx;
        setTab('read');
      };
      li.onclick = openThis;
      li.onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openThis();
        }
      };
      listEl.appendChild(li);
    });
  }

  // ---------- D. 弹窗 UI 事件绑定（单次注册，无泄漏） ----------
  tabBtns.forEach((btn) => {
    btn.onclick = () => setTab(btn.dataset.tab);
  });

  prevBtn.onclick = () => {
    const all = getAllMessages();
    currentIdx = (currentIdx - 1 + all.length) % all.length;
    renderCurrentLetter(true);
  };

  nextBtn.onclick = () => {
    const all = getAllMessages();
    currentIdx = (currentIdx + 1) % all.length;
    renderCurrentLetter(true);
  };

  favBtn.onclick = () => {
    const all = getAllMessages();
    const item = all[currentIdx];
    if (!item) return;
    const exists = store.favorites.indexOf(item.id);
    if (exists >= 0) {
      store.favorites.splice(exists, 1);
    } else {
      store.favorites.push(item.id);
    }
    saveBoardStore(store);
    renderCurrentLetter(false);
  };

  bodyInput.addEventListener('input', () => {
    charCountEl.textContent = `${bodyInput.value.length}/300`;
  });

  writeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const body = bodyInput.value.trim();
    if (!body) {
      showToast('先写一点想说的话吧');
      bodyInput.focus();
      return;
    }
    const author = authorInput.value.trim().slice(0, 20) || '一位住客';
    const newMsg = {
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      author,
      date: formatTodayDate(),
      body: body.slice(0, 300),
      isPreset: false,
    };
    store.userMessages.unshift(newMsg);
    saveBoardStore(store);

    authorInput.value = '';
    bodyInput.value = '';
    charCountEl.textContent = '0/300';
    currentIdx = 1;
    setTab('read');
    showToast('已投递到留言板 ✨');
  });

  closeBtn.onclick = () => closeBoard(true);

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeBoard(true);
  });

  // 单次注册全局 ESC 监听（只在本留言板打开时生效）
  window.addEventListener(
    'keydown',
    (e) => {
      if (!isOpen && !isOpeningDelay) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        closeBoard(true);
      }
    },
    true
  );

  // ---------- E. 镜头平滑推进与恢复 ----------
  function openBoard() {
    if (isOpen || isOpeningDelay) return;
    hoverTip.hidden = true;
    canvas.style.cursor = 'default';
    wakeScene?.();

    savedCam = getCameraState?.() || null;

    if (setCameraPose) {
      const cardWorld = new T.Vector3();
      boboCardGroup.getWorldPosition(cardWorld);
      const camPos = new T.Vector3(cardWorld.x + 0.02, cardWorld.y + 0.54, cardWorld.z + 0.44);
      setCameraPose(camPos, cardWorld);
    }

    isOpeningDelay = true;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    openDelayTimer = setTimeout(
      () => {
        isOpeningDelay = false;
        isOpen = true;
        currentIdx = 0;
        setTab('read');
        renderCurrentLetter(false);
        overlay.hidden = false;
      },
      reduce ? 60 : 650
    );
  }

  function closeBoard(restoreCamera = true) {
    clearTimeout(openDelayTimer);
    clearTimeout(switchTimer);
    isOpeningDelay = false;
    if (!isOpen) {
      if (restoreCamera && savedCam && setCameraPose) {
        setCameraPose(savedCam.goal, null, savedCam);
      }
      savedCam = null;
      return;
    }
    isOpen = false;
    overlay.hidden = true;
    toastEl.hidden = true;
    if (restoreCamera && savedCam && setCameraPose) {
      setCameraPose(savedCam.goal, null, savedCam);
    }
    savedCam = null;
  }

  // ---------- F. 3D Raycaster 悬停提示与点击检测 ----------
  const raycaster = new T.Raycaster();
  const ptrNdc = new T.Vector2();
  const hitTargets = [boboCardGroup];

  function hitTestCard(clientX, clientY) {
    if (!camera) return false;
    const rect = canvas.getBoundingClientRect();
    ptrNdc.set(
      ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
      -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1
    );
    raycaster.setFromCamera(ptrNdc, camera);
    return raycaster.intersectObjects(hitTargets, true).length > 0;
  }

  let cardHovered = false;
  canvas.addEventListener('pointermove', (e) => {
    if (isOpen || isOpeningDelay || isBlocked?.()) {
      if (cardHovered) {
        cardHovered = false;
        hoverTip.hidden = true;
      }
      return;
    }
    const over = hitTestCard(e.clientX, e.clientY);
    if (over) {
      cardHovered = true;
      canvas.style.cursor = 'pointer';
      hoverTip.hidden = false;
      hoverTip.style.left = `${Math.min(window.innerWidth - 190, e.clientX + 14)}px`;
      hoverTip.style.top = `${Math.max(12, e.clientY - 36)}px`;
    } else if (cardHovered) {
      cardHovered = false;
      hoverTip.hidden = true;
      if (canvas.style.cursor === 'pointer') canvas.style.cursor = '';
    }
  });

  canvas.addEventListener('pointerleave', () => {
    if (cardHovered) {
      cardHovered = false;
      hoverTip.hidden = true;
    }
  });

  function handleTap(e) {
    if (isOpen || isOpeningDelay || isBlocked?.()) return false;
    if (!hitTestCard(e.clientX, e.clientY)) return false;
    openBoard();
    return true;
  }

  return {
    boboCardGroup,
    cardHitbox,
    handleTap,
    open: openBoard,
    close: closeBoard,
    isOpen: () => isOpen || isOpeningDelay,
    isModalVisible: () => isOpen,
  };
}
