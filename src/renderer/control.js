const fields = [
  'text', 'fontFamily', 'fontSizeUnit', 'fontSizeRel', 'fontSizePx', 'fontColor', 'fontWeight', 'fontStyle', 'textAlign',
  'effect', 'effectSpeed', 'bgType', 'bgTheme', 'bgColor', 'bgFit', 'bgDim',
  'windowWidth', 'windowHeight', 'alwaysOnTop'
];

let bgFile = null;
let displayOpen = false;

const previewRenderer = createBannerRenderer(document.getElementById('previewStage'));

(function populateThemeSelect() {
  const select = document.getElementById('bgTheme');
  for (const theme of BANNER_THEMES) {
    const opt = document.createElement('option');
    opt.value = theme.id;
    opt.textContent = theme.label;
    select.appendChild(opt);
  }
})();

function collectConfig() {
  const config = { bgFile };
  for (const id of fields) {
    const el = document.getElementById(id);
    if (!el) continue;
    if (el.type === 'checkbox') config[id] = el.checked;
    else if (el.type === 'number' || el.type === 'range') config[id] = Number(el.value);
    else config[id] = el.value;
  }
  return config;
}

function applyConfigToForm(config) {
  for (const id of fields) {
    const el = document.getElementById(id);
    if (!el || config[id] === undefined) continue;
    if (el.type === 'checkbox') el.checked = !!config[id];
    else el.value = config[id];
  }
  bgFile = config.bgFile || null;
  document.getElementById('bgFileName').textContent = bgFile ? bgFile.path : 'No file selected';
  updateFieldVisibility();
}

function updateFieldVisibility() {
  const bgType = document.getElementById('bgType').value;
  document.getElementById('bgColorField').style.display = bgType === 'color' ? '' : 'none';
  document.getElementById('bgThemeField').style.display = bgType === 'theme' ? '' : 'none';
  document.getElementById('bgFileField').style.display = (bgType === 'image' || bgType === 'video') ? '' : 'none';
  document.getElementById('bgFitField').style.display = (bgType === 'image' || bgType === 'video') ? '' : 'none';
  document.getElementById('bgDimField').style.display = bgType === 'color' ? 'none' : '';

  const sizeUnit = document.getElementById('fontSizeUnit').value;
  document.getElementById('fontSizeRelField').style.display = sizeUnit === 'relative' ? '' : 'none';
  document.getElementById('fontSizePxField').style.display = sizeUnit === 'px' ? '' : 'none';
}

function refreshPreview() {
  const config = collectConfig();
  previewRenderer.setConfig(config);
  return config;
}

function showStatus(msg) {
  const el = document.getElementById('statusMsg');
  el.textContent = msg;
  clearTimeout(showStatus._t);
  showStatus._t = setTimeout(() => { el.textContent = ''; }, 2500);
}

function onAnyChange() {
  const config = refreshPreview();
  window.bannerAPI.saveConfig(config);
  if (displayOpen) {
    window.bannerAPI.updateConfig(config);
  }
}

document.getElementById('bgType').addEventListener('change', () => {
  updateFieldVisibility();
  onAnyChange();
});

document.getElementById('fontSizeUnit').addEventListener('change', () => {
  updateFieldVisibility();
  onAnyChange();
});

document.querySelectorAll('input, select, textarea').forEach((el) => {
  if (el.id === 'bgType' || el.id === 'fontSizeUnit') return;
  el.addEventListener('input', onAnyChange);
  el.addEventListener('change', onAnyChange);
});

document.getElementById('browseBtn').addEventListener('click', async () => {
  const picked = await window.bannerAPI.pickMediaFile();
  if (!picked) return;
  bgFile = picked;
  document.getElementById('bgFileName').textContent = picked.path;
  if (picked.kind === 'video') {
    document.getElementById('bgType').value = 'video';
  } else {
    document.getElementById('bgType').value = 'image';
  }
  updateFieldVisibility();
  onAnyChange();
});

document.getElementById('presentBtn').addEventListener('click', () => {
  const config = refreshPreview();
  window.bannerAPI.present(config);
  displayOpen = true;
  showStatus('Banner presented.');
});

document.getElementById('toggleBarBtn').addEventListener('click', () => {
  window.bannerAPI.toggleBar();
});

document.getElementById('closeDisplayBtn').addEventListener('click', () => {
  window.bannerAPI.closeDisplay();
  showStatus('Display window closed.');
});

window.bannerAPI.onDisplayClosed(() => {
  displayOpen = false;
});

(async function init() {
  const config = await window.bannerAPI.loadConfig();
  applyConfigToForm(config);
  refreshPreview();
  displayOpen = await window.bannerAPI.isDisplayOpen();
})();
