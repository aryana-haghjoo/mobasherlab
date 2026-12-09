/* Group news: renders data/news.json.
   On the home page (#newsColumn) it shows the newest few items; on news.html
   (#newsList) it shows all of them. To add news, edit data/news.json only:
   add an entry at the top with
     date: "YYYY-MM-DD" (or "YYYY-MM" if the day doesn't matter)
     kind: a short label such as "New paper", "Congratulations", "Award", "Teaching"
     text: one sentence; <b>...</b> is allowed for names
     link: where the item goes (paper DOI, people.html#id, ...); optional */
(function () {
  'use strict';
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function fmt(d) {
    var p = String(d).split('-');
    var m = MONTHS[parseInt(p[1], 10) - 1] || '';
    return (p[2] ? parseInt(p[2], 10) + ' ' : '') + m + ' ' + p[0];
  }

  function item(n) {
    var li = document.createElement('li');
    li.className = 'news-item';
    var meta = '<p class="news-meta"><time datetime="' + n.date + '">' + fmt(n.date) + '</time>' +
      (n.kind ? '<span class="news-kind">' + n.kind + '</span>' : '') + '</p>';
    var body = '<p class="news-text">' + n.text + '</p>';
    if (n.link) {
      var ext = /^https?:/.test(n.link);
      li.innerHTML = '<a href="' + n.link + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + meta + body + '</a>';
    } else {
      li.innerHTML = meta + body;
    }
    return li;
  }

  function render(el, items) {
    var max = parseInt(el.getAttribute('data-max'), 10) || items.length;
    el.innerHTML = '';
    items.slice(0, max).forEach(function (n) { el.appendChild(item(n)); });
  }

  var targets = document.querySelectorAll('[data-news]');
  if (!targets.length) return;
  fetch('data/news.json?v=' + Date.now().toString().slice(0, -5))
    .then(function (r) { return r.json(); })
    .then(function (items) {
      items.sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
      Array.prototype.forEach.call(targets, function (el) { render(el, items); });
    })
    .catch(function () {
      Array.prototype.forEach.call(targets, function (el) {
        el.innerHTML = '<li class="news-item"><p class="news-text">News could not be loaded.</p></li>';
      });
    });
})();
