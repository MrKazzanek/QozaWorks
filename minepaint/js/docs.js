document.addEventListener('DOMContentLoaded', async () => {
  const { initShell, fetchJson, escapeHtml } = window.MinePaintUI;
  await initShell();

  const versionSelect = document.getElementById('docs-version-select');
  const navHost = document.getElementById('docs-nav');
  const contentHost = document.getElementById('docs-content');
  const tocHost = document.getElementById('docs-toc');
  const breadcrumbs = document.getElementById('docs-breadcrumbs');
  const versionBanner = document.getElementById('docs-version-banner');
  const footerNav = document.getElementById('docs-footer-nav');
  const sidebar = document.getElementById('docs-sidebar');
  const mobileToggle = document.getElementById('docs-mobile-toggle');
  const searchInput = document.getElementById('docs-search-input');
  const searchResults = document.getElementById('docs-search-results');

  let docsConfig = null;
  try {
    docsConfig = await fetchJson('data/docs.json');
  } catch (_) {
    contentHost.innerHTML = `<div class="callout callout-danger"><div class="callout-head">Error</div><div class="callout-body"><p>Failed to load <code>data/docs.json</code>.</p></div></div>`;
    return;
  }

  let currentVersion = docsConfig.defaultVersion;
  let flatPages = [];
  let searchIndex = [];

  const params = new URLSearchParams(window.location.search);
  const paramVer = params.get('v');
  const paramPage = params.get('page');
  if (paramVer && docsConfig.versions.includes(paramVer)) {
    currentVersion = paramVer;
  }

  docsConfig.versions.forEach(v => {
    const opt = document.createElement('option');
    opt.value = v;
    opt.textContent = v === docsConfig.defaultVersion ? `MinePaint ${v} (Latest)` : `MinePaint ${v}`;
    if (v === currentVersion) opt.selected = true;
    versionSelect.appendChild(opt);
  });

  versionSelect.addEventListener('change', (e) => {
    currentVersion = e.target.value;
    buildSidebar(currentVersion, null);
  });

  mobileToggle?.addEventListener('click', () => {
    sidebar.classList.toggle('active');
  });

  document.addEventListener('click', (e) => {
    if (window.innerWidth <= 992 && sidebar.classList.contains('active')) {
      if (!e.target.closest('#docs-sidebar') && !e.target.closest('#docs-mobile-toggle')) {
        sidebar.classList.remove('active');
      }
    }
    if (!e.target.closest('.docs-search-wrap')) {
      searchResults.classList.remove('active');
    }
  });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      searchInput.focus();
    }
  });

  async function buildSidebar(version, preferredPageId) {
    navHost.innerHTML = '';
    flatPages = [];
    const structure = docsConfig.content[version] || [];

    if (version !== docsConfig.defaultVersion) {
      versionBanner.innerHTML = `
        <div class="version-banner">
          <span><i class="fa-solid fa-clock-rotate-left"></i> You are viewing archived documentation for <strong>${escapeHtml(version)}</strong>.</span>
          <button type="button" class="btn btn-primary btn-sm" id="switch-latest-docs">Switch to ${escapeHtml(docsConfig.defaultVersion)}</button>
        </div>
      `;
      document.getElementById('switch-latest-docs')?.addEventListener('click', () => {
        currentVersion = docsConfig.defaultVersion;
        versionSelect.value = currentVersion;
        buildSidebar(currentVersion, preferredPageId);
      });
    } else {
      versionBanner.innerHTML = '';
    }

    structure.forEach(cat => {
      const catEl = document.createElement('div');
      catEl.className = 'docs-nav-category';
      catEl.textContent = cat.category;
      navHost.appendChild(catEl);

      cat.pages.forEach(page => {
        const link = document.createElement('a');
        link.href = `docs.html?v=${encodeURIComponent(version)}&page=${encodeURIComponent(page.id)}`;
        link.className = 'docs-nav-link';
        link.textContent = page.title;
        link.dataset.pageId = page.id;

        link.addEventListener('click', (e) => {
          e.preventDefault();
          loadPage({ ...page, category: cat.category, linkEl: link }, true);
          if (window.innerWidth <= 992) sidebar.classList.remove('active');
        });

        navHost.appendChild(link);
        flatPages.push({ ...page, category: cat.category, linkEl: link });
      });
    });

    const initial = flatPages.find(p => p.id === preferredPageId) || flatPages[0];
    if (initial) {
      loadPage(initial, false);
    } else {
      contentHost.innerHTML = '<p>No pages configured for this version.</p>';
    }

    buildSearchIndex(version);
  }

  async function loadPage(page, pushHistory) {
    if (pushHistory) {
      history.pushState(null, '', `docs.html?v=${encodeURIComponent(currentVersion)}&page=${encodeURIComponent(page.id)}`);
    }

    document.title = `MinePaint - Docs: ${page.title}`;
    breadcrumbs.innerHTML = `<i class="fa-solid fa-book"></i> Docs / ${escapeHtml(currentVersion)} / ${escapeHtml(page.category)} / <span class="bc-active">${escapeHtml(page.title)}</span>`;

    document.querySelectorAll('.docs-nav-link').forEach(el => el.classList.remove('active'));
    page.linkEl?.classList.add('active');

    contentHost.innerHTML = '<p>Loading...</p>';

    try {
      const res = await fetch(page.file);
      if (!res.ok) throw new Error('Not found');
      const md = await res.text();
      window.MinePaintMarkdown.render(md, contentHost, tocHost);
    } catch (_) {
      contentHost.innerHTML = `
        <div class="callout callout-danger">
          <div class="callout-head"><i class="fa-solid fa-circle-xmark"></i><span>Page Not Found</span></div>
          <div class="callout-body"><p>Could not load <code>${escapeHtml(page.file)}</code>.</p></div>
        </div>
      `;
      tocHost.innerHTML = '';
    }

    const idx = flatPages.findIndex(p => p.id === page.id);
    const prev = idx > 0 ? flatPages[idx - 1] : null;
    const next = idx < flatPages.length - 1 ? flatPages[idx + 1] : null;

    footerNav.innerHTML = `
      ${prev ? `
        <a href="docs.html?v=${encodeURIComponent(currentVersion)}&page=${encodeURIComponent(prev.id)}" class="nav-card-link" data-idx="${idx - 1}">
          <span class="nav-card-label"><i class="fa-solid fa-arrow-left"></i> Previous</span>
          <span class="nav-card-title">${escapeHtml(prev.title)}</span>
        </a>
      ` : '<div></div>'}
      ${next ? `
        <a href="docs.html?v=${encodeURIComponent(currentVersion)}&page=${encodeURIComponent(next.id)}" class="nav-card-link next" data-idx="${idx + 1}">
          <span class="nav-card-label">Next <i class="fa-solid fa-arrow-right"></i></span>
          <span class="nav-card-title">${escapeHtml(next.title)}</span>
        </a>
      ` : '<div></div>'}
    `;

    footerNav.querySelectorAll('[data-idx]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        loadPage(flatPages[Number(el.dataset.idx)], true);
      });
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function buildSearchIndex(version) {
    searchIndex = [];
    const structure = docsConfig.content[version] || [];
    for (const cat of structure) {
      for (const page of cat.pages) {
        try {
          const res = await fetch(page.file);
          if (res.ok) {
            const md = await res.text();
            searchIndex.push({
              ...page,
              category: cat.category,
              plain: window.MinePaintMarkdown.stripToPlainText(md)
            });
          }
        } catch (_) {}
      }
    }
  }

  searchInput.addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    searchResults.innerHTML = '';
    if (q.length < 2) {
      searchResults.classList.remove('active');
      return;
    }

    const matches = searchIndex.filter(item =>
      item.title.toLowerCase().includes(q) || item.plain.includes(q)
    );

    if (!matches.length) {
      searchResults.innerHTML = '<div class="docs-search-item"><span class="docs-search-cat">No results found</span></div>';
    } else {
      matches.slice(0, 12).forEach(m => {
        const div = document.createElement('div');
        div.className = 'docs-search-item';
        div.innerHTML = `<span class="docs-search-cat">${escapeHtml(m.category)}</span><span class="docs-search-title">${escapeHtml(m.title)}</span>`;
        div.addEventListener('click', () => {
          const target = flatPages.find(p => p.id === m.id);
          if (target) loadPage(target, true);
          searchInput.value = '';
          searchResults.classList.remove('active');
          if (window.innerWidth <= 992) sidebar.classList.remove('active');
        });
        searchResults.appendChild(div);
      });
    }
    searchResults.classList.add('active');
  });

  window.addEventListener('popstate', () => {
    const p = new URLSearchParams(window.location.search);
    const v = p.get('v');
    const pg = p.get('page');
    if (v && docsConfig.versions.includes(v) && v !== currentVersion) {
      currentVersion = v;
      versionSelect.value = v;
      buildSidebar(v, pg);
    } else {
      const target = flatPages.find(item => item.id === pg) || flatPages[0];
      if (target) loadPage(target, false);
    }
  });

  buildSidebar(currentVersion, paramPage);
});
