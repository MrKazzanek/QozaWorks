document.addEventListener('DOMContentLoaded', async () => {
  const { initShell, fetchJson, escapeHtml, openLightbox } = window.MinePaintUI;
  const site = await initShell();

  try {
    const releases = await fetchJson('data/releases.json');
    const latestVer = releases.latest;
    const latestObj = releases.releases.find(r => r.version === latestVer) || releases.releases[0];
    const badgeText = document.getElementById('hero-badge-text');
    const suffix = site?.brand?.heroBadgeSuffix ?? 'Available';
    if (badgeText && latestObj) {
      badgeText.textContent = suffix ? `${latestObj.version} ${suffix}` : `${latestObj.version}`;
    }
  } catch (_) {
    const badgeText = document.getElementById('hero-badge-text');
    if (badgeText) badgeText.textContent = 'MinePaint for Windows';
  }

  if (!site) return;

  if (site.brand) {
    const titleEl = document.getElementById('hero-title');
    if (titleEl && site.brand.heroTitle) {
      titleEl.innerHTML = `${escapeHtml(site.brand.heroTitle)} <span class="text-gradient">${escapeHtml(site.brand.heroHighlight || '')}</span>`;
    }
    const sub = document.getElementById('hero-subtitle');
    if (sub && site.brand.subtitle) sub.textContent = site.brand.subtitle;
    const bg = document.getElementById('hero-bg');
    if (bg && site.brand.heroBackground) {
      bg.style.backgroundImage = `url('${site.brand.heroBackground}')`;
    }
  }

  if (site.about) {
    const aboutSec = document.getElementById('description');
    if (aboutSec) {
      const h2 = aboutSec.querySelector('.section-title');
      if (h2 && site.about.title) h2.textContent = site.about.title;
      const textWrap = aboutSec.querySelector('.about-text');
      if (textWrap && Array.isArray(site.about.paragraphs)) {
        const ps = textWrap.querySelectorAll('p');
        ps.forEach(p => p.remove());
        const hl = textWrap.querySelector('.about-highlights');
        site.about.paragraphs.forEach(txt => {
          const p = document.createElement('p');
          p.textContent = txt;
          textWrap.insertBefore(p, hl);
        });
      }
      const hlBox = aboutSec.querySelector('.about-highlights');
      if (hlBox && Array.isArray(site.about.highlights)) {
        hlBox.innerHTML = site.about.highlights.map(item => `
          <div class="about-highlight-item"><i class="fa-solid ${escapeHtml(item.icon)}"></i> ${escapeHtml(item.label)}</div>
        `).join('');
      }
    }
  }

  if (site.features) {
    const featSec = document.getElementById('features');
    if (featSec) {
      const h2 = featSec.querySelector('.section-title');
      const desc = featSec.querySelector('.section-desc');
      if (h2 && site.features.title) h2.textContent = site.features.title;
      if (desc && site.features.description) desc.textContent = site.features.description;
      const toolsGrid = featSec.querySelector('.tools-grid');
      if (toolsGrid && Array.isArray(site.features.tools)) {
        toolsGrid.innerHTML = site.features.tools.map(t => `
          <div class="card card-lift tool-card">
            <div class="icon-box"><i class="fa-solid ${escapeHtml(t.icon)}"></i></div>
            <h3>${escapeHtml(t.name)}</h3>
            <p>${escapeHtml(t.description)}</p>
          </div>
        `).join('');
      }
    }
  }

  renderMedia(site.media || []);
  renderRequirements(site.requirements || {});
  renderStudio(site.studio || {});
  renderContact(site.contacts || null, site.links || {});

  function renderMedia(mediaList) {
    const grid = document.getElementById('media-grid');
    const filterWrap = document.getElementById('media-filters');
    if (!grid) return;

    let currentFilter = 'all';

    const draw = () => {
      const filtered = mediaList.filter(item => currentFilter === 'all' || item.type === currentFilter);
      if (!filtered.length) {
        grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><i class="fa-solid fa-photo-film" style="font-size:2rem;margin-bottom:10px;display:block;"></i><p>No ${currentFilter === 'video' ? 'videos' : 'media items'} added yet. </p></div>`;
        return;
      }

      grid.innerHTML = filtered.map((item, idx) => {
        const isVideo = item.type === 'video';
        const thumb = item.thumbnail || item.src;
        return `
          <div class="card card-lift media-card" data-media-idx="${idx}">
            <div class="media-thumb">
              <img src="${escapeHtml(thumb)}" alt="${escapeHtml(item.title)}" loading="lazy">
              <span class="media-type-badge">
                <i class="fa-solid ${isVideo ? 'fa-video' : 'fa-camera'}"></i>
                ${isVideo ? 'Video' : escapeHtml(item.category || 'Photo')}
              </span>
              ${isVideo ? '<div class="media-play-btn"><i class="fa-solid fa-circle-play"></i></div>' : ''}
            </div>
            <div class="media-body">
              <h3>${escapeHtml(item.title)}</h3>
              <p>${escapeHtml(item.description || '')}</p>
            </div>
          </div>
        `;
      }).join('');

      grid.querySelectorAll('.media-card').forEach((card, i) => {
        card.addEventListener('click', () => {
          openLightbox({
            items: filtered.map(it => ({
              type: it.type || 'image',
              src: it.src,
              title: it.title,
              description: it.description || ''
            })),
            index: i
          });
        });
      });
    };

    filterWrap?.querySelectorAll('.filter-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        filterWrap.querySelectorAll('.filter-pill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        draw();
      });
    });

    draw();
  }

  function renderRequirements(req) {
    const grid = document.getElementById('home-requirements-grid');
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
      buildCard('Minimum Specifications', 'fa-laptop', req.minimum) +
      buildCard('Recommended Specifications', 'fa-desktop', req.recommended);
  }

  function renderStudio(studio) {
    const host = document.getElementById('studio-container');
    if (!host) return;

    const members = studio.members || [];
    host.innerHTML = `
      <div class="studio-banner">
        <div class="studio-banner-info">
          <h3>${escapeHtml(studio.name || 'QozaWorks')}</h3>
          <p>${escapeHtml(studio.description || '')}</p>
          <div class="studio-meta-pills">
            ${studio.tagline ? `<span class="studio-meta-pill"><i class="fa-solid fa-sparkles text-primary"></i> ${escapeHtml(studio.tagline)}</span>` : ''}
            ${studio.founded ? `<span class="studio-meta-pill"><i class="fa-regular fa-calendar text-primary"></i> Founded ${escapeHtml(studio.founded)}</span>` : ''}
            ${studio.location ? `<span class="studio-meta-pill"><i class="fa-solid fa-location-dot text-primary"></i> ${escapeHtml(studio.location)}</span>` : ''}
          </div>
        </div>
        <a href="assetshub.html" class="btn btn-outline-dark">
          <i class="fa-solid fa-boxes-stacked"></i> Browse Official AssetsPacks
        </a>
      </div>

      <div class="members-grid">
        ${members.map(m => `
          <div class="card card-lift member-card">
            <div class="avatar-ring">
              <img src="${escapeHtml(m.avatar || 'app_icon.png')}" alt="${escapeHtml(m.name)}">
            </div>
            <h4>${escapeHtml(m.name)}</h4>
            <span class="badge ${m.badgeType === 'primary' ? 'badge-release' : 'badge-feature'}">${escapeHtml(m.role)}</span>
            ${m.bio ? `<p class="member-bio">${escapeHtml(m.bio)}</p>` : ''}
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderContact(customContacts, links) {
    const grid = document.getElementById('contact-grid');
    if (!grid) return;

    const cards = (Array.isArray(customContacts) && customContacts.length)
      ? customContacts.map(c => {
          let href = c.href || '';
          if (!href && c.hrefKey) {
            const val = links[c.hrefKey] || '';
            href = c.hrefKey === 'email' && val ? `mailto:${val}` : val;
          }
          return {
            title: c.title,
            desc: c.description,
            actionLabel: c.actionLabel,
            href: href || '#',
            icon: c.icon || 'fa-solid fa-link',
            external: c.external !== false
          };
        })
      : [
          { title: 'Discord Community', desc: 'Chat with QozaWorks, share creations, and get quick help.', actionLabel: 'Join Discord', href: links.discordUrl, icon: 'fa-brands fa-discord', external: true },
          { title: 'Email Studio', desc: links.email || 'qozaworks@gmail.com', actionLabel: 'Send Email', href: links.email ? `mailto:${links.email}` : '#', icon: 'fa-solid fa-envelope', external: false },
          { title: 'Bug Tracker', desc: 'Found a bug or crash? Submit a detailed report via Google Forms.', actionLabel: 'Report a Bug', href: links.bugTrackerUrl, icon: 'fa-solid fa-bug', external: true },
          { title: 'QozaWorks Hub', desc: 'Explore more projects, updates, and repositories from QozaWorks.', actionLabel: 'Visit QozaWorks', href: links.websiteUrl || links.githubUrl || '#', icon: 'fa-solid fa-globe', external: true }
        ];

    grid.innerHTML = cards.map(c => `
      <a href="${escapeHtml(c.href || '#')}" ${c.external ? 'target="_blank" rel="noopener noreferrer"' : ''} class="card card-lift contact-card">
        <div class="contact-icon"><i class="${escapeHtml(c.icon)}"></i></div>
        <h3>${escapeHtml(c.title)}</h3>
        <p>${escapeHtml(c.desc)}</p>
        <span class="contact-action">${escapeHtml(c.actionLabel)} <i class="fa-solid fa-arrow-right"></i></span>
      </a>
    `).join('');
  }
});
