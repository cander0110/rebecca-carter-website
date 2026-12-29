  (function () {
    'use strict';

    /* Populated by fetch() below from data/printClubEpisodes.json
       before renderInterviews() runs. To add a new episode, edit that
       file, not this one. */
    var INTERVIEWS = [];

    /* Avatar colors — cycle by index */
    var AVATAR_COLORS = [
      'var(--sage)',
      'var(--terra-light)',
      'var(--gold)',
    ];

    /* Safe HTML encoding */
    function esc(s) {
      return String(s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    /* Safe href — only allow http/https URLs */
    function safeHref(url) {
      if (!url) return '#';
      return /^https?:\/\//i.test(url) ? url : '#';
    }

    /* Render all interview cards */
    function renderInterviews() {
      var list = document.getElementById('interviewList');
      if (!list) return;

      list.innerHTML = INTERVIEWS.map(function (iv, i) {
        // The note sits above the first card marked "sample": true in the data file
        var note = iv.sample && !(i && INTERVIEWS[i - 1].sample)
          ? '<p class="sample-note">The cards below are samples, to be replaced with real interviews.</p>' : '';
        var color   = AVATAR_COLORS[i % AVATAR_COLORS.length];
        var avatar  = iv.image
          ? '<img class="avatar-circle" style="object-fit:cover;" src="' + esc(iv.image.replace(/^\/+/, '')) + '" alt="' + esc(iv.name) + '" />'
          : '<div class="avatar-circle" style="background-color:' + color + ';" aria-hidden="true">' + esc(iv.initials) + '</div>';
        return note + (
          '<article class="interview-card">' +
            '<div class="interview-card__header">' +
              avatar +
              '<div>' +
                '<p class="interview-card__name">'       + esc(iv.name)                         + '</p>' +
                '<p class="interview-card__medium-loc">' + esc(iv.medium) + ' &middot; ' + esc(iv.location) + '</p>' +
              '</div>' +
            '</div>' +
            '<blockquote class="interview-card__quote">' +
              '&ldquo;' + esc(iv.quote) + '&rdquo;' +
            '</blockquote>' +
            '<div class="interview-card__footer">' +
              '<span class="interview-card__date">' + esc(iv.date) + '</span>' +
              '<a href="' + esc(safeHref(iv.instagramUrl)) + '" ' +
                'target="_blank" rel="noopener noreferrer" ' +
                'class="interview-card__watch" ' +
                '>' +
                'Watch on Instagram<span class="sr-only">: ' + esc(iv.name) + '</span> &rarr;' +
              '</a>' +
            '</div>' +
          '</article>'
        );
      }).join('');
    }

    /* Wire the "Join the Club" button to the Print Club membership
       Stripe Payment Link (PAYMENT_LINKS.printClubMembership, from
       data/paymentLinks.js), falling back to a contact email when
       no link exists yet. */
    function initJoinClubButton() {
      var btn = document.getElementById('joinClubBtn');
      if (!btn) return;

      var link = (typeof PAYMENT_LINKS !== 'undefined') ? PAYMENT_LINKS.printClubMembership : null;

      if (link) {
        btn.href = link;
        btn.target = '_blank';
        btn.rel = 'noopener noreferrer';
      } else {
        btn.href = 'mailto:visualartrc@gmail.com?subject=' + encodeURIComponent('Print Club membership');
        btn.removeAttribute('target');
        btn.removeAttribute('rel');
      }
    }

    document.addEventListener('DOMContentLoaded', async function () {
      try {
        var res  = await fetch('data/printClubEpisodes.json');
        var json = await res.json();
        INTERVIEWS = json.episodes || [];
      } catch (err) {
        INTERVIEWS = [];
      }

      renderInterviews();
      initJoinClubButton();
    });

  })();
  