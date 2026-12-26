const stage = document.getElementById('stage');
const titlebarWrap = document.getElementById('titlebarWrap');
const hoverZone = document.getElementById('hoverZone');

const renderer = createBannerRenderer(stage);

let barHidden = false;
let peeking = false;
let peekTimeout = null;

function applyBarState() {
  if (barHidden && !peeking) {
    titlebarWrap.classList.add('hidden');
  } else {
    titlebarWrap.classList.remove('hidden');
  }
  document.getElementById('btnHideBar').textContent = barHidden ? 'Show Bar' : 'Hide Bar';
}

function setBarHidden(hidden) {
  barHidden = hidden;
  peeking = false;
  applyBarState();
}

function peek() {
  if (!barHidden) return;
  peeking = true;
  applyBarState();
  clearTimeout(peekTimeout);
}

function endPeek() {
  if (!barHidden) return;
  clearTimeout(peekTimeout);
  peekTimeout = setTimeout(() => {
    peeking = false;
    applyBarState();
  }, 600);
}

hoverZone.addEventListener('mouseenter', peek);
titlebarWrap.addEventListener('mouseenter', peek);
hoverZone.addEventListener('mouseleave', endPeek);
titlebarWrap.addEventListener('mouseleave', endPeek);

document.getElementById('btnHideBar').addEventListener('click', () => setBarHidden(!barHidden));
document.getElementById('btnMinimize').addEventListener('click', () => window.displayAPI.minimize());
document.getElementById('btnMaximize').addEventListener('click', () => window.displayAPI.maximizeToggle());
document.getElementById('btnClose').addEventListener('click', () => window.displayAPI.close());

window.displayAPI.onToggleBar(() => setBarHidden(!barHidden));

window.displayAPI.onConfigUpdate((config) => {
  renderer.setConfig(config);
});
