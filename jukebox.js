// ============================================================================
// 留声机与水晶球纯音频播放模块（仅使用原生 HTML5 <audio> 播放本地音频）
// 绝不加载任何第三方视频平台脚本、iframe 或广告；忽略 ?v=yt1 等任意 URL 参数。
// 以后想更换歌曲，把 mp3 文件放进项目 music/ 文件夹，并修改下方 MUSIC_TRACKS 即可。
// ============================================================================
export const MUSIC_TRACKS = [
  { title: 'A Thousand Years', src: './music/a-thousand-years.mp3' },
  { title: 'Wonderful U', src: './music/wonderful-u.mp3' },
  { title: "If I Ain't Got You", src: './music/if-i-aint-got-you.mp3' },
  { title: '陪你去流浪 · 薛之谦', src: './music/pei-ni-qu-liu-lang.mp3' },
];

export const tracks = MUSIC_TRACKS.map((item) => item.title);

const MISSING_HINT = '请将音乐 mp3 文件放入 music 文件夹';
const resolveSrc = (i) => new URL(MUSIC_TRACKS[i].src, import.meta.url).href;

// 硬清理：彻底移除任何历史残留的视频浮窗、样式或第三方视频脚本（绝不误伤小屋主 iframe#room）
function purgeResidualVideoNodes(host) {
  try {
    const doc = host.document;
    if (!doc) return;
    const selectors = [
      '#ytPhonoDock',
      '#ytPhonoDockStyle',
      '[id*="yt-player"]',
      '[id*="ytPhono"]',
      '[class*="floating-video"]',
      '[class*="video-popup"]',
      'iframe[src*="youtube"]',
      'iframe[src*="youtu.be"]',
      'script[src*="youtube.com"]',
      'link[href*="youtube.com"]',
    ];
    for (const sel of selectors) {
      doc.querySelectorAll(sel).forEach((el) => {
        if (el.id !== 'room') el.remove();
      });
    }
    if ('onYouTubeIframeAPIReady' in host) {
      try {
        delete host.onYouTubeIframeAPIReady;
      } catch {
        host.onYouTubeIframeAPIReady = undefined;
      }
    }
  } catch {}
}

export function getStereo() {
  let host = window;
  try {
    if (parent.location.origin === location.origin) host = parent;
  } catch {}

  purgeResidualVideoNodes(window);
  if (host !== window) purgeResidualVideoNodes(host);

  if (host.noelStereo && host.noelStereo._pureAudio) return host.noelStereo;
  if (host.noelStereo && typeof host.noelStereo.pause === 'function') {
    try {
      host.noelStereo.pause();
    } catch {}
  }

  const media = new host.Audio();
  const listeners = new Set();
  media.preload = 'none';
  let level = 0.45;
  let context = null;
  let gain = null;
  media.volume = level;

  function setLevel(value) {
    level = Math.max(0, Math.min(1, value));
    if (!gain) media.volume = level;
    // 兼容 iOS Safari 等不允许直接改 media.volume 的环境，必要时通过 Web Audio GainNode 控音
    if (!gain && Math.abs(media.volume - level) > 0.001) {
      const AudioCtx = host.AudioContext || host.webkitAudioContext;
      if (AudioCtx) {
        try {
          context = new AudioCtx();
          const node = context.createGain();
          node.connect(context.destination);
          context.createMediaElementSource(media).connect(node);
          gain = node;
          media.volume = 1;
        } catch {}
      }
    }
    if (gain) {
      gain.gain.value = level;
      context?.resume().catch(() => {});
    }
  }

  let index = 0;
  let wanted = false;
  let serial = 0;
  let missing = false;
  let silent = false;
  let manual = false;

  function emit() {
    for (const f of listeners) {
      try {
        f();
      } catch {}
    }
  }

  function stopCurrent() {
    media.pause();
    try {
      media.currentTime = 0;
    } catch {}
  }

  function pause() {
    ++serial;
    wanted = false;
    media.pause();
    emit();
  }

  function play(step = 0) {
    const ticket = ++serial;
    const switched = step !== 0;
    if (switched) {
      stopCurrent();
      index = (index + step + tracks.length) % tracks.length;
    }
    const targetHref = resolveSrc(index);
    if (switched || !media.src || media.src !== targetHref || missing) {
      stopCurrent();
      media.src = targetHref;
    }
    missing = false;
    wanted = true;
    emit();
    setLevel(level);

    const p = media.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        if (ticket === serial) {
          wanted = false;
          missing = true;
          emit();
        }
      });
    }
  }

  media.addEventListener('error', () => {
    if (wanted) {
      wanted = false;
      missing = true;
      emit();
    }
  });
  media.addEventListener('ended', () => {
    if (wanted) play(1);
    else emit();
  });
  media.addEventListener('playing', () => {
    missing = false;
    emit();
  });
  media.addEventListener('pause', emit);

  return (host.noelStereo = {
    _pureAudio: true,
    play,
    pause,
    chooseMusic(on) {
      silent = !on;
      on ? play() : pause();
    },
    star() {
      if (!silent && !manual) {
        if (index === 0 && !missing) {
          try {
            media.currentTime = 0;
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
      return wanted && !media.paused && media.readyState >= 2;
    },
    get title() {
      return missing ? MISSING_HINT : tracks[index];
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
      setLevel(v);
      emit();
    },
    subscribe(f) {
      listeners.add(f);
      f();
      return () => listeners.delete(f);
    },
  });
}
