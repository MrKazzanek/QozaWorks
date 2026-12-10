document.addEventListener('DOMContentLoaded', async () => {
  const { initShell, fetchJson, escapeHtml } = window.MinePaintUI;
  const site = await initShell();

  if (site && site.requirements) {
    renderRequirements(site.requirements);
  }

  try {
    const data = await fetchJson('data/releases.json');
    const allReleases = data.releases || [];
    const latest = allReleases.find(r => r.version === data.latest) || allReleases[0];
    const older = allReleases.filter(r => !latest || r.version !== latest.version);

    renderLatest(latest);
    renderOlderList(older);
  } catch (err) {
    document.getElementById('latest-release-container').innerHTML =
      `<div class="empty-state">Could not load releases registry.</div>`;
  }

  function renderLatest(rel) {
    const host = document.getElementById('latest-release-container');
    if (!host || !rel) return;

    const changelogLink = rel.changelogId ? `changelog.html?article=${encodeURIComponent(rel.changelogId)}` : 'changelog.html';
    host.innerHTML = `
      <div class="spotlight-card">
        <div>
          <div class="spotlight-meta">
            <span class="badge badge-${escapeHtml(rel.badgeStyle || 'beta')}">${escapeHtml(rel.type)}</span>
            <span class="release-date" style="color:#cbd5e1;">
              <i class="fa-regular fa-calendar"></i> ${escapeHtml(rel.displayDate || rel.date)}
            </span>
            ${rel.installerType ? `<span class="tag-chip" style="background:rgba(255,255,255,0.08);border-color:rgba(255,255,255,0.16);color:#e5e7eb;">${escapeHtml(rel.installerType)}</span>` : ''}
          </div>
          <h2>${escapeHtml(rel.title || rel.version)}</h2>
          <p>${escapeHtml(rel.summary || '')}</p>
        </div>
        <div class="spotlight-actions">
          ${rel.downloadUrl ? `
            <a href="${escapeHtml(rel.downloadUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-lg">
              <i class="fa-solid fa-download"></i> ${escapeHtml(rel.downloadLabel || 'Download for Windows')}
            </a>
          ` : ''}
          <a href="${escapeHtml(changelogLink)}" class="btn btn-outline-light">
            <i class="fa-solid fa-newspaper"></i> Read Changelog Article
          </a>
        </div>
      </div>
    `;
  }

  function renderRequirements(req) {
    const grid = document.getElementById('download-requirements-grid');
    if (!grid) return;

    const buildCard = (title, icon, items) => `
      <div class="card req-card">
        <div class="req-card-header">
          <i class="fa-solid ${icon} text-primary" style="font-size:1.3rem;"></i>
          <h3 class="text-white">${title}</h3>
        </div>
        <div class="req-table">
          ${(items || []).map(row => `
            <div class="req-row">
              <span class="req-label">${escapeHtml(row.label)}</span>
              <span class="req-value text-white">${escapeHtml(row.value)}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    grid.innerHTML =
      buildCard('Minimum Requirements', 'fa-laptop', req.minimum) +
      buildCard('Recommended Requirements', 'fa-desktop', req.recommended);
  }

  function renderOlderList(releases) {
    const filterHost = document.getElementById('release-type-filters');
    const searchInput = document.getElementById('release-search');
    const grid = document.getElementById('older-releases-grid');
    if (!grid) return;

    const types = ['All', ...new Set(releases.map(r => r.type))];
    let activeType = 'All';
    let query = '';

    filterHost.innerHTML = types.map((t, idx) => `
      <button type="button" class="filter-pill ${idx === 0 ? 'active' : ''}" data-type="${escapeHtml(t)}">${escapeHtml(t)}</button>
    `).join('');

    const draw = () => {
      const filtered = releases.filter(r => {
        const matchType = activeType === 'All' || r.type === activeType;
        const hay = `${r.version} ${r.title} ${r.type} ${r.summary || ''}`.toLowerCase();
        const matchQuery = !query || hay.includes(query);
        return matchType && matchQuery;
      });

      if (!filtered.length) {
        grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">No matching releases found.</div>`;
        return;
      }

      grid.innerHTML = filtered.map(rel => {
        const changelogLink = rel.changelogId ? `changelog.html?article=${encodeURIComponent(rel.changelogId)}` : 'changelog.html';
        return `
          <div class="card card-lift release-tile">
            <div class="release-tile-top">
              <div>
                <span class="badge badge-${escapeHtml(rel.badgeStyle || 'alpha')}" style="margin-bottom:8px;">${escapeHtml(rel.type)}</span>
                <h3>${escapeHtml(rel.version)}</h3>
              </div>
              <span class="release-date">
                <i class="fa-regular fa-calendar"></i> ${escapeHtml(rel.displayDate || rel.date)}
              </span>
            </div>
            <p class="release-tile-desc">${escapeHtml(rel.summary || '')}</p>
            <div class="release-tile-actions">
              ${rel.downloadUrl ? `
                <a href="${escapeHtml(rel.downloadUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm" style="flex:1;">
                  <i class="fa-solid fa-download"></i> ${escapeHtml(rel.downloadLabel || 'Download for Windows')}
                </a>
              ` : ''}
              <a href="${escapeHtml(changelogLink)}" class="btn btn-outline-dark btn-sm">
                <i class="fa-solid fa-newspaper"></i> Changelog
              </a>
            </div>
          </div>
        `;
      }).join('');
    };

    filterHost.querySelectorAll('.filter-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        filterHost.querySelectorAll('.filter-pill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeType = btn.dataset.type;
        draw();
      });
    });

    searchInput?.addEventListener('input', (e) => {
      query = e.target.value.trim().toLowerCase();
      draw();
    });

    draw();
  }
});
