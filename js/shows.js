  (function () {
    'use strict';

    /* Populated by fetch() below from data/shows.json before either
       render function runs. */
    var SHOWS_DATA = [];

    /* Safe HTML encoding for dynamic content */
    function esc(s) {
      return String(s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    /* Render the upcoming show(s) from SHOWS_DATA, or the empty-state
       message if there are none. */
    function renderUpcomingShows() {
      var container = document.getElementById('upcomingShowsContainer');
      var emptyMsg   = document.getElementById('noUpcomingShowsMessage');
      if (!container) return;

      var upcoming = SHOWS_DATA.filter(function (s) { return s.status === 'current' || isUpcoming(s); });

      if (upcoming.length === 0) {
        container.innerHTML = '';
        if (emptyMsg) emptyMsg.hidden = false;
        return;
      }

      if (emptyMsg) emptyMsg.hidden = true;

      container.innerHTML = upcoming.map(function (s, i) {
        var openingRow = s.opening
          ? '<div class="show-meta-row"><dt>Opening</dt><dd>' + esc(s.opening) + '</dd></div>'
          : '';
        return (
          '<article class="upcoming-show-card reveal' + (i > 0 ? ' reveal-delay-1' : '') + '">' +
            '<div class="upcoming-show-card__image" aria-hidden="true">' +
              (s.cover ? '<img src="' + esc(s.cover) + '" alt="" />' : '<div class="strip s2"></div>') +
            '</div>' +
            '<div class="upcoming-show-card__body">' +
              '<div class="upcoming-show-card__badge-row">' +
                (s.status === 'current' ? '<b class="flag">On view now</b>' : '<b class="flag soon">Upcoming</b>') +
              '</div>' +
              '<h3 class="upcoming-show-card__title">' + esc(s.title) + '</h3>' +
              '<dl class="upcoming-show-card__meta">' +
                '<div class="show-meta-row"><dt>Dates</dt><dd>' + esc(s.dates) + '</dd></div>' +
                '<div class="show-meta-row"><dt>Venue</dt><dd>' + esc(s.venue) + ', ' + esc(s.location) + '</dd></div>' +
                '<div class="show-meta-row"><dt>Type</dt><dd>' + esc(s.type) + ' Exhibition</dd></div>' +
                openingRow +
              '</dl>' +
              '<p class="upcoming-show-card__desc">' + esc(s.description) + '</p>' +
              '<div class="upcoming-show-card__cta">' +
                (s.status === 'current' ? '<a href="#works" class="btn btn--filled-terra">See the paintings</a>' : '<a href="#notify" class="btn btn--filled-terra">Get Notified</a>') +
              '</div>' +
            '</div>' +
          '</article>'
        );
      }).join('');
    }

    /* Render past shows into the table body */
    function renderPastShows() {
      var tbody   = document.getElementById('pastShowsList');
      var countEl = document.getElementById('pastShowsCount');
      if (!tbody) return [];

      var past = SHOWS_DATA.filter(function (s) { return s.status !== 'current' && !isUpcoming(s); });

      tbody.innerHTML = past.map(function (s) {
        return (
          '<tr>' +
            '<td><span class="past-show__name">' + esc(s.title)    + '</span></td>' +
            '<td>' + esc(s.venue)    + '</td>' +
            '<td>' + esc(s.location) + '</td>' +
            '<td><span class="badge">'          + esc(s.type)      + '</span></td>' +
            '<td class="past-show__year">'      + esc(s.dates)     + '</td>' +
          '</tr>'
        );
      }).join('');

      if (countEl) {
        countEl.textContent = past.length + ' shows';
      }

      return past;
    }

    /* For any past show that includes images, render a small gallery
       (and an optional "shop this show" link) below the table. */
    function renderPastShowGalleries(pastShows) {
      var container = document.getElementById('pastShowGalleries');
      if (!container) return;

      var withImages = pastShows.filter(function (s) { return s.images && s.images.length > 0; });

      container.innerHTML = withImages.map(function (s) {
        var tiles = s.images.map(function (src) {
          var img = src
            ? '<img src="' + esc(src) + '" alt="' + esc(s.title) + '" loading="lazy" />'
            : (
                '<div class="placeholder" style="background:#E8E0D0; flex-direction:column; gap:10px; color:#A89880;">' +
                  '<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 44 44" fill="none" aria-hidden="true"><rect x="3" y="3" width="38" height="38" rx="2" stroke="#A89880" stroke-width="2"/><rect x="8" y="8" width="28" height="28" rx="1" stroke="#A89880" stroke-width="1.5"/><path d="M8 30 L16 20 L22 26 L28 18 L36 30" stroke="#A89880" stroke-width="1.5" fill="none" stroke-linejoin="round"/><circle cx="28" cy="15" r="3" stroke="#A89880" stroke-width="1.5"/></svg>' +
                  '<span style="font-size:10px; letter-spacing:0.1em; text-transform:uppercase; font-family:sans-serif;">Show photo coming soon</span>' +
                '</div>'
              );
          return '<div class="artwork-card"><div class="artwork-card__image">' + img + '</div></div>';
        }).join('');

        var shopBtn = s.shopLink
          ? '<a href="' + '#shop' + '" class="btn btn--sm" style="margin-top:var(--sp-4);">Shop available pieces from this show</a>'
          : '';

        return (
          '<div class="reveal" style="margin-top:var(--sp-12);">' +
            '<h3 style="margin-bottom:var(--sp-1);">' + esc(s.title) + '</h3>' +
            '<p class="text-xs text-muted" style="margin-bottom:var(--sp-4);">' +
              esc(s.venue) + ', ' + esc(s.location) + ' &middot; ' + esc(s.dates) +
            '</p>' +
            '<div class="artwork-grid artwork-grid--3">' + tiles + '</div>' +
            shopBtn +
          '</div>'
        );
      }).join('');
    }

    document.addEventListener('DOMContentLoaded', async function () {
      try {
        var res = await fetch('data/shows.json');
        var data = await res.json();
        SHOWS_DATA = data.shows || [];
      } catch (err) {
        SHOWS_DATA = [];
      }

      renderUpcomingShows();
      var past = renderPastShows();
      renderPastShowGalleries(past);
    });

  })();
  