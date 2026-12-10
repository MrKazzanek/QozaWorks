window.MinePaintUI = (() => {
  let cachedSiteData = null;

  async function fetchJson(path) {
    const res = await fetch(path);
    if (!res.ok) throw new Error(`Failed to load ${path}`);
    return res.json();
  }

  async function getSiteData() {
    if (!cachedSiteData) {
      cachedSiteData = await fetchJson('data/site.json');
    }
    return cachedSiteData;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function lockScroll() {
    document.documentElement.classList.add('modal-open');
    document.body.classList.add('modal-open');
  }

  function unlockScroll() {
    const anyActiveModal = document.querySelector('.modal-overlay.active');
    if (!anyActiveModal) {
      document.documentElement.classList.remove('modal-open');
      document.body.classList.remove('modal-open');
    }
  }

  function currentPageKey() {
    const file = window.location.pathname.split('/').pop() || 'index.html';
    if (file === '' || file === 'index.html') return 'home';
    if (file.startsWith('download')) return 'download';
    if (file.startsWith('changelog')) return 'changelog';
    if (file.startsWith('assetshub')) return 'assetshub';
    if (file.startsWith('docs')) return 'docs';
    if (file.startsWith('license')) return 'license';
    return '';
  }

  function renderHeader(site) {
    const host = document.getElementById('site-header');
    if (!host) return;

    const active = currentPageKey();
    const bugUrl = site?.links?.bugTrackerUrl || '#';
    const logo = site?.brand?.logo || 'logo.png';

    host.className = 'site-header';
    host.innerHTML = `
      <div class="container nav-container">
        <a href="index.html" class="logo" aria-label="MinePaint Home">
          <img src="${escapeHtml(logo)}" alt="MinePaint Logo">
        </a>
        <nav class="nav-menu" id="nav-menu" aria-label="Primary Navigation">
          <ul class="nav-links">
            <li><a href="index.html" class="nav-link ${active === 'home' ? 'active' : ''}">Home</a></li>
            <li><a href="index.html#features" class="nav-link">Features</a></li>
            <li><a href="index.html#studio" class="nav-link">Studio</a></li>
            <li><a href="changelog.html" class="nav-link ${active === 'changelog' ? 'active' : ''}">Changelog</a></li>
            <li><a href="assetshub.html" class="nav-link ${active === 'assetshub' ? 'active' : ''}">AssetsHub</a></li>
            <li><a href="docs.html" class="nav-link ${active === 'docs' ? 'active' : ''}">Docs</a></li>
            <li><a href="${escapeHtml(bugUrl)}" target="_blank" rel="noopener noreferrer" class="nav-link">Bug Tracker <i class="fa-solid fa-arrow-up-right-from-square" style="font-size:0.75em;margin-left:2px;"></i></a></li>
          </ul>
          <div class="nav-actions">
            <a href="download.html" class="btn btn-primary btn-sm ${active === 'download' ? 'active' : ''}">
              <i class="fa-solid fa-download"></i> Download
            </a>
          </div>
        </nav>
        <button class="hamburger" id="nav-hamburger" aria-label="Toggle Menu" aria-expanded="false">
          <span></span><span></span><span></span>
        </button>
      </div>
    `;

    let backdrop = document.getElementById('mobile-nav-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'mobile-nav-backdrop';
      backdrop.className = 'mobile-nav-backdrop';
      document.body.appendChild(backdrop);
    }

    const hamburger = document.getElementById('nav-hamburger');
    const menu = document.getElementById('nav-menu');

    const closeMenu = () => {
      hamburger?.classList.remove('active');
      menu?.classList.remove('active');
      backdrop.classList.remove('active');
      hamburger?.setAttribute('aria-expanded', 'false');
    };

    hamburger?.addEventListener('click', () => {
      const open = menu.classList.toggle('active');
      hamburger.classList.toggle('active', open);
      backdrop.classList.toggle('active', open);
      hamburger.setAttribute('aria-expanded', String(open));
    });

    backdrop.addEventListener('click', closeMenu);
    menu?.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));

    window.addEventListener('scroll', () => {
      host.classList.toggle('scrolled', window.scrollY > 24);
    }, { passive: true });
  }

  function renderFooter(site) {
    const host = document.getElementById('site-footer');
    if (!host) return;

    const year = new Date().getFullYear();
    const logo = site?.brand?.logo || 'logo.png';
    const bugUrl = site?.links?.bugTrackerUrl || '#';
    const studioName = site?.studio?.name || 'QozaWorks';
    const disclaimer = site?.brand?.footerDisclaimer || 'MinePaint is not affiliated with Mojang Studios.';

    host.className = 'site-footer';
    host.innerHTML = `
      <div class="container footer-grid">
        <div class="footer-brand">
          <img src="${escapeHtml(logo)}" alt="MinePaint Logo" class="footer-logo">
          <div class="footer-meta">
            <p>&copy; ${year} ${escapeHtml(studioName)}. All rights reserved.</p>
            <p>${escapeHtml(disclaimer)}</p>
          </div>
        </div>
        <div class="footer-links">
          <a href="download.html">Download</a>
          <a href="changelog.html">Changelog</a>
          <a href="assetshub.html">AssetsHub</a>
          <a href="docs.html">Documentation</a>
          <a href="${escapeHtml(bugUrl)}" target="_blank" rel="noopener noreferrer">Bug Tracker</a>
          <a href="license.html">License</a>
        </div>
      </div>
    `;
  }

  let lbItems = [];
  let lbIndex = 0;

  function ensureLightbox() {
    let modal = document.getElementById('mp-lightbox');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'mp-lightbox';
    modal.className = 'modal-overlay';
    modal.innerHTML = `
      <div class="lightbox-content" role="dialog" aria-modal="true">
        <button class="modal-close" id="mp-lightbox-close" aria-label="Close Preview">
          <i class="fa-solid fa-xmark"></i>
        </button>
        <div class="lightbox-media">
          <button type="button" class="carousel-arrow prev" id="mp-lb-prev" aria-label="Previous"><i class="fa-solid fa-chevron-left"></i></button>
          <div id="mp-lightbox-stage" style="width:100%;display:flex;align-items:center;justify-content:center;"></div>
          <button type="button" class="carousel-arrow next" id="mp-lb-next" aria-label="Next"><i class="fa-solid fa-chevron-right"></i></button>
        </div>
        <div class="lightbox-caption">
          <div>
            <strong id="mp-lightbox-title"></strong>
            <p id="mp-lightbox-desc" style="color:#9ca3af;font-size:0.9rem;margin-top:2px;"></p>
          </div>
          <span id="mp-lb-counter" style="color:#9ca3af;font-size:0.85rem;font-weight:600;"></span>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const close = () => {
      modal.classList.remove('active');
      document.getElementById('mp-lightbox-stage').innerHTML = '';
      unlockScroll();
    };

    modal.querySelector('#mp-lightbox-close').addEventListener('click', close);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });
    modal.querySelector('#mp-lb-prev').addEventListener('click', () => stepLightbox(-1));
    modal.querySelector('#mp-lb-next').addEventListener('click', () => stepLightbox(1));

    document.addEventListener('keydown', (e) => {
      if (!modal.classList.contains('active')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') stepLightbox(-1);
      if (e.key === 'ArrowRight') stepLightbox(1);
    });

    return modal;
  }

  function stepLightbox(delta) {
    if (lbItems.length <= 1) return;
    lbIndex = (lbIndex + delta + lbItems.length) % lbItems.length;
    renderLightboxItem();
  }

  function renderLightboxItem() {
    const item = lbItems[lbIndex];
    if (!item) return;

    const stage = document.getElementById('mp-lightbox-stage');
    const titleEl = document.getElementById('mp-lightbox-title');
    const descEl = document.getElementById('mp-lightbox-desc');
    const prevBtn = document.getElementById('mp-lb-prev');
    const nextBtn = document.getElementById('mp-lb-next');
    const counterEl = document.getElementById('mp-lb-counter');

    titleEl.textContent = item.title || '';
    descEl.textContent = item.description || '';

    const showNav = lbItems.length > 1;
    prevBtn.style.display = showNav ? 'flex' : 'none';
    nextBtn.style.display = showNav ? 'flex' : 'none';
    counterEl.textContent = showNav ? `${lbIndex + 1} / ${lbItems.length}` : '';

    if (item.type === 'video') {
      const yt = toYouTubeEmbed(item.src);
      if (yt) {
        stage.innerHTML = `<iframe src="${escapeHtml(yt)}" allowfullscreen allow="autoplay; encrypted-media"></iframe>`;
      } else {
        stage.innerHTML = `<video src="${escapeHtml(item.src)}" controls autoplay playsinline></video>`;
      }
    } else {
      stage.innerHTML = `<img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.title || 'Preview')}">`;
    }
  }

  function toYouTubeEmbed(url) {
    try {
      const u = new URL(url);
      if (u.hostname.includes('youtu.be')) {
        return `https://www.youtube.com/embed/${u.pathname.slice(1)}`;
      }
      if (u.hostname.includes('youtube.com')) {
        const v = u.searchParams.get('v');
        if (v) return `https://www.youtube.com/embed/${v}`;
        if (u.pathname.includes('/embed/')) return url;
      }
    } catch (_) {}
    return null;
  }

  function openLightbox(arg) {
    const modal = ensureLightbox();
    if (Array.isArray(arg?.items)) {
      lbItems = arg.items;
      lbIndex = Math.max(0, Math.min(arg.index || 0, lbItems.length - 1));
    } else {
      lbItems = [{
        type: arg?.type || 'image',
        src: arg?.src || '',
        title: arg?.title || '',
        description: arg?.description || ''
      }];
      lbIndex = 0;
    }
    renderLightboxItem();
    modal.classList.add('active');
    lockScroll();
  }

  async function initShell() {
    try {
      const site = await getSiteData();
      renderHeader(site);
      renderFooter(site);
      return site;
    } catch (err) {
      renderHeader(null);
      renderFooter(null);
      return null;
    }
  }

  return {
    fetchJson,
    getSiteData,
    escapeHtml,
    initShell,
    openLightbox,
    toYouTubeEmbed,
    lockScroll,
    unlockScroll
  };
})();
