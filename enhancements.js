/* LENSA STUDIO — ONE-PASS ENHANCEMENTS v3.1 */
(() => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const safeToast = (message) => {
    const el = $('#toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(safeToast.timer);
    safeToast.timer = setTimeout(() => el.classList.remove('show'), 2600);
  };

  // Keep the version labels consistent.
  $$('.version span').forEach(el => el.textContent = 'VERSION 3.1');
  $$('.settings-card').forEach(card => {
    if (/About Lensa Studio/i.test(card.textContent)) {
      const state = $('.settings-state', card);
      if (state) state.textContent = 'V3.1';
    }
  });
  const description = $('meta[name="description"]');
  if (description) description.content = 'Lensa Studio — a thoughtful photography companion for posing, practice, and creative photo sessions.';

  // More reliable in-app history: Android back returns to the previous studio view.
  let currentView = $('.view.active')?.id || 'home';
  let internalNavigation = false;
  const navigate = (id, push = true) => {
    const target = document.getElementById(id);
    if (!target?.classList.contains('view')) return;
    $$('.view').forEach(v => v.classList.toggle('active', v.id === id));
    $$('[data-view]').forEach(n => n.classList.toggle('active', n.dataset.view === id));
    currentView = id;
    if (push && !internalNavigation) history.pushState({ lensaView: id }, '', `#${id}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (id === 'gallery') $('#gallery')?.dispatchEvent(new CustomEvent('lensa:refresh'));
  };
  $$('[data-view]').forEach(el => el.addEventListener('click', event => {
    const id = el.dataset.view;
    if (!id) return;
    event.preventDefault();
    navigate(id);
  }, true));
  if (location.hash && document.getElementById(location.hash.slice(1))?.classList.contains('view')) {
    navigate(location.hash.slice(1), false);
  }
  if (!history.state?.lensaView) history.replaceState({ lensaView: currentView }, '', location.pathname + location.search + `#${currentView}`);
  window.addEventListener('popstate', event => {
    const id = event.state?.lensaView || 'home';
    internalNavigation = true;
    navigate(id, false);
    internalNavigation = false;
  });

  // Stop the live camera when leaving the photobooth, releasing the camera indicator.
  const stopLiveCamera = () => {
    const video = $('#video');
    if (video?.srcObject) {
      video.srcObject.getTracks().forEach(track => track.stop());
      video.srcObject = null;
      const placeholder = $('#cameraPlaceholder');
      if (placeholder) placeholder.style.display = 'flex';
      const status = $('#cameraStatus');
      if (status) status.textContent = 'CAMERA OFF';
      const start = $('#startCamera');
      if (start) start.textContent = 'Start camera';
      const capture = $('#captureBtn');
      if (capture) capture.disabled = true;
      const flip = $('#flipCamera');
      if (flip) flip.disabled = true;
    }
  };
  $$('[data-view]').forEach(el => el.addEventListener('click', () => {
    if (el.dataset.view !== 'camera') stopLiveCamera();
  }));
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopLiveCamera(); });
  window.addEventListener('pagehide', stopLiveCamera);

  // Live visual feedback for photo-finish controls on the captured thumbnails.
  const filterSelect = $('#photoFilter');
  const brightness = $('#editBrightness');
  const contrast = $('#editContrast');
  const saturation = $('#editSaturation');
  const thumbFilter = () => {
    let value = `brightness(${brightness?.value || 100}%) contrast(${contrast?.value || 100}%) saturate(${saturation?.value || 100}%)`;
    const look = filterSelect?.value;
    if (look === 'soft') value += ' sepia(12%)';
    if (look === 'mono') value += ' grayscale(1)';
    if (look === 'warm') value += ' sepia(28%)';
    if (look === 'vivid') value += ' saturate(1.35) contrast(1.08)';
    if (look === 'fade') value += ' sepia(12%) contrast(.88)';
    $$('#strip img').forEach(img => { img.style.filter = value; });
  };
  [filterSelect, brightness, contrast, saturation].forEach(control => {
    control?.addEventListener('input', thumbFilter);
    control?.addEventListener('change', thumbFilter);
  });
  $('#resetEdits')?.addEventListener('click', () => setTimeout(thumbFilter, 0));
  new MutationObserver(thumbFilter).observe($('#strip') || document.body, { childList: true });

  // Small-screen refinements and visible keyboard focus.
  const style = document.createElement('style');
  style.textContent = `
    :focus-visible{outline:2px solid var(--accent)!important;outline-offset:3px}
    button:disabled{cursor:not-allowed}
    @media(max-width:760px){.main{padding-left:5%;padding-right:5%;padding-bottom:82px}.view{padding-top:28px}.camera-layout{grid-template-columns:1fr}.viewfinder{max-height:none;height:min(62vh,520px)}.booth-side{margin-bottom:18px}.page-heading{gap:12px;align-items:flex-start}.dashboard-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.pose-grid,.gallery-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.lesson-layout{grid-template-columns:1fr}.mobile-nav{padding-bottom:env(safe-area-inset-bottom)}}
    @media(max-width:420px){.pose-grid,.gallery-grid{grid-template-columns:1fr}.camera-settings{grid-template-columns:repeat(2,minmax(0,1fr))}.topbar{height:60px}.page-heading h2{font-size:38px}}
  `;
  document.head.append(style);

  // A lightweight install hint; installation remains controlled by the browser.
  let installPrompt = null;
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    if ($('#installStudioBtn')) return;
    const btn = document.createElement('button');
    btn.id = 'installStudioBtn';
    btn.className = 'button button-outline';
    btn.textContent = 'Install app';
    btn.style.cssText = 'position:fixed;right:14px;bottom:82px;z-index:50;background:var(--surface);box-shadow:var(--shadow)';
    btn.addEventListener('click', async () => {
      if (!installPrompt) return;
      installPrompt.prompt();
      await installPrompt.userChoice;
      installPrompt = null;
      btn.remove();
    });
    document.body.append(btn);
  });
  window.addEventListener('appinstalled', () => safeToast('Lensa Studio was added to your device.'));

  // Register offline shell only on secure hosting (GitHub Pages is HTTPS).
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }
})();
