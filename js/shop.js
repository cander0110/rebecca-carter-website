  (function () {
    'use strict';

    function esc(s) {
      return String(s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    const PLACEHOLDER_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 44 44" fill="none" aria-hidden="true"><rect x="3" y="3" width="38" height="38" rx="2" stroke="#2f655b" stroke-width="2"/><rect x="8" y="8" width="28" height="28" rx="1" stroke="#2f655b" stroke-width="1.5"/><path d="M8 30 L16 20 L22 26 L28 18 L36 30" stroke="#2f655b" stroke-width="1.5" fill="none" stroke-linejoin="round"/><circle cx="28" cy="15" r="3" stroke="#2f655b" stroke-width="1.5"/></svg>';

    function placeholderBlock(label) {
      return '<div class="placeholder" style="background:#d3e8df; flex-direction:column; gap:10px; color:#2f655b;">' +
        PLACEHOLDER_SVG +
        '<span style="font-size:14px;">' + esc(label) + '</span></div>';
    }

    /* One .painting-product article for the Originals column */
    function originalHtml(p) {
      const imgHtml = p.image
        ? '<img src="' + esc(p.image.replace(/^\/+/, '')) + '" alt="' + esc(p.alt || p.title) + '" loading="lazy" />'
        : placeholderBlock('Artwork photo coming soon');
      const dims = [p.dimensions, p.year].filter(Boolean).join('  &middot;  ');
      const subject = encodeURIComponent('Inquiry: ' + p.title);
      return (
        '<article class="painting-product reveal">' +
          '<div class="painting-product__image">' + imgHtml + '</div>' +
          '<div class="painting-product__info">' +
            '<h3 class="painting-product__title">' + esc(p.title) + '</h3>' +
            '<p class="painting-product__medium">' + esc(p.medium || '') + '</p>' +
            '<p class="painting-product__dimensions">' + dims + '</p>' +
            '<p class="painting-product__price">' + esc(p.price || 'Price on request') + '</p>' +
            '<a href="mailto:visualartrc@gmail.com?subject=' + subject + '" class="btn btn--terra btn--sm" ' +
              'aria-label="Inquire to purchase ' + esc(p.title) + '">' +
              'Inquire to Purchase' +
            '</a>' +
          '</div>' +
        '</article>'
      );
    }

    /* One .painting-product tile for a shopProducts.json category, or a
       generic "coming soon" tile (matching the pre-CMS placeholder design)
       when that category has no real products yet. */
    function productHtml(p, categoryLabel, paymentKey) {
      const title  = p ? p.name  : categoryLabel;
      const price  = p ? p.price : '';
      const desc   = p ? (p.description || '') : 'Coming soon';
      const imgHtml = (p && p.image)
        ? '<img src="' + esc(p.image.replace(/^\/+/, '')) + '" alt="' + esc(title) + '" loading="lazy" />'
        : placeholderBlock((p ? title : categoryLabel) + ' coming soon');

      return (
        '<article class="painting-product reveal">' +
          '<div class="painting-product__image">' + imgHtml + '</div>' +
          '<div class="painting-product__info">' +
            '<h3 class="painting-product__title">' + esc(title) + '</h3>' +
            '<p class="painting-product__medium">' + esc(price || desc) + '</p>' +
            '<a href="#" class="btn btn--sm js-buy-btn" data-payment-key="' + esc(paymentKey) + '" data-product-name="' + esc(title) + '">' +
              'Buy' +
            '</a>' +
          '</div>' +
        '</article>'
      );
    }

    const SHOP_CATEGORIES = [
      { key: 'paintingPrints',        label: 'Painting Prints'        },
      { key: 'photographyPrints',     label: 'Photography Prints'     },
      { key: 'handPaintedMagnets',    label: 'Hand-Painted Magnets'   },
      { key: 'handPaintedOrnaments',  label: 'Hand-Painted Ornaments' },
    ];

    async function renderShop() {
      let paintings = [];
      let products  = [];

      try {
        const [paintingsRes, productsRes] = await Promise.all([
          fetch('data/paintings.json'),
          fetch('data/shopProducts.json'),
        ]);
        paintings = (await paintingsRes.json()).paintings || [];
        products  = (await productsRes.json()).products  || [];
      } catch (err) {
        paintings = [];
        products  = [];
      }

      /* Originals: only paintings explicitly marked inShop (not every
         original painting on the Works page is necessarily for sale here) */
      const originals = paintings.filter(p => !p.hidden && p.category === 'originals' && p.inShop === true);
      document.getElementById('originalsList').innerHTML = originals.map(originalHtml).join('');
      document.getElementById('originalsCount').textContent = originals.length + ' pieces';

      /* Each shopProducts.json category */
      SHOP_CATEGORIES.forEach(({ key, label }) => {
        const listEl  = document.getElementById('products-' + key);
        const countEl = document.getElementById('count-' + key);
        if (!listEl) return;

        const items = products.filter(p => p.category === key && p.available !== false);

        if (items.length > 0) {
          listEl.innerHTML  = items.map(p => productHtml(p, label, key)).join('');
          countEl.textContent = items.length + ' available';
        } else {
          listEl.innerHTML  = productHtml(null, label, key) + productHtml(null, label, key);
          countEl.textContent = 'Coming soon';
        }
      });

      /* Wire "Buy" buttons to Stripe Payment Links (PAYMENT_LINKS, from
         data/paymentLinks.js), falling back to the contact-to-purchase
         flow when no link exists yet for that category. */
      document.querySelectorAll('.js-buy-btn').forEach(function (btn) {
        var key  = btn.dataset.paymentKey;
        var link = (typeof PAYMENT_LINKS !== 'undefined') ? PAYMENT_LINKS[key] : null;

        if (link) {
          btn.href = link;
          btn.target = '_blank';
          btn.rel = 'noopener noreferrer';
          btn.textContent = 'Buy';
        } else {
          var name = btn.dataset.productName || 'this item';
          btn.href = 'mailto:visualartrc@gmail.com?subject=' + encodeURIComponent('Inquiry: ' + name);
          btn.removeAttribute('target');
          btn.removeAttribute('rel');
          btn.textContent = 'Inquire to Purchase';
        }
      });
    }

    renderShop();

  })();
