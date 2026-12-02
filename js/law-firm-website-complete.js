// ── UTILITY ──────────────────────────────────────
      // ── DISCLAIMER ───────────────────────────────────
      var DISCLAIMER_STORAGE_KEY = 'lcgg_disclaimer_accepted_v1';

      function acceptSite() {
        try {
          localStorage.setItem(DISCLAIMER_STORAGE_KEY, 'yes');
        } catch (error) {
          // Keep the current visit usable if browser storage is unavailable.
        }
        document.getElementById('disclaimer-overlay').classList.add('hidden');
        document.body.style.overflow = '';
      }
      function showPolicy(t) {
        document.getElementById(t + '-panel').classList.add('active');
      }
      function closePolicy(t) {
        document.getElementById(t + '-panel').classList.remove('active');
      }

      // ── DROPDOWN ─────────────────────────────────────
      function toggleDropdown(event, menuId) {
        event.preventDefault();
        event.stopPropagation();

        var menu = document.getElementById(menuId || 'practice-menu');
        var shouldOpen = !menu.classList.contains('open');
        closeDropdown();

        if (shouldOpen) {
          menu.classList.add('open');
          event.currentTarget.setAttribute('aria-expanded', 'true');
        }
      }
      function closeDropdown() {
        document.querySelectorAll('.nav-dropdown-menu.open').forEach(function (menu) {
          menu.classList.remove('open');
          var trigger = document.querySelector('[aria-controls="' + menu.id + '"]');
          if (trigger) trigger.setAttribute('aria-expanded', 'false');
        });
      }
      document.addEventListener('click', function () {
        closeDropdown();
      });

      // ── PAGE NAVIGATION ──────────────────────────────
      var ALL_PAGES = [
        'home',
        'litigation',
        'tax',
        'ip',
        'team',
        'insights',
        'join',
        'contact',
        'article-revision',
        'article-gaar',
        'article-patents',
        'article-commercial-courts',
        'article-pillar2',
        'article-ai-copyright',
      ];

      function showPage(name) {
        ALL_PAGES.forEach(function (p) {
          var el = document.getElementById('page-' + p);
          if (el) el.classList.remove('active');
        });
        var t = document.getElementById('page-' + name);
        if (t) {
          t.classList.add('active');
          window.scrollTo(0, 0);
        }
        ['nav-team', 'nav-insights', 'nav-join', 'nav-contact'].forEach(
          function (id) {
            var el = document.getElementById(id);
            if (el) el.classList.remove('active');
          },
        );
        var m = {
          team: 'nav-team',
          insights: 'nav-insights',
          join: 'nav-join',
          contact: 'nav-contact',
        };
        if (m[name]) {
          var el = document.getElementById(m[name]);
          if (el) el.classList.add('active');
        }
        closeDropdown();
        if (name === 'insights') renderInsights();
      }

      // ── PUBLISHED INSIGHTS ──────────────────────────
      function renderInsights() {
        loadPublicationGrid('built_in', 'cms-featured-grid', '', true);
        loadPublicationGrid(
          'recent_upload',
          'dynamic-insights-grid',
          'No recent uploads yet.',
        );
      }

      async function loadPublicationGrid(type, containerId, emptyMessage, hideWhenEmpty) {
        var container = document.getElementById(containerId);
        if (!container) return;

        container.hidden = false;
        container.classList.add('insights-empty');
        container.textContent = 'Loading publications…';

        try {
          var response = await fetch(
            'cms/api.php/articles?type=' + encodeURIComponent(type) + '&limit=50',
          );
          if (!response.ok) throw new Error('Could not load publications');

          var result = await response.json();
          var articles = Array.isArray(result.articles) ? result.articles : [];
          if (!articles.length) {
            if (hideWhenEmpty) {
              container.hidden = true;
            } else {
              container.textContent = emptyMessage;
            }
            return;
          }

          container.classList.remove('insights-empty');
          var cards = articles.map(function (article) {
            var card = document.createElement('a');
            card.className = 'insight-card';
            card.href = 'cms/download.php?id=' + encodeURIComponent(article.id);
            card.target = '_blank';
            card.rel = 'noopener';

            var meta = document.createElement('div');
            meta.className = 'insight-meta';
            var category = document.createElement('div');
            category.className = 'tag';
            category.textContent = article.category || 'Insight';
            var title = document.createElement('h4');
            title.textContent = article.title || 'Untitled publication';
            meta.append(category, title);

            var summary = document.createElement('p');
            summary.textContent = article.summary || '';
            var footer = document.createElement('div');
            footer.className = 'insight-footer';
            var date = document.createElement('span');
            date.className = 'date';
            date.textContent = article.pub_date || '';
            var readMore = document.createElement('span');
            readMore.className = 'read-more';
            readMore.textContent = 'Read publication →';
            footer.append(date, readMore);
            card.append(meta, summary, footer);
            return card;
          });
          container.replaceChildren.apply(container, cards);
        } catch (error) {
          if (hideWhenEmpty) {
            container.hidden = true;
          } else {
            container.textContent = 'Recent uploads are temporarily unavailable.';
          }
        }
      }
      // Route old admin shortcuts to the secured CMS login page.
      function showAdminLogin() {
        window.location.href = 'cms/index.html';
      }
      function checkHash() {
        if (window.location.hash === '#admin') {
          history.replaceState(null, '', window.location.pathname + window.location.search);
          showAdminLogin();
        }
      }
      window.addEventListener('hashchange', checkHash);

      // FORM SUBMISSIONS — mailto: gaurav@advgaurav.com
      // ══════════════════════════════════════════════
      var FORM_TO = 'gaurav@advgaurav.com';
      function gv(id) {
        var el = document.getElementById(id);
        return el ? (el.value || '').trim() : '';
      }
      function showStatus(id, msg, ok) {
        var el = document.getElementById(id);
        if (!el) return;
        el.style.color = ok ? 'var(--gold)' : '#e74c3c';
        el.textContent = msg;
      }
      function openMailto(subj, body) {
        window.location.href =
          'mailto:' +
          FORM_TO +
          '?subject=' +
          encodeURIComponent(subj) +
          '&body=' +
          encodeURIComponent(body);
      }

      // Subscribe
      function submitSubscribe() {
        var name = gv('sub-name'),
          email = gv('sub-email'),
          area = gv('sub-area');
        if (!name || !email) {
          showStatus('sub-status', 'Please enter your name and email.', false);
          return;
        }
        openMailto(
          'Legal Updates Subscription — ' + name,
          'New Subscription Request\n========================\nName             : ' +
            name +
            '\nEmail            : ' +
            email +
            '\nArea of Interest : ' +
            area,
        );
        showStatus('sub-status', 'Opening your email client…', true);
      }

      // Join / Application
      function submitApplication() {
        var fname = gv('join-fname'),
          lname = gv('join-lname'),
          email = gv('join-email'),
          phone = gv('join-phone'),
          pos = gv('join-position'),
          exp = gv('join-exp'),
          school = gv('join-lawschool'),
          bar = gv('join-bar'),
          stmt = gv('join-statement');
        if (!fname || !lname || !email || !pos || pos === 'Select a position') {
          showStatus(
            'join-status',
            'Please fill your name, email and select a position.',
            false,
          );
          return;
        }
        openMailto(
          'Chamber Application — ' + fname + ' ' + lname + ' — ' + pos,
          'Application to Join the Chamber\n================================\nName          : ' +
            fname +
            ' ' +
            lname +
            '\nEmail         : ' +
            email +
            '\nPhone         : ' +
            phone +
            '\nPosition      : ' +
            pos +
            '\nExperience    : ' +
            exp +
            '\nLaw School    : ' +
            school +
            '\nBar Enrolment : ' +
            bar +
            '\n\nStatement of Interest:\n' +
            stmt,
        );
        showStatus('join-status', 'Opening your email client…', true);
      }

      // Contact
      function submitContact() {
        var name = gv('con-name'),
          email = gv('con-email'),
          phone = gv('con-phone'),
          subj = gv('con-subject'),
          msg = gv('con-message');
        if (!name || !msg) {
          showStatus(
            'con-status',
            'Please enter your name and message.',
            false,
          );
          return;
        }
        openMailto(
          'Website Enquiry — ' + subj + ' — ' + name,
          'New Contact Form Message\n========================\nName    : ' +
            name +
            '\nEmail   : ' +
            email +
            '\nPhone   : ' +
            phone +
            '\nSubject : ' +
            subj +
            '\n\nMessage:\n' +
            msg,
        );
        showStatus('con-status', 'Opening your email client…', true);
      }

      // ── INIT ────────────────────────────────────
      renderInsights();
      checkHash();
      var disclaimerAccepted = false;
      try {
        disclaimerAccepted =
          localStorage.getItem(DISCLAIMER_STORAGE_KEY) === 'yes';
      } catch (error) {
        // Show the notice when browser storage is unavailable.
      }

      if (disclaimerAccepted) {
        document.getElementById('disclaimer-overlay').classList.add('hidden');
      } else {
        document.body.style.overflow = 'hidden';
      }


// Bind the original inline handlers from data attributes.
var extractedInlineHandlers = {
  click: {
    1: function (event) {
      showPolicy('cookie')
    },
    2: function (event) {
      showPolicy('terms')
    },
    3: function (event) {
      showPolicy('privacy')
    },
    4: function (event) {
      showPolicy('cookie')
    },
    5: function (event) {
      acceptSite()
    },
    6: function (event) {
      window.location.href = 'https://www.google.com'
    },
    7: function (event) {
      closePolicy('terms')
    },
    8: function (event) {
      closePolicy('privacy')
    },
    9: function (event) {
      closePolicy('cookie')
    },
    10: function (event) {
      showPage('home')
    },
    11: function (event) {
      toggleDropdown(event)
    },
    12: function (event) {
      showPage('litigation');
                closeDropdown();
    },
    13: function (event) {
      showPage('tax');
                closeDropdown();
    },
    14: function (event) {
      showPage('ip');
                closeDropdown();
    },
    15: function (event) {
      showPage('team')
    },
    16: function (event) {
      showPage('insights')
    },
    17: function (event) {
      showPage('join')
    },
    18: function (event) {
      showPage('contact')
    },
    19: function (event) {
      showPage('litigation')
    },
    20: function (event) {
      showPage('tax')
    },
    21: function (event) {
      showPage('ip')
    },
    22: function (event) {
      showPage('team')
    },
    23: function (event) {
      showPolicy('terms')
    },
    24: function (event) {
      showPolicy('privacy')
    },
    25: function (event) {
      showPolicy('cookie')
    },
    26: function (event) {
      showAdminLogin()
    },
    27: function (event) {
      showPage('home')
    },
    28: function (event) {
      showPage('insights')
    },
    29: function (event) {
      showPolicy('terms')
    },
    30: function (event) {
      showAdminLogin()
    },
    31: function (event) {
      showPage('home')
    },
    32: function (event) {
      showPage('insights')
    },
    33: function (event) {
      showPolicy('terms')
    },
    34: function (event) {
      showAdminLogin()
    },
    35: function (event) {
      showPage('home')
    },
    36: function (event) {
      showPage('insights')
    },
    37: function (event) {
      showPolicy('terms')
    },
    38: function (event) {
      showAdminLogin()
    },
    39: function (event) {
      showPage('home')
    },
    40: function (event) {
      showPage('join')
    },
    41: function (event) {
      showPolicy('terms')
    },
    42: function (event) {
      showAdminLogin()
    },
    43: function (event) {
      showPage('article-revision')
    },
    44: function (event) {
      showPage('article-gaar')
    },
    45: function (event) {
      showPage('article-patents')
    },
    46: function (event) {
      showPage('article-commercial-courts')
    },
    47: function (event) {
      showPage('article-pillar2')
    },
    48: function (event) {
      showPage('article-ai-copyright')
    },
    49: function (event) {
      submitSubscribe()
    },
    50: function (event) {
      showPage('home')
    },
    51: function (event) {
      showPolicy('terms')
    },
    52: function (event) {
      showPolicy('privacy')
    },
    53: function (event) {
      showAdminLogin()
    },
    54: function (event) {
      submitApplication()
    },
    55: function (event) {
      showPage('home')
    },
    56: function (event) {
      showPolicy('terms')
    },
    57: function (event) {
      showPolicy('privacy')
    },
    58: function (event) {
      showAdminLogin()
    },
    59: function (event) {
      submitContact()
    },
    60: function (event) {
      showPage('home')
    },
    61: function (event) {
      showPolicy('terms')
    },
    62: function (event) {
      showPolicy('privacy')
    },
    63: function (event) {
      showAdminLogin()
    },
    64: function (event) {
      showPage('insights')
    },
    65: function (event) {
      showPage('article-commercial-courts')
    },
    66: function (event) {
      showPage('article-gaar')
    },
    67: function (event) {
      showPage('article-ai-copyright')
    },
    68: function (event) {
      showPage('insights')
    },
    69: function (event) {
      showPage('insights')
    },
    70: function (event) {
      showPage('home')
    },
    71: function (event) {
      showPolicy('terms')
    },
    72: function (event) {
      showAdminLogin()
    },
    73: function (event) {
      showPage('insights')
    },
    74: function (event) {
      showPage('article-pillar2')
    },
    75: function (event) {
      showPage('article-revision')
    },
    76: function (event) {
      showPage('article-patents')
    },
    77: function (event) {
      showPage('insights')
    },
    78: function (event) {
      showPage('insights')
    },
    79: function (event) {
      showPage('home')
    },
    80: function (event) {
      showPolicy('terms')
    },
    81: function (event) {
      showAdminLogin()
    },
    82: function (event) {
      showPage('insights')
    },
    83: function (event) {
      showPage('article-ai-copyright')
    },
    84: function (event) {
      showPage('article-gaar')
    },
    85: function (event) {
      showPage('article-revision')
    },
    86: function (event) {
      showPage('insights')
    },
    87: function (event) {
      showPage('insights')
    },
    88: function (event) {
      showPage('home')
    },
    89: function (event) {
      showPolicy('terms')
    },
    90: function (event) {
      showAdminLogin()
    },
    91: function (event) {
      showPage('insights')
    },
    92: function (event) {
      showPage('article-revision')
    },
    93: function (event) {
      showPage('article-gaar')
    },
    94: function (event) {
      showPage('article-ai-copyright')
    },
    95: function (event) {
      showPage('insights')
    },
    96: function (event) {
      showPage('insights')
    },
    97: function (event) {
      showPage('home')
    },
    98: function (event) {
      showPolicy('terms')
    },
    99: function (event) {
      showAdminLogin()
    },
    100: function (event) {
      showPage('insights')
    },
    101: function (event) {
      showPage('article-gaar')
    },
    102: function (event) {
      showPage('article-commercial-courts')
    },
    103: function (event) {
      showPage('article-patents')
    },
    104: function (event) {
      showPage('insights')
    },
    105: function (event) {
      showPage('insights')
    },
    106: function (event) {
      showPage('home')
    },
    107: function (event) {
      showPolicy('terms')
    },
    108: function (event) {
      showAdminLogin()
    },
    109: function (event) {
      showPage('insights')
    },
    110: function (event) {
      showPage('article-patents')
    },
    111: function (event) {
      showPage('article-pillar2')
    },
    112: function (event) {
      showPage('article-commercial-courts')
    },
    113: function (event) {
      showPage('insights')
    },
    114: function (event) {
      showPage('insights')
    },
    115: function (event) {
      showPage('home')
    },
    116: function (event) {
      showPolicy('terms')
    },
    117: function (event) {
      showAdminLogin()
    },
    125: function (event) {
      toggleDropdown(event, 'account-menu')
    },
  },
};
document.querySelectorAll("[data-inline-click]").forEach(function (element) {
  var handler = extractedInlineHandlers.click[element.getAttribute("data-inline-click")];
  if (handler) element.onclick = function (event) { return handler.call(this, event); };
});
// Load the SEO structured data from the JSON asset and add it to the document.
fetch('json/structured-data.json')
  .then(function (response) {
    if (!response.ok) throw new Error('Could not load structured data.');
    return response.json();
  })
  .then(function (structuredData) {
    var schema = document.createElement('script');
    schema.type = 'application/ld+json';
    schema.textContent = JSON.stringify(structuredData);
    document.head.appendChild(schema);
  })
  .catch(function (error) {
    console.error('Structured data could not be loaded:', error);
  });
