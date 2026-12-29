/* ============================================================
   Rebecca Carter — main.js
   ============================================================ */

/* ---------- Config ---------- */

const NAV_LINKS = [
  { href: '#works',                   label: 'Works'       },
  { href: '#shop',                        label: 'Shop'        },
  { href: '#shows',                       label: 'Shows'       },
  { href: '#print-club',                  label: 'Print Club'  },
  { href: '#cv',                          label: 'CV'          },
  { href: 'mailto:visualartrc@gmail.com',      label: 'Contact', absolute: true },
];

/* Populated by fetch() in the DOMContentLoaded handler below, from
   data/siteText.json. Small editable text blocks (hero tagline, about
   blurb, footer availability sentence) read from here. */
let SITE_TEXT = {};

/* ---------- Pages ----------
   Every page is a <main class="view"> in index.html. The address picks one:
   #shop opens Shop, and #legal opens the page that contains id="legal". */

function showView() {
  let id = location.hash.slice(1) || 'home';
  if (id === 'paintings' || id === 'photography') id = 'works';
  const target = document.getElementById(id);
  const view   = (target && target.closest('.view')) || document.getElementById('home');

  document.querySelectorAll('.view').forEach(v => { v.hidden = v !== view; });
  document.querySelectorAll('.nav-link').forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + view.id);
  });

  // Name the page in the browser tab
  const heading = view.id === 'home' ? '' : view.querySelector('h1').textContent.trim() + ' | ';
  document.title = heading + 'Rebecca Carter, Artist';

  const links = document.getElementById('navLinks');
  if (links) links.classList.remove('is-open');
  const toggle = document.getElementById('navToggle');
  if (toggle) toggle.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';

  // A link to a scrapbook page turns the book to it
  if (target && target.matches('.page') && window.turnTo) {
    window.turnTo(id);
    window.scrollTo({ top: 0, behavior: 'instant' });
  } else if (target && target !== view && view.contains(target)) target.scrollIntoView({ behavior: 'instant' });
  else window.scrollTo({ top: 0, behavior: 'instant' });
}

window.addEventListener('hashchange', showView);

/* "Skip to the page" moves keyboard focus past the menu */
document.getElementById('skip').addEventListener('click', (e) => {
  e.preventDefault();
  const view = document.querySelector('.view:not([hidden])');
  view.tabIndex = -1;
  view.focus();
});


/* A show counts as upcoming until its start date has passed */
function isUpcoming(show) {
  const d = new Date();
  const today = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  return show.status === 'upcoming' && show.startDate >= today;
}


/* ---------- Forms ----------
   No form service is connected yet, so each form says so and gives the email. */

function initForms() {
  document.querySelectorAll('form.form').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      let msg = form.querySelector('.form-status');
      if (!msg) {
        msg = document.createElement('p');
        msg.className = 'form-status';
        msg.setAttribute('role', 'status');
        form.appendChild(msg);
      }
      msg.innerHTML = 'This form isn’t connected yet, so nothing was sent. Please email <a href="mailto:visualartrc@gmail.com">visualartrc@gmail.com</a>.';
    });
  });
}


/* ---------- Nav ---------- */

function buildNav() {
  const linksHtml = NAV_LINKS.map(({ href, label }) => {
    return `<a href="${href}" class="nav-link">${label}</a>`;
  }).join('');

  return `
<nav class="site-nav" aria-label="Main navigation">
  <div class="container">
    <div class="nav-logo">
      <a href="#home">Rebecca Carter</a>
    </div>
    <div class="nav-links" id="navLinks">
      ${linksHtml}
    </div>
    <button class="nav-toggle" id="navToggle"
            aria-label="Toggle navigation menu" aria-expanded="false">
      <span></span><span></span><span></span>
    </button>
  </div>
</nav>`;
}


/* ---------- Footer ---------- */

function buildFooter() {
  const year = new Date().getFullYear();

  const navLinks = NAV_LINKS.map(({ href, label }) => {
    return `<a href="${href}">${label}</a>`;
  }).join('');

  return `
<footer class="site-footer">
  <div class="footer-body">
    <div class="container">
      <div class="footer-grid">

        <div class="footer-brand">
          <a class="footer-brand__logo" href="#home">Rebecca Carter</a>
          <p>Painting, photography, and mixed media.<br/>Based in Maryland.</p>
          <p>${SITE_TEXT.footerAvailability || 'Original work and commissions are available.'}</p>
        </div>

        <div class="footer-col">
          <p class="footer-col__heading">Navigate</p>
          <nav class="footer-col__links" aria-label="Footer navigation">
            ${navLinks}
          </nav>
        </div>

        <div class="footer-col">
          <p class="footer-col__heading">Policies</p>
          <div class="footer-col__links">
            <a href="#privacy">Privacy and cookies</a>
            <a href="#terms">Terms</a>
            <a href="#refunds">Purchases and refunds</a>
            <a href="#accessibility">Accessibility</a>
          </div>
        </div>

        <div class="footer-col">
          <p class="footer-col__heading">Connect</p>
          <nav class="footer-col__links" aria-label="Social links">
            <a href="https://www.instagram.com/r.c.artist/" target="_blank" rel="noopener noreferrer">
              Instagram
            </a>
            <a href="#print-club">
              Print Club
            </a>
            <a href="mailto:visualartrc@gmail.com">
              visualartrc@gmail.com
            </a>
          </nav>
        </div>

      </div>
    </div>
  </div>

  <div class="footer-bottom">
    <div class="container flex-between" style="flex-wrap:wrap; gap:var(--sp-4);">
      <span>&copy; ${year} Rebecca Carter. All rights reserved.</span>
      <span>Maryland</span>
    </div>
  </div>
</footer>`;
}


/* ---------- Shell injection ---------- */

function injectShell() {
  const navPlaceholder    = document.getElementById('site-nav');
  const footerPlaceholder = document.getElementById('site-footer');

  if (navPlaceholder) {
    navPlaceholder.outerHTML = buildNav();
  }
  if (footerPlaceholder) {
    footerPlaceholder.outerHTML = buildFooter();
  }
}


/* ---------- Mobile nav toggle ---------- */

function initNavToggle() {
  const toggle = document.getElementById('navToggle');
  const links  = document.getElementById('navLinks');
  if (!toggle || !links) return;

  toggle.addEventListener('click', () => {
    const isOpen = links.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close on overlay click / outside
  document.addEventListener('click', (e) => {
    if (!toggle.contains(e.target) && !links.contains(e.target)) {
      links.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      links.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });
}


/* ---------- Scroll-reveal (IntersectionObserver)
   Any element with class "reveal" fades up when it enters
   the viewport. Add "reveal-delay-1" through "reveal-delay-4"
   to stagger children.
   ---------------------------------------------------------- */

function initReveal() {
  if (!('IntersectionObserver' in window)) {
    // Fallback: show everything immediately
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target); // fire once
        }
      });
    },
    {
      threshold: 0.08,
      rootMargin: '0px 0px -60px 0px',
    }
  );

  const watch = () => document.querySelectorAll('.reveal:not(.is-visible)').forEach(el => observer.observe(el));
  watch();
  // Cards drawn later from the data files need watching too
  new MutationObserver(watch).observe(document.body, { childList: true, subtree: true });
}


/* ---------- Portfolio filter ---------- */

function initPortfolioFilter() {
  const filterBtns = document.querySelectorAll('[data-filter]');
  const grid       = document.getElementById('portfolioGrid');
  if (!filterBtns.length || !grid) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      grid.querySelectorAll('[data-category]').forEach((item) => {
        const show = filter === 'all' || item.dataset.category === filter;
        item.style.display = show ? '' : 'none';
      });

      filterBtns.forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
    });
  });
}


/* ---------- Nav scroll behaviour (transparent → opaque)
   Watches the video hero section with IntersectionObserver.
   Adds .is-scrolled to .site-nav once the hero leaves the viewport.
   Only activates when <body class="nav-transparent"> is present.
   ---------------------------------------------------------- */

function initNavScroll() {
  const nav  = document.querySelector('.site-nav');
  const hero = document.querySelector('.hero--video');
  if (!nav || !hero) return;

  const observer = new IntersectionObserver(
    ([entry]) => nav.classList.toggle('is-scrolled', !entry.isIntersecting),
    { threshold: 0 }
  );
  observer.observe(hero);
}


/* ---------- Lazy image swap ---------- */

function initLazyImages() {
  document.querySelectorAll('img[data-src]').forEach((img) => {
    img.src = img.dataset.src;
    img.removeAttribute('data-src');
  });
}


/* ---------- Boot ---------- */

document.addEventListener('DOMContentLoaded', async () => {
  try {
    const res = await fetch('data/siteText.json');
    SITE_TEXT = await res.json();
  } catch (err) {
    SITE_TEXT = {};
  }

  injectShell();         // Nav + footer must come first
  showView();            // Open the page named in the address
  initNavToggle();
  initNavScroll();       // Transparent → opaque on hero scroll (home page)
  initReveal();
  initPortfolioFilter();
  initForms();
  initLazyImages();
});
