/* ============================================================================
   عرض المحتوى — لا حاجة لتعديل هذا الملف عند إضافة السيرة.
   يقرأ من assets/js/content.js ويضع النصوص في مكانها، ويكتب مصدر كل معلومة
   في تعليق HTML بجوارها حتى تستطيع العائلة مراجعتها لاحقًا.
   ========================================================================== */

(function () {
  'use strict';

  var C = window.SITE_CONTENT || {};
  var PH = (C.placeholders && C.placeholders.text) || '— يُضاف من العائلة';

  function $(sel) { return document.querySelector(sel); }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function phNode(cls) { return el('span', 'ph' + (cls ? ' ' + cls : ''), PH); }

  function stub() {
    var s = el('span', 'stub', '—');
    s.setAttribute('aria-label', PH);
    s.setAttribute('title', PH);
    return s;
  }

  function isEmpty(v) {
    return v === null || v === undefined || (typeof v === 'string' && v.trim() === '');
  }

  function arr(v) { return Array.isArray(v) ? v : []; }

  /* نص العنصر سواء كان نصًا مباشرًا أو كائنًا فيه text و src */
  function textOf(item) {
    if (item === null || item === undefined) return null;
    if (typeof item === 'string') return item;
    return item.text;
  }

  /* يكتب مصدر المعلومة في تعليق HTML داخل العنصر نفسه */
  function withSrc(node, item) {
    if (item && typeof item === 'object' && !isEmpty(item.src)) {
      node.appendChild(document.createComment(' المصدر: ' + item.src + ' '));
    }
    return node;
  }

  /* ------------------------------------------------------------ شريط التنبيه */
  var notice = $('#draft-notice');
  if (notice && C.draftNotice) notice.hidden = false;

  /* ------------------------------------------------------------- الغلاف */
  var coverDates = $('#cover-dates');
  if (coverDates) {
    var d = (C.cover && C.cover.dates) || null;
    if (isEmpty(d)) {
      coverDates.appendChild(phNode());
    } else {
      var parts = String(d).split(/\s*[—–-]\s*/).filter(function (x) { return x !== ''; });
      if (parts.length === 1) {
        coverDates.textContent = parts[0];
      } else {
        coverDates.classList.add('cover__dates--range');
        parts.forEach(function (part, idx) {
          if (idx > 0) coverDates.appendChild(el('span', 'cover__dates-dash', '—'));
          var s = el('span', 'cover__dates-part', part);
          s.setAttribute('dir', 'auto');
          coverDates.appendChild(s);
        });
      }
    }
  }

  /* ---------------------------------------------------------- نبذة عنه */
  var about = $('#about-body');
  if (about) {
    var paras = arr(C.about && C.about.paragraphs).filter(function (p) { return !isEmpty(textOf(p)); });
    if (paras.length === 0) {
      about.appendChild(el('p', 'ph-block ph-block--center', PH));
    } else {
      paras.forEach(function (p) {
        about.appendChild(withSrc(el('p', null, textOf(p)), p));
      });
    }
  }

  /* ------------------------------------------------------ الخط الزمني */
  function renderTimeline(container, items, emptyRows) {
    var rows = arr(items).filter(function (it) { return it && (it.title || it.year || it.detail); });

    if (rows.length === 0) {
      for (var i = 0; i < emptyRows; i++) {
        var emptyRow = el('div', 'tl__item is-empty');
        var emptyYear = el('span', 'tl__year');
        emptyYear.appendChild(stub());
        emptyRow.appendChild(emptyYear);
        var emptyLine = el('p', 'tl__detail');
        emptyLine.appendChild(phNode());
        emptyRow.appendChild(emptyLine);
        container.appendChild(emptyRow);
      }
      return;
    }

    rows.forEach(function (it) {
      var row = el('div', 'tl__item');
      var yr = el('span', 'tl__year');
      if (isEmpty(it.year)) yr.appendChild(stub()); else yr.textContent = it.year;
      row.appendChild(yr);

      var h = el('h3', 'tl__title');
      if (isEmpty(it.title)) h.appendChild(phNode()); else h.textContent = it.title;
      row.appendChild(h);

      if (!isEmpty(it.detail)) row.appendChild(el('p', 'tl__detail', it.detail));

      container.appendChild(withSrc(row, it));
    });
  }

  renderTimeline($('#career-body'), C.career && C.career.items, 3);
  renderTimeline($('#parliament-body'), C.parliament && C.parliament.items, 2);

  /* -------------------------------------------------------- مواقف في البرلمان */
  var stances = $('#stances-body');
  if (stances) {
    var st = C.stances || {};
    var stItems = arr(st.items).filter(function (i) { return !isEmpty(textOf(i)); });
    if (stItems.length === 0) {
      for (var si = 0; si < 4; si++) { var sli = el('li', 'stances__item'); sli.appendChild(phNode()); stances.appendChild(sli); }
    } else {
      stItems.forEach(function (item) {
        stances.appendChild(withSrc(el('li', 'stances__item', textOf(item)), item));
      });
    }
  }

  /* ---------------------------------------------------------- خدمات في دائرته */
  var services = $('#services-body');
  if (services) {
    var sv = C.services || {};
    var groups = arr(sv.groups).filter(function (g) { return g && arr(g.items).length > 0; });
    if (groups.length === 0) {
      for (var gi = 0; gi < 2; gi++) {
        var gph = el('div', 'services__group');
        gph.appendChild(el('h3', 'services__group-title')).appendChild(phNode());
        services.appendChild(gph);
      }
    } else {
      groups.forEach(function (g) {
        var box = el('div', 'services__group');
        var gt = el('h3', 'services__group-title');
        if (isEmpty(g.title)) gt.appendChild(phNode()); else gt.textContent = g.title;
        box.appendChild(gt);
        var ul = el('ul', 'services__list');
        arr(g.items).forEach(function (item) {
          ul.appendChild(withSrc(el('li', null, textOf(item)), item));
        });
        box.appendChild(ul);
        services.appendChild(withSrc(box, g));
      });
    }
    var svAfter = $('#services-after');
    if (svAfter) {
      if (isEmpty(sv.after)) svAfter.hidden = true;
      else { svAfter.textContent = sv.after; }
    }
  }

  /* --------------------------------------------------- المناصب والأوسمة */
  var honors = $('#honors-body');
  if (honors) {
    [
      { title: 'المناصب', list: arr(C.honors && C.honors.positions) },
      { title: 'الأوسمة والأنواط', list: arr(C.honors && C.honors.medals) }
    ].forEach(function (col) {
      var box = el('div', 'honors__col');
      box.appendChild(el('h3', null, col.title));
      var ul = el('ul', 'honors__list');

      var rows = col.list.filter(function (x) { return x && !isEmpty(x.title); });
      if (rows.length === 0) {
        for (var k = 0; k < 3; k++) {
          var li = el('li');
          li.appendChild(phNode());
          ul.appendChild(li);
        }
      } else {
        rows.forEach(function (x) {
          var li = el('li');
          li.appendChild(el('span', 'honors__title', x.title));
          if (!isEmpty(x.note)) li.appendChild(el('span', 'honors__note', x.note));
          ul.appendChild(withSrc(li, x));
        });
      }
      box.appendChild(ul);
      honors.appendChild(box);
    });
  }

  /* --------------------------------------------------------------- الصور */
  var gallery = $('#gallery-body');
  if (gallery) {
    var photos = arr(C.gallery && C.gallery.photos).filter(function (p) { return p && p.src; });
    if (photos.length === 0) {
      for (var g = 0; g < 6; g++) gallery.appendChild(el('div', 'gallery__ph', PH));
    } else {
      photos.forEach(function (p) {
        var fig = el('figure', 'gallery__item' + (p.lead ? ' gallery__item--lead' : '') +
          (p.fit === 'contain' ? ' gallery__item--contain' : '') +
          (p.lead && p.h > p.w ? ' is-portrait' : '') +
          (p.circle ? ' gallery__item--circle' : ''));
        var img = el('img');
        img.src = p.src;
        img.loading = 'lazy';
        img.decoding = 'async';
        if (p.w && p.h) { img.width = p.w; img.height = p.h; }
        if (p.pos) img.style.objectPosition = p.pos;
        img.alt = !isEmpty(p.caption) ? p.caption : 'صورة للواء شكري الجندي';
        fig.appendChild(img);
        if (!isEmpty(p.caption)) fig.appendChild(el('figcaption', 'gallery__cap', p.caption));
        if (!isEmpty(p.credit)) fig.appendChild(document.createComment(' المصدر: ' + p.credit + ' '));
        gallery.appendChild(fig);
      });

      if (!isEmpty(C.gallery && C.gallery.note)) {
        gallery.appendChild(el('p', 'gallery__note', C.gallery.note));
      }
    }
  }

  /* -------------------------------------------------------------- الكلمات */
  var words = $('#words-body');
  if (words) {
    var quotes = arr(C.words && C.words.items).filter(function (q) { return q && !isEmpty(q.text); });
    if (quotes.length === 0) {
      for (var w = 0; w < 3; w++) {
        var q = el('figure', 'quote');
        var qt = el('p', 'quote__text');
        qt.appendChild(phNode());
        q.appendChild(qt);
        var who = el('p', 'quote__who');
        who.appendChild(phNode());
        q.appendChild(who);
        words.appendChild(q);
      }
    } else {
      quotes.forEach(function (item) {
        var f = el('figure', 'quote');
        f.appendChild(el('p', 'quote__text', item.text));
        var p = el('p', 'quote__who');
        if (isEmpty(item.name)) p.appendChild(phNode()); else p.textContent = item.name;
        if (!isEmpty(item.relation)) p.appendChild(el('span', 'quote__rel', item.relation));
        f.appendChild(p);
        words.appendChild(withSrc(f, item));
      });
    }
  }

  /* -------------------------------------------------------------- الدعاء */
  var prayer = $('#prayer-body');
  if (prayer) {
    var pr = C.prayer || {};
    if (isEmpty(pr.text)) {
      prayer.appendChild(phNode());
    } else {
      prayer.appendChild(el('p', 'prayer__text', pr.text));
      if (!isEmpty(pr.source)) prayer.appendChild(el('p', 'prayer__source', pr.source));
    }
  }

  /* ------------------------------------------------------------ التذييل */
  var credit = $('#footer-credit');
  if (credit) {
    var cr = C.footer && C.footer.credit;
    if (isEmpty(cr)) credit.style.display = 'none'; else credit.textContent = cr;
  }
  var note = $('#footer-note');
  if (note) {
    var nt = C.footer && C.footer.note;
    if (isEmpty(nt)) note.style.display = 'none'; else note.textContent = nt;
  }
})();
