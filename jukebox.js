// ============================================================================
// 留声机与水晶球音乐模块（YouTube 官方 IFrame Player API 嵌入式播放）
// 以后想更换歌曲或视频 ID，直接修改下方 YOUTUBE_PLAYLIST 即可。
// 每首歌可配置多个备用 YouTube 视频 ID（遇到个别 MV 禁止嵌入时自动切换备用源）。
// ============================================================================
export const YOUTUBE_PLAYLIST = [
  {
    title: 'A Thousand Years',
    artist: 'Christina Perri',
    ids: ['rtOvBOTyX00', 'sYeRlr5xxfg', 'rZexYqyxx9w'],
  },
  {
    title: 'Wonderful U',
    artist: 'AGA 江海迦',
    ids: ['t3PHmtG0U2U', 'f9fkfj_G8ZE', 'JON0FS_vGE0'],
  },
  {
    title: "If I Ain't Got You",
    artist: 'Alicia Keys',
    ids: ['Ju8Hr50Ckwk', 'VGJWeQ9BE0c', 'dfiEFQIb8TA'],
  },
  {
    title: '陪你去流浪 · 薛之谦',
    artist: '薛之谦',
    ids: ['Z1j4XMA9hjI', 'k2Ot6ZgGtf0', '2E-ma4NQUbQ'],
  },
];

export const tracks = YOUTUBE_PLAYLIST.map((item) => item.title);

const YT_API_SRC = 'https://www.youtube.com/iframe_api';

function ensureDockStyles(doc) {
  if (doc.getElementById('ytPhonoDockStyle')) return;
  const style = doc.createElement('style');
  style.id = 'ytPhonoDockStyle';
  style.textContent = `
#ytPhonoDock {
  position: fixed;
  right: max(14px, env(safe-area-inset-right));
  bottom: max(84px, calc(env(safe-area-inset-bottom) + 76px));
  z-index: 26;
  width: 244px;
  border-radius: 14px;
  background: rgba(251, 244, 232, 0.93);
  border: 1px solid rgba(176, 138, 98, 0.48);
  box-shadow: 0 10px 28px rgba(42, 24, 10, 0.28);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  color: #533a27;
  font-family: system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif;
  overflow: hidden;
  transition: opacity 0.28s ease, transform 0.28s ease;
  opacity: 0;
  transform: translateY(14px);
  pointer-events: none;
}
#ytPhonoDock.is-visible {
  opacity: 1;
  transform: translateY(0);
  pointer-events: auto;
}
#ytPhonoDock .yt-head {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 7px 6px 9px;
  font-size: 12px;
  line-height: 1.2;
  background: rgba(242, 230, 210, 0.72);
  border-bottom: 1px solid rgba(176, 138, 98, 0.22);
}
#ytPhonoDock .yt-note {
  flex: none;
  color: #b46a44;
  font-size: 13px;
}
#ytPhonoDock .yt-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 600;
  color: #4f3622;
}
#ytPhonoDock .yt-btn,
#ytPhonoDock .yt-link {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 3px 6px;
  border-radius: 999px;
  border: 1px solid rgba(168, 128, 90, 0.42);
  background: rgba(255, 251, 244, 0.85);
  color: #5c402a;
  font-size: 11px;
  line-height: 1.25;
  letter-spacing: 0;
  text-decoration: none;
  cursor: pointer;
  backdrop-filter: none;
}
#ytPhonoDock .yt-btn:hover,
#ytPhonoDock .yt-link:hover {
  background: #f0dec2;
  color: #3c2514;
}
#ytPhonoDock .yt-frame-wrap {
  width: 244px;
  height: 137px;
  background: #1b130d;
  position: relative;
  transition: height 0.24s ease, opacity 0.24s ease;
}
#ytPhonoDock .yt-frame-wrap iframe {
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
}
#ytPhonoDock.is-collapsed .yt-frame-wrap {
  height: 1px;
  opacity: 0.01;
  pointer-events: none;
}
#ytPhonoDock.is-collapsed .yt-head {
  border-bottom: 0;
}
#ytPhonoDock .yt-status {
  padding: 6px 10px;
  font-size: 11px;
  color: #8a5638;
  background: rgba(255, 248, 238, 0.95);
  border-top: 1px solid rgba(176, 138, 98, 0.22);
  display: none;
}
#ytPhonoDock.is-error .yt-status {
  display: block;
}
@media (max-width: 640px) {
  #ytPhonoDock {
    width: 214px;
    right: max(10px, env(safe-area-inset-right));
    bottom: max(96px, calc(env(safe-area-inset-bottom) + 88px));
  }
  #ytPhonoDock .yt-frame-wrap {
    width: 214px;
    height: 120px;
  }
}
`;
  doc.head.appendChild(style);
}

function createDock(host) {
  const doc = host.document;
  ensureDockStyles(doc);
  let dock = doc.getElementById('ytPhonoDock');
  if (dock) {
    return {
      dock,
      titleEl: dock.querySelector('.yt-title'),
      prevBtn: dock.querySelector('.yt-prev'),
      nextBtn: dock.querySelector('.yt-next'),
      toggleBtn: dock.querySelector('.yt-collapse'),
      linkEl: dock.querySelector('.yt-link'),
      statusEl: dock.querySelector('.yt-status'),
      mountEl: dock.querySelector('#ytPhonoMount'),
    };
  }
  dock = doc.createElement('div');
  dock.id = 'ytPhonoDock';
  dock.setAttribute('aria-label', 'YouTube 留声机播放器');
  // 移动端默认折叠成细条，避免遮挡画面；桌面端默认展开小窗
  if ((host.innerWidth || 1024) <= 640) dock.classList.add('is-collapsed');
  dock.innerHTML =
    '<div class="yt-head">' +
      '<span class="yt-note" aria-hidden="true">♫</span>' +
      '<span class="yt-title"></span>' +
      '<button type="button" class="yt-btn yt-prev" title="上一首">‹</button>' +
      '<button type="button" class="yt-btn yt-next" title="下一首">›</button>' +
      '<button type="button" class="yt-btn yt-collapse"></button>' +
      '<a class="yt-link" target="_blank" rel="noopener noreferrer" title="在 YouTube 打开">YT ↗</a>' +
    '</div>' +
    '<div class="yt-frame-wrap"><div id="ytPhonoMount"></div></div>' +
    '<div class="yt-status" role="status"></div>';
  doc.body.appendChild(dock);

  const toggleBtn = dock.querySelector('.yt-collapse');
  const syncCollapseLabel = () => {
    toggleBtn.textContent = dock.classList.contains('is-collapsed') ? '展开' : '收起';
  };
  syncCollapseLabel();
  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    dock.classList.toggle('is-collapsed');
    syncCollapseLabel();
  });

  return {
    dock,
    titleEl: dock.querySelector('.yt-title'),
    prevBtn: dock.querySelector('.yt-prev'),
    nextBtn: dock.querySelector('.yt-next'),
    toggleBtn,
    linkEl: dock.querySelector('.yt-link'),
    statusEl: dock.querySelector('.yt-status'),
    mountEl: dock.querySelector('#ytPhonoMount'),
  };
}

export function getStereo() {
  let host = window;
  try {
    if (parent.location.origin === location.origin) host = parent;
  } catch {}
  if (host.noelStereo) return host.noelStereo;

  const listeners = new Set();
  const ui = createDock(host);

  let index = 0;
  let subIndex = 0;
  let level = 0.48; // YouTube 播放舒适默认音量
  let wanted = false;
  let failed = false;
  let apiFailed = false;
  let failMessage = '';
  let silent = false;
  let manual = false;
  let serial = 0;
  let ytState = -1; // -1 未开始, 0 结束, 1 播放中, 2 暂停, 3 缓冲, 5 已就绪
  let player = null;
  let ready = false;
  let apiLoading = false;
  let loadedVideoId = '';
  let lastLoadAt = 0;

  const currentTrack = () => YOUTUBE_PLAYLIST[index];
  const currentId = () => currentTrack().ids[subIndex] || currentTrack().ids[0];

  function syncDock() {
    const tr = currentTrack();
    const vid = currentId();
    ui.titleEl.textContent = `${tr.title}${tr.artist && !tr.title.includes(tr.artist) ? ' · ' + tr.artist : ''}`;
    ui.linkEl.href = `https://www.youtube.com/watch?v=${vid}`;
    const showDock = wanted || ytState === 1 || ytState === 3 || failed;
    ui.dock.classList.toggle('is-visible', showDock);
    ui.dock.classList.toggle('is-error', failed);
    ui.statusEl.textContent = failed ? (failMessage || '视频加载失败，可点「下一首」或右上角 YT ↗ 收听') : '';
  }

  function emit() {
    syncDock();
    for (const f of listeners) {
      try {
        f();
      } catch {}
    }
  }

  function applyVolume() {
    if (!ready || !player) return;
    try {
      const vol = Math.round(level * 100);
      player.setVolume(vol);
      if (vol <= 0) player.mute();
      else player.unMute();
    } catch {}
  }

  function startCurrentVideo(forceReload = false) {
    if (!ready || !player) return;
    const vid = currentId();
    lastLoadAt = Date.now();
    applyVolume();
    try {
      if (!forceReload && loadedVideoId === vid && ytState !== 0 && ytState !== -1) {
        player.playVideo();
      } else {
        loadedVideoId = vid;
        player.loadVideoById(vid);
      }
    } catch {
      failed = true;
      wanted = false;
      failMessage = '播放器启动失败，请点播放重试';
      emit();
    }
  }

  function initPlayer() {
    if (player || !host.YT || !host.YT.Player) return;
    const origin = host.location?.origin && host.location.origin.startsWith('http') ? host.location.origin : undefined;
    const playerVars = {
      autoplay: 0,
      controls: 1,
      rel: 0,
      modestbranding: 1,
      playsinline: 1,
      enablejsapi: 1,
      fs: 0,
    };
    if (origin) playerVars.origin = origin;

    try {
      loadedVideoId = currentId();
      player = new host.YT.Player(ui.mountEl, {
        width: '244',
        height: '137',
        videoId: loadedVideoId,
        playerVars,
        events: {
          onReady(e) {
            ready = true;
            apiFailed = false;
            try {
              const ifr = e.target?.getIframe?.();
              if (ifr) ifr.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
            } catch {}
            applyVolume();
            if (wanted) {
              startCurrentVideo(loadedVideoId !== currentId());
            }
            emit();
          },
          onStateChange(e) {
            const st = e.data;
            ytState = st;
            if (st === 1) {
              failed = false;
              failMessage = '';
              wanted = true;
              emit();
            } else if (st === 3) {
              emit();
            } else if (st === 2) {
              // 若用户在 YouTube 小窗里手动点击了暂停，则同步外部按钮状态
              if (Date.now() - lastLoadAt > 900) {
                wanted = false;
              }
              emit();
            } else if (st === 0) {
              // 一首播完自动顺序播下一首
              if (wanted) play(1);
              else emit();
            }
          },
          onError() {
            const tr = currentTrack();
            if (subIndex + 1 < tr.ids.length) {
              // 当前视频禁止嵌入或不可用，自动尝试同曲目的下一个备用视频 ID
              subIndex += 1;
              lastLoadAt = Date.now();
              loadedVideoId = currentId();
              syncDock();
              try {
                player.loadVideoById(loadedVideoId);
              } catch {
                failed = true;
                wanted = false;
                emit();
              }
              return;
            }
            failed = true;
            wanted = false;
            ytState = -1;
            failMessage = '该曲目嵌入受限，可点「下一首」或右上角 YT ↗';
            emit();
          },
        },
      });
    } catch {
      apiFailed = true;
      failed = true;
      wanted = false;
      failMessage = '无法初始化 YouTube 播放器';
      emit();
    }
  }

  function loadYouTubeApi() {
    if (ready || player) return;
    if (host.YT && host.YT.Player) {
      initPlayer();
      return;
    }
    if (apiLoading) return;
    apiLoading = true;
    apiFailed = false;

    const prevReady = host.onYouTubeIframeAPIReady;
    host.onYouTubeIframeAPIReady = () => {
      apiLoading = false;
      if (typeof prevReady === 'function') {
        try {
          prevReady();
        } catch {}
      }
      initPlayer();
    };

    const doc = host.document;
    const existing = doc.querySelector(`script[src="${YT_API_SRC}"]`);
    if (existing) return;

    const tag = doc.createElement('script');
    tag.src = YT_API_SRC;
    tag.async = true;
    tag.onerror = () => {
      apiLoading = false;
      apiFailed = true;
      if (wanted) {
        failed = true;
        wanted = false;
        failMessage = '无法连接 YouTube（请检查网络）';
        emit();
      }
    };
    doc.head.appendChild(tag);
  }

  // 异步预加载 YouTube IFrame API，让用户首次点击“播放”时可在点击手势内立刻发声
  loadYouTubeApi();

  function pause() {
    ++serial;
    wanted = false;
    if (ready && player) {
      try {
        player.pauseVideo();
      } catch {}
    }
    emit();
  }

  function play(step = 0) {
    const ticket = ++serial;
    const switched = step !== 0;
    if (switched) {
      index = (index + step + tracks.length) % tracks.length;
      subIndex = 0;
    } else if (failed) {
      subIndex = 0;
    }
    failed = false;
    failMessage = '';
    wanted = true;
    emit();

    if (ready && player) {
      startCurrentVideo(switched || loadedVideoId !== currentId());
    } else {
      loadYouTubeApi();
      // 若超过 9 秒仍无法连上 YouTube API，给出温和提示，不卡死界面
      host.setTimeout(() => {
        if (ticket === serial && wanted && !ready) {
          failed = true;
          wanted = false;
          failMessage = '连接 YouTube 超时，请检查网络后重试';
          emit();
        }
      }, 9000);
    }
  }

  ui.prevBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    manual = true;
    play(-1);
  });
  ui.nextBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    manual = true;
    play(1);
  });

  syncDock();

  return (host.noelStereo = {
    play,
    pause,
    chooseMusic(on) {
      silent = !on;
      on ? play() : pause();
    },
    star() {
      if (!silent && !manual) {
        if (index === 0 && !failed && ready && player) {
          try {
            player.seekTo(0, true);
          } catch {}
        }
        play(-index);
      }
    },
    toggle() {
      wanted ? pause() : play();
    },
    get on() {
      return wanted;
    },
    get spinning() {
      return wanted && ytState === 1;
    },
    get title() {
      if (failed) return `${tracks[index]}（点播放重试）`;
      if (wanted && !ready) return `${tracks[index]}（连接中…）`;
      if (wanted && ytState === 3) return `${tracks[index]}（缓冲中…）`;
      return tracks[index];
    },
    control(step) {
      manual = true;
      if (step || !wanted) play(step);
      else pause();
    },
    get level() {
      return level;
    },
    volume(v) {
      level = Math.max(0, Math.min(1, v));
      applyVolume();
      emit();
    },
    subscribe(f) {
      listeners.add(f);
      f();
      return () => listeners.delete(f);
    },
  });
}
