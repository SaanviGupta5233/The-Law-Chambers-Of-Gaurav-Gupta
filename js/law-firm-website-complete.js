// ── UTILITY ──────────────────────────────────────
      function esc(s) {
        return String(s || '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
      }

      // ── DISCLAIMER ───────────────────────────────────
      function acceptSite() {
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
      function toggleDropdown(e) {
        e.stopPropagation();
        document.getElementById('practice-menu').classList.toggle('open');
      }
      function closeDropdown() {
        document.getElementById('practice-menu').classList.remove('open');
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

      // ── STORAGE ──────────────────────────────────────
      var SKEY = 'lcgg_articles_v1';
      function getArticles() {
        try {
          var r = localStorage.getItem(SKEY);
          return r ? JSON.parse(r) : [];
        } catch (e) {
          return [];
        }
      }
      function saveArticles(arr) {
        try {
          localStorage.setItem(SKEY, JSON.stringify(arr));
          return true;
        } catch (e) {
          if (e.name === 'QuotaExceededError')
            alert('Storage full. Export a backup and delete some articles.');
          return false;
        }
      }

      // ── RENDER DYNAMIC INSIGHTS ──────────────────────
      function renderInsights() {
        var c = document.getElementById('dynamic-insights-grid');
        if (!c) return;
        var arts = getArticles();
        if (!arts.length) {
          c.innerHTML =
            '<div style="grid-column:1/-1;padding:2rem;text-align:center;border:1px dashed rgba(184,154,90,0.2);color:var(--muted);font-size:0.82rem;">No uploaded articles yet.</div>';
          return;
        }
        arts.sort(function (a, b) {
          return new Date(b.uploadedAt) - new Date(a.uploadedAt);
        });
        c.innerHTML = arts
          .map(function (a) {
            return (
              '<div class="insight-card" onclick="openPdf(\'' +
              esc(a.id) +
              '\')">' +
              '<div class="insight-meta"><div class="tag">' +
              esc(a.category) +
              '</div><h4>' +
              esc(a.title) +
              '</h4></div>' +
              '<p>' +
              esc(a.summary) +
              '</p>' +
              '<div class="insight-footer"><span class="date">' +
              esc(a.date) +
              '</span><span class="read-more">Read PDF &rarr;</span></div>' +
              '</div>'
            );
          })
          .join('');
      }

      // ── PDF VIEWER ───────────────────────────────────
      var _blobUrl = null;
      function openPdf(id) {
        var arts = getArticles();
        var a = arts.find(function (x) {
          return x.id === id;
        });
        if (!a) return;
        if (_blobUrl) {
          URL.revokeObjectURL(_blobUrl);
          _blobUrl = null;
        }
        var bin = atob(a.pdfBase64),
          bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        _blobUrl = URL.createObjectURL(
          new Blob([bytes], { type: 'application/pdf' }),
        );
        document.getElementById('pdf-viewer-title').textContent = a.title;
        document.getElementById('pdf-viewer-frame').src = _blobUrl;
        document
          .getElementById('pdf-viewer-overlay')
          .classList.remove('hidden');
        document.body.style.overflow = 'hidden';
      }
      function closePdfViewer() {
        document.getElementById('pdf-viewer-overlay').classList.add('hidden');
        document.getElementById('pdf-viewer-frame').src = '';
        if (_blobUrl) {
          URL.revokeObjectURL(_blobUrl);
          _blobUrl = null;
        }
        document.body.style.overflow = '';
      }

      // ── ADMIN LOGIN ──────────────────────────────────
      var ADMIN_PW = 'lcgg@admin2026';
      var _authed = false;

      function showAdminLogin() {
        document
          .getElementById('admin-login-overlay')
          .classList.remove('hidden');
        document.getElementById('admin-pw-input').value = '';
        document.getElementById('admin-pw-error').style.display = 'none';
        document.body.style.overflow = 'hidden';
        setTimeout(function () {
          document.getElementById('admin-pw-input').focus();
        }, 80);
      }
      function closeAdminLogin() {
        document.getElementById('admin-login-overlay').classList.add('hidden');
        if (!_authed) document.body.style.overflow = '';
      }
      function submitAdminLogin() {
        if (document.getElementById('admin-pw-input').value === ADMIN_PW) {
          _authed = true;
          closeAdminLogin();
          openAdminPanel();
        } else {
          document.getElementById('admin-pw-error').style.display = 'block';
          document.getElementById('admin-pw-input').value = '';
          document.getElementById('admin-pw-input').focus();
        }
      }

      // ── ADMIN PANEL ──────────────────────────────────
      function openAdminPanel() {
        if (!_authed) {
          showAdminLogin();
          return;
        }
        document.getElementById('adm-title').value = '';
        document.getElementById('adm-date').value = '';
        document.getElementById('adm-summary').value = '';
        document.getElementById('adm-file').value = '';
        document.getElementById('adm-filename').textContent = '';
        document.getElementById('adm-upload-status').textContent = '';
        renderAdminList();
        document
          .getElementById('admin-panel-overlay')
          .classList.remove('hidden');
        document.body.style.overflow = 'hidden';
      }
      function closeAdminPanel() {
        document.getElementById('admin-panel-overlay').classList.add('hidden');
        document.body.style.overflow = '';
        renderInsights();
      }
      function adminFileChosen(inp) {
        document.getElementById('adm-filename').textContent =
          inp.files && inp.files[0] ? '&#128206; ' + inp.files[0].name : '';
      }
      function renderAdminList() {
        var list = document.getElementById('admin-article-list');
        var cnt = document.getElementById('adm-count');
        var arts = getArticles();
        arts.sort(function (a, b) {
          return new Date(b.uploadedAt) - new Date(a.uploadedAt);
        });
        if (cnt)
          cnt.textContent =
            arts.length + ' article' + (arts.length === 1 ? '' : 's');
        if (!arts.length) {
          list.innerHTML =
            '<div style="color:var(--muted);font-size:0.8rem;padding:1.5rem 0;text-align:center;">No articles uploaded yet.</div>';
          return;
        }
        list.innerHTML = arts
          .map(function (a) {
            var kb = a.pdfBase64
              ? Math.round((a.pdfBase64.length * 0.75) / 1024)
              : 0;
            return (
              '<div style="padding:0.9rem 0;border-bottom:1px solid rgba(184,154,90,0.1);">' +
              '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.8rem;">' +
              '<div style="flex:1;min-width:0;">' +
              '<div style="font-family:\'Cormorant Garamond\',serif;font-size:0.95rem;color:var(--cream);line-height:1.3;margin-bottom:0.25rem;">' +
              esc(a.title) +
              '</div>' +
              '<div style="font-size:0.65rem;color:var(--gold);letter-spacing:0.08em;">' +
              esc(a.category) +
              ' &nbsp;&middot;&nbsp; ' +
              esc(a.date) +
              ' &nbsp;&middot;&nbsp; <span style="color:var(--muted);">' +
              kb +
              ' KB</span></div>' +
              '</div>' +
              '<div style="display:flex;gap:0.4rem;flex-shrink:0;">' +
              '<button onclick="openPdf(\'' +
              esc(a.id) +
              '\')" style="background:transparent;border:1px solid var(--border);color:var(--gold);padding:0.3rem 0.7rem;font-size:0.62rem;letter-spacing:0.08em;cursor:pointer;font-family:\'Jost\',sans-serif;">VIEW</button>' +
              '<button onclick="deleteArticle(\'' +
              esc(a.id) +
              '\')" style="background:transparent;border:1px solid #c0392b;color:#c0392b;padding:0.3rem 0.7rem;font-size:0.62rem;letter-spacing:0.08em;cursor:pointer;font-family:\'Jost\',sans-serif;">DEL</button>' +
              '</div>' +
              '</div>' +
              '</div>'
            );
          })
          .join('');
      }
      function deleteArticle(id) {
        if (!confirm('Delete this article? This cannot be undone.')) return;
        saveArticles(
          getArticles().filter(function (a) {
            return a.id !== id;
          }),
        );
        renderAdminList();
      }
      function adminUpload() {
        var title = (document.getElementById('adm-title').value || '').trim();
        var cat = document.getElementById('adm-category').value;
        var date = (document.getElementById('adm-date').value || '').trim();
        var summ = (document.getElementById('adm-summary').value || '').trim();
        var fi = document.getElementById('adm-file');
        var st = document.getElementById('adm-upload-status');
        if (!title || !date || !summ || !fi.files || !fi.files.length) {
          st.style.color = '#e74c3c';
          st.textContent = 'Please fill all fields and select a PDF file.';
          return;
        }
        var f = fi.files[0];
        if (f.type !== 'application/pdf') {
          st.style.color = '#e74c3c';
          st.textContent = 'Only PDF files accepted.';
          return;
        }
        if (f.size > 10 * 1024 * 1024) {
          st.style.color = '#e74c3c';
          st.textContent = 'File too large — maximum 10 MB.';
          return;
        }
        st.style.color = 'var(--muted2)';
        st.textContent = 'Reading file\u2026';
        var r = new FileReader();
        r.onload = function (e) {
          var art = {
            id:
              'art_' +
              Date.now() +
              '_' +
              Math.random().toString(36).slice(2, 6),
            title: title,
            category: cat,
            date: date,
            summary: summ,
            pdfBase64: e.target.result.split(',')[1],
            uploadedAt: new Date().toISOString(),
          };
          var arts = getArticles();
          arts.push(art);
          if (saveArticles(arts)) {
            st.style.color = 'var(--gold)';
            st.textContent = '\u2713 Uploaded: "' + title + '"';
            document.getElementById('adm-title').value = '';
            document.getElementById('adm-date').value = '';
            document.getElementById('adm-summary').value = '';
            fi.value = '';
            document.getElementById('adm-filename').textContent = '';
            renderAdminList();
          }
        };
        r.onerror = function () {
          st.style.color = '#e74c3c';
          st.textContent = 'Error reading file.';
        };
        r.readAsDataURL(f);
      }

      // ── EXPORT / IMPORT ──────────────────────────────
      function exportData() {
        var arts = getArticles();
        if (!arts.length) {
          alert('No articles to export.');
          return;
        }
        var blob = new Blob(
          [
            JSON.stringify(
              { exported: new Date().toISOString(), articles: arts },
              null,
              2,
            ),
          ],
          { type: 'application/json' },
        );
        var url = URL.createObjectURL(blob),
          a = document.createElement('a');
        a.href = url;
        a.download =
          'lcgg-backup-' + new Date().toISOString().slice(0, 10) + '.json';
        a.click();
        URL.revokeObjectURL(url);
      }
      function importData(inp) {
        if (!inp.files || !inp.files[0]) return;
        var r = new FileReader();
        r.onload = function (e) {
          try {
            var d = JSON.parse(e.target.result);
            if (!d.articles || !Array.isArray(d.articles))
              throw new Error('bad');
            var ex = getArticles(),
              ids = ex.map(function (a) {
                return a.id;
              });
            var nw = d.articles.filter(function (a) {
              return !ids.includes(a.id);
            });
            if (saveArticles(ex.concat(nw))) {
              alert(
                'Imported ' +
                  nw.length +
                  ' new article(s). ' +
                  (d.articles.length - nw.length) +
                  ' duplicate(s) skipped.',
              );
              renderAdminList();
            }
          } catch (err) {
            alert('Invalid backup file.');
          }
        };
        r.readAsText(inp.files[0]);
        inp.value = '';
      }

      // ── SECRET HASH TRIGGER ──────────────────────────
      function checkHash() {
        if (window.location.hash === '#admin') {
          history.replaceState(null, null, ' ');
          showAdminLogin();
        }
      }
      window.addEventListener('hashchange', checkHash);

      // ══════════════════════════════════════════════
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
      document
        .getElementById('admin-pw-input')
        .addEventListener('keydown', function (e) {
          if (e.key === 'Enter') submitAdminLogin();
        });
      document
        .getElementById('close-admin-btn')
        .addEventListener('click', function () {
          closeAdminPanel();
        });
      renderInsights();
      checkHash();
      document.body.style.overflow = 'hidden'; // locked until disclaimer accepted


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
    118: function (event) {
      closePdfViewer()
    },
    119: function (event) {
      submitAdminLogin()
    },
    120: function (event) {
      closeAdminLogin()
    },
    121: function (event) {
      document.getElementById('adm-file').click()
    },
    122: function (event) {
      adminUpload()
    },
    123: function (event) {
      exportData()
    },
    124: function (event) {
      document.getElementById('import-file').click()
    },
  },
  change: {
    1: function (event) {
      adminFileChosen(this)
    },
    2: function (event) {
      importData(this)
    },
  },
};
document.querySelectorAll("[data-inline-click]").forEach(function (element) {
  var handler = extractedInlineHandlers.click[element.getAttribute("data-inline-click")];
  if (handler) element.onclick = function (event) { return handler.call(this, event); };
});
document.querySelectorAll("[data-inline-change]").forEach(function (element) {
  var handler = extractedInlineHandlers.change[element.getAttribute("data-inline-change")];
  if (handler) element.onchange = function (event) { return handler.call(this, event); };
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