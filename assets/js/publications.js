/* Publications page: renders data/publications.json with search + filters.
   The JSON is refreshed weekly from NASA ADS by .github/workflows/update-publications.yml. */
(function () {
  'use strict';

  /* The page lists only papers whose FIRST author was in the group when the
     paper came out. Every paper in data/publications.json already has Bahram
     Mobasher as an author (that is the ADS query).
       name:  ADS "Surname, I" (surname + first initial; accents ignored)
       from:  first year to count (omit if they published nothing before joining)
       until: last year to count = year they left + 1, because papers appear
              months after the work is done (omit for current members)
     When someone joins, add a line; when they leave, add their "until". */
  var GROUP = [
    { name: 'Mobasher, B' },
    // current members
    { name: 'Haghjoo, A' }, { name: 'Hadi, A' }, { name: 'Hatamnia, H' },
    { name: 'Henson, L' }, { name: 'Reyes, A' }, { name: 'Moore, A', from: 2025 },
    // alumni
    { name: 'Shahidi, A', from: 2017, until: 2027 }, { name: 'Khostovan, A', from: 2012, until: 2019 }, { name: 'de la Vega, A', from: 2022, until: 2027 },
    { name: 'Rezaee, S', from: 2024, until: 2027 },
    { name: 'Sanjaripour, S', until: 2027 }, { name: 'Taamoli, S', until: 2026 },
    { name: 'Sanford, K', until: 2027 }, { name: 'Sattari, Z', until: 2024 },
    { name: 'Hannon, S', until: 2023 }, { name: 'Pagul, A', until: 2023 },
    { name: 'Du, X', from: 2019, until: 2023 }, { name: 'Jafariyazani, M', until: 2022 },
    { name: 'Chartab, N', until: 2022 }, { name: 'McPartland, C', from: 2020, until: 2022 },
    { name: 'Pelliccia, D', from: 2019, until: 2021 }, { name: 'Simet, M', from: 2016, until: 2020 },
    { name: 'Izard, A', from: 2016, until: 2020 }, { name: 'Stickley, N', from: 2015, until: 2017 },
    { name: 'Aragon-Calvo, M', from: 2013, until: 2017 }, { name: 'Hemmati, S', until: 2016 },
    { name: 'Darvish, B', until: 2016 }, { name: 'DeGroot, L', until: 2016 },
    { name: 'Nayyeri, H', until: 2015 }, { name: 'Masters, D', until: 2015 },
    { name: 'U, V', from: 2012, until: 2015 }, { name: 'Miller, S', from: 2012, until: 2014 },
    { name: 'Mallery, R', from: 2010, until: 2013 }, { name: 'Tokoku, C', from: 2010, until: 2012 },
    { name: 'Hathi, N', from: 2008, until: 2011 }, { name: 'Messias, H', until: 2012 },
    { name: 'Villanoeva, E', until: 2009 }, { name: 'Jenkins, L', from: 2005, until: 2008 },
    { name: 'Puzia, T', from: 2003, until: 2007 }, { name: 'Afonso, J', until: 2003 },
    { name: 'Georgakakis, A', until: 2000 }, { name: 'Stephenson, L', until: 1999 },
    { name: 'Hopkins, A', until: 1998 }
  ];
  function norm(s) {
    return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }
  var groupIndex = {};
  GROUP.forEach(function (g) { groupIndex[norm(g.name)] = g; });
  function isGroupPaper(p) {
    if (!p.first_author) return false;
    var parts = p.first_author.split(',');
    if (parts.length < 2) return false;
    var g = groupIndex[norm(parts[0]) + ', ' + norm(parts[1]).charAt(0)];
    if (!g) return false;
    var y = parseInt(p.year, 10);
    return !((g.from && y < g.from) || (g.until && y > g.until));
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
  if (!root) return;

  var papers = [];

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

    var openAll = true;
    root.innerHTML = years.map(function (y, i) {
      var items = byYear[y].map(function (p) {
        var journal = JOURNAL_ABBR[p.pub] || p.pub;
        return '<li class="pub">' +
          '<a class="pub-title" href="https://ui.adsabs.harvard.edu/abs/' + encodeURIComponent(p.bibcode) +
          '/abstract" target="_blank" rel="noopener">' + hl(p.title, terms) + '</a>' +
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

  var t;
  input.addEventListener('input', function () {
    clearTimeout(t);
    t = setTimeout(render, 120);
  });

  fetch('data/publications.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (data) {
      var all = data.papers || [];
      papers = all.filter(isGroupPaper).map(function (p) {
        p._hay = [p.title, p.authors, p.pub, JOURNAL_ABBR[p.pub] || '', p.year].join(' ').toLowerCase();
        return p;
      });
      if (updatedEl) {
        updatedEl.textContent = papers.length + ' first-author papers by group members, selected from ' +
          all.length + ' of Bahram Mobasher\u2019s ' + Number(data.total || all.length).toLocaleString() +
          ' refereed papers on NASA ADS · last updated ' + (data.updated || '\u2014') + '.';
      }
      render();
    })
    .catch(function () {
      root.innerHTML = '<p class="pub-empty">The publication list could not be loaded. ' +
        'Browse the full list on <a class="link" href="https://ui.adsabs.harvard.edu/search/q=author%3A%22Mobasher%2C%20B%22%20property%3Arefereed%20database%3Aastronomy&sort=date%20desc" target="_blank" rel="noopener">NASA ADS</a>.</p>';
      countEl.textContent = '';
    });
})();
