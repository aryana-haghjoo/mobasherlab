/* Publications page: renders data/publications.json with search + filters.
   The JSON is refreshed weekly from NASA ADS by .github/workflows/update-publications.yml. */
(function () {
  'use strict';

  /* First authors that count as "group-led": current members and alumni.
     Matched against ADS "Surname, Given" on surname + first initial.
     Add new members here. */
  var GROUP_AUTHORS = [
    'Mobasher, B', 'Rezaee, S', 'Taamoli, S', 'Shamyati, S', 'Hadi, A',
    'Haghjoo, A', 'Sanford, K', 'Hatamnia, H', 'Henson, L', 'Reyes, A',
    'Shahidi, A', 'Nayyeri, H', 'Hemmati, S', 'Chartab, N', 'Sattari, Z',
    'DeGroot, L', 'de Groot, L', 'Jafariyazani, M', 'Pagul, A', 'Hannon, S',
    'Sanjaripour, S', 'Darvish, B', 'Masters, D', 'Simet, M', 'Izard, A',
    'McPartland, C', 'Pelliccia, D', 'de la Vega, A', 'Hathi, N', 'Du, X'
  ];
  var groupSet = GROUP_AUTHORS.map(function (s) { return s.toLowerCase(); });
  function isGroupLed(first) {
    if (!first) return false;
    var parts = first.split(',');
    if (parts.length < 2) return false;
    var key = (parts[0].trim() + ', ' + parts[1].trim().charAt(0)).toLowerCase();
    return groupSet.indexOf(key) !== -1;
  }

  var JOURNAL_ABBR = {
    'The Astrophysical Journal': 'ApJ',
    'The Astrophysical Journal Supplement Series': 'ApJS',
    'The Astrophysical Journal Letters': 'ApJL',
    'Monthly Notices of the Royal Astronomical Society': 'MNRAS',
    'Astronomy and Astrophysics': 'A&A',
    'The Astronomical Journal': 'AJ',
    'Nature Astronomy': 'Nature Astronomy',
    'Publications of the Astronomical Society of the Pacific': 'PASP',
    'Publications of the Astronomical Society of Japan': 'PASJ'
  };

  var root = document.getElementById('pubRoot');
  var input = document.getElementById('pubSearch');
  var countEl = document.getElementById('pubCount');
  var updatedEl = document.getElementById('pubUpdated');
  var filterBtns = document.querySelectorAll('[data-filter]');
  if (!root) return;

  var papers = [];
  var filter = 'all';

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function hl(text, terms) {
    var out = esc(text);
    terms.forEach(function (t) {
      if (t.length < 2) return;
      var re = new RegExp('(' + esc(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
      out = out.replace(re, '<mark>$1</mark>');
    });
    return out;
  }

  function render() {
    var q = (input.value || '').trim().toLowerCase();
    var terms = q ? q.split(/\s+/) : [];
    var list = papers.filter(function (p) {
      if (filter === 'group' && !p._group) return false;
      if (!terms.length) return true;
      return terms.every(function (t) { return p._hay.indexOf(t) !== -1; });
    });

    countEl.textContent = list.length + (list.length === 1 ? ' paper' : ' papers');

    if (!list.length) {
      root.innerHTML = '<p class="pub-empty">No papers match that search.</p>';
      return;
    }

    var byYear = {};
    list.forEach(function (p) {
      var y = /^\d{4}$/.test(p.year) ? p.year : 'Other';
      (byYear[y] = byYear[y] || []).push(p);
    });
    var years = Object.keys(byYear).sort(function (a, b) {
      if (a === 'Other') return 1;
      if (b === 'Other') return -1;
      return b - a;
    });

    var openAll = terms.length > 0 || filter === 'group';
    root.innerHTML = years.map(function (y, i) {
      var items = byYear[y].map(function (p) {
        var journal = JOURNAL_ABBR[p.pub] || p.pub;
        return '<li class="pub' + (p._group ? ' is-group' : '') + '">' +
          '<a class="pub-title" href="https://ui.adsabs.harvard.edu/abs/' + encodeURIComponent(p.bibcode) +
          '/abstract" target="_blank" rel="noopener">' + hl(p.title, terms) + '</a>' +
          (p._group ? '<span class="pub-badge tag tag-gold" title="First author is a group member or alumnus">Group-led</span>' : '') +
          '<div class="pub-meta">' + hl(p.authors, terms) +
          (journal ? ' · <span class="journal">' + hl(journal, terms) + '</span>' : '') + '</div>' +
          '</li>';
      }).join('');
      return '<details class="pub-year"' + (openAll || i < 2 ? ' open' : '') + '>' +
        '<summary><span class="y">' + y + '</span><span class="n">' + byYear[y].length +
        (byYear[y].length === 1 ? ' paper' : ' papers') + '</span></summary>' +
        '<ol class="pub-list">' + items + '</ol></details>';
    }).join('');
  }

  filterBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      filter = b.getAttribute('data-filter');
      filterBtns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      render();
    });
  });
  var t;
  input.addEventListener('input', function () {
    clearTimeout(t);
    t = setTimeout(render, 120);
  });

  fetch('data/publications.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (data) {
      papers = (data.papers || []).map(function (p) {
        p._group = isGroupLed(p.first_author);
        p._hay = [p.title, p.authors, p.pub, JOURNAL_ABBR[p.pub] || '', p.year].join(' ').toLowerCase();
        return p;
      });
      if (updatedEl) {
        updatedEl.textContent = 'Showing the ' + papers.length + ' most recent of ' +
          Number(data.total || papers.length).toLocaleString() +
          ' refereed papers on NASA ADS · last updated ' + (data.updated || '—') + '.';
      }
      render();
    })
    .catch(function () {
      root.innerHTML = '<p class="pub-empty">The publication list could not be loaded. ' +
        'Browse the full list on <a class="link" href="https://ui.adsabs.harvard.edu/search/q=author%3A%22Mobasher%2C%20B%22%20property%3Arefereed%20database%3Aastronomy&sort=date%20desc" target="_blank" rel="noopener">NASA ADS</a>.</p>';
      countEl.textContent = '';
    });
})();
