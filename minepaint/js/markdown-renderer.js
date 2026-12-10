window.MinePaintMarkdown = (() => {
  let activeScrollSpyCleanup = null;

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function slugify(text) {
    return text
      .toLowerCase()
      .replace(/<[^>]+>/g, '')
      .replace(/[^\w\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-') || 'section';
  }

  function preprocessCustomBlocks(md) {
    const placeholders = [];
    const stash = (html) => {
      const id = `@@MP_BLOCK_${placeholders.length}@@`;
      placeholders.push({ id, html });
      return `\n\n${id}\n\n`;
    };

    md = md.replace(/```tree\n([\s\S]*?)```/g, (_, body) => {
      const lines = body.trimEnd().split('\n').map(line => {
        const safe = escapeHtml(line)
          .replace(/([├└│─]+)/g, '<span class="md-tree-branch">$1</span>')
          .replace(/([^\s<>]+\/)/g, '<span class="md-tree-folder"><i class="fa-regular fa-folder-open" style="margin-right:6px;"></i>$1</span>')
          .replace(/([^\s<>]+\.json)/g, '<span class="md-tree-file-json"><i class="fa-regular fa-file-code" style="margin-right:6px;"></i>$1</span>')
          .replace(/([^\s<>]+\.(?:png|jpg|jpeg|webp|gif))/gi, '<span class="md-tree-file-img"><i class="fa-regular fa-file-image" style="margin-right:6px;"></i>$1</span>')
          .replace(/([^\s<>]+\.zip)/gi, '<span class="md-tree-file-zip"><i class="fa-regular fa-file-zipper" style="margin-right:6px;"></i>$1</span>');
        return `<div class="md-tree-line">${safe}</div>`;
      }).join('');
      return stash(`<div class="md-tree-block">${lines}</div>`);
    });

    md = md.replace(/:::video\s+([^\n]+)\n(?:([\s\S]*?))?:::/g, (_, url) => {
      const clean = url.trim();
      const yt = window.MinePaintUI ? window.MinePaintUI.toYouTubeEmbed(clean) : null;
      if (yt) {
        return stash(`<div class="md-video-wrap"><iframe src="${escapeHtml(yt)}" allowfullscreen loading="lazy"></iframe></div>`);
      }
      return stash(`<div class="md-video-wrap"><video src="${escapeHtml(clean)}" controls playsinline></video></div>`);
    });

    md = md.replace(/:::tabs\s*\n([\s\S]*?)\n:::/g, (_, body) => {
      const sections = body.split(/^@tab\s+/m).filter(s => s.trim());
      if (!sections.length) return '';
      const groupId = 'tabs-' + Math.random().toString(36).slice(2, 8);
      const buttons = [];
      const panels = [];
      sections.forEach((sec, idx) => {
        const nl = sec.indexOf('\n');
        const label = nl === -1 ? sec.trim() : sec.slice(0, nl).trim();
        const content = nl === -1 ? '' : sec.slice(nl + 1).trim();
        const innerHtml = parseCoreMarkdown(content);
        buttons.push(`<button type="button" class="md-tab-btn ${idx === 0 ? 'active' : ''}" data-tab-group="${groupId}" data-tab-idx="${idx}">${escapeHtml(label)}</button>`);
        panels.push(`<div class="md-tab-panel ${idx === 0 ? 'active' : ''}" data-tab-group="${groupId}" data-tab-idx="${idx}">${innerHtml}</div>`);
      });
      return stash(`<div class="md-tabs"><div class="md-tab-buttons">${buttons.join('')}</div>${panels.join('')}</div>`);
    });

    md = md.replace(/:::details\s+([^\n]+)\n([\s\S]*?)\n:::/g, (_, summary, body) => {
      const innerHtml = parseCoreMarkdown(body.trim());
      return stash(`<details class="md-details"><summary>${parseInlineExtras(escapeHtml(summary.trim()))}</summary><div class="md-details-content">${innerHtml}</div></details>`);
    });

    md = md.replace(/:::steps\s*\n([\s\S]*?)\n:::/g, (_, body) => {
      const innerHtml = parseCoreMarkdown(body.trim());
      return stash(innerHtml.replace(/<ol>/, '<ol class="md-steps">'));
    });

    return { md, placeholders };
  }

  function parseInlineExtras(html) {
    html = html.replace(/\{\{badge:([a-z]+):([^}]+)\}\}/g, (_, color, text) => {
      return `<span class="badge badge-${escapeHtml(color)}">${escapeHtml(text)}</span>`;
    });
    html = html.replace(/\[\[([^\]]+)\]\]/g, (_, key) => {
      return `<kbd>${escapeHtml(key)}</kbd>`;
    });
    return html;
  }

  function parseCoreMarkdown(md) {
    if (window.marked && typeof window.marked.parse === 'function') {
      window.marked.setOptions({ gfm: true, breaks: false });
      return parseInlineExtras(window.marked.parse(md));
    }
    return parseInlineExtras(`<p>${escapeHtml(md).replace(/\n\n+/g, '</p><p>').replace(/\n/g, '<br>')}</p>`);
  }

  function transformCallouts(root) {
    const icons = {
      INFO: 'fa-circle-info',
      TIP: 'fa-lightbulb',
      WARNING: 'fa-triangle-exclamation',
      WARN: 'fa-triangle-exclamation',
      DANGER: 'fa-circle-xmark'
    };
    const classes = {
      INFO: 'callout-info',
      TIP: 'callout-tip',
      WARNING: 'callout-warning',
      WARN: 'callout-warning',
      DANGER: 'callout-danger'
    };

    root.querySelectorAll('blockquote').forEach(bq => {
      const firstP = bq.querySelector('p');
      if (!firstP) return;
      const html = firstP.innerHTML.trim();
      const match = html.match(/^\[!(INFO|TIP|WARNING|WARN|DANGER)\]\s*([^\n<]*)(?:<br\s*\/?>|\n)?([\s\S]*)$/i);
      if (!match) return;

      const kind = match[1].toUpperCase();
      const title = match[2].trim() || kind;
      const rest = match[3] ? match[3].trim() : '';

      const box = document.createElement('div');
      box.className = `callout ${classes[kind] || 'callout-info'}`;

      const head = document.createElement('div');
      head.className = 'callout-head';
      head.innerHTML = `<i class="fa-solid ${icons[kind] || 'fa-circle-info'}"></i><span>${title}</span>`;
      box.appendChild(head);

      const body = document.createElement('div');
      body.className = 'callout-body';
      if (rest) {
        const p = document.createElement('p');
        p.innerHTML = rest;
        body.appendChild(p);
      }
      Array.from(bq.children).slice(1).forEach(el => body.appendChild(el));
      box.appendChild(body);
      bq.replaceWith(box);
    });
  }

  function setupToc(headings, tocContainer) {
    if (activeScrollSpyCleanup) {
      activeScrollSpyCleanup();
      activeScrollSpyCleanup = null;
    }
    if (!tocContainer) return;

    if (!headings.length) {
      tocContainer.innerHTML = '<div class="toc-title">On This Page</div><p style="font-size:0.84rem;color:var(--text-gray);">No subsections</p>';
      return;
    }

    tocContainer.innerHTML = `
      <div class="toc-title">On This Page</div>
      <div class="toc-list">
        ${headings.map((h, i) => `<a href="#${escapeHtml(h.id)}" class="toc-link toc-${h.level} ${i === 0 ? 'active' : ''}" data-toc-target="${escapeHtml(h.id)}">${escapeHtml(h.text)}</a>`).join('')}
      </div>
    `;

    const links = Array.from(tocContainer.querySelectorAll('.toc-link'));
    const setActive = (id) => {
      links.forEach(l => l.classList.toggle('active', l.dataset.tocTarget === id));
    };

    links.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.dataset.tocTarget;
        const targetEl = document.getElementById(targetId);
        if (!targetEl) return;
        const top = targetEl.getBoundingClientRect().top + window.scrollY - 96;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        setActive(targetId);
      });
    });

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const scrollPos = window.scrollY + 120;
        let currentId = headings[0].id;
        for (const h of headings) {
          const el = document.getElementById(h.id);
          if (el && (el.getBoundingClientRect().top + window.scrollY) <= scrollPos) {
            currentId = h.id;
          }
        }
        setActive(currentId);
        ticking = false;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    activeScrollSpyCleanup = () => window.removeEventListener('scroll', onScroll);
  }

  function enhanceOutput(container, tocContainer) {
    transformCallouts(container);

    container.querySelectorAll('table').forEach(table => {
      if (table.parentElement.classList.contains('md-table-wrap')) return;
      const wrap = document.createElement('div');
      wrap.className = 'md-table-wrap';
      table.parentNode.insertBefore(wrap, table);
      wrap.appendChild(table);
    });

    container.querySelectorAll('pre').forEach(pre => {
      if (pre.closest('.md-code-block') || pre.closest('.md-tree-block')) return;
      const code = pre.querySelector('code');
      let lang = 'code';
      if (code) {
        const cls = Array.from(code.classList).find(c => c.startsWith('language-'));
        if (cls) lang = cls.replace('language-', '');
      }
      const wrapper = document.createElement('div');
      wrapper.className = 'md-code-block';

      const header = document.createElement('div');
      header.className = 'md-code-header';
      header.innerHTML = `<span>${escapeHtml(lang)}</span><button type="button" class="md-copy-btn"><i class="fa-regular fa-copy"></i> Copy</button>`;

      const btn = header.querySelector('.md-copy-btn');
      btn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(pre.textContent || '');
          btn.innerHTML = '<i class="fa-solid fa-check"></i> Copied';
          setTimeout(() => {
            btn.innerHTML = '<i class="fa-regular fa-copy"></i> Copy';
          }, 1600);
        } catch (_) {}
      });

      pre.parentNode.insertBefore(wrapper, pre);
      wrapper.appendChild(header);
      wrapper.appendChild(pre);
    });

    const mdImages = Array.from(container.querySelectorAll('img'));
    const galleryItems = mdImages.map(img => ({
      type: 'image',
      src: img.src,
      title: img.alt || 'Image Preview',
      description: img.getAttribute('title') || ''
    }));

    mdImages.forEach((img, idx) => {
      if (!img.closest('.md-figure')) {
        const fig = document.createElement('figure');
        fig.className = 'md-figure';
        img.parentNode.insertBefore(fig, img);
        fig.appendChild(img);
        if (img.getAttribute('title')) {
          const cap = document.createElement('figcaption');
          cap.textContent = img.getAttribute('title');
          fig.appendChild(cap);
        }
        img.addEventListener('click', () => {
          if (window.MinePaintUI) {
            window.MinePaintUI.openLightbox({ items: galleryItems, index: idx });
          }
        });
      }
    });

    container.querySelectorAll('.md-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const group = btn.dataset.tabGroup;
        const idx = btn.dataset.tabIdx;
        container.querySelectorAll(`.md-tab-btn[data-tab-group="${group}"]`).forEach(b => b.classList.toggle('active', b.dataset.tabIdx === idx));
        container.querySelectorAll(`.md-tab-panel[data-tab-group="${group}"]`).forEach(p => p.classList.toggle('active', p.dataset.tabIdx === idx));
      });
    });

    const tocItems = [];
    const seenSlugs = new Set();
    container.querySelectorAll('h2, h3').forEach(heading => {
      const plainTitle = (heading.textContent || '').trim();
      let baseSlug = slugify(plainTitle);
      let id = baseSlug;
      let counter = 2;
      while (seenSlugs.has(id)) {
        id = `${baseSlug}-${counter++}`;
      }
      seenSlugs.add(id);
      heading.id = id;

      const anchor = document.createElement('a');
      anchor.href = `#${id}`;
      anchor.className = 'heading-anchor';
      anchor.innerHTML = '<i class="fa-solid fa-link"></i>';
      anchor.setAttribute('aria-label', 'Link to section');
      anchor.addEventListener('click', (e) => {
        e.preventDefault();
        const top = heading.getBoundingClientRect().top + window.scrollY - 96;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      });
      heading.appendChild(anchor);

      tocItems.push({
        id,
        text: plainTitle,
        level: heading.tagName.toLowerCase()
      });
    });

    setupToc(tocItems, tocContainer);
  }

  function render(markdownText, targetEl, tocEl = null) {
    const { md, placeholders } = preprocessCustomBlocks(markdownText || '');
    let html = parseCoreMarkdown(md);
    placeholders.forEach(({ id, html: blockHtml }) => {
      html = html.replace(new RegExp(`<p>\\s*${id}\\s*</p>|${id}`, 'g'), blockHtml);
    });
    targetEl.innerHTML = html;
    enhanceOutput(targetEl, tocEl);
  }

  function stripToPlainText(markdownText) {
    return String(markdownText || '')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/:::[\w]+/g, ' ')
      .replace(/\{\{badge:[a-z]+:([^}]+)\}\}/g, '$1')
      .replace(/\[\[([^\]]+)\]\]/g, '$1')
      .replace(/[#>*_`~\[\]()!-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  return { render, stripToPlainText };
})();
