// Same theme palette as the desktop Display Banner app, so a message looks
// the same whichever one presents it.
const BANNER_THEMES = [
  { id: 'midnight', label: 'Midnight', background: '#0a0a0b' },
  { id: 'charcoal', label: 'Charcoal', background: '#1c1e22' },
  { id: 'linear', label: 'Linear', background: 'linear-gradient(135deg, #4338ca 0%, #5e6ad2 50%, #7c6ff0 100%)' },
  { id: 'ocean', label: 'Ocean', background: 'linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)' },
  { id: 'sunset', label: 'Sunset', background: 'linear-gradient(135deg, #ff512f 0%, #dd2476 100%)' },
  { id: 'success', label: 'Success', background: 'linear-gradient(135deg, #0f5132 0%, #11998e 50%, #38ef7d 100%)' },
  { id: 'alert', label: 'Alert', background: 'linear-gradient(135deg, #7f1d1d 0%, #e53935 100%)' },
  { id: 'slate', label: 'Slate', background: 'linear-gradient(135deg, #232526 0%, #414345 100%)' }
];

const STORAGE_KEY = 'display-banner-mobile';

const textEl = document.getElementById('text');
const themeGrid = document.getElementById('themeGrid');
const speedEl = document.getElementById('speed');
const showBtn = document.getElementById('showBtn');
const closeBtn = document.getElementById('closeBtn');
const editor = document.getElementById('editor');
const display = document.getElementById('display');
const bannerText = document.getElementById('bannerText');
const wrap = display.querySelector('.banner-text-wrap');

let state = { text: 'Your message here', themeId: 'linear', speed: 140 };
let animation = null;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) state = { ...state, ...JSON.parse(raw) };
  } catch {
    // ignore corrupt/unavailable storage
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore unavailable storage (e.g. private mode)
  }
}

function getTheme(id) {
  return BANNER_THEMES.find((t) => t.id === id) || BANNER_THEMES[0];
}

function renderThemeGrid() {
  themeGrid.innerHTML = '';
  for (const theme of BANNER_THEMES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'theme-swatch' + (theme.id === state.themeId ? ' selected' : '');
    btn.style.background = theme.background;
    btn.title = theme.label;
    btn.innerHTML = '<span class="check">&#x2713;</span>';
    btn.addEventListener('click', () => {
      state.themeId = theme.id;
      saveState();
      renderThemeGrid();
    });
    themeGrid.appendChild(btn);
  }
}

function runMarquee() {
  if (animation) animation.cancel();
  const wrapWidth = wrap.clientWidth;
  const textWidth = bannerText.offsetWidth || 200;
  const distance = wrapWidth + textWidth;
  const pxPerSecond = Number(state.speed) || 140;
  const duration = (distance / pxPerSecond) * 1000;
  animation = bannerText.animate(
    [
      { transform: `translate(${wrapWidth}px, -50%)` },
      { transform: `translate(${-textWidth}px, -50%)` }
    ],
    { duration: Math.max(duration, 1000), iterations: Infinity, easing: 'linear' }
  );
}

function openDisplay() {
  display.style.background = getTheme(state.themeId).background;
  bannerText.textContent = state.text.trim() || 'Your message here';
  display.classList.add('active');
  display.setAttribute('aria-hidden', 'false');

  const el = document.documentElement;
  const request = el.requestFullscreen || el.webkitRequestFullscreen;
  if (request) {
    request.call(el).catch(() => {});
  }

  requestAnimationFrame(runMarquee);
}

function closeDisplay() {
  display.classList.remove('active');
  display.setAttribute('aria-hidden', 'true');
  if (animation) {
    animation.cancel();
    animation = null;
  }
  if (document.fullscreenElement || document.webkitFullscreenElement) {
    const exit = document.exitFullscreen || document.webkitExitFullscreen;
    if (exit) exit.call(document).catch(() => {});
  }
}

speedEl.addEventListener('change', () => {
  state.speed = Number(speedEl.value);
  saveState();
});

showBtn.addEventListener('click', () => {
  state.text = textEl.value;
  state.speed = Number(speedEl.value);
  saveState();
  openDisplay();
});

closeBtn.addEventListener('click', closeDisplay);
display.addEventListener('click', (e) => {
  if (e.target === closeBtn) return;
  closeDisplay();
});

document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement && display.classList.contains('active')) {
    closeDisplay();
  }
});
document.addEventListener('webkitfullscreenchange', () => {
  if (!document.webkitFullscreenElement && display.classList.contains('active')) {
    closeDisplay();
  }
});

window.addEventListener('resize', () => {
  if (display.classList.contains('active')) runMarquee();
});
window.addEventListener('orientationchange', () => {
  if (display.classList.contains('active')) setTimeout(runMarquee, 150);
});

(function init() {
  loadState();
  textEl.value = state.text;
  speedEl.value = String(state.speed);
  renderThemeGrid();
})();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}
