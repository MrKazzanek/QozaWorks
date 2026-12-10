document.addEventListener('DOMContentLoaded', async () => {
  const { initShell, fetchJson, escapeHtml } = window.MinePaintUI;
  const site = await initShell();

  const hubView = document.getElementById('changelog-hub-view');
  const articleView = document.getElementById('changelog-article-view');
  const filterHost = document.getElementById('changelog-type-filters');
  const searchInput = document.getElementById('changelog-search');
  const grid = document.getElementById('changelog-articles-grid');

  let articles = [];
  try {
    const data = await fetchJson('data/changelogs.json');
    articles = data.articles || [];
  } catch (err) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">Unable to load changelog articles.</div>`;
    return;
  }

  function route() {
    const params = new URLSearchParams(window.location.search);
    const articleId = params.get('article');
    if (articleId) {
      const found = articles.find(a => a.id === articleId);
      if (found) {
        openArticle(found);
        return;
      }
    }
    showHub();
  }

  function showHub() {
    hubView.style.display = 'block';
    articleView.style.display = 'none';
    document.title = 'MinePaint Changelog — Update Articles';
    renderHub();
  }

  let activeType = 'All';
  let query = '';

  function renderHub() {
    const types = ['All', ...new Set(articles.map(a => a.type))];
    filterHost.innerHTML = types.map(t => `
      <button type="button" class="filter-pill ${t === activeType ? 'active' : ''}" data-type="${escapeHtml(t)}">${escapeHtml(t)}</button>
    `).join('');

    filterHost.querySelectorAll('.filter-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        activeType = btn.dataset.type;
        renderHub();
      });
    });

    const filtered = articles.filter(a => {
      const matchType = activeType === 'All' || a.type === activeType;
      const hay = `${a.version} ${a.title || ''} ${a.type} ${a.summary || ''} ${(a.tags || []).join(' ')}`.toLowerCase();
      const matchQuery = !query || hay.includes(query);
      return matchType && matchQuery;
    });

    if (!filtered.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">No update articles matched your search.</div>`;
      return;
    }

    grid.innerHTML = filtered.map(art => {
      const title = art.title || `Version ${art.version}`;
      const href = `changelog.html?article=${encodeURIComponent(art.id)}`;
      return `
        <article class="card card-lift article-card">
          <a href="${href}" class="article-card-cover" data-article-id="${escapeHtml(art.id)}">
            ${art.coverImage
              ? `<img src="${escapeHtml(art.coverImage)}" alt="${escapeHtml(title)}" loading="lazy">`
              : `<div class="article-card-placeholder"><i class="fa-solid fa-code-commit"></i></div>`
            }
          </a>
          <div class="article-card-body">
            <div class="article-card-meta">
              <span class="badge badge-${escapeHtml(art.badgeStyle || 'alpha')}">${escapeHtml(art.type)}</span>
              <span class="release-date"><i class="fa-regular fa-calendar"></i> ${escapeHtml(art.displayDate || art.date)}</span>
            </div>
            <h3><a href="${href}" data-article-id="${escapeHtml(art.id)}">${escapeHtml(title)}</a></h3>
            <p>${escapeHtml(art.summary || '')}</p>
            ${(art.tags && art.tags.length) ? `
              <div class="tag-row">
                ${art.tags.map(tag => `<span class="tag-chip">${escapeHtml(tag)}</span>`).join('')}
              </div>
            ` : ''}
            <div class="release-tile-actions" style="margin-top:auto;">
              <a href="${href}" class="btn btn-primary btn-sm" style="flex:1;" data-article-id="${escapeHtml(art.id)}">
                <i class="fa-solid fa-book-open"></i> Read Article
              </a>
              ${art.downloadUrl ? `
                <a href="${escapeHtml(art.downloadUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline-dark btn-sm" title="Download ${escapeHtml(art.version)}">
                  <i class="fa-solid fa-download"></i>
                </a>
              ` : ''}
            </div>
          </div>
        </article>
      `;
    }).join('');

    grid.querySelectorAll('[data-article-id]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        const id = el.dataset.articleId;
        history.pushState(null, '', `changelog.html?article=${encodeURIComponent(id)}`);
        route();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  }

  searchInput?.addEventListener('input', (e) => {
    query = e.target.value.trim().toLowerCase();
    renderHub();
  });

  document.getElementById('back-to-hub-btn')?.addEventListener('click', (e) => {
    e.preventDefault();
    history.pushState(null, '', 'changelog.html');
    route();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  async function openArticle(art) {
    hubView.style.display = 'none';
    articleView.style.display = 'block';

    const title = art.title || `Version ${art.version}`;
    document.title = `${title} — MinePaint Changelog`;

    const bc = document.getElementById('article-breadcrumbs');
    bc.innerHTML = `<i class="fa-solid fa-newspaper"></i> <a href="changelog.html">Changelog</a> / <span class="bc-active">${escapeHtml(art.version)}</span>`;

    const mdBody = document.getElementById('article-md-body');
    const tocEl = document.getElementById('article-toc');
    const headerCard = document.getElementById('article-header-card');
    const footerNav = document.getElementById('article-footer-nav');

    mdBody.innerHTML = '<p>Loading article...</p>';

    let mdText = '';
    try {
      const res = await fetch(art.file);
      if (!res.ok) throw new Error('Not found');
      mdText = await res.text();
    } catch (_) {
      mdText = `> [!DANGER] Article Not Found\n> Could not load \`${art.file}\`.`;
    }

    const words = mdText.trim().split(/\s+/).length;
    const readMins = Math.max(1, Math.ceil(words / 180));
    const bugUrl = site?.links?.bugTrackerUrl || '#';

    headerCard.innerHTML = `
      <div class="article-header-top">
        <span class="badge badge-${escapeHtml(art.badgeStyle || 'alpha')}">${escapeHtml(art.type)}</span>
        <span class="release-date"><i class="fa-regular fa-calendar"></i> ${escapeHtml(art.displayDate || art.date)}</span>
      </div>
      <h1 style="font-size:clamp(1.7rem,3vw,2.35rem);font-weight:800;line-height:1.2;">${escapeHtml(title)}</h1>
      <p style="color:var(--text-secondary);margin-top:10px;font-size:1.03rem;">${escapeHtml(art.summary || '')}</p>
      <div class="article-header-meta">
        <span><i class="fa-solid fa-tag"></i> Version ${escapeHtml(art.version)}</span>
        ${art.author ? `<span><i class="fa-solid fa-user"></i> ${escapeHtml(art.author)}</span>` : ''}
        <span><i class="fa-regular fa-clock"></i> ${readMins} min read</span>
      </div>
      <div class="article-header-actions">
        ${art.downloadUrl ? `
          <a href="${escapeHtml(art.downloadUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">
            <i class="fa-solid fa-download"></i> Download ${escapeHtml(art.version)}
          </a>
        ` : ''}
        <a href="${escapeHtml(bugUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline-dark btn-sm">
          <i class="fa-solid fa-bug"></i> Report a Bug
        </a>
      </div>
    `;

    window.MinePaintMarkdown.render(mdText, mdBody, tocEl);

    const idx = articles.findIndex(a => a.id === art.id);
    const newer = idx > 0 ? articles[idx - 1] : null;
    const older = idx < articles.length - 1 ? articles[idx + 1] : null;

    footerNav.innerHTML = `
      ${newer ? `
        <a href="changelog.html?article=${encodeURIComponent(newer.id)}" class="nav-card-link" data-nav-article="${escapeHtml(newer.id)}">
          <span class="nav-card-label"><i class="fa-solid fa-arrow-left"></i> Newer Update</span>
          <span class="nav-card-title">${escapeHtml(newer.version)}</span>
        </a>
      ` : '<div></div>'}
      ${older ? `
        <a href="changelog.html?article=${encodeURIComponent(older.id)}" class="nav-card-link next" data-nav-article="${escapeHtml(older.id)}">
          <span class="nav-card-label">Previous Update <i class="fa-solid fa-arrow-right"></i></span>
          <span class="nav-card-title">${escapeHtml(older.version)}</span>
        </a>
      ` : '<div></div>'}
    `;

    footerNav.querySelectorAll('[data-nav-article]').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        history.pushState(null, '', `changelog.html?article=${encodeURIComponent(link.dataset.navArticle)}`);
        route();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  }

  window.addEventListener('popstate', route);
  route();
});
