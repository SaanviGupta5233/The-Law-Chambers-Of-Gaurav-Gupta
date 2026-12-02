// ══════════════════════════════════════════════════
//  DISCLAIMER & POLICY
// ══════════════════════════════════════════════════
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

// ══════════════════════════════════════════════════
//  DROPDOWN
// ══════════════════════════════════════════════════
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

// ══════════════════════════════════════════════════
//  PAGE NAVIGATION
// ══════════════════════════════════════════════════
var allPages = [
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
  allPages.forEach(function (p) {
    var el = document.getElementById('page-' + p);
    if (el) el.classList.remove('active');
  });
  var target = document.getElementById('page-' + name);
  if (target) {
    target.classList.add('active');
    window.scrollTo(0, 0);
  }
  ['nav-team', 'nav-insights', 'nav-join', 'nav-contact'].forEach(
    function (id) {
      var el = document.getElementById(id);
      if (el) el.classList.remove('active');
    },
  );
  var navMap = {
    team: 'nav-team',
    insights: 'nav-insights',
    join: 'nav-join',
    contact: 'nav-contact',
  };
  if (navMap[name]) {
    var el = document.getElementById(navMap[name]);
    if (el) el.classList.add('active');
  }
  closeDropdown();
  if (name === 'insights') renderInsights();
}

// ══════════════════════════════════════════════════
//  CMS INTEGRATION — LIVE INSIGHTS
// ══════════════════════════════════════════════════
// Path to CMS folder — keep as 'cms' if using standard Bluehost layout
// For local XAMPP: also keep as 'cms'
var CMS_BASE = 'cms';

function escHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderInsights() {
  var container = document.getElementById('dynamic-insights-grid');
  if (!container) return;
  if (!container.dataset.cmsClickBound) {
    container.addEventListener('click', function (e) {
      var card = e.target.closest('.insight-card');
      if (!card || !container.contains(card)) return;
      openCmsArticle(
        card.dataset.articleId,
        card.dataset.fileName,
        card.dataset.articleTitle,
      );
    });
    container.dataset.cmsClickBound = 'true';
  }
  container.innerHTML =
    '<p style="color:var(--muted);font-size:0.82rem;' +
    'grid-column:1/-1;padding:1rem 0;">Loading publications from CMS…</p>';
  fetch(CMS_BASE + '/api.php/articles?limit=50')
    .then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .then(function (data) {
      var articles = data.articles || [];
      if (articles.length === 0) {
        container.innerHTML =
          '<div style="grid-column:1/-1;padding:2rem;text-align:center;' +
          'border:1px dashed rgba(184,154,90,0.2);color:var(--muted);font-size:0.82rem;">' +
          'No publications uploaded yet — check back soon.</div>';
        return;
      }
      container.innerHTML = articles
        .map(function (art) {
          var title = art.title || '';
          return (
            '<div class="insight-card" data-article-id="' +
            escHtml(art.id) +
            '" data-file-name="' +
            escHtml(art.file_name || '') +
            '" data-article-title="' +
            escHtml(title) +
            '">' +
            '<div class="insight-meta">' +
            '<div class="tag">' +
            escHtml(art.category) +
            '</div>' +
            '<h4>' +
            escHtml(title) +
            '</h4>' +
            '</div>' +
            '<p>' +
            escHtml(art.summary) +
            '</p>' +
            '<div class="insight-footer">' +
            '<span class="date">' +
            escHtml(art.pub_date) +
            '</span>' +
            '<span class="read-more">' +
            (art.file_name ? 'Download PDF →' : 'Read More →') +
            '</span>' +
            '</div>' +
            '</div>'
          );
        })
        .join('');
    })
    .catch(function (err) {
      container.innerHTML =
        '<div style="grid-column:1/-1;padding:2rem;text-align:center;' +
        'border:1px dashed rgba(184,154,90,0.2);color:var(--muted);font-size:0.82rem;">' +
        'Publications unavailable — please refresh or try again shortly.</div>';
    });
}

// ══════════════════════════════════════════════════
//  PDF VIEWER
// ══════════════════════════════════════════════════
// Open a CMS article PDF in the viewer
function openCmsArticle(id, fileName, title) {
  if (!fileName) return;
  var url = CMS_BASE + '/download.php?id=' + encodeURIComponent(id);
  document.getElementById('pdf-viewer-title').textContent = title || 'Article';
  document.getElementById('pdf-viewer-frame').src = url;
  document.getElementById('pdf-viewer-overlay').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

// Legacy stub — static articles don't use PDF viewer
function openPdfViewer(artId) {}

function closePdfViewer() {
  document.getElementById('pdf-viewer-overlay').classList.add('hidden');
  document.getElementById('pdf-viewer-frame').src = '';
  document.body.style.overflow = '';
}

// ══════════════════════════════════════════════════
//  ADMIN — REDIRECTS TO CMS PORTAL
// ══════════════════════════════════════════════════
function showAdminLogin() {
  window.open(CMS_BASE + '/index.html', '_blank');
}
function closeAdminLogin() {}
function submitAdminLogin() {
  window.open(CMS_BASE + '/index.html', '_blank');
}
function openAdminPanel() {
  window.open(CMS_BASE + '/index.html', '_blank');
}
function closeAdminPanel() {}
function adminFileChosen() {}

// Article management handled fully by CMS portal (cms/index.html)
function renderAdminList() {}
function previewAdminPdf() {}
function deleteArticle() {}
function adminUpload() {
  window.open(CMS_BASE + '/index.html', '_blank');
}
function exportData() {
  window.open(CMS_BASE + '/index.html', '_blank');
}
function importData() {
  window.open(CMS_BASE + '/index.html', '_blank');
}

// ══════════════════════════════════════════════════
//  SECRET ADMIN TRIGGER — URL hash #admin
// ══════════════════════════════════════════════════
function checkHashForAdmin() {
  if (window.location.hash === '#admin') {
    window.location.hash = '';
    showAdminLogin();
  }
}
window.addEventListener('hashchange', checkHashForAdmin);

// ══════════════════════════════════════════════════
//  INIT
// ══════════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', function () {
  renderInsights();
  checkHashForAdmin();
});

document.body.style.overflow = 'hidden';
