  (function () {
    'use strict';

    /* ── Helpers ─────────────────────────────────────────────── */

    function qs(sel, ctx)  { return (ctx || document).querySelector(sel); }
    function qsa(sel, ctx) { return [...(ctx || document).querySelectorAll(sel)]; }

    /* Returns cards that are currently visible (not hidden by filter) */
    function visibleCards(panelId) {
      return qsa(`#${panelId} .painting-card, #${panelId} .photo-card`)
        .filter(c => c.style.display !== 'none');
    }

    /* Update a "X works" count line */
    function updateCount(countEl, n, noun) {
      countEl.textContent = `${n} ${noun}${n !== 1 ? 's' : ''}`;
    }


    /* ── Tab switching ──────────────────────────────────────── */

    const tabBtns  = qsa('.tab-btn');
    const panels   = qsa('.tab-panel');
    let   activeTab = 'paintings';

    function switchTab(id, pushHash) {
      if (id !== 'paintings' && id !== 'photography') id = 'paintings';
      activeTab = id;

      tabBtns.forEach(btn => {
        const sel = btn.dataset.tab === id;
        btn.classList.toggle('is-active', sel);
        btn.setAttribute('aria-selected', String(sel));
      });

      panels.forEach(panel => {
        panel.classList.toggle('is-active', panel.id === `panel-${id}`);
      });

      if (pushHash) {
        history.replaceState(null, '', `#${id}`);
      }
    }

    /* Read URL hash on load */
    const initHash = location.hash.replace('#', '');
    switchTab(initHash || 'paintings', false);

    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab, true));
    });

    /* Respond to browser back/forward */
    window.addEventListener('hashchange', () => {
      switchTab(location.hash === '#photography' ? 'photography' : 'paintings', false);
    });


    /* ── Painting filters (Year AND Medium) ─────────────────── */

    const paintingsGrid      = qs('#paintingsGrid');
    const paintingsNoResults = qs('#paintingsNoResults');
    const paintingsCount     = qs('#paintingsCount');
    let   activeP_Year       = 'all';
    let   activeP_Medium     = 'all';

    function applyPaintingFilters() {
      const cards = qsa('.painting-card', paintingsGrid);
      let   shown = 0;

      cards.forEach(card => {
        const yearOk   = activeP_Year   === 'all' || card.dataset.year   === activeP_Year;
        const mediumOk = activeP_Medium === 'all' || card.dataset.medium === activeP_Medium;
        const visible  = yearOk && mediumOk;
        card.style.display = visible ? '' : 'none';
        if (visible) shown++;
      });

      paintingsNoResults.hidden = shown > 0;
      updateCount(paintingsCount, shown, 'painting');
    }

    /* Year buttons */
    qsa('[data-p-year]').forEach(btn => {
      btn.addEventListener('click', () => {
        qsa('[data-p-year]').forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        activeP_Year = btn.dataset.pYear;
        applyPaintingFilters();
      });
    });

    /* Medium buttons */
    qsa('[data-p-medium]').forEach(btn => {
      btn.addEventListener('click', () => {
        qsa('[data-p-medium]').forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        activeP_Medium = btn.dataset.pMedium;
        applyPaintingFilters();
      });
    });

    /* Initial call happens after renderPaintingsAndPhotos() below, once
       the data-driven cards actually exist in the DOM. */


    /* ── Painting category switching (Originals / Prints / Magnets / etc.) ── */

    const categoryPanels = {
      originals: qs('#categoryPanel-originals'),
      prints:    qs('#categoryPanel-prints'),
      magnets:   qs('#categoryPanel-magnets'),
      ornaments: qs('#categoryPanel-ornaments'),
    };

    qsa('[data-p-category]').forEach(btn => {
      btn.addEventListener('click', () => {
        qsa('[data-p-category]').forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        const category = btn.dataset.pCategory;
        Object.keys(categoryPanels).forEach(key => {
          const panel = categoryPanels[key];
          if (panel) panel.style.display = key === category ? '' : 'none';
        });
      });
    });


    /* ── Photo filters (Year only) ───────────────────────────── */

    const photoGrid      = qs('#photoGrid');
    const photosNoResults = qs('#photosNoResults');
    const photosCount    = qs('#photosCount');
    let   activePhYear   = 'all';

    function applyPhotoFilters() {
      const cards = qsa('.photo-card', photoGrid);
      let   shown = 0;

      cards.forEach(card => {
        const visible = activePhYear === 'all' || card.dataset.year === activePhYear;
        card.style.display = visible ? '' : 'none';
        if (visible) shown++;
      });

      photosNoResults.hidden = shown > 0;
      updateCount(photosCount, shown, 'photograph');
    }

    qsa('[data-ph-year]').forEach(btn => {
      btn.addEventListener('click', () => {
        qsa('[data-ph-year]').forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        activePhYear = btn.dataset.phYear;
        applyPhotoFilters();
      });
    });

    /* Initial call happens after renderPaintingsAndPhotos() below, once
       the data-driven cards actually exist in the DOM. */


    /* ── Lightbox ─────────────────────────────────────────────
       State
       -------------------------------------------------------- */

    const lb       = qs('#lightbox');
    const lbFig    = qs('#lbFigure');
    const lbTitle  = qs('#lbTitle');
    const lbDetail = qs('#lbDetails');
    const lbPrice  = qs('#lbPrice');
    const lbCount  = qs('#lbCounter');
    const lbLabel  = qs('#lbTabLabel');
    const lbClose  = qs('#lbClose');
    const lbPrev   = qs('#lbPrev');
    const lbNext   = qs('#lbNext');

    let lbItems = [];   /* Array of visible card elements */
    let lbIndex = 0;    /* Index into lbItems */
    let lbOpen  = false;

    /* Populate lightbox with data from a card */
    function lbRender() {
      const card    = lbItems[lbIndex];
      const title   = card.dataset.title   || '';
      const details = card.dataset.details || '';
      const price   = card.dataset.price   || '';
      const fullSrc = card.dataset.fullSrc || '';

      /* Determine thumbnail src (first img inside the card, or placeholder) */
      const thumbImg = card.querySelector('img');
      const imgSrc   = fullSrc || (thumbImg ? thumbImg.src : '');

      if (imgSrc) {
        lbFig.innerHTML =
          `<img class="lightbox__img" src="${imgSrc}" alt="${card.dataset.alt || title}" />`;
      } else {
        /* No real image yet — show a styled placeholder */
        lbFig.innerHTML =
          `<div class="placeholder" style="
              width: min(420px, 72vw);
              aspect-ratio: ${activeTab === 'photography' ? '16/9' : '3/4'};
              font-size: var(--text-sm);
              color: color-mix(in srgb, var(--cream) 35%, transparent);
              background-color: color-mix(in srgb, var(--cream-dark) 10%, transparent);
           ">${title}</div>`;
      }

      lbTitle.textContent  = title;
      lbDetail.textContent = details;
      lbCount.textContent  = `${lbIndex + 1} / ${lbItems.length}`;
      lbLabel.textContent  = activeTab === 'paintings' ? 'Paintings' : 'Photography';

      /* Price / NFS */
      if (price === 'NFS' || price === '') {
        lbPrice.className   = 'lightbox__info-price--nfs';
        lbPrice.textContent = price === 'NFS' ? 'Not for sale' : '';
      } else {
        lbPrice.className   = 'lightbox__info-price';
        lbPrice.textContent = price;
      }

      lbPrev.disabled = lbIndex === 0;
      lbNext.disabled = lbIndex === lbItems.length - 1;
    }

    function lbShow(items, index) {
      lbItems = items;
      lbIndex = index;
      lbRender();

      lb.removeAttribute('hidden');
      /* Two rAF to ensure element is painted before transition begins */
      requestAnimationFrame(() => requestAnimationFrame(() => lb.classList.add('is-open')));

      document.body.style.overflow = 'hidden';
      lbClose.focus();
      lbOpen = true;
    }

    function lbHide() {
      lb.classList.remove('is-open');
      lb.addEventListener('transitionend', () => {
        lb.setAttribute('hidden', '');
        document.body.style.overflow = '';
        lbOpen = false;
        /* Return focus to the card that opened the lightbox */
        if (lbItems[lbIndex]) {
          const trigger = lbItems[lbIndex].querySelector('.js-lb-trigger');
          if (trigger) trigger.focus();
        }
      }, { once: true });
    }

    function lbGoPrev() {
      if (lbIndex > 0) { lbIndex--; lbRender(); }
    }

    function lbGoNext() {
      if (lbIndex < lbItems.length - 1) { lbIndex++; lbRender(); }
    }


    /* ── Lightbox — event wiring ────────────────────────────── */

    lbClose.addEventListener('click', lbHide);
    lbPrev.addEventListener('click', lbGoPrev);
    lbNext.addEventListener('click', lbGoNext);

    /* Close on backdrop click (click outside figure + info) */
    lb.addEventListener('click', (e) => {
      if (e.target === lb || e.target.classList.contains('lightbox__stage')) {
        lbHide();
      }
    });

    /* Keyboard navigation */
    document.addEventListener('keydown', (e) => {
      if (!lbOpen) return;
      switch (e.key) {
        case 'Escape':    e.preventDefault(); lbHide();    break;
        case 'ArrowLeft': e.preventDefault(); lbGoPrev(); break;
        case 'ArrowRight':e.preventDefault(); lbGoNext(); break;
      }
    });

    /* Open lightbox from a trigger click — delegate on each panel */
    function bindPanel(panelId) {
      const panel = qs(`#${panelId}`);
      if (!panel) return;

      panel.addEventListener('click', (e) => {
        const trigger = e.target.closest('.js-lb-trigger');
        if (!trigger) return;
        const card  = trigger.closest('.painting-card, .photo-card');
        if (!card) return;
        const items = visibleCards(panelId);
        const idx   = items.indexOf(card);
        if (idx !== -1) lbShow(items, idx);
      });

      /* Keyboard activation for image divs with role="button" */
      panel.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const trigger = e.target.closest('.js-lb-trigger[role="button"]');
        if (!trigger) return;
        e.preventDefault();
        const card  = trigger.closest('.painting-card, .photo-card');
        if (!card) return;
        const items = visibleCards(panelId);
        const idx   = items.indexOf(card);
        if (idx !== -1) lbShow(items, idx);
      });
    }

    bindPanel('panel-paintings');
    bindPanel('panel-photography');


    /* ── Render paintings + photography from data files ─────────────
       data/paintings.json and data/photography.json are fetched
       once here; everything above (filters, category switching, tab
       switching, lightbox) works the same regardless of how the cards
       got into the DOM, so it's all defined before this point and just
       re-applied once the fetched data has been rendered. */

    function esc(s) {
      return String(s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    const PLACEHOLDER_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 44 44" fill="none" aria-hidden="true"><rect x="3" y="3" width="38" height="38" rx="2" stroke="#2f655b" stroke-width="2"/><rect x="8" y="8" width="28" height="28" rx="1" stroke="#2f655b" stroke-width="1.5"/><path d="M8 30 L16 20 L22 26 L28 18 L36 30" stroke="#2f655b" stroke-width="1.5" fill="none" stroke-linejoin="round"/><circle cx="28" cy="15" r="3" stroke="#2f655b" stroke-width="1.5"/></svg>';

    function placeholderBlock(label) {
      return `<div class="placeholder" style="background:#d3e8df; flex-direction:column; gap:10px; color:#2f655b;">${PLACEHOLDER_SVG}<span style="font-size:14px;">${esc(label)}</span></div>`;
    }

    /* One .painting-card article for the Originals grid */
    function paintingCardHtml(p) {
      const mediumKey = (p.medium || '').split(' ')[0].toLowerCase();
      const details   = [p.medium, p.dimensions, p.year].filter(Boolean).join(' · ');
      const isNfs     = p.availability === 'not-for-sale';
      const priceAttr = isNfs ? 'NFS' : (p.price || '');
      const priceHtml = isNfs
        ? '<span class="painting-card__price--nfs">Not for sale</span>'
        : `<span class="painting-card__price">${esc(p.price || 'Price on request')}</span>`;
      const imgSrc  = p.image ? `${p.image.replace(/^\/+/, '')}` : '';
      const imgHtml = imgSrc
        ? `<img src="${esc(imgSrc)}" alt="${esc(p.alt || p.title)}" loading="lazy" />`
        : placeholderBlock('Artwork photo coming soon');

      return `
        <article class="painting-card reveal"
                 data-year="${esc(p.year || '')}" data-medium="${esc(mediumKey)}"
                 data-title="${esc(p.title)}" data-details="${esc(details)}"
                 data-price="${esc(priceAttr)}" data-full-src="${esc(imgSrc)}">
          <div class="painting-card__image js-lb-trigger" role="button" tabindex="0"
               aria-label="Open ${esc(p.title)} in lightbox">
            ${imgHtml}
          </div>
          <div class="painting-card__meta">
            <h3 class="painting-card__title">${esc(p.title)}</h3>
            <p class="painting-card__medium">${esc(p.medium || '')}</p>
            <p class="painting-card__year">${esc(p.year || '')}</p>
            <div class="painting-card__footer">
              ${priceHtml}
              <button class="btn btn--sm js-lb-trigger" aria-label="View details for ${esc(p.title)}">
                View Details
              </button>
            </div>
          </div>
        </article>`;
    }

    /* One .artwork-card tile for a non-Originals category (Prints,
       Magnets, Ornaments). Falls back to a generic
       "coming soon" placeholder when there's no image yet. */
    function productTileHtml(p, comingSoonLabel) {
      const inner = p.image
        ? `<img src="${esc(p.image.replace(/^\/+/, ''))}" alt="${esc(p.title || comingSoonLabel)}" loading="lazy" />`
        : placeholderBlock(p.title ? `${p.title} coming soon` : comingSoonLabel);
      return `<div class="artwork-card"><div class="artwork-card__image">${inner}</div></div>`;
    }

    /* One .photo-card article for the Photography grid */
    function photoCardHtml(photo) {
      const src = photo.image ? `${photo.image.replace(/^\/+/, '')}` : '';
      return `
        <article class="photo-card" data-title="${esc(photo.title || '')}" data-alt="${esc(photo.alt || '')}"
                 data-details="" data-price="" data-full-src="${esc(src)}">
          <div class="photo-card__image js-lb-trigger" role="button" tabindex="0" aria-label="Enlarge photo: ${esc(photo.alt || 'by Rebecca Carter')}">
            <img src="${esc(src)}" alt="${esc(photo.alt || photo.title || 'Photography by Rebecca Carter')}" loading="lazy" />
          </div>
        </article>`;
    }

    const CATEGORY_COMING_SOON_LABEL = {
      prints:    'Print coming soon',
      magnets:   'Magnet coming soon',
      ornaments: 'Ornament coming soon',
    };

    const PHOTO_CATEGORY_HEADINGS = {
      'portraits':           'Portraits',
      'documentary-events':  'Documentary &amp; Events',
      'nature-still-life':   'Nature &amp; Still Life',
      'travel-places':       'Travel &amp; Places',
    };

    async function renderPaintingsAndPhotos() {
      let paintings = [];
      let photos    = [];

      try {
        const [paintingsRes, photosRes] = await Promise.all([
          fetch('data/paintings.json'),
          fetch('data/photography.json'),
        ]);
        const paintingsData = await paintingsRes.json();
        const photosData    = await photosRes.json();
        paintings = paintingsData.paintings || [];
        photos    = photosData.photography  || [];
      } catch (err) {
        paintings = [];
        photos    = [];
      }

      /* Originals grid */
      const originals = paintings.filter(p => !p.hidden && p.category === 'originals');
      paintingsGrid.innerHTML = originals.map(paintingCardHtml).join('');

      /* Other 3 categories: real products if any exist, else 3 generic
         "coming soon" tiles matching the original placeholder design. */
      Object.keys(CATEGORY_COMING_SOON_LABEL).forEach(cat => {
        const grid  = qs(`#categoryPanel-${cat} .artwork-grid`);
        if (!grid) return;
        const items = paintings.filter(p => p.category === cat);
        const label = CATEGORY_COMING_SOON_LABEL[cat];
        grid.innerHTML = items.length > 0
          ? items.map(p => productTileHtml(p, label)).join('')
          : Array(3).fill(`<div class="artwork-card"><div class="artwork-card__image">${placeholderBlock(label)}</div></div>`).join('');
      });

      /* Photography grid, grouped by category in first-appearance order */
      const order = [];
      photos.forEach(p => { if (!order.includes(p.category)) order.push(p.category); });

      photoGrid.innerHTML = order.map((cat, i) => {
        const heading = PHOTO_CATEGORY_HEADINGS[cat] || esc(cat);
        const items   = photos.filter(p => p.category === cat);
        const margin  = i < order.length - 1 ? ' style="margin-bottom:var(--sp-12);"' : '';
        return (
          `<h3 class="reveal" style="margin-bottom:var(--sp-4);">${heading}</h3>` +
          `<div class="photo-grid"${margin}>${items.map(photoCardHtml).join('')}</div>`
        );
      }).join('');

      /* Re-apply filters and counts now that real cards exist */
      applyPaintingFilters();
      applyPhotoFilters();
    }

    renderPaintingsAndPhotos();

  })();
  