  (async function () {
    'use strict';

    /* Hero tagline, subtitle, about blurb + artist statement: same data/siteText.json file the
       footer (js/main.js) reads its availability sentence from. */
    try {
      var textRes  = await fetch('data/siteText.json');
      var siteText = await textRes.json();

      var heroTagline = document.getElementById('heroTagline');
      if (heroTagline && siteText.heroTagline) heroTagline.textContent = siteText.heroTagline;

      var heroSubtitle = document.getElementById('heroSubtitle');
      if (heroSubtitle && siteText.heroSubtitle) heroSubtitle.textContent = siteText.heroSubtitle;

      var aboutBlurb = document.getElementById('aboutBlurb');
      if (aboutBlurb && siteText.aboutBlurb) aboutBlurb.textContent = siteText.aboutBlurb;

      var aboutTheWork = document.getElementById('aboutTheWork');
      if (aboutTheWork && siteText.aboutTheWork) aboutTheWork.textContent = siteText.aboutTheWork;
    } catch (err) {
      /* Keep the hardcoded fallback text already in the markup */
    }

    /* Same data/shows.json file that pages/shows.html renders from,
       this just checks whether any upcoming show exists. */
    var showsData = [];
    try {
      var res  = await fetch('data/shows.json');
      var json = await res.json();
      showsData = json.shows || [];
    } catch (err) {
      showsData = [];
    }

    var upcomingShows = showsData.filter(function (s) { return isUpcoming(s); });

    var content        = document.getElementById('upcomingShowContent');
    var fallback       = document.getElementById('noUpcomingShowsFallback');
    var dateBlock      = document.querySelector('#upcomingShowSection .show-callout__date-block');

    if (upcomingShows.length === 0 && content && fallback) {
      content.style.display  = 'none';
      fallback.style.display = 'block';
      if (dateBlock) dateBlock.style.display = 'none';
    }
  })();
  