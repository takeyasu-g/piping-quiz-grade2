
(function () {
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : '&quot;'; }); }
  function load(src, test, cb) {
    if (test()) { cb(); return; }
    var w = window.__kbWait = window.__kbWait || {};
    if (w[src]) { w[src].push(cb); return; }
    w[src] = [cb];
    var s = document.createElement('script'); s.src = src;
    s.onload = function () { var l = w[src]; w[src] = null; for (var i = 0; i < l.length; i++) l[i](); };
    s.onerror = function () { w[src] = null; };
    document.body.appendChild(s);
  }
  var DK = 'がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ', PL = 'かきくけこさしすせそたちつてとはひふへほはひふへほ';
  function hira(s) { var o = ''; for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); o += (c >= 0x30A1 && c <= 0x30F6) ? String.fromCharCode(c - 0x60) : s[i]; } return o; }
  function base(s) { s = hira(s); var o = ''; for (var i = 0; i < s.length; i++) { var j = DK.indexOf(s[i]); o += j >= 0 ? PL[j] : s[i]; } return o; }
  function same(inword, rd) {
    if (!inword) return false;
    var a = base(inword), b = base(rd.split('(')[0]);
    if (a === b) return true;
    if (a.slice(-1) === 'っ' && b.length > 1 && a.slice(0, -1) === b.slice(0, -1)) return true;
    return false;
  }
  function wordReadings(t) {
    var m = {};
    var re = /([㐀-鿿\u{20000}-\u{3ffff}々]+)\[([^\]]+)\]/gu, x;
    while ((x = re.exec(t))) { if (Array.from(x[1]).length === 1) m[x[1]] = x[2]; }
    return m;
  }
  function chips(list, cls, inword) {
    var h = '', hit = false;
    for (var i = 0; i < list.length; i++) {
      var on = same(inword, list[i]); if (on) hit = true;
      h += '<span class="' + cls + (on ? ' kb-hl' : '') + '">' + esc(list[i]) + '</span>';
    }
    return [h, hit];
  }
  function rdLine(n, inword) {
    var h = '';
    var a = chips(n[4] || [], 'kb-on', inword), b = chips(n[5] || [], 'kb-kun', inword);
    if (a[0]) h += '<div><span class="kb-lbl">ON</span>' + a[0] + '</div>';
    if (b[0]) h += '<div><span class="kb-lbl">KUN</span>' + b[0] + '</div>';
    return [h, a[1] || b[1]];
  }
  function glyph(ch, n) {
    if (n && n[8]) return '<svg viewBox="0 0 1000 1000" style="width:1em;height:1em;vertical-align:-0.12em;fill:currentColor"><path d="' + n[8] + '"/></svg>';
    if (n && n[9]) return '<span style="font-size:.6em">' + esc(n[9]) + '</span>';
    return esc(ch);
  }
  function row(ch, T, depth, R) {
    var n = T[ch]; if (!n) return '';
    var kids = n[2] || [], rds = (n[4] || []).slice(0, 1).concat((n[5] || []).slice(0, 1));
    var isRad = R && R.c === ch && !R.used;
    if (isRad) R.used = 1;
    var name = isRad ? R.name : n[1], mean = n[11] || (n[0] || '').split(',')[0];
    var info = '<span class="kb-pinfo">' + (name ? esc(name) + (mean ? ' · ' : '') : '') + '<span class="kb-dim">' + esc(mean) + '</span>' +
      (rds.length && !isRad ? ' <span class="kb-small">(' + esc(rds.join('、')) + ')</span>' : '') +
      (isRad ? '<span class="kb-tag">部首 ぶしゅ (radical)</span>' : '') + ((n[3] & 4) ? '<span class="kb-shape">memory name</span>' : '') + '</span>';
    var pc = '<span class="kb-pc">' + glyph(ch, n) + '</span>';
    if (!kids.length || (n[3] & 8) || depth > 8) return '<div class="kb-row"><span class="kb-arr"></span>' + pc + info + '</div>';
    var sub = (n[3] & 2) ? '<div class="kb-shapelbl">shape pieces (just the look, not the meaning)</div>' : '';
    for (var i = 0; i < kids.length; i++) sub += row(kids[i], T, depth + 1, R);
    return '<details class="tappable"><summary class="tappable"><div class="kb-row"><span class="kb-arr">▶</span>' + pc + info + '</div></summary><div class="kb-kids">' + sub + '</div></details>';
  }
  function wline(w) {
    return '<div class="kb-wd"><div class="kb-wm">' + esc(w[2]) + '</div><div><span class="kb-ww">' + esc(w[0]) + '</span><span class="kb-wr">' + esc(w[1]) + '</span></div></div>';
  }
  function more(ch) {
    var X = window.KM_DATA && window.KM_DATA[ch];
    if (!X) return '<div class="kb-dim">No extra data for this kanji.</div>';
    var h = '';
    if (X[2].length) {
      h += '<div class="kb-h">Common words</div>' + X[2].slice(0, 5).map(wline).join('');
      if (X[2].length > 5) h += '<details class="tappable"><summary class="tappable"><div class="kb-row"><span class="kb-arr">▶</span>more words (' + (X[2].length - 5) + ')</div></summary>' + X[2].slice(5).map(wline).join('') + '</details>';
    }
    if (X[3].length) h += '<div class="kb-h">In your decks</div>' + X[3].map(wline).join('');
    if (X[0].length) h += '<div class="kb-h">All on readings</div><div>' + X[0].map(esc).join('、') + '</div>';
    if (X[1].length) h += '<div class="kb-h">All kun readings</div><div>' + X[1].map(esc).join('、') + '</div>';
    return h;
  }
  function render(word, furi, box) {
    if (!box) return;
    var T = window.KT_DATA; if (!T) return;
    var WR = wordReadings(furi), seen = {}, html = '', eq = [];
    for (var ch of word) {
      if (seen[ch] || !T[ch] || !/[㐀-鿿\u{20000}-\u{3ffff}々]/u.test(ch)) continue;
      seen[ch] = 1;
      var n = T[ch], kids = n[2] || [], parts = '';
      var RI = n[6], R = RI ? { c: RI[0], name: RI[1], mean: RI[2] } : null;
      for (var i = 0; i < kids.length; i++) parts += row(kids[i], T, 1, R);
      if (parts && (n[3] & 2)) parts = '<details class="tappable"><summary class="tappable"><div class="kb-row"><span class="kb-arr">▶</span><span class="kb-dim">shape pieces (just the look, not the meaning)</span></div></summary><div class="kb-kids">' + parts + '</div></details>';
      var radLine = '';
      if (RI) radLine = '<div class="kb-radl"><span class="kb-tag" style="margin:0 6px 0 0">部首 ぶしゅ (radical)</span>' + (RI[3] === 1 ? esc(RI[0]) + ' ' + esc(RI[1]) + ' · this kanji is itself a radical' : esc(RI[0]) + ' ' + esc(RI[1]) + ' · ' + esc((T[RI[0]] && T[RI[0]][11]) || RI[2])) + '</div>';
      var mn = n[7] ? '<div class="kb-mn">' + (n[12] ? '' : '💡 ') + n[7] + (n[10] ? '<div class="kb-shp" data-k="' + esc(ch) + '"></div>' : '') + '</div>' : '';
      if (n[14]) mn += '<div class="kb-mn kb-snd">' + n[14] + '</div>';
      eq.push('<ruby>' + esc(ch) + '<rt>' + esc(WR[ch] || '') + '</rt></ruby> ' + esc(n[12] || (n[0] || '').split(',')[0]));
      var rl = rdLine(n, WR[ch]);
      var here = WR[ch] && !rl[1] ? '<div class="kb-here">in this word: <span class="kb-on kb-hl" style="padding:0 6px;border-radius:8px;border:1px solid">' + esc(WR[ch]) + '</span></div>' : '';
      html += '<div class="kb-card" data-k="' + esc(ch) + '">' +
        '<div class="kb-head"><span class="kb-big"><span class="kb-char" data-k="' + esc(ch) + '" onclick="event.stopPropagation();window.kbReplay(this.getAttribute(\'data-k\'))">' + esc(ch) + '</span></span>' +
        '<div class="kb-rd">' + rl[0] + here + '</div></div>' +
        (n[12] ? '<div class="kb-main">' + esc(n[12]) + '</div>' + (n[13] ? '<div class="kb-also">also: ' + esc(n[13]) + '</div>' : '') : '<div class="kb-mean">' + esc(n[0]) + '</div>') + mn + radLine +
        (parts ? '<div class="kb-parts">' + parts + '</div>' : '') +
        '<div class="kb-hint">Tap the big kanji to replay strokes · tap ▶ to see what a part is made of</div>' +
        '<details class="kb-moreb tappable" ontoggle="window.kbMore(this)"><summary class="tappable">▶ Words and all readings</summary><div class="kb-morec"></div></details>' +
        '</div>';
    }
    box.innerHTML = html ? '<div class="kb-title">Kanji breakdown</div>' + (eq.length > 1 ? '<div class="kb-eq">' + eq.join(' &nbsp;+&nbsp; ') + '</div>' : '') + '<div class="kb-grid">' + html + '</div>' : '<div class="kb-dim">No kanji in this word.</div>';
    if (window.kbShapes) { if (window.KS_DATA) window.kbShapes(); else load('kanji_strokes.js', function () { return !!window.KS_DATA; }, window.kbShapes); }
  }
  window.kbShapes = function () {
    if (!window.KS_DATA || !window.KT_DATA) return;
    var els = document.querySelectorAll('.kb-shp:not([data-done])');
    for (var e = 0; e < els.length; e++) {
      var el = els[e], ch = el.getAttribute('data-k'), n = window.KT_DATA[ch], S = window.KS_DATA[ch];
      if (!n || !n[10] || !S) continue;
      var col = {}, g = n[10], lines = '', leg = '';
      for (var a = 0; a < g.length; a++) for (var b = 0; b < g[a][0].length; b++) col[g[a][0][b] - 1] = g[a][1];
      for (var i = 0; i < S.length; i++) {
        var hx = S[i].split('|')[0], pts = [];
        for (var j = 0; j < hx.length; j += 4) pts.push(parseInt(hx.substr(j, 2), 16) + ',' + parseInt(hx.substr(j + 2, 2), 16));
        lines += '<polyline points="' + pts.join(' ') + '" style="fill:none;stroke:' + (col[i] || '#999') + ';stroke-width:14;stroke-linecap:round;stroke-linejoin:round"/>';
      }
      for (var a2 = 0; a2 < g.length; a2++) leg += '<div style="margin:2px 0"><span style="display:inline-block;width:14px;height:14px;border-radius:3px;background:' + g[a2][1] + ';margin-right:6px;vertical-align:-2px"></span>' + g[a2][2] + '</div>';
      el.innerHTML = '<div style="display:flex;gap:12px;align-items:center;margin-top:10px"><svg viewBox="0 0 256 256" style="width:110px;height:110px;flex:0 0 110px;background:rgba(128,128,128,.12);border-radius:10px">' + lines + '</svg><div style="font-size:15px;line-height:1.5;text-align:left">' + leg + '</div></div>';
      el.setAttribute('data-done', '1');
    }
  };
  function svgFor(ch) {
    var S = window.KS_DATA && window.KS_DATA[ch];
    if (!S) return '';
    var lines = '';
    for (var i = 0; i < S.length; i++) {
      var hx = S[i].split('|')[0], pts = [];
      for (var j = 0; j < hx.length; j += 4) pts.push(parseInt(hx.substr(j, 2), 16) + ',' + parseInt(hx.substr(j + 2, 2), 16));
      lines += '<polyline pathLength="1" points="' + pts.join(' ') + '" style="animation-delay:' + (i * 0.35).toFixed(2) + 's"/>';
    }
    return '<svg viewBox="0 0 256 256">' + lines + '</svg>';
  }
  window.kbReplay = function (ch) {
    load('kanji_strokes.js', function () { return !!window.KS_DATA; }, function () {
      var els = document.querySelectorAll('.kb-box .kb-char[data-k="' + ch + '"]');
      for (var i = 0; i < els.length; i++) { var s = svgFor(ch); if (s) els[i].innerHTML = s; }
    });
  };
  window.kbMore = function (d) {
    if (!d.open) return;
    var c = d.querySelector('.kb-morec'), ch = d.parentNode.getAttribute('data-k');
    if (c.getAttribute('data-done')) return;
    c.innerHTML = '<div class="kb-dim">Loading…</div>';
    load('kanji_more_f56ef15f6.js', function () { return window.KM_VER === 'f56ef15f6'; }, function () { c.innerHTML = more(ch); c.setAttribute('data-done', '1'); });
  };
  window.pqKB = function (d) {
    if (!d.open || d.getAttribute('data-done')) return;
    var box = d.querySelector('.kb-box');
    box.innerHTML = '<div class="kb-dim">Loading…</div>';
    load('kanji_tree_v3m8.js', function () { return window.KT_VER === 'v3m8'; }, function () {
      render(d.getAttribute('data-w'), d.getAttribute('data-f'), box); d.setAttribute('data-done', '1');
      load('kanji_strokes.js', function () { return !!window.KS_DATA; }, function () { window.kbShapes(); });
    });
  };
})();

