// Shared renderer used by both the control-panel live preview and the
// actual display window, so what you configure is exactly what you get.

// Built-in solid/gradient backgrounds, as an alternative to a custom image,
// GIF or video file. "linear" reuses the Linear brand primary (#5e6ad2) that
// the screen-split app's theme is built from.
const BANNER_THEMES = [
  { id: 'midnight', label: 'Midnight', background: '#0a0a0b' },
  { id: 'charcoal', label: 'Charcoal', background: '#1c1e22' },
  { id: 'linear', label: 'Linear Purple', background: 'linear-gradient(135deg, #4338ca 0%, #5e6ad2 50%, #7c6ff0 100%)' },
  { id: 'ocean', label: 'Ocean', background: 'linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)' },
  { id: 'sunset', label: 'Sunset', background: 'linear-gradient(135deg, #ff512f 0%, #dd2476 100%)' },
  { id: 'success', label: 'Success Green', background: 'linear-gradient(135deg, #0f5132 0%, #11998e 50%, #38ef7d 100%)' },
  { id: 'alert', label: 'Alert Red', background: 'linear-gradient(135deg, #7f1d1d 0%, #e53935 100%)' },
  { id: 'slate', label: 'Slate', background: 'linear-gradient(135deg, #232526 0%, #414345 100%)' }
];

function getBannerTheme(id) {
  return BANNER_THEMES.find((t) => t.id === id) || BANNER_THEMES[0];
}

function createBannerRenderer(stageEl) {
  const bgContainer = stageEl.querySelector('.banner-bg');
  const dimEl = stageEl.querySelector('.banner-dim');
  const textWrap = stageEl.querySelector('.banner-text-wrap');
  const textEl = stageEl.querySelector('.banner-text');

  let currentAnimation = null;
  let resizeHandler = null;

  function clearBackground() {
    bgContainer.innerHTML = '';
    bgContainer.style.background = '';
  }

  function setBackground(config) {
    clearBackground();
    if (config.bgType === 'theme') {
      bgContainer.style.background = getBannerTheme(config.bgTheme).background;
    } else if (config.bgType === 'image' && config.bgFile && config.bgFile.url) {
      const img = document.createElement('img');
      img.src = config.bgFile.url;
      img.style.objectFit = config.bgFit || 'cover';
      bgContainer.appendChild(img);
    } else if (config.bgType === 'video' && config.bgFile && config.bgFile.url) {
      const video = document.createElement('video');
      video.src = config.bgFile.url;
      video.autoplay = true;
      video.loop = true;
      video.muted = true;
      video.playsInline = true;
      video.style.objectFit = config.bgFit || 'cover';
      bgContainer.appendChild(video);
      const playPromise = video.play();
      if (playPromise && playPromise.catch) playPromise.catch(() => {});
    } else {
      bgContainer.style.backgroundColor = config.bgColor || '#111111';
    }
  }

  function clearEffect() {
    if (currentAnimation) {
      currentAnimation.cancel();
      currentAnimation = null;
    }
    if (resizeHandler) {
      window.removeEventListener('resize', resizeHandler);
      resizeHandler = null;
    }
    textEl.className = 'banner-text';
    textEl.style.transform = '';
  }

  const ALIGN_MAP = { left: 'flex-start', center: 'center', right: 'flex-end' };

  function setText(config) {
    clearEffect();
    textEl.textContent = config.text || '';
    textEl.style.fontFamily = config.fontFamily || 'Arial, sans-serif';
    const sizeUnit = config.fontSizeUnit || 'relative';
    const sizeValue = sizeUnit === 'relative'
      ? (config.fontSizeRel != null ? config.fontSizeRel : 8)
      : (config.fontSizePx != null ? config.fontSizePx : 64);
    textEl.style.fontSize = sizeValue + (sizeUnit === 'relative' ? 'cqw' : 'px');
    textEl.style.color = config.fontColor || '#ffffff';
    textEl.style.fontWeight = config.fontWeight || '700';
    textEl.style.fontStyle = config.fontStyle || 'normal';
    textEl.style.setProperty('--speed', (config.effectSpeed || 6) + 's');
    textWrap.style.justifyContent = ALIGN_MAP[config.textAlign] || 'center';

    const effect = config.effect || 'steady';

    if (effect === 'marquee') {
      textEl.classList.add('effect-marquee');
      const run = () => {
        if (currentAnimation) currentAnimation.cancel();
        const wrapWidth = textWrap.clientWidth;
        const textWidth = textEl.offsetWidth || 200;
        const duration = Math.max(1, config.effectSpeed || 8) * 1000;
        currentAnimation = textEl.animate(
          [
            { transform: `translate(${wrapWidth}px, -50%)` },
            { transform: `translate(${-textWidth}px, -50%)` }
          ],
          { duration, iterations: Infinity, easing: 'linear' }
        );
      };
      requestAnimationFrame(run);
      resizeHandler = () => requestAnimationFrame(run);
      window.addEventListener('resize', resizeHandler);
    } else {
      textEl.classList.add('effect-' + effect);
    }
  }

  return {
    setConfig(config) {
      setBackground(config);
      setText(config);
      const dim = config.bgDim != null ? config.bgDim : 30;
      dimEl.style.opacity = config.bgType === 'color' ? 0 : dim / 100;
    }
  };
}
