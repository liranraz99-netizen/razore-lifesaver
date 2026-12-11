/* LifeSaver – קבוצת רזאור · ויטל הררי. ללא מעקב וללא משאבים חיצוניים. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function data(id) { var el = document.getElementById(id); return el ? JSON.parse(el.textContent) : null; }
  function el(tag, attrs, html) { var e = document.createElement(tag); if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); }); if (html != null) e.innerHTML = html; return e; }
  function escH(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* תפריט */
  var tg = $('.menu-toggle'), nav = $('#mainnav');
  if (tg && nav) {
    tg.addEventListener('click', function () { var o = tg.getAttribute('aria-expanded') === 'true'; tg.setAttribute('aria-expanded', String(!o)); nav.classList.toggle('open', !o); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { nav.classList.remove('open'); tg.setAttribute('aria-expanded', 'false'); tg.focus(); } });
  }

  /* טפסים */
  var FS = 'https://formsubmit.co/475b3f586f0f0b23b7e3ad938a823eb4';
  $$('form[data-lead]').forEach(function (f) {
    var err = $('.form-err', f), ok = $('.success', f), ferr = $('.file-err', f), file = $('input[type=file]', f);
    var next = $('input[name=_next]', f);
    if (next) next.value = new URL('thank-you.html', location.href).href;
    if (file) file.addEventListener('change', function () {
      var tot = 0; Array.prototype.forEach.call(file.files, function (x) { tot += x.size; });
      if (tot > 10 * 1024 * 1024) { ferr.textContent = 'הקובץ גדול מ־10MB. אפשר לצרף קובץ קטן יותר או להדביק קישור לכונן רשת.'; ferr.hidden = false; file.value = ''; file.setAttribute('aria-invalid', 'true'); ferr.focus(); }
      else { ferr.hidden = true; file.removeAttribute('aria-invalid'); }
    });
    f.addEventListener('submit', function (e) {
      err.hidden = true;
      var hp = $('input[name=_honey]', f);
      if (hp && hp.value) { e.preventDefault(); return; }
      var bad = null;
      $$('[required]', f).forEach(function (i) {
        var v = i.type === 'checkbox' ? i.checked : i.value.trim() !== '';
        if (!v || (i.checkValidity && !i.checkValidity())) { i.setAttribute('aria-invalid', 'true'); if (!bad) bad = i; } else i.removeAttribute('aria-invalid');
      });
      $$('input[type=email],input[type=url]', f).forEach(function (i) { if (i.value && !i.checkValidity()) { i.setAttribute('aria-invalid', 'true'); if (!bad) bad = i; } });
      if (bad) { e.preventDefault(); err.textContent = 'נא למלא את שדות החובה (שם, טלפון, הודעה ואישור מדיניות הפרטיות) ולבדוק שהדוא״ל והקישור תקינים.'; err.hidden = false; bad.focus(); return; }
      if (!$('input[name=עמוד]', f)) f.appendChild(el('input', { type: 'hidden', name: 'עמוד', value: location.href }));
      if (file && file.files.length) { return; } /* שליחה רגילה עם קובץ, חזרה לדף תודה */
      e.preventDefault();
      var btn = $('button[type=submit]', f); btn.disabled = true;
      var fd = new FormData(f); fd.delete('attachment'); fd.delete('_next');
      fetch(FS.replace('formsubmit.co/', 'formsubmit.co/ajax/'), { method: 'POST', body: fd, headers: { 'Accept': 'application/json' } })
        .then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function () { f.reset(); ok.classList.add('show'); ok.focus(); })
        .catch(function () { err.innerHTML = err.dataset.orig || err.innerHTML; err.hidden = false; err.focus(); })
        .then(function () { btn.disabled = false; });
    });
    if (err) err.dataset.orig = err.innerHTML;
  });

  /* חידון */
  var quiz = $('#quiz');
  if (quiz) {
    var Q = data('quiz-data').items, st = { hz: null, sub: null, em: null };
    var steps = $$('[data-step]', quiz), bar = $('.progress span', quiz), live = $('#quiz-step');
    var show = function (n) {
      steps.forEach(function (s) { s.hidden = s.getAttribute('data-step') !== String(n); });
      bar.style.width = (n / 4 * 100) + '%';
      live.textContent = n < 4 ? 'שלב ' + n + ' מתוך 3' : 'התוצאה מוכנה';
      var cur = steps[n - 1]; var f = n === 4 ? $('#quiz-result') : $('legend', cur); if (f) { f.setAttribute('tabindex', '-1'); f.focus(); }
    };
    var pick = function (step, name) { var c = $('input[name="' + name + '"]:checked', step); return c ? c.value : null; };
    var fail = function (step) { var e = $('.form-err', step); e.hidden = false; e.focus(); };
    var result = function () {
      var r = $('#quiz-result'), h = '';
      if (st.em === 'yes') h += '<div class="note"><p><strong>קודם כול בטיחות.</strong> בסכנה מיידית התקשרו עכשיו: כבאות והצלה 102 (ריח גז, עשן, חומרים מסוכנים), מגן דוד אדום 101 (קושי בנשימה או פגיעה), משטרה 100. אחר כך אפשר לחזור לכאן.</p></div>';
      if (st.hz === 'other') {
        h += '<h2>נשמח לעזור לזהות</h2><p>לא כל מפגע נכנס לקטגוריה. כתבו לנו מה מטריד אתכם, ונכוון אתכם.</p><div class="btn-row"><a class="btn btn-primary" href="contact.html">צרו קשר לייעוץ סביבתי</a><a class="btn btn-secondary" href="hazards.html">לכל המדריכים</a></div>';
      } else {
        var it = Q[st.hz], o = it.opts[st.sub];
        h += '<h2>' + escH(it.label) + ': ' + escH(o[0]) + '</h2>' +
          '<h3>למי פונים</h3><p>' + escH(o[1]) + '</p>' +
          '<h3>צריך מדידה?</h3><p>' + escH(o[2]) + '</p>' +
          '<div class="btn-row"><a class="btn btn-primary" href="' + it.guide + '">למדריך המלא</a><a class="btn btn-secondary" href="complaint.html">רשימת תיוג לתלונה</a>' +
          (it.service ? '<a class="btn btn-secondary" href="' + it.service[1] + '" rel="noopener">' + escH(it.service[0]) + '</a>' : '<a class="btn btn-secondary" href="contact.html">צרו קשר לייעוץ סביבתי</a>') + '</div>';
      }
      h += '<p class="hint">ההכוונה כללית ואינה ייעוץ מקצועי. הנוסח המחייב הוא של הרשויות.</p>';
      r.innerHTML = h;
    };
    quiz.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var step = b.closest('[data-step]'), n = +step.getAttribute('data-step');
      if (b.hasAttribute('data-restart')) { st = { hz: null, sub: null, em: null }; $$('input', quiz).forEach(function (i) { i.checked = false; }); show(1); return; }
      if (b.hasAttribute('data-back')) { show(n - 1); return; }
      $('.form-err', step) && ($('.form-err', step).hidden = true);
      if (n === 1) {
        st.hz = pick(step, 'hz'); if (!st.hz) return fail(step);
        if (st.hz === 'other') { st.sub = null; show(3); return; }
        var it = Q[st.hz]; $('#q2-legend').textContent = it.q;
        $('#q2-opts').innerHTML = it.opts.map(function (o, i) { return '<label class="opt"><input type="radio" name="sub" value="' + i + '"> <span>' + escH(o[0]) + '</span></label>'; }).join('');
        show(2);
      } else if (n === 2) { var s = pick(step, 'sub'); if (s === null) return fail(step); st.sub = +s; show(3); }
      else if (n === 3) { st.em = pick(step, 'em'); if (!st.em) return fail(step); result(); show(4); }
    });
  }

  /* סרגל דציבלים */
  var rng = $('#db-range');
  if (rng) {
    var DB = data('db-data'), out = $('#db-out'), txt = $('#db-out-text');
    var upd = function () {
      var v = +rng.value, near = DB.reduce(function (a, b) { return Math.abs(b[0] - v) < Math.abs(a[0] - v) ? b : a; });
      var lvl = v <= 70 ? 'לפי NIDCD, קולות של 70 dBA ומטה נחשבים בדרך כלל בטוחים.' : v < 85 ? 'רועש, אבל מתחת ל־85 dBA.' : 'לפי NIDCD, חשיפה ארוכה או חוזרת לקולות של 85 dBA ומעלה עלולה לגרום לאובדן שמיעה.';
      out.textContent = v + ' dB';
      txt.textContent = 'קרוב ל: ' + near[1] + '. ' + lvl;
      rng.setAttribute('aria-valuetext', v + ' דציבלים, קרוב ל' + near[1]);
    };
    rng.addEventListener('input', upd); upd();
  }

  /* מפת קרינה */
  var hp = $('#houseplan');
  if (hp) {
    var M = data('map-data'), info = $('#spot-info');
    var sel = function (k, focusInfo) {
      $$('[data-spot]', hp).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-spot') === k)); });
      var d = M[k];
      info.innerHTML = '<h2>' + escH(d.name) + '</h2><p>' + escH(d.text) + '</p><p class="hint">מקור: ' + d.src.map(function (s) { return '<a href="' + s[1] + '" rel="noopener">' + escH(s[0]) + '</a>'; }).join(' · ') + '</p>';
      if (focusInfo) info.focus();
    };
    hp.addEventListener('click', function (e) { var b = e.target.closest('[data-spot]'); if (b) sel(b.getAttribute('data-spot'), b.tagName !== 'BUTTON'); });
    hp.addEventListener('keydown', function (e) { var b = e.target.closest('g[data-spot]'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); sel(b.getAttribute('data-spot'), true); } });
  }

  /* לשוניות */
  $$('[role=tablist]').forEach(function (tl) {
    var tabs = $$('[role=tab]', tl);
    var act = function (t) {
      tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
      t.focus();
    };
    tl.addEventListener('click', function (e) { var t = e.target.closest('[role=tab]'); if (t) act(t); });
    tl.addEventListener('keydown', function (e) {
      var i = tabs.indexOf(document.activeElement); if (i < 0) return;
      var k = e.key, n = null;
      if (k === 'ArrowLeft') n = (i + 1) % tabs.length; else if (k === 'ArrowRight') n = (i - 1 + tabs.length) % tabs.length; else if (k === 'Home') n = 0; else if (k === 'End') n = tabs.length - 1;
      if (n !== null) { e.preventDefault(); act(tabs[n]); }
    });
  });
  $$('[data-print]').forEach(function (b) { b.addEventListener('click', function () { window.print(); }); });

  /* מילון */
  var gf = $('#gl-filter');
  if (gf) {
    var terms = $$('#glossary .term'), cnt = $('#gl-count');
    gf.addEventListener('input', function () {
      var q = gf.value.trim().toLowerCase(), n = 0;
      terms.forEach(function (t) { var m = !q || t.textContent.toLowerCase().indexOf(q) > -1; t.hidden = !m; if (m) n++; });
      cnt.textContent = n + ' מונחים';
    });
  }

  /* סינון מחקר */
  var flt = $('.filters');
  if (flt) {
    var papers = $$('.paper'), fs = $('#filter-status');
    flt.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-filter]'); if (!b) return;
      $$('button', flt).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      var k = b.getAttribute('data-filter'), n = 0;
      papers.forEach(function (p) { var m = k === 'all' || p.getAttribute('data-topic') === k; p.hidden = !m; if (m) n++; });
      fs.textContent = 'מוצגים ' + n + ' תקצירים';
    });
  }

  /* מצגות */
  var deck = $('#deck');
  if (deck) {
    var sl = $$('.slide', deck), cur = 0, cnt2 = $('.count', deck), pv = $('[data-prev]', deck), nx = $('[data-next]', deck);
    var go = function (i) {
      cur = Math.max(0, Math.min(sl.length - 1, i));
      sl.forEach(function (s, j) { s.hidden = j !== cur; });
      cnt2.textContent = (cur + 1) + ' / ' + sl.length; pv.disabled = cur === 0; nx.disabled = cur === sl.length - 1;
    };
    pv.addEventListener('click', function () { go(cur - 1); }); nx.addEventListener('click', function () { go(cur + 1); });
    document.addEventListener('keydown', function (e) {
      if (/INPUT|TEXTAREA|SELECT/.test((e.target.tagName || ''))) return;
      if (e.key === 'ArrowLeft' || e.key === 'PageDown') { e.preventDefault(); go(cur + 1); }
      else if (e.key === 'ArrowRight' || e.key === 'PageUp') { e.preventDefault(); go(cur - 1); }
      else if (e.key === 'Home') go(0); else if (e.key === 'End') go(sl.length - 1);
    });
    go(0);
  }

  /* חיפוש */
  var sf = $('#search-form');
  if (sf) {
    var qi = $('#q'), res = $('#results'), ss = $('#search-status'), IDX = null;
    var norm = function (s) { return (s || '').toLowerCase().replace(/[\u0591-\u05C7]/g, '').replace(/[״׳"'`־\-–]/g, ' ').replace(/ך/g, 'כ').replace(/ם/g, 'מ').replace(/ן/g, 'נ').replace(/ף/g, 'פ').replace(/ץ/g, 'צ').replace(/\s+/g, ' ').trim(); };
    var strip = function (w) { return w.length > 3 ? w.replace(/^(וה|שה|וב|ול|ומ|ה|ו|ב|ל|מ|ש|כ)/, '') : w; };
    var run = function (q) {
      var words = norm(q).split(' ').filter(Boolean).map(strip);
      res.innerHTML = '';
      if (!words.length) { ss.textContent = ''; return; }
      var hits = IDX.map(function (p) {
        var T = norm(p.title), D = norm(p.desc), X = norm(p.text), sc = 0;
        for (var i = 0; i < words.length; i++) { var w = words[i], s = 0; if (T.indexOf(w) > -1) s += 6; if (D.indexOf(w) > -1) s += 3; if (X.indexOf(w) > -1) s += 1; if (!s) return null; sc += s; }
        return { p: p, s: sc };
      }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, 30);
      ss.textContent = hits.length ? 'נמצאו ' + hits.length + ' תוצאות עבור ״' + q + '״' : 'לא נמצאו תוצאות עבור ״' + q + '״. נסו מילה אחרת, או שאלו את המומחה.';
      hits.forEach(function (h) { var li = el('li'); li.innerHTML = '<a href="' + h.p.url + '">' + escH(h.p.title) + '</a><p>' + escH(h.p.desc) + '</p>'; res.appendChild(li); });
    };
    var init = function () {
      var q = new URLSearchParams(location.search).get('q') || '';
      qi.value = q; if (q) run(q);
    };
    fetch('assets/search-index.json').then(function (r) { return r.json(); }).then(function (j) { IDX = j; init(); }).catch(function () { ss.textContent = 'החיפוש אינו זמין כרגע.'; });
    sf.addEventListener('submit', function (e) { e.preventDefault(); if (!IDX) return; var q = qi.value.trim(); history.replaceState(null, '', '?q=' + encodeURIComponent(q)); run(q); });
  }
})();
