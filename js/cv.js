  (async function () {
    'use strict';
    /* Bio: same aboutBlurb field the home page About section uses. */
    try {
      var res = await fetch('data/siteText.json');
      var siteText = await res.json();
      var cvBio = document.getElementById('cvBio');
      if (cvBio && siteText.aboutBlurb) cvBio.textContent = siteText.aboutBlurb;
    } catch (err) {
      /* Keep the hardcoded fallback text already in the markup */
    }
  })();
  
  (function () {
    'use strict';

    /* ============================================================
       CV DATA
       ============================================================
       Update any section by editing the array below.
       All HTML is generated automatically — no need to touch the
       page structure above.

       Field reference:
         Standard entry:    { year, title, institution, location }
         Press entry:       { year, title, publication, url }
                             — set url: '' if no link
         Collection entry:  { institution, location }
       ============================================================ */

    var CV_DATA = {

      education: [
        {
          year:        '2021',
          title:       'Bachelor of Arts, Fine Art (GPA 3.9)',
          institution: 'York College of Pennsylvania',
          location:    'York, PA',
          note:        'Minors: Art History · Photography · Visual Communication · Speech Communication',
        },
      ],

      solo: [
        { year: '2025', title: 'The Imperfect Frame – Unfocused', institution: 'The Grotto', location: 'York, PA' },
        {
          year:        '2022',
          title:       'Neurodiversity Part Two',
          institution: 'American Ice Co. Cafe',
          location:    'Westminster, MD',
        },
        {
          year:        '2021',
          title:       'Neurodiversity',
          institution: 'The Grotto',
          location:    'York, PA',
        },
      ],

      group: [
        { year: '2026', title: 'Small Wonders', institution: 'Hancock Solar Gallery', location: 'Baltimore, MD' },
        { year: '2024', title: 'A Year in the Making', institution: 'The Art Lab at Creative York', location: 'York, PA' },
        { year: '2022', title: '100 Under 100',                           institution: 'Creative York',                                              location: 'York, PA' },
        { year: '2022', title: 'Plein Air at the BallPark',               institution: 'PeoplesBank Park',                                           location: 'York, PA' },
        { year: '2021', title: 'Collaboration: Fine Art Senior Exhibition',institution: 'York College Galleries',                                     location: 'York, PA' },
        { year: '2021', title: '100 Under 100 (Virtual)',                  institution: 'Creative York',                                              location: 'York, PA' },
        { year: '2020', title: 'Art with a Heart (Virtual)',               institution: 'Creative York',                                              location: 'York, PA' },
        { year: '2020', title: 'Emerging Visions',                         institution: 'Creative York',                                              location: 'York, PA', note: 'Juror: Jess McPherson' },
        { year: '2019', title: 'Floor to Ceiling',                         institution: 'Coni Wolf Gallery, Marketview Arts, York College of Pennsylvania', location: 'York, PA' },
        { year: '2019', title: 'Rapidity Exhibition',                      institution: 'Coni Wolf Gallery, Marketview Arts, York College of Pennsylvania', location: 'York, PA' },
      ],

      awards: [
        { year: '2022',      title: 'Photographer, Exposure: Vans Off the Wall Sponsored Event', institution: 'Carrer de Joan d\'Austria 68',                                    location: 'Barcelona, Spain' },
        { year: '2022',      title: 'Best in Show, Plein Air at the BallPark',                   institution: 'PeoplesBank Park',                                                 location: 'York, PA'         },
        { year: '2021',      title: 'Alpha Chi National Honor Society',                          institution: '',                                                                 location: ''                 },
        { year: '2020',      title: 'Downtown York PA Beautification Project: Pole Banner Design', institution: 'WeCo District',                                                location: 'York, PA'         },
        { year: '2020',      title: 'Cover, The York Review',                                    institution: '',                                                                 location: ''                 },
        { year: '2020',      title: 'Best in Show, Emerging Visions',                            institution: 'Creative York',                                                    location: 'York, PA',        note: 'Juror: Jess McPherson' },
        { year: '2018',      title: 'All-Maryland Academic Team Scholarship',                    institution: 'Phi Theta Kappa',                                                  location: ''                 },
        { year: '2018',      title: 'Coca-Cola Gold Scholar',                                    institution: 'Phi Theta Kappa',                                                  location: ''                 },
        { year: '2017–2021', title: 'Dean\'s List',                                              institution: 'Carroll Community College and York College of Pennsylvania',       location: ''                 },
      ],

      press: [
        { year: '2020', title: 'Banner Beautification Project', publication: 'York Daily Record', url: '' },
        { year: '2020', title: 'The York Review',               publication: '',                  url: '' },
        { year: '2019', title: 'The York Review',               publication: '',                  url: '' },
      ],

      experience: [
        { year: '2022',        title: 'Residency, Media Team',                                 institution: 'Youth with a Mission',                                          location: 'Barcelona, Spain' },
        { year: '2022',        title: 'Event Photographer, Exposure: Vans Off the Wall Europe', institution: '',                                                             location: 'Barcelona, Spain' },
        { year: '2021',        title: 'Gallery Assistant to Gallery Director',                 institution: 'Marketview Arts, York College of Pennsylvania',                  location: 'York, PA'         },
        { year: '2021–present',title: 'Wedding Photography',                                  institution: '',                                                               location: 'MD'               },
        { year: '2021–present',title: 'Product Photography',                                  institution: '',                                                               location: 'Spain, MD, PA'    },
        { year: '2020–present',title: 'Gallery Docent',                                       institution: 'District Arts',                                                  location: 'Frederick, MD'    },
        { year: '2021–2022',   title: 'Freelance Photography',                                institution: 'Black Reel Media',                                               location: 'Frederick, MD'    },
        { year: '2018–present',title: 'Freelance Styled Photography',                         institution: '',                                                               location: 'MD, PA'           },
        { year: '2015–2016',   title: 'Marketing Intern',                                     institution: 'ACell Inc',                                                      location: 'Columbia, MD'     },
      ],

    };

    /* ---- Utility: safely encode for innerHTML ---- */
    function esc(s) {
      return String(s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    /* Safe href — only allow http/https/relative URLs */
    function safeHref(url) {
      if (!url) return '';
      if (/^https?:\/\//i.test(url) || url.startsWith('/')) return url;
      return '';
    }

    /* ---- Render functions ---- */

    function renderStandardEntry(e) {
      var secondary = [e.institution, e.location].filter(Boolean).join(', ');
      return (
        '<div class="cv-entry">' +
          '<span class="cv-year">' + esc(e.year || '') + '</span>' +
          '<div class="cv-detail">' +
            '<strong>' + esc(e.title || e.institution) + '</strong>' +
            (secondary ? '<span>' + esc(secondary) + '</span>' : '') +
            (e.note ? '<span style="font-style:italic;color:var(--ink-light);">' + esc(e.note) + '</span>' : '') +
          '</div>' +
        '</div>'
      );
    }

    function renderPressEntry(e) {
      var href = safeHref(e.url);
      var titleHtml = href
        ? '<strong><a href="' + esc(href) + '" target="_blank" rel="noopener">' +
            esc(e.title) + '</a></strong>'
        : '<strong>' + esc(e.title) + '</strong>';

      return (
        '<div class="cv-entry">' +
          '<span class="cv-year">' + esc(e.year) + '</span>' +
          '<div class="cv-detail">' +
            titleHtml +
            (e.publication ? '<span>' + esc(e.publication) + '</span>' : '') +
          '</div>' +
        '</div>'
      );
    }

    function renderCollectionEntry(e) {
      return (
        '<div class="cv-entry">' +
          '<span class="cv-year"></span>' +
          '<div class="cv-detail">' +
            '<strong>' + esc(e.institution) + '</strong>' +
            (e.location ? '<span>' + esc(e.location) + '</span>' : '') +
          '</div>' +
        '</div>'
      );
    }

    /* ---- Render all CV sections ---- */

    function renderCV() {
      var sections = [
        { id: 'entries-education',   data: CV_DATA.education,   fn: renderStandardEntry    },
        { id: 'entries-solo',        data: CV_DATA.solo,         fn: renderStandardEntry    },
        { id: 'entries-group',       data: CV_DATA.group,        fn: renderStandardEntry    },
        { id: 'entries-awards',      data: CV_DATA.awards,       fn: renderStandardEntry    },
        { id: 'entries-press',       data: CV_DATA.press,        fn: renderPressEntry       },
        { id: 'entries-collections', data: CV_DATA.experience,    fn: renderStandardEntry    },
      ];

      sections.forEach(function (s) {
        var el = document.getElementById(s.id);
        if (el) el.innerHTML = s.data.map(s.fn).join('');
      });
    }

    document.addEventListener('DOMContentLoaded', renderCV);

  })();
  