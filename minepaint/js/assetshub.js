document.addEventListener('DOMContentLoaded', async () => {
  const { initShell, fetchJson, escapeHtml, openLightbox, lockScroll, unlockScroll } = window.MinePaintUI;
  const site = await initShell();

  const catHost = document.getElementById('assets-category-filters');
  const originHost = document.getElementById('assets-origin-filters');
  const searchInput = document.getElementById('assets-search');
  const grid = document.getElementById('assets-packs-grid');
  const publishLink = document.getElementById('publish-pack-link');
  const modal = document.getElementById('pack-modal');
  const modalDialog = document.getElementById('pack-modal-dialog');

  let hubData = { categories: ['All'], packs: [], submitUrl: '' };
  try {
    hubData = await fetchJson('data/assetshub.json');
  } catch (_) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">Unable to load AssetsHub catalog.</div>`;
    return;
  }

  const submitUrl = hubData.submitUrl || site?.links?.assetsPackSubmitUrl || '#';
  if (publishLink) publishLink.href = submitUrl;

  const categories = hubData.categories || ['All'];
  const packs = hubData.packs || [];
  let activeCategory = 'All';
  let activeOrigin = 'all';
  let query = '';

  catHost.innerHTML = categories.map((c, idx) => `
    <button type="button" class="filter-pill ${idx === 0 ? 'active' : ''}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>
  `).join('');

  catHost.querySelectorAll('.filter-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      catHost.querySelectorAll('.filter-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.dataset.cat;
      draw();
    });
  });

  originHost.querySelectorAll('.filter-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      originHost.querySelectorAll('.filter-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeOrigin = btn.dataset.origin;
      draw();
    });
  });

  searchInput?.addEventListener('input', (e) => {
    query = e.target.value.trim().toLowerCase();
    draw();
  });

  function getLatestDownload(pack) {
    if (Array.isArray(pack.versions) && pack.versions.length > 0) {
      return pack.versions[0];
    }
    return {
      version: pack.packVersion,
      minepaintVersion: pack.minepaintVersion,
      releaseDate: pack.updatedAt,
      fileSize: pack.fileSize,
      downloadUrl: pack.downloadUrl
    };
  }

  function isLocalArchive(url) {
    return url && !url.startsWith('http') && /\.(zip|rar|7z|mcpack)$/i.test(url);
  }

  function draw() {
    const filtered = packs.filter(pack => {
      const caps = pack.capabilities || [];
      const matchCat = activeCategory === 'All' || pack.category === activeCategory || caps.includes(activeCategory);
      const matchOrigin =
        activeOrigin === 'all' ||
        (activeOrigin === 'official' && pack.official) ||
        (activeOrigin === 'community' && !pack.official);
      const hay = `${pack.name} ${pack.author} ${pack.shortDescription} ${pack.description} ${pack.minepaintVersion} ${caps.join(' ')}`.toLowerCase();
      const matchQuery = !query || hay.includes(query);
      return matchCat && matchOrigin && matchQuery;
    });

    if (!filtered.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">No AssetsPacks matched your filters.</div>`;
      return;
    }

    grid.innerHTML = filtered.map(pack => {
      const latest = getLatestDownload(pack);
      const dlUrl = latest.downloadUrl || pack.downloadUrl || '#';
      const imgs = (pack.images && pack.images.length) ? pack.images : [pack.thumbnail || 'PanoramaLasUpdate.png'];
      const verCount = Array.isArray(pack.versions) ? pack.versions.length : 1;

      return `
        <article class="card card-lift pack-card">
          <div class="pack-thumb" data-details-id="${escapeHtml(pack.id)}" style="cursor:pointer;">
            <img src="${escapeHtml(pack.thumbnail || imgs[0])}" alt="${escapeHtml(pack.name)}" loading="lazy">
            <div class="pack-badge-overlay" style="display:flex;gap:6px;flex-wrap:wrap;">
              <span class="badge ${pack.official ? 'badge-official' : 'badge-community'}">
                <i class="fa-solid ${pack.official ? 'fa-shield-halved' : 'fa-users'}"></i>
                ${pack.official ? 'Official' : 'Community'}
              </span>
              ${imgs.length > 1 ? `<span class="badge" style="background:rgba(15,19,24,0.72);color:#fff;border-color:rgba(255,255,255,0.2);"><i class="fa-regular fa-images"></i> ${imgs.length}</span>` : ''}
            </div>
          </div>
          <div class="pack-body">
            <div class="pack-meta-line">
              <span><i class="fa-solid fa-user"></i> ${escapeHtml(pack.author)}</span>
              <span><i class="fa-solid fa-code-branch"></i> v${escapeHtml(latest.version || pack.packVersion)} &bull; MP ${escapeHtml(latest.minepaintVersion || pack.minepaintVersion)}</span>
            </div>
            <h3>${escapeHtml(pack.name)}</h3>
            <p>${escapeHtml(pack.shortDescription || pack.description)}</p>
            <div class="tag-row">
              <span class="tag-chip">${escapeHtml(pack.category)}</span>
              ${(pack.capabilities || []).slice(0, 3).map(cap => `<span class="tag-chip">${escapeHtml(cap)}</span>`).join('')}
              ${verCount > 1 ? `<span class="tag-chip">${verCount} versions</span>` : ''}
            </div>
            <div class="pack-actions">
              <button type="button" class="btn btn-outline-dark btn-sm" data-details-id="${escapeHtml(pack.id)}">
                <i class="fa-solid fa-circle-info"></i> Details &amp; Versions
              </button>
              <a href="${escapeHtml(dlUrl)}" ${isLocalArchive(dlUrl) ? 'download' : 'target="_blank" rel="noopener noreferrer"'} class="btn btn-primary btn-sm">
                <i class="fa-solid fa-download"></i> Download
              </a>
            </div>
          </div>
        </article>
      `;
    }).join('');

    grid.querySelectorAll('[data-details-id]').forEach(el => {
      el.addEventListener('click', () => {
        const found = packs.find(p => p.id === el.dataset.detailsId);
        if (found) openPackModal(found);
      });
    });
  }

  function openPackModal(pack) {
    const imgs = (pack.images && pack.images.length) ? pack.images : [pack.thumbnail || 'PanoramaLasUpdate.png'];
    const versions = (Array.isArray(pack.versions) && pack.versions.length)
      ? pack.versions
      : [{
          version: pack.packVersion,
          minepaintVersion: pack.minepaintVersion,
          releaseDate: pack.updatedAt,
          fileSize: pack.fileSize || '.zip Archive',
          downloadUrl: pack.downloadUrl,
          notes: 'Latest release'
        }];

    let slideIdx = 0;

    modalDialog.innerHTML = `
      <button class="modal-close" id="pack-modal-close" aria-label="Close"><i class="fa-solid fa-xmark"></i></button>
      <div class="modal-scroll">
        <div class="carousel-stage">
          <img id="pack-modal-main-img" src="${escapeHtml(imgs[0])}" alt="${escapeHtml(pack.name)}">
          ${imgs.length > 1 ? `
            <button type="button" class="carousel-arrow prev" id="pack-slide-prev" aria-label="Previous image"><i class="fa-solid fa-chevron-left"></i></button>
            <button type="button" class="carousel-arrow next" id="pack-slide-next" aria-label="Next image"><i class="fa-solid fa-chevron-right"></i></button>
            <span class="carousel-counter" id="pack-slide-counter">1 / ${imgs.length}</span>
          ` : ''}
        </div>

        <div style="padding:28px;">
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-bottom:12px;">
            <span class="badge ${pack.official ? 'badge-official' : 'badge-community'}">
              ${pack.official ? 'Official QozaWorks' : 'Community Pack'}
            </span>
            <span class="badge badge-gray">${escapeHtml(pack.category)}</span>
            <span class="release-date"><i class="fa-regular fa-calendar"></i> Updated ${escapeHtml(pack.updatedAt || versions[0].releaseDate || '2026')}</span>
          </div>

          <h2 style="font-size:1.65rem;font-weight:800;margin-bottom:14px;">${escapeHtml(pack.name)}</h2>

          ${imgs.length > 1 ? `
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:20px;" id="pack-thumb-strip">
              ${imgs.map((src, i) => `
                <img src="${escapeHtml(src)}" alt="Preview ${i + 1}" class="pack-modal-thumb" data-slide-idx="${i}" style="width:88px;height:52px;object-fit:cover;border-radius:8px;border:2px solid ${i === 0 ? 'var(--primary)' : 'var(--border-color)'};cursor:pointer;">
              `).join('')}
            </div>
          ` : ''}

          <div class="modal-tabs" id="pack-modal-tabs">
            <button type="button" class="modal-tab-btn active" data-ptab="overview"><i class="fa-solid fa-circle-info"></i> Overview</button>
            <button type="button" class="modal-tab-btn" data-ptab="versions"><i class="fa-solid fa-download"></i> Versions (${versions.length})</button>
            <button type="button" class="modal-tab-btn" data-ptab="changelog"><i class="fa-solid fa-clock-rotate-left"></i> Changelog</button>
          </div>

          <div class="modal-tab-pane active" data-ppane="overview">
            <p style="color:var(--text-secondary);margin-bottom:20px;line-height:1.7;">${escapeHtml(pack.description || pack.shortDescription)}</p>

            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:20px;background:var(--bg-subtle);padding:16px;border-radius:var(--radius-md);border:1px solid var(--border-color);">
              <div><div style="font-size:0.75rem;color:var(--text-gray);font-weight:700;text-transform:uppercase;">Author</div><strong>${escapeHtml(pack.author)}</strong></div>
              <div><div style="font-size:0.75rem;color:var(--text-gray);font-weight:700;text-transform:uppercase;">Latest Version</div><strong>v${escapeHtml(versions[0].version)}</strong></div>
              <div><div style="font-size:0.75rem;color:var(--text-gray);font-weight:700;text-transform:uppercase;">MinePaint</div><strong>${escapeHtml(versions[0].minepaintVersion || pack.minepaintVersion)}</strong></div>
              <div><div style="font-size:0.75rem;color:var(--text-gray);font-weight:700;text-transform:uppercase;">Package</div><strong>${escapeHtml(versions[0].fileSize || pack.fileSize || '.zip')}</strong></div>
            </div>

            <div>
              <div style="font-size:0.8rem;font-weight:700;text-transform:uppercase;color:var(--text-gray);margin-bottom:8px;">Modifies / Includes</div>
              <div class="tag-row">
                ${(pack.capabilities || []).map(c => `<span class="tag-chip"><i class="fa-solid fa-check text-primary"></i> ${escapeHtml(c)}</span>`).join('')}
              </div>
            </div>
          </div>

          <div class="modal-tab-pane" data-ppane="versions">
            ${versions.map((v, idx) => `
              <div class="pack-version-row">
                <div>
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
                    <strong style="font-size:1.02rem;">v${escapeHtml(v.version)}</strong>
                    ${idx === 0 ? '<span class="badge badge-green">Latest</span>' : '<span class="badge badge-gray">Archive</span>'}
                    <span class="tag-chip">MP ${escapeHtml(v.minepaintVersion || pack.minepaintVersion)}</span>
                  </div>
                  <div style="font-size:0.86rem;color:var(--text-gray);">
                    <span><i class="fa-regular fa-calendar"></i> ${escapeHtml(v.releaseDate || '')}</span>
                    ${v.fileSize ? ` &bull; <span>${escapeHtml(v.fileSize)}</span>` : ''}
                  </div>
                  ${v.notes ? `<p style="font-size:0.9rem;color:var(--text-secondary);margin-top:6px;">${escapeHtml(v.notes)}</p>` : ''}
                </div>
                <a href="${escapeHtml(v.downloadUrl || '#')}" ${isLocalArchive(v.downloadUrl) ? 'download' : 'target="_blank" rel="noopener noreferrer"'} class="btn ${idx === 0 ? 'btn-primary' : 'btn-outline-dark'} btn-sm">
                  <i class="fa-solid fa-download"></i> Download
                </a>
              </div>
            `).join('')}
          </div>

          <div class="modal-tab-pane" data-ppane="changelog">
            <div class="md-prose" id="pack-modal-changelog-md"></div>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;align-items:center;padding-top:18px;margin-top:22px;border-top:1px solid var(--border-color);">
            <a href="docs.html?v=Alp-Y26R02&page=assetspacks" class="btn btn-outline-dark btn-sm">
              <i class="fa-solid fa-circle-question"></i> How to Install AssetsPacks
            </a>
            <a href="${escapeHtml(versions[0].downloadUrl || '#')}" ${isLocalArchive(versions[0].downloadUrl) ? 'download' : 'target="_blank" rel="noopener noreferrer"'} class="btn btn-primary">
              <i class="fa-solid fa-download"></i> Download Latest (v${escapeHtml(versions[0].version)})
            </a>
          </div>
        </div>
      </div>
    `;

    const clTarget = document.getElementById('pack-modal-changelog-md');
    if (window.MinePaintMarkdown) {
      window.MinePaintMarkdown.render(pack.changelog || '*No changelog notes available for this AssetsPack yet.*', clTarget);
    } else {
      clTarget.textContent = pack.changelog || 'No changelog notes available.';
    }

    const mainImg = document.getElementById('pack-modal-main-img');
    const counter = document.getElementById('pack-slide-counter');
    const thumbs = Array.from(modalDialog.querySelectorAll('.pack-modal-thumb'));

    const updateSlide = (nextIdx) => {
      slideIdx = (nextIdx + imgs.length) % imgs.length;
      if (mainImg) mainImg.src = imgs[slideIdx];
      if (counter) counter.textContent = `${slideIdx + 1} / ${imgs.length}`;
      thumbs.forEach((t, i) => {
        t.style.borderColor = i === slideIdx ? 'var(--primary)' : 'var(--border-color)';
      });
    };

    document.getElementById('pack-slide-prev')?.addEventListener('click', () => updateSlide(slideIdx - 1));
    document.getElementById('pack-slide-next')?.addEventListener('click', () => updateSlide(slideIdx + 1));
    thumbs.forEach(t => t.addEventListener('click', () => updateSlide(Number(t.dataset.slideIdx))));

    mainImg?.addEventListener('click', () => {
      openLightbox({
        items: imgs.map((src, i) => ({
          type: 'image',
          src,
          title: `${pack.name} (${i + 1}/${imgs.length})`,
          description: `By ${pack.author}`
        })),
        index: slideIdx
      });
    });

    modalDialog.querySelectorAll('.modal-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.ptab;
        modalDialog.querySelectorAll('.modal-tab-btn').forEach(b => b.classList.toggle('active', b.dataset.ptab === target));
        modalDialog.querySelectorAll('.modal-tab-pane').forEach(p => p.classList.toggle('active', p.dataset.ppane === target));
      });
    });

    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    lockScroll();

    document.getElementById('pack-modal-close')?.addEventListener('click', closePackModal);
  }

  function closePackModal() {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    unlockScroll();
  }

  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closePackModal();
  });
  document.addEventListener('keydown', (e) => {
    const lbOpen = document.getElementById('mp-lightbox')?.classList.contains('active');
    if (e.key === 'Escape' && !lbOpen && modal?.classList.contains('active')) {
      closePackModal();
    }
  });

  draw();
});
