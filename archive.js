/* ============================================================================
   الأرشيف المرئي والصحفي — عرض ودرج كامل
   البيانات في archive-data.js: أرشيف يوتيوب الرسمي (٩٣) والأرشيف الصحفي (٣٦).
   لا يُحقن أي إطار فيديو قبل نقر المستخدم، ولا تُطلب أي صورة من خارج الموقع.
   تصنيف الموضوع مشتق من كلمات العنوان فقط، ولا يضيف أي معلومة عن الشخص.
   ========================================================================== */
(function () {
  'use strict';
  var A = window.ARCHIVE || { videos: [], press: [] };
  var PAGE = 12;
  var MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  var THEMES = {
    campaign:   'حملات انتخابية',
    religion:   'الشؤون الدينية والأزهر',
    kfs:        'كفر الشيخ والخدمة',
    parliament: 'تحت القبة',
    media:      'لقاءات إعلامية'
  };
  var THEME_ORDER = ['parliament', 'religion', 'kfs', 'campaign', 'media'];

  function ar(s) {
    return String(s).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }
  function parts(iso) {
    var p = String(iso || '').split('-');
    return { y: p[0] || '', m: +p[1] || 0, d: +p[2] || 0 };
  }
  function yearOf(iso) { return ar(parts(iso).y); }
  function yearNum(iso) { return +parts(iso).y; }
  function dateAr(iso) {
    var p = parts(iso);
    if (!p.m) return ar(p.y);
    return (p.d ? ar(p.d) + ' ' : '') + MONTHS[p.m - 1] + ' ' + ar(p.y);
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function spread(arr, n) {
    if (arr.length <= n) return arr.slice();
    var out = [], step = (arr.length - 1) / (n - 1);
    for (var i = 0; i < n; i++) out.push(arr[Math.round(i * step)]);
    return out;
  }

  var videos = A.videos.slice().sort(function (a, b) { return a.d < b.d ? 1 : -1; });
  var press  = A.press.slice().sort(function (a, b) { return a.d < b.d ? 1 : -1; });

  /* ---------- عناصر ---------- */

  function ytId(u) {
    var m = String(u || '').match(/[?&]v=([A-Za-z0-9_-]{11})/);
    return m ? m[1] : '';
  }

  function videoCard(v) {
    var a = el('a', 'vcard');
    a.href = v.u; a.target = '_blank'; a.rel = 'noopener noreferrer';
    var th = el('div', 'vcard__thumb');
    var id = ytId(v.u);
    if (id) {
      var img = document.createElement('img');
      img.className = 'vcard__img';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.alt = '';
      img.src = 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg';
      img.addEventListener('error', function () { img.remove(); });
      th.appendChild(img);
    }
    th.appendChild(el('span', 'vcard__play', '▶'));
    th.appendChild(el('span', 'vcard__year', yearOf(v.d)));
    a.appendChild(th);
    a.appendChild(el('p', 'vcard__title', ar(v.t)));
    a.appendChild(el('p', 'vcard__meta', yearOf(v.d) + ' • ' + (THEMES[v.th] || THEMES.media)));
    return a;
  }

  function pressRow(p) {
    var a = el('a', 'prow');
    a.href = p.u; a.target = '_blank'; a.rel = 'noopener noreferrer';
    a.appendChild(el('span', 'prow__title', ar(p.t)));
    a.appendChild(el('span', 'prow__meta', p.o + ' • ' + dateAr(p.d) + (p.ap ? ' تقريبًا' : '')));
    a.appendChild(el('span', 'prow__go', '↗'));
    return a;
  }

  /* ---------- المعاينة ---------- */

  var lead = document.getElementById('arch-lead');
  if (lead) {
    lead.textContent = ar(A.videos.length) + ' فيديو من قناته الرسمية، و' + ar(A.press.length) +
      ' خبرًا صحفيًا موثقًا برابطه. عيّنة منها هنا، والقائمة الكاملة في الأرشيف.';
  }
  var cv = document.getElementById('cnt-videos'), cp = document.getElementById('cnt-press');
  var dcv = document.getElementById('dcnt-videos'), dcp = document.getElementById('dcnt-press');
  [cv, dcv].forEach(function (n) { if (n) n.textContent = ar(A.videos.length); });
  [cp, dcp].forEach(function (n) { if (n) n.textContent = ar(A.press.length); });

  var preview = document.getElementById('arch-preview');
  function renderPreview(tab) {
    if (!preview) return;
    preview.textContent = '';
    preview.setAttribute('data-tab', tab);
    if (tab === 'press') {
      spread(press, 6).forEach(function (p) { preview.appendChild(pressRow(p)); });
    } else {
      spread(videos, 6).forEach(function (v) { preview.appendChild(videoCard(v)); });
    }
  }

  var previewTab = 'videos';
  document.querySelectorAll('.arch__tab').forEach(function (b) {
    b.addEventListener('click', function () {
      previewTab = b.getAttribute('data-tab');
      document.querySelectorAll('.arch__tab').forEach(function (x) {
        var on = x === b;
        x.classList.toggle('is-on', on);
        x.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      renderPreview(previewTab);
    });
  });
  renderPreview('videos');

  /* ---------- الدرج ---------- */

  var drawer = document.getElementById('drawer');
  var list = document.getElementById('arch-list');
  var filters = document.getElementById('arch-filters');
  var search = document.getElementById('arch-search');
  var counter = document.getElementById('arch-counter');
  var loadBtn = document.getElementById('arch-load');
  var state = { tab: 'videos', q: '', chip: 'all', from: '', to: '', shown: PAGE, ret: 0 };

  function norm(s) { return String(s || '').toLowerCase(); }

  function filtered() {
    var q = norm(state.q);
    if (state.tab === 'press') {
      return press.filter(function (p) {
        if (state.from && (yearNum(p.d) < +state.from || yearNum(p.d) > +state.to)) return false;
        if (state.chip !== 'all' && yearOf(p.d) !== state.chip) return false;
        if (!q) return true;
        return norm(p.t).indexOf(q) > -1 || norm(p.o).indexOf(q) > -1 ||
               norm(yearOf(p.d)).indexOf(q) > -1 || norm(p.d).indexOf(q) > -1;
      });
    }
    return videos.filter(function (v) {
      if (state.from && (yearNum(v.d) < +state.from || yearNum(v.d) > +state.to)) return false;
      if (state.chip !== 'all' && v.th !== state.chip) return false;
      if (!q) return true;
      return norm(v.t).indexOf(q) > -1 || norm(yearOf(v.d)).indexOf(q) > -1 ||
             norm(THEMES[v.th]).indexOf(q) > -1 || norm(v.d).indexOf(q) > -1;
    });
  }

  function renderFilters() {
    filters.textContent = '';
    if (state.from) {
      var lbl = state.from === state.to ? ar(state.from) : (ar(state.from) + '–' + ar(state.to));
      var yc = el('button', 'chip is-on', 'المرحلة: ' + lbl + ' ×');
      yc.type = 'button';
      yc.setAttribute('data-chip', '__year');
      filters.appendChild(yc);
    }
    var all = el('button', 'chip', 'الكل');
    all.type = 'button'; all.setAttribute('data-chip', 'all');
    filters.appendChild(all);
    if (state.tab === 'press') {
      var years = [];
      press.forEach(function (p) { var y = yearOf(p.d); if (years.indexOf(y) < 0) years.push(y); });
      years.forEach(function (y) {
        var b = el('button', 'chip', y); b.type = 'button'; b.setAttribute('data-chip', y);
        filters.appendChild(b);
      });
    } else {
      THEME_ORDER.forEach(function (k) {
        var b = el('button', 'chip', THEMES[k]); b.type = 'button'; b.setAttribute('data-chip', k);
        filters.appendChild(b);
      });
    }
    filters.querySelectorAll('.chip').forEach(function (b) {
      if (b.getAttribute('data-chip') === state.chip) b.classList.add('is-on');
      else b.classList.remove('is-on');
      b.addEventListener('click', function () {
        var c = b.getAttribute('data-chip');
        if (c === '__year') { state.from = ''; state.to = ''; state.shown = PAGE; renderFilters(); renderList(); return; }
        state.chip = c;
        state.shown = PAGE;
        renderFilters(); renderList();
      });
    });
  }

  function renderList() {
    var items = filtered();
    list.textContent = '';
    var wrap = el('div', 'arch__preview');
    wrap.setAttribute('data-tab', state.tab);
    var shown = items.slice(0, state.shown);
    if (state.tab === 'press') {
      var lastYear = null;
      shown.forEach(function (p) {
        var y = yearOf(p.d);
        if (y !== lastYear) {
          var total = items.filter(function (x) { return yearOf(x.d) === y; }).length;
          var h = el('div', 'year-head', y);
          h.appendChild(el('span', null, '(' + ar(total) + ')'));
          wrap.appendChild(h);
          lastYear = y;
        }
        wrap.appendChild(pressRow(p));
      });
    } else {
      shown.forEach(function (v) { wrap.appendChild(videoCard(v)); });
    }
    list.appendChild(wrap);
    counter.textContent = items.length
      ? 'عرض ' + ar(shown.length) + ' من أصل ' + ar(items.length)
      : 'لا توجد نتائج';
    loadBtn.disabled = shown.length >= items.length;
    loadBtn.style.display = shown.length >= items.length ? 'none' : '';
  }

  function setTab(tab) {
    state.tab = tab; state.chip = 'all'; state.shown = PAGE;
    document.querySelectorAll('.drawer__tab').forEach(function (b) {
      var on = b.getAttribute('data-tab') === tab;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    renderFilters(); renderList();
  }

  function openDrawer(opts) {
    opts = opts || {};
    state.ret = window.scrollY || window.pageYOffset || 0;
    state.from = opts.from || '';
    state.to = opts.to || opts.from || '';
    drawer.hidden = false;
    document.body.classList.add('no-scroll');
    setTab(opts.tab || previewTab);
    if (opts.q) { search.value = opts.q; state.q = opts.q; renderList(); }
    setTimeout(function () { if (search) search.focus(); }, 60);
  }

  function closeDrawer() {
    drawer.hidden = true;
    document.body.classList.remove('no-scroll');
    window.scrollTo(0, state.ret);
  }

  var openBtn = document.getElementById('arch-open');
  if (openBtn) openBtn.addEventListener('click', function () { openDrawer({}); });
  document.getElementById('arch-close').addEventListener('click', closeDrawer);
  drawer.addEventListener('click', function (e) { if (e.target === drawer) closeDrawer(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !drawer.hidden) closeDrawer();
  });
  document.querySelectorAll('.drawer__tab').forEach(function (b) {
    b.addEventListener('click', function () { setTab(b.getAttribute('data-tab')); });
  });
  var t = null;
  search.addEventListener('input', function () {
    clearTimeout(t);
    t = setTimeout(function () { state.q = search.value.trim(); state.shown = PAGE; renderList(); }, 140);
  });
  loadBtn.addEventListener('click', function () { state.shown += PAGE; renderList(); });

  /* ---------- روابط محطات المسيرة ---------- */

  function yearDigits(txt) {
    var western = String(txt || '').replace(/[\u0660-\u0669]/g, function (d) {
      return String(d.charCodeAt(0) - 0x0660);
    });
    var m = western.match(/(1[89]\d{2}|20\d{2})/g);
    return m || [];
  }

  function countFor(from, to) {
    var v = 0, p = 0;
    videos.forEach(function (x) { if (yearNum(x.d) >= from && yearNum(x.d) <= to) v++; });
    press.forEach(function (x) { if (yearNum(x.d) >= from && yearNum(x.d) <= to) p++; });
    return { v: v, p: p, n: v + p };
  }

  function addStationLinks() {
    var rows = document.querySelectorAll('#career-body .tl__item, #parliament-body .tl__item');
    Array.prototype.forEach.call(rows, function (row) {
      if (row.querySelector('.tl__arch')) return;
      var yrEl = row.querySelector('.tl__year');
      if (!yrEl) return;
      var ys = yearDigits(yrEl.textContent);
      if (!ys.length) return;
      var from = +ys[0], to = ys.length > 1 ? +ys[ys.length - 1] : +ys[0];
      if (from < 2015) return;
      if (to < from) to = from;
      var c = countFor(from, to);
      if (!c.n) return;
      var b = el('button', 'tl__arch', 'مواد موثقة من هذه المرحلة (' + ar(c.n) + ') ←');
      b.type = 'button';
      b.addEventListener('click', function () {
        var top = row.getBoundingClientRect().top + window.scrollY;
        openDrawer({ from: String(from), to: String(to), tab: c.v ? 'videos' : 'press' });
        state.ret = top - 80;
      });
      row.appendChild(b);
    });
  }

  addStationLinks();

  window.openArchive = openDrawer;
})();
