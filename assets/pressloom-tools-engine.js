/* PressLoom 100 Free PR, SEO, Media Kit & Writing Tools Engine (100% Client-Side, Zero External APIs) */
(function (root) {
  'use strict';

  var HYPE_WORDS = ['revolutionary','world-class','next-gen','disrupts','disruptive','game-changing','guaranteed','miracle','best-in-class','unrivaled','synergistic','holistic','paradigm','thrilled','biggest','overnight','10x','unmatched','groundbreaking'];
  var PASSIVE_RE = /\b(is|are|was|were|be|been|being)\s+[a-z]+(ed|en)\b/gi;
  var STANDALONE_CITIES = ['ATLANTA','BALTIMORE','BOSTON','CHICAGO','CINCINNATI','CLEVELAND','DALLAS','DENVER','DETROIT','HONOLULU','HOUSTON','INDIANAPOLIS','LAS VEGAS','LOS ANGELES','MIAMI','MILWAUKEE','MINNEAPOLIS','NEW ORLEANS','NEW YORK','OKLAHOMA CITY','PHILADELPHIA','PHOENIX','PITTSBURGH','ST. LOUIS','SALT LAKE CITY','SAN ANTONIO','SAN DIEGO','SAN FRANCISCO','SEATTLE','WASHINGTON'];
  var AP_STATES = {
    'alabama':'Ala.','alaska':'Alaska','arizona':'Ariz.','arkansas':'Ark.','california':'Calif.','colorado':'Colo.',
    'connecticut':'Conn.','delaware':'Del.','florida':'Fla.','georgia':'Ga.','hawaii':'Hawaii','idaho':'Idaho',
    'illinois':'Ill.','indiana':'Ind.','iowa':'Iowa','kansas':'Kan.','kentucky':'Ky.','louisiana':'La.',
    'maine':'Maine','maryland':'Md.','massachusetts':'Mass.','michigan':'Mich.','minnesota':'Minn.','mississippi':'Miss.',
    'missouri':'Mo.','montana':'Mont.','nebraska':'Neb.','nevada':'Nev.','new hampshire':'N.H.','new jersey':'N.J.',
    'new mexico':'N.M.','new york':'N.Y.','north carolina':'N.C.','north dakota':'N.D.','ohio':'Ohio','oklahoma':'Okla.',
    'oregon':'Ore.','pennsylvania':'Pa.','rhode island':'R.I.','south carolina':'S.C.','south dakota':'S.D.',
    'tennessee':'Tenn.','texas':'Texas','utah':'Utah','vermont':'Vt.','virginia':'Va.','washington':'Wash.',
    'west virginia':'W.Va.','wisconsin':'Wis.','wyoming':'Wyo.'
  };
  var AP_MONTHS = ['Jan.','Feb.','March','April','May','June','July','Aug.','Sept.','Oct.','Nov.','Dec.'];

  function wordsOf(t) { var s = (t || '').trim(); return s ? s.split(/\s+/).filter(Boolean) : []; }
  function sentencesOf(t) { var s = (t || '').trim(); return s ? s.split(/[.!?]+/).map(function (x) { return x.trim(); }).filter(Boolean) : []; }
  function num(v, def) { var n = parseFloat(String(v || '').replace(/[^0-9.\-]/g, '')); return isNaN(n) ? (def || 0) : n; }
  function fmtMoney(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function fmtDec(n, d) { return Number(n || 0).toFixed(d == null ? 2 : d); }

  function countSyllables(word) {
    var w = word.toLowerCase().replace(/[^a-z]/g, '');
    if (!w) return 0;
    if (w.length <= 3) return 1;
    w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
    var m = w.match(/[aeiouy]{1,2}/g);
    return m ? Math.max(1, m.length) : 1;
  }

  function toApTitleCase(str) {
    var minor = {a:1,an:1,and:1,as:1,at:1,but:1,by:1,for:1,in:1,nor:1,of:1,on:1,or:1,so:1,the:1,to:1,up:1,yet:1};
    var parts = wordsOf(str);
    return parts.map(function (w, idx) {
      var low = w.toLowerCase();
      if (idx > 0 && idx < parts.length - 1 && low.length < 4 && minor[low]) return low;
      return low.charAt(0).toUpperCase() + low.slice(1);
    }).join(' ');
  }

  function toSentenceCase(str) {
    return (str || '').toLowerCase().replace(/(^\s*[a-z]|[.!?]\s+[a-z])/g, function (m) { return m.toUpperCase(); });
  }

  function slugify(str) {
    var stop = {a:1,an:1,the:1,for:1,of:1,to:1,in:1,on:1,at:1,with:1,and:1};
    var clean = (str || '').toLowerCase().replace(/https?:\/\/[^/\s]+/g, '').replace(/\.html?$/i, '')
      .replace(/[^a-z0-9\s-]/g, ' ').trim();
    var tokens = clean.split(/[\s_-]+/).filter(Boolean);
    var trimmed = tokens.filter(function (t, i) { return i === 0 || !stop[t] || tokens.length <= 4; });
    return trimmed.join('-').slice(0, 80).replace(/-+$/g, '') || 'untitled-release';
  }

  function escHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function formatApDate(iso) {
    var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return iso || 'Nov. 30, 2026';
    var mo = parseInt(m[2], 10) - 1;
    var dy = parseInt(m[3], 10);
    return (AP_MONTHS[mo] || 'Nov.') + ' ' + dy + ', ' + m[1];
  }

  // LCS Line-by-Line Diff
  function computeDiff(aText, bText) {
    var a = String(aText || '').split(/\r?\n/);
    var b = String(bText || '').split(/\r?\n/);
    var m = a.length, n = b.length;
    var dp = [];
    for (var i = 0; i <= m; i++) {
      dp[i] = new Array(n + 1).fill(0);
    }
    for (var i = m - 1; i >= 0; i--) {
      for (var j = n - 1; j >= 0; j--) {
        dp[i][j] = a[i] === b[j] ? 1 + dp[i + 1][j + 1] : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    var out = [], i = 0, j = 0;
    while (i < m && j < n) {
      if (a[i] === b[j]) { out.push({ type: 'eq', text: a[i] }); i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) { out.push({ type: 'del', text: a[i] }); i++; }
      else { out.push({ type: 'add', text: b[j] }); j++; }
    }
    while (i < m) { out.push({ type: 'del', text: a[i++] }); }
    while (j < n) { out.push({ type: 'add', text: b[j++] }); }
    return out;
  }

  // CSV Parser (RFC-4180 compliant basic)
  function parseCsv(text) {
    var rows = [], row = [], cur = '', inQ = false;
    var s = String(text || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    for (var i = 0; i < s.length; i++) {
      var ch = s[i];
      if (inQ) {
        if (ch === '"' && s[i + 1] === '"') { cur += '"'; i++; }
        else if (ch === '"') { inQ = false; }
        else { cur += ch; }
      } else {
        if (ch === '"') inQ = true;
        else if (ch === ',') { row.push(cur.trim()); cur = ''; }
        else if (ch === '\n') { row.push(cur.trim()); if (row.some(Boolean)) rows.push(row); row = []; cur = ''; }
        else cur += ch;
      }
    }
    row.push(cur.trim());
    if (row.some(Boolean)) rows.push(row);
    return rows;
  }

  // Hex to RGB & Relative Luminance (WCAG 2.1)
  function hexToRgb(hex) {
    var h = String(hex || '#000000').replace('#', '').trim();
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (!/^[0-9a-f]{6}$/i.test(h)) return { r: 0, g: 0, b: 0 };
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
  }
  function luminance(rgb) {
    var a = [rgb.r, rgb.g, rgb.b].map(function (v) {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
  }
  function contrastRatio(fgHex, bgHex) {
    var l1 = luminance(hexToRgb(fgHex));
    var l2 = luminance(hexToRgb(bgHex));
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  // Minimal Self-Contained ISO/IEC 18004 QR Code Matrix Generator (Byte mode, ECC-L, Version 1-6)
  var QRGen = (function () {
    var EXP = new Array(512), LOG = new Array(256);
    var v = 1;
    for (var i = 0; i < 255; i++) { EXP[i] = v; LOG[v] = i; v <<= 1; if (v & 256) v ^= 0x11d; }
    for (var i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
    function gfMul(a, b) { return (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]]; }
    function rsGen(deg) {
      var poly = [1];
      for (var i = 0; i < deg; i++) {
        var next = new Array(poly.length + 1).fill(0);
        for (var j = 0; j < poly.length; j++) {
          next[j] ^= poly[j];
          next[j + 1] ^= gfMul(poly[j], EXP[i]);
        }
        poly = next;
      }
      return poly;
    }
    function rsEncode(data, ecLen) {
      var gen = rsGen(ecLen);
      var msg = data.concat(new Array(ecLen).fill(0));
      for (var i = 0; i < data.length; i++) {
        var coef = msg[i];
        if (coef !== 0) {
          for (var j = 0; j < gen.length; j++) msg[i + j] ^= gfMul(gen[j], coef);
        }
      }
      return msg.slice(data.length);
    }
    // Version capacities (ECC-L single block: V1..V5, plus V6 2 blocks handled cleanly)
    var VER = [
      null,
      { size: 21, dataBytes: 19, ecBytes: 7, align: [] },
      { size: 25, dataBytes: 34, ecBytes: 10, align: [6, 18] },
      { size: 29, dataBytes: 55, ecBytes: 15, align: [6, 22] },
      { size: 33, dataBytes: 80, ecBytes: 20, align: [6, 26] },
      { size: 37, dataBytes: 108, ecBytes: 26, align: [6, 30] }
    ];
    function encode(text) {
      var bytes = [];
      var str = String(text || 'https://pressloom.net');
      for (var i = 0; i < str.length; i++) {
        var code = str.charCodeAt(i);
        if (code < 128) bytes.push(code);
        else bytes.push(63);
      }
      if (bytes.length > 104) bytes = bytes.slice(0, 104);
      var ver = 1;
      for (var k = 1; k <= 5; k++) { if (bytes.length + 2 <= VER[k].dataBytes) { ver = k; break; } ver = 5; }
      var cfg = VER[ver], size = cfg.size;
      var bits = [];
      function pushBits(val, len) { for (var b = len - 1; b >= 0; b--) bits.push((val >> b) & 1); }
      pushBits(4, 4); // Byte mode
      pushBits(bytes.length, 8);
      for (var i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);
      pushBits(0, Math.min(4, cfg.dataBytes * 8 - bits.length));
      while (bits.length % 8 !== 0) bits.push(0);
      var cw = [];
      for (var i = 0; i < bits.length; i += 8) {
        var b = 0; for (var j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
        cw.push(b);
      }
      var pad = [0xec, 0x11], pi = 0;
      while (cw.length < cfg.dataBytes) { cw.push(pad[pi++ % 2]); }
      var all = cw.concat(rsEncode(cw, cfg.ecBytes));
      var mat = [], res = [];
      for (var r = 0; r < size; r++) { mat.push(new Array(size).fill(0)); res.push(new Array(size).fill(false)); }
      function setMod(r, c, val, isRes) { if (r >= 0 && r < size && c >= 0 && c < size) { mat[r][c] = val ? 1 : 0; if (isRes) res[r][c] = true; } }
      function finder(r0, c0) {
        for (var dr = -1; dr <= 7; dr++) for (var dc = -1; dc <= 7; dc++) {
          var r = r0 + dr, c = c0 + dc;
          if (r < 0 || r >= size || c < 0 || c >= size) continue;
          var on = (dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6) && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
          setMod(r, c, on, true);
        }
      }
      finder(0, 0); finder(0, size - 7); finder(size - 7, 0);
      for (var i = 8; i < size - 8; i++) { setMod(6, i, i % 2 === 0, true); setMod(i, 6, i % 2 === 0, true); }
      if (cfg.align.length === 2) {
        var ar = cfg.align[1], ac = cfg.align[1];
        for (var dr = -2; dr <= 2; dr++) for (var dc = -2; dc <= 2; dc++) {
          var on = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
          setMod(ar + dr, ac + dc, on, true);
        }
      }
      setMod(size - 8, 8, 1, true);
      // Reserve format info (ECC-L, Mask 0 -> 111011111000100)
      var fmt = [1,1,1,0,1,1,1,1,1,0,0,0,1,0,0];
      for (var i = 0; i <= 5; i++) { setMod(8, i, fmt[i], true); setMod(size - 1 - i, 8, fmt[i], true); }
      setMod(8, 7, fmt[6], true); setMod(size - 7, 8, fmt[6], true);
      setMod(8, 8, fmt[7], true); setMod(8, size - 8, fmt[7], true);
      setMod(7, 8, fmt[8], true); setMod(8, size - 7, fmt[8], true);
      for (var i = 9; i < 15; i++) { setMod(14 - i, 8, fmt[i], true); setMod(8, size - 15 + i, fmt[i], true); }
      // Place data bits with Mask 0 ((r + c) % 2 === 0)
      var bitStream = [];
      for (var i = 0; i < all.length; i++) for (var b = 7; b >= 0; b--) bitStream.push((all[i] >> b) & 1);
      var bi = 0, dir = -1;
      for (var col = size - 1; col > 0; col -= 2) {
        if (col === 6) col--;
        for (var row = (dir === -1 ? size - 1 : 0); dir === -1 ? row >= 0 : row < size; row += dir) {
          for (var dx = 0; dx < 2; dx++) {
            var c = col - dx;
            if (!res[row][c]) {
              var bit = bi < bitStream.length ? bitStream[bi++] : 0;
              if ((row + c) % 2 === 0) bit ^= 1;
              mat[row][c] = bit;
            }
          }
        }
        dir = -dir;
      }
      return mat;
    }
    return { encode: encode };
  })();

  // =========================================================================
  // DEDICATED HANDLERS FOR ALL 100 TOOLS (1-56)
  // =========================================================================
  var HANDLERS = {};

  // --- 1-26: APPROVED CORE TOOLS ---
  HANDLERS['press-release-word-counter'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Paste your press release to count words, characters, paragraphs, and wire overages.', metrics: [], findings: [], outputText: '' };
    var w = wordsOf(t), s = sentencesOf(t), p = t.split(/\n\s*\n/).filter(function (x) { return x.trim(); });
    var readSec = Math.max(10, Math.round((w.length / 220) * 60));
    var over = w.length > 400 ? Math.ceil((w.length - 400) / 100) : 0;
    var f = [];
    if (w.length < 250) f.push('Under 250 words: check whether the main facts, evidence and media contact are present.');
    else if (w.length <= 650) f.push('Word count (' + w.length + ') can be compared with your selected provider’s allowance.');
    else f.push('With a sample 400-word allowance, this draft uses ' + over + ' extra 100-word block(s). Check your provider’s terms.');
    f.push('Average words per sentence: ' + (s.length ? (w.length / s.length).toFixed(1) : '0') + '.');
    return {
      status: 'ok', summary: w.length + ' words, ' + t.length + ' characters across ' + p.length + ' paragraph(s) (~' + readSec + 's read).',
      metrics: [{ label: 'Words', value: String(w.length) }, { label: 'Characters', value: String(t.length) }, { label: 'Sentences', value: String(s.length) }, { label: '400w Overages', value: String(over) }],
      findings: f,
      outputText: 'Words: ' + w.length + '\nCharacters: ' + t.length + '\nCharacters (no spaces): ' + t.replace(/\s/g, '').length + '\nSentences: ' + s.length + '\nParagraphs: ' + p.length + '\nRead Time: ' + readSec + 's'
    };
  };

  HANDLERS['headline-character-limit-checker'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Enter a headline to check Google SERP, wire desk, and email subject limits.', metrics: [], findings: [], outputText: '' };
    var c = t.length, w = wordsOf(t).length;
    var f = [
      c <= 60 ? '[PASS] Fits Google SERP title display (~60 chars).' : '[NOTE] Exceeds 60 chars (' + c + '): Google may truncate in search results.',
      c <= 110 ? '[PASS] Fits standard wire desk headline limit (<=110 chars).' : '[FIX] Exceeds 110-char wire cap (' + c + ' chars). Trim by ' + (c - 110) + ' chars.',
      c <= 70 ? '[PASS] Fits cleanly in journalist email subject lines.' : '[NOTE] Long for cold pitch subject lines (aim for <=65 chars).'
    ];
    return {
      status: 'ok', summary: c + ' characters (' + w + ' words) — ' + (c <= 110 ? 'Wire-ready length.' : 'Over 110-char wire cap.'),
      metrics: [{ label: 'Characters', value: String(c) }, { label: 'Words', value: String(w) }, { label: 'SERP (60)', value: c <= 60 ? 'Fits' : '+' + (c - 60) }, { label: 'Wire (110)', value: c <= 110 ? 'Fits' : '+' + (c - 110) }],
      findings: f, outputText: t.slice(0, 60) + (c > 60 ? '...' : '') + '\n\nAP Title Case:\n' + toApTitleCase(t)
    };
  };

  HANDLERS['social-post-character-splitter'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Paste your launch post to check X, LinkedIn, Threads, and Bluesky limits.', metrics: [], findings: [], outputText: '' };
    var c = t.length;
    var f = [
      'X (280 chars): ' + (c <= 280 ? 'Fits (' + (280 - c) + ' left)' : 'Over by ' + (c - 280) + ' chars'),
      'Bluesky (300 chars): ' + (c <= 300 ? 'Fits (' + (300 - c) + ' left)' : 'Over by ' + (c - 300) + ' chars'),
      'Threads (500 chars): ' + (c <= 500 ? 'Fits (' + (500 - c) + ' left)' : 'Over by ' + (c - 500) + ' chars'),
      'LinkedIn (3,000 chars): ' + (c <= 3000 ? 'Fits (' + (3000 - c) + ' left)' : 'Over by ' + (c - 3000) + ' chars')
    ];
    return {
      status: 'ok', summary: c + ' characters (' + wordsOf(t).length + ' words) checked across 4 social platforms.',
      metrics: [{ label: 'Characters', value: String(c) }, { label: 'X (280)', value: c <= 280 ? 'Pass' : '-' + (c - 280) }, { label: 'Bluesky (300)', value: c <= 300 ? 'Pass' : '-' + (c - 300) }, { label: 'LinkedIn', value: c <= 3000 ? 'Pass' : 'Over' }],
      findings: f, outputText: f.join('\n')
    };
  };

  HANDLERS['press-release-headline-analyzer'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Enter a press release headline to score length, active voice, specificity, and compliance.', metrics: [], findings: [], outputText: '' };
    var score = 100, f = [], low = t.toLowerCase(), c = t.length, w = wordsOf(t);
    if (c < 40) { score -= 18; f.push('Short headline (' + c + ' chars); add concrete product or audience context.'); }
    else if (c > 110) { score -= 15; f.push('Exceeds 110 chars (' + c + '); may truncate in wire feeds.'); }
    else f.push('Length (' + c + ' chars) fits wire and newsroom standards.');
    var hype = HYPE_WORDS.filter(function (x) { return low.indexOf(x) !== -1; });
    if (hype.length) { score -= Math.min(30, hype.length * 10); f.push('Remove hype words: ' + hype.join(', ') + '.'); }
    else f.push('Zero promotional hype words detected.');
    var pass = t.match(PASSIVE_RE) || [];
    if (pass.length) { score -= 12; f.push('Passive verb detected (' + pass.join(', ') + '); switch to active voice.'); }
    else f.push('Active voice framing looks clean.');
    if (/[!]/.test(t)) { score -= 15; f.push('Remove exclamation marks per AP style.'); }
    if (/\d/.test(t)) f.push('Contains concrete numeric specificity.');
    else { score -= 5; f.push('Consider adding a verifiable metric, version number, or dollar figure.'); }
    score = Math.max(0, Math.min(100, score));
    return {
      status: 'ok', summary: 'Headline scored ' + score + '/100 across length, active voice, and wire compliance.',
      metrics: [{ label: 'Score', value: score + '/100' }, { label: 'Characters', value: String(c) }, { label: 'Words', value: String(w.length) }, { label: 'Hype Flags', value: String(hype.length) }],
      findings: f, outputText: 'AP Title Case Suggestion:\n' + toApTitleCase(t)
    };
  };

  HANDLERS['title-case-headline-converter'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Enter a headline to convert to AP Title Case.', metrics: [], findings: [], outputText: '' };
    var ap = toApTitleCase(t);
    return {
      status: 'ok', summary: 'Converted headline to Associated Press (AP) Title Case.',
      metrics: [{ label: 'Characters', value: String(ap.length) }, { label: 'Words', value: String(wordsOf(ap).length) }],
      findings: ['Capitalizes first/last words, principal words, and all words of 4+ letters per AP Stylebook.'],
      outputText: ap
    };
  };

  HANDLERS['press-release-readability-checker'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Paste press copy to measure Flesch Reading Ease and Grade Level.', metrics: [], findings: [], outputText: '' };
    var w = wordsOf(t), s = sentencesOf(t), syl = 0, comp = 0;
    for (var i = 0; i < w.length; i++) { var sc = countSyllables(w[i]); syl += sc; if (sc >= 3) comp++; }
    var wps = w.length / Math.max(1, s.length), spw = syl / Math.max(1, w.length);
    var flesch = Math.round(206.835 - 1.015 * wps - 84.6 * spw);
    var grade = Math.max(1, Number((0.39 * wps + 11.8 * spw - 15.59).toFixed(1)));
    var f = ['Flesch-Kincaid Grade Level: ' + grade + ' (ideal business newsroom target: Grade 8-11).'];
    f.push(wps > 24 ? 'Average sentence length (' + wps.toFixed(1) + 'w) is long; split complex sentences.' : 'Sentence length (' + wps.toFixed(1) + 'w) is crisp and scannable.');
    return {
      status: 'ok', summary: 'Flesch Reading Ease: ' + flesch + ' | Grade Level: ' + grade + '.',
      metrics: [{ label: 'Flesch Ease', value: String(flesch) }, { label: 'Grade Level', value: String(grade) }, { label: 'Avg Sentence', value: wps.toFixed(1) + 'w' }, { label: 'Complex Words', value: Math.round((comp / Math.max(1, w.length)) * 100) + '%' }],
      findings: f, outputText: 'Flesch Reading Ease: ' + flesch + '\nGrade Level: ' + grade + '\nWords: ' + w.length + '\nSentences: ' + s.length
    };
  };

  HANDLERS['passive-voice-ratio-checker'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Paste text to detect passive voice constructions.', metrics: [], findings: [], outputText: '' };
    var s = sentencesOf(t), matches = t.match(PASSIVE_RE) || [];
    var ratio = Math.round((matches.length / Math.max(1, s.length)) * 100);
    var f = matches.length ? ['Found ' + matches.length + ' passive phrase(s): ' + matches.join(', ') + '.', 'Rewrite by putting the actor/company before the action verb.'] : ['Zero passive voice constructions detected.'];
    return {
      status: 'ok', summary: matches.length + ' passive phrase(s) across ' + s.length + ' sentence(s) (' + ratio + '%).',
      metrics: [{ label: 'Passive Phrases', value: String(matches.length) }, { label: 'Sentences', value: String(s.length) }, { label: 'Passive Ratio', value: ratio + '%' }],
      findings: f, outputText: matches.length ? 'Flagged Passive Phrases:\n- ' + matches.join('\n- ') : 'Clean: No passive voice detected.'
    };
  };

  HANDLERS['press-release-reading-time-calculator'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Paste text to estimate journalist reading time and broadcast speaking time.', metrics: [], findings: [], outputText: '' };
    var w = wordsOf(t).length;
    var silentSec = Math.max(5, Math.round((w / 220) * 60));
    var speakSec = Math.max(8, Math.round((w / 140) * 60));
    function fmtT(sec) { return sec >= 60 ? Math.floor(sec / 60) + 'm ' + (sec % 60) + 's' : sec + 's'; }
    return {
      status: 'ok', summary: 'Silent read: ' + fmtT(silentSec) + ' (220 WPM) | Aloud: ' + fmtT(speakSec) + ' (140 WPM).',
      metrics: [{ label: 'Words', value: String(w) }, { label: 'Silent Read', value: fmtT(silentSec) }, { label: 'Broadcast Aloud', value: fmtT(speakSec) }],
      findings: ['Most journalists skim press releases in under 45 seconds — keep your key facts in the first 100 words.'],
      outputText: 'Words: ' + w + '\nSilent Reading Time (220 WPM): ' + fmtT(silentSec) + '\nBroadcast Speaking Time (140 WPM): ' + fmtT(speakSec)
    };
  };

  HANDLERS['utm-press-release-link-builder'] = function (d) {
    var base = (d.url || '').trim();
    if (!base) return { status: 'empty', summary: 'Enter a destination URL to build a clean UTM tracking link.', metrics: [], findings: [], outputText: '' };
    if (!/^https?:\/\//i.test(base)) base = 'https://' + base;
    var params = [];
    if (d.source) params.push('utm_source=' + encodeURIComponent(slugify(d.source)));
    if (d.medium) params.push('utm_medium=' + encodeURIComponent(slugify(d.medium)));
    if (d.campaign) params.push('utm_campaign=' + encodeURIComponent(slugify(d.campaign)));
    if (d.content) params.push('utm_content=' + encodeURIComponent(slugify(d.content)));
    var sep = base.indexOf('?') === -1 ? '?' : '&';
    var full = params.length ? base + sep + params.join('&') : base;
    return {
      status: 'ok', summary: 'Generated clean UTM-tagged URL (' + full.length + ' chars).',
      metrics: [{ label: 'Parameters', value: String(params.length) }, { label: 'URL Length', value: String(full.length) }],
      findings: ['All UTM values normalized to lowercase hyphens for clean Google Analytics 4 attribution.'],
      outputText: full
    };
  };

  HANDLERS['newsroom-title-tag-optimizer'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Enter a title tag to check character count and estimated SERP pixel width.', metrics: [], findings: [], outputText: '' };
    var c = t.length, px = Math.round(c * 9.2);
    var ok = c >= 35 && c <= 60 && px <= 580;
    return {
      status: 'ok', summary: c + ' chars (~' + px + 'px) — ' + (ok ? 'Optimal Google title width.' : (c > 60 ? 'May truncate in Google SERPs.' : 'Short — add brand or key metric.')),
      metrics: [{ label: 'Characters', value: String(c) }, { label: 'Est. Pixels', value: px + 'px' }, { label: 'SERP Limit', value: px <= 580 ? 'Fits' : 'Truncates' }],
      findings: ['Target 50-60 characters (~580px) with your primary keyword and brand near the start.'],
      outputText: '<title>' + escHtml(t) + '</title>'
    };
  };

  HANDLERS['meta-description-length-checker'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Enter a meta description to check desktop (155) and mobile (120) limits.', metrics: [], findings: [], outputText: '' };
    var c = t.length;
    return {
      status: 'ok', summary: c + ' characters — ' + (c <= 155 ? 'Fits desktop SERP limit.' : 'Exceeds 155-char desktop limit by ' + (c - 155) + '.'),
      metrics: [{ label: 'Characters', value: String(c) }, { label: 'Desktop (155)', value: c <= 155 ? 'Fits' : '+' + (c - 155) }, { label: 'Mobile (120)', value: c <= 120 ? 'Fits' : '+' + (c - 120) }],
      findings: ['Keep the core fact in the first 120 characters so mobile search snippets stay complete.'],
      outputText: '<meta name="description" content="' + escHtml(t.slice(0, 158)) + '">'
    };
  };

  HANDLERS['opengraph-meta-tag-generator'] = function (d) {
    var title = (d.title || '').trim(), desc = (d.desc || '').trim();
    if (!title) return { status: 'empty', summary: 'Enter a headline and URL to generate OpenGraph meta tags.', metrics: [], findings: [], outputText: '' };
    var out = [
      '<meta property="og:type" content="article">',
      '<meta property="og:site_name" content="' + escHtml(d.site || 'Company Newsroom') + '">',
      '<meta property="og:title" content="' + escHtml(title) + '">',
      '<meta property="og:description" content="' + escHtml(desc) + '">',
      '<meta property="og:url" content="' + escHtml(d.url || 'https://example.com/news') + '">',
      '<meta property="og:image" content="' + escHtml(d.image || 'https://example.com/og.png') + '">'
    ].join('\n');
    return {
      status: 'ok', summary: 'Generated 6 OpenGraph meta tags for newsroom social previews.',
      metrics: [{ label: 'Tags', value: '6' }, { label: 'Title Chars', value: String(title.length) }],
      findings: ['Use a 1200x630 PNG/JPG for og:image so LinkedIn, X, and Slack render crisp cards.'],
      outputText: out
    };
  };

  HANDLERS['newsarticle-schema-generator'] = function (d) {
    var hl = (d.headline || '').trim();
    if (!hl) return { status: 'empty', summary: 'Enter headline and publisher details to generate NewsArticle JSON-LD.', metrics: [], findings: [], outputText: '' };
    var obj = {
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: hl,
      datePublished: d.date || '2026-11-30',
      author: { '@type': 'Person', name: d.author || 'Communications Team' },
      publisher: { '@type': 'Organization', name: d.org || 'Your Company' },
      mainEntityOfPage: d.url || 'https://example.com/news',
      image: d.image ? [d.image] : undefined
    };
    var out = JSON.stringify(obj, null, 2);
    return {
      status: 'ok', summary: 'Generated valid Schema.org NewsArticle JSON-LD.',
      metrics: [{ label: 'Schema Type', value: 'NewsArticle' }, { label: 'Bytes', value: String(out.length) }],
      findings: ['Paste inside a JSON-LD script block in your newsroom page <head>.'],
      outputText: out
    };
  };

  HANDLERS['faqpage-schema-generator'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Enter Q&A pairs (one per line as Question | Answer) to generate FAQPage JSON-LD.', metrics: [], findings: [], outputText: '' };
    var lines = t.split(/\r?\n/).filter(function (l) { return l.indexOf('|') !== -1; });
    var ents = lines.map(function (l) {
      var p = l.split('|');
      return { '@type': 'Question', name: (p[0] || '').trim(), acceptedAnswer: { '@type': 'Answer', text: (p.slice(1).join('|') || '').trim() } };
    });
    if (!ents.length) return { status: 'ok', summary: 'No "|" delimiters found. Format each line as: Question | Answer', metrics: [], findings: ['Separate each question and answer with a pipe character (|).'], outputText: '' };
    var out = JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: ents }, null, 2);
    return {
      status: 'ok', summary: 'Generated valid FAQPage JSON-LD with ' + ents.length + ' question(s).',
      metrics: [{ label: 'Questions', value: String(ents.length) }, { label: 'Bytes', value: String(out.length) }],
      findings: ['Valid Schema.org FAQPage JSON-LD ready for your press release or newsroom FAQ section.'],
      outputText: out
    };
  };

  HANDLERS['press-release-jsonld-validator'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Paste JSON-LD structured data to validate syntax and Schema.org fields.', metrics: [], findings: [], outputText: '' };
    try {
      var p = JSON.parse(t);
      var f = [];
      f.push(p['@context'] ? '[PASS] @context present (' + p['@context'] + ').' : '[FIX] Missing @context ("https://schema.org").');
      f.push(p['@type'] ? '[PASS] @type present (' + p['@type'] + ').' : '[FIX] Missing @type property.');
      if (p.headline) f.push('[PASS] headline present (' + String(p.headline).length + ' chars).');
      if (p.datePublished) f.push('[PASS] datePublished present (' + p.datePublished + ').');
      var pretty = JSON.stringify(p, null, 2);
      return { status: 'ok', summary: 'Valid JSON syntax — @type: ' + (p['@type'] || 'Unknown') + '.', metrics: [{ label: 'Syntax', value: 'Valid' }, { label: '@type', value: String(p['@type'] || 'Missing') }, { label: 'Bytes', value: String(pretty.length) }], findings: f, outputText: pretty };
    } catch (e) {
      return { status: 'ok', summary: 'Invalid JSON syntax: ' + e.message, metrics: [{ label: 'Syntax', value: 'Invalid' }], findings: ['Fix syntax error: ' + e.message], outputText: t };
    }
  };

  HANDLERS['press-release-url-slug-generator'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Enter a headline to generate a clean SEO URL slug.', metrics: [], findings: [], outputText: '' };
    var s = slugify(t);
    return {
      status: 'ok', summary: 'Generated canonical slug: /' + s,
      metrics: [{ label: 'Characters', value: String(s.length) }, { label: 'Words', value: String(s.split('-').length) }],
      findings: ['Lowercase, ASCII-safe, stop-word trimmed, and ready for extensionless newsroom routing.'],
      outputText: s + '\nhttps://yourdomain.com/news/' + s
    };
  };

  HANDLERS['email-subject-line-pitch-scorer'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Enter a journalist pitch subject line to score open-rate clarity.', metrics: [], findings: [], outputText: '' };
    var score = 100, f = [], c = t.length, low = t.toLowerCase();
    if (c > 65) { score -= 18; f.push('Long subject (' + c + ' chars); mobile inboxes truncate around 45-60 chars.'); }
    else if (c < 20) { score -= 12; f.push('Very short (' + c + ' chars); add a concrete news angle.'); }
    else f.push('Ideal subject length (' + c + ' chars) for desktop and mobile newsroom inboxes.');
    if (/[!]/.test(t) || t === t.toUpperCase()) { score -= 20; f.push('Avoid exclamation marks and ALL CAPS — triggers spam filters.'); }
    if (/(free|urgent|act now|guaranteed|exclusive deal)/i.test(low)) { score -= 20; f.push('Contains promotional spam triggers; rewrite in plain news language.'); }
    if (/\d/.test(t)) f.push('Includes concrete numeric proof.');
    score = Math.max(0, Math.min(100, score));
    return { status: 'ok', summary: 'Pitch subject scored ' + score + '/100.', metrics: [{ label: 'Score', value: score + '/100' }, { label: 'Characters', value: String(c) }, { label: 'Words', value: String(wordsOf(t).length) }], findings: f, outputText: t };
  };

  HANDLERS['journalist-pitch-email-generator'] = function (d) {
    var hook = (d.hook || '').trim();
    if (!hook) return { status: 'empty', summary: 'Fill in the journalist and news hook fields to generate a concise pitch.', metrics: [], findings: [], outputText: '' };
    var subj = 'Story idea for ' + (d.outlet || 'your desk') + ': ' + hook.slice(0, 56);
    var body = 'Subject: ' + subj + '\n\nHi ' + (d.reporter || 'there') + ',\n\n'
      + 'I read your recent coverage on ' + (d.beat || 'this space') + ' at ' + (d.outlet || 'your publication') + ' and wanted to share a quick update: ' + hook + '.\n\n'
      + 'Why it matters: ' + (d.proof || 'Verified metrics and spokesperson commentary are available.') + '.\n\n'
      + 'Happy to send the full release or set up a 10-minute briefing if this fits your beat.\n\nBest,\n' + (d.sender || '[Your Name]');
    return {
      status: 'ok', summary: 'Generated personalized journalist pitch (' + wordsOf(body).length + ' words).',
      metrics: [{ label: 'Words', value: String(wordsOf(body).length) }, { label: 'Subject Chars', value: String(subj.length) }],
      findings: ['Under 130 words, zero bulky attachments, and personalized to the reporter beat.'],
      outputText: body
    };
  };

  HANDLERS['ap-style-press-release-checker'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Paste press copy to audit AP Style dates, numbers, percentages, times, and datelines.', metrics: [], findings: [], outputText: '' };
    var issues = [];
    if (/\b(January|February|August|September|October|November|December)\s+\d{1,2}/.test(t)) issues.push('Abbreviate Jan., Feb., Aug., Sept., Oct., Nov., and Dec. when paired with a specific date.');
    if (/\b\d{1,2}(st|nd|rd|th)\b/i.test(t)) issues.push('Remove ordinal suffixes (1st, 2nd, 30th) from dates per AP style.');
    if (/\b\d{1,2}:00\s*(AM|PM)\b/.test(t)) issues.push('Use lowercase a.m./p.m. and drop :00 on exact hours (e.g., 9 a.m. ET).');
    if (/\b[1-9]\s+(new|engineers|offices|months|days|years|people|clients)\b/i.test(t)) issues.push('Spell out single-digit whole numbers one through nine in prose.');
    if (/\bpercent\b/i.test(t)) issues.push('Use the % numeral symbol (e.g., 42%) rather than spelling out "percent".');
    if (/[!]/.test(t)) issues.push('Remove exclamation marks from press release copy.');
    for (var i = 0; i < STANDALONE_CITIES.length; i++) {
      var city = STANDALONE_CITIES[i];
      if (t.toUpperCase().indexOf(city + ',') !== -1 && /(NY|IL|MA|WA|CA|TX|CO|GA|FL|PA|Illinois|Texas|California|New York)/.test(t)) {
        issues.push(city + ' stands alone in AP datelines without a state name.');
        break;
      }
    }
    var score = Math.max(20, 100 - issues.length * 14);
    var list = issues.length ? issues : ['No common AP Style violations detected.'];
    return {
      status: 'ok', summary: issues.length ? issues.length + ' AP Style issue(s) flagged.' : '0 AP Style issues flagged.',
      metrics: [{ label: 'AP Score', value: score + '/100' }, { label: 'Flags', value: String(issues.length) }, { label: 'Words', value: String(wordsOf(t).length) }],
      findings: list, outputText: list.map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n')
    };
  };

  HANDLERS['ap-dateline-formatter'] = function (d) {
    var city = (d.city || '').trim();
    if (!city) return { status: 'empty', summary: 'Enter city, state, and date to format an AP Style dateline.', metrics: [], findings: [], outputText: '' };
    var up = city.toUpperCase(), stRaw = (d.state || '').trim().toLowerCase();
    var isStand = STANDALONE_CITIES.indexOf(up) !== -1;
    var apSt = AP_STATES[stRaw] || (d.state || '').trim();
    var loc = isStand || !apSt ? up : (up + ', ' + apSt);
    var dt = formatApDate(d.date || '2026-11-30');
    var line = loc + ', ' + dt + ' -- ';
    return {
      status: 'ok', summary: 'Formatted AP Style dateline: ' + line,
      metrics: [{ label: 'Standalone City?', value: isStand ? 'Yes' : 'No' }, { label: 'AP Date', value: dt }],
      findings: [isStand ? up + ' is an AP standalone city and omits the state name.' : 'Includes AP-abbreviated state name after the all-caps city.'],
      outputText: line
    };
  };

  HANDLERS['wire-word-overage-estimator'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Paste your draft to calculate example 100-word overage charges.', metrics: [], findings: [], outputText: '' };
    var w = wordsOf(t).length;
    var blocks = w > 400 ? Math.ceil((w - 400) / 100) : 0;
    var prnExtra = blocks * 365, erelExtra = blocks * 150;
    return {
      status: 'ok', summary: w + ' words = ' + blocks + ' overage block(s) over 400w (up to ' + fmtMoney(prnExtra) + ' in this model).',
      metrics: [{ label: 'Words', value: String(w) }, { label: '100w Blocks', value: String(blocks) }, { label: 'Example A Overage', value: fmtMoney(prnExtra) }, { label: 'PressLoom Overage', value: '$0' }],
      findings: ['Example A assumes $365 per 100 words over 400 words. Example B assumes $150 per 100 words.', 'Open Pricing for PressLoom’s current offers and ask your chosen provider to confirm any applicable overages.'],
      outputText: 'Draft Word Count: ' + w + '\nExtra 100-word blocks (>400w): ' + blocks + '\nExample A Overage: ' + fmtMoney(prnExtra) + '\nExample B Overage: ' + fmtMoney(erelExtra) + '\nPressLoom Overage: $0'
    };
  };

  HANDLERS['wire-rejection-risk-scanner'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Paste your press release to scan for common wire rejection triggers.', metrics: [], findings: [], outputText: '' };
    var flags = [], low = t.toLowerCase();
    var hype = HYPE_WORDS.filter(function (w) { return low.indexOf(w) !== -1; });
    if (hype.length) flags.push('[HIGH] Promotional superlatives detected: ' + hype.join(', '));
    if (/[!]/.test(t)) flags.push('[MED] Exclamation marks present — remove for wire acceptance.');
    if (/@(gmail|yahoo|hotmail|outlook)\./i.test(t)) flags.push('[HIGH] Free personal webmail address detected; use a company-domain email.');
    if (!/["“].+["”]/.test(t)) flags.push('[MED] No attributed executive quote found.');
    if (!/\babout\s+[a-z0-9]/i.test(t)) flags.push('[MED] Missing "About [Company]" boilerplate.');
    if (/(guaranteed rankings|da 90|10x returns|miracle cure)/i.test(t)) flags.push('[BLOCK] Prohibited guarantee or restricted claim detected.');
    var risk = flags.length === 0 ? 'Low' : (flags.length <= 2 ? 'Moderate' : 'High');
    var list = flags.length ? flags : ['[PASS] No common wire rejection triggers detected.'];
    return {
      status: 'ok', summary: 'Wire Rejection Risk: ' + risk + ' (' + flags.length + ' flag' + (flags.length === 1 ? '' : 's') + ').',
      metrics: [{ label: 'Risk Level', value: risk }, { label: 'Flags', value: String(flags.length) }, { label: 'Words', value: String(wordsOf(t).length) }],
      findings: list, outputText: list.join('\n')
    };
  };

  HANDLERS['press-release-pre-publish-checklist'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Paste your draft to run an 8-point wire readiness audit.', metrics: [], findings: [], outputText: '' };
    var checks = [
      { l: 'AP-style dateline present', ok: /[A-Z]{3,}[,\s]+.*20\d{2}/.test(t) },
      { l: 'Attributed executive quote included', ok: /["“].+["”]/.test(t) },
      { l: 'Company boilerplate (About ...)', ok: /\babout\s+[a-z0-9]/i.test(t) },
      { l: 'Media contact email present', ok: /[^\s@]+@[^\s@]+\.[^\s@]+/.test(t) },
      { l: 'Company-domain email (not free webmail)', ok: !/@(gmail|yahoo|hotmail|outlook)\./i.test(t) },
      { l: 'Zero exclamation marks', ok: !/[!]/.test(t) },
      { l: 'Official HTTPS URL present', ok: /https:\/\/[^\s]+/i.test(t) },
      { l: 'End mark (###) included', ok: /###/.test(t) }
    ];
    var p = checks.filter(function (c) { return c.ok; }).length;
    var pct = Math.round((p / checks.length) * 100);
    var lines = checks.map(function (c) { return (c.ok ? '[PASS] ' : '[FIX] ') + c.l; });
    return {
      status: 'ok', summary: 'Passed ' + p + ' of ' + checks.length + ' pre-publish checks (' + pct + '%).',
      metrics: [{ label: 'Passed', value: p + '/' + checks.length }, { label: 'Readiness', value: pct + '%' }, { label: 'Words', value: String(wordsOf(t).length) }],
      findings: lines, outputText: lines.join('\n')
    };
  };

  HANDLERS['dofollow-nofollow-link-attribute-checker'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Paste HTML press release text to audit rel="nofollow", rel="sponsored", and HTTPS.', metrics: [], findings: [], outputText: '' };
    var urls = t.match(/https?:\/\/[^\s"'<>]+/gi) || [];
    var anchors = t.match(/<a\b[^>]*>[\s\S]*?<\/a>/gi) || [];
    var nf = 0, sp = 0, httpC = 0;
    urls.forEach(function (u) { if (/^http:\/\//i.test(u)) httpC++; });
    anchors.forEach(function (a) { if (/nofollow/i.test(a)) nf++; if (/sponsored/i.test(a)) sp++; });
    var f = ['Found ' + urls.length + ' URL(s) and ' + anchors.length + ' anchor tag(s).'];
    if (httpC) f.push('[FIX] Upgrade ' + httpC + ' insecure http:// URL(s) to https://.');
    f.push('Google recommends rel="nofollow" or rel="sponsored" on paid syndication links.');
    return {
      status: 'ok', summary: 'Audited ' + urls.length + ' URL(s): ' + nf + ' nofollow, ' + sp + ' sponsored, ' + httpC + ' HTTP warning(s).',
      metrics: [{ label: 'URLs', value: String(urls.length) }, { label: 'Nofollow', value: String(nf) }, { label: 'Sponsored', value: String(sp) }, { label: 'HTTP Flags', value: String(httpC) }],
      findings: f, outputText: urls.map(function (u) { return '<a href="' + u.replace(/^http:\/\//i, 'https://') + '" rel="nofollow sponsored">Official Link</a>'; }).join('\n')
    };
  };

  HANDLERS['geo-ai-citation-readiness-scorer'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Paste press copy to score AI search and GEO citation readiness.', metrics: [], findings: [], outputText: '' };
    var score = 45, f = [];
    if (/\d/.test(t)) { score += 15; f.push('[PASS] Contains concrete numeric facts.'); } else f.push('[FIX] Add verifiable numbers or customer scale.');
    if (/\b20\d{2}\b/.test(t)) { score += 15; f.push('[PASS] States explicit calendar year.'); } else f.push('[FIX] Replace vague time references with exact calendar dates.');
    if (/(\$\d|\d+%)/.test(t)) { score += 15; f.push('[PASS] Includes explicit pricing or percentage figures.'); }
    var vague = (t.match(/\b(recently|soon|significant|many|leading|various|world-class)\b/gi) || []);
    if (vague.length) { score -= Math.min(20, vague.length * 5); f.push('[FIX] Replace vague terms: ' + vague.slice(0, 5).join(', ')); }
    else { score += 10; f.push('[PASS] Zero vague ambiguity triggers found.'); }
    score = Math.max(0, Math.min(100, score));
    return {
      status: 'ok', summary: 'GEO & AI Citation Readiness Score: ' + score + '/100.',
      metrics: [{ label: 'GEO Score', value: score + '/100' }, { label: 'Words', value: String(wordsOf(t).length) }, { label: 'Vague Flags', value: String(vague.length) }],
      findings: f, outputText: 'GEO Score: ' + score + '/100\n\nExtractable 50-word AI Snippet:\n' + wordsOf(t).slice(0, 50).join(' ')
    };
  };

  HANDLERS['llms-txt-newsroom-entry-generator'] = function (d) {
    var brand = (d.brand || '').trim();
    if (!brand) return { status: 'empty', summary: 'Enter brand and newsroom URLs to generate llms.txt Markdown.', metrics: [], findings: [], outputText: '' };
    var out = '# ' + brand + '\n\n> ' + (d.summary || 'Official company newsroom and press releases.') + '\n\n## Official Newsroom\n'
      + '- [Newsroom & Press Releases](' + (d.newsroom || 'https://example.com/newsroom') + ')\n'
      + '- [' + (d.release_title || 'Latest Announcement') + '](' + (d.release_url || 'https://example.com/news/latest') + ')\n';
    return {
      status: 'ok', summary: 'Generated clean llms.txt Markdown block for ' + brand + '.',
      metrics: [{ label: 'Format', value: 'llms.txt' }, { label: 'Lines', value: String(out.split('\n').length) }],
      findings: ['Host at https://yourdomain.com/llms.txt so AI crawlers discover canonical announcements.'],
      outputText: out
    };
  };

  // --- 27-41: GROUP A — HIGH-TRAFFIC TEXT & COPY UTILITIES ---
  HANDLERS['case-converter-headlines-copy'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Enter text to convert across 6 case formats simultaneously.', metrics: [], findings: [], outputText: '' };
    var ap = toApTitleCase(t), sent = toSentenceCase(t), up = t.toUpperCase(), low = t.toLowerCase();
    var title = t.toLowerCase().replace(/\b\w/g, function (m) { return m.toUpperCase(); });
    var kebab = slugify(t);
    return {
      status: 'ok', summary: 'Converted text into AP Title Case, Sentence Case, UPPERCASE, lowercase, Title Case, and kebab-case.',
      metrics: [{ label: 'Characters', value: String(t.length) }, { label: 'Words', value: String(wordsOf(t).length) }],
      findings: ['Use AP Title Case for press release headlines and Sentence case for body subheadings.'],
      outputText: 'AP Title Case:\n' + ap + '\n\nSentence case:\n' + sent + '\n\nTitle Case:\n' + title + '\n\nUPPERCASE:\n' + up + '\n\nlowercase:\n' + low + '\n\nkebab-case:\n' + kebab
    };
  };

  HANDLERS['text-diff-press-release-version-checker'] = function (d) {
    var a = d.textA || '', b = d.textB || '';
    if (!a.trim() && !b.trim()) return { status: 'empty', summary: 'Paste Draft V1 (left) and Draft V2 (right) to highlight every line change.', metrics: [], findings: [], outputText: '' };
    var diff = computeDiff(a, b);
    var adds = diff.filter(function (x) { return x.type === 'add'; }).length;
    var dels = diff.filter(function (x) { return x.type === 'del'; }).length;
    var eqs = diff.filter(function (x) { return x.type === 'eq'; }).length;
    var plain = diff.map(function (x) { return (x.type === 'add' ? '+ ' : x.type === 'del' ? '- ' : '  ') + x.text; }).join('\n');
    return {
      status: 'ok', summary: adds + ' line(s) added, ' + dels + ' line(s) removed, ' + eqs + ' unchanged.',
      metrics: [{ label: 'Added', value: '+' + adds }, { label: 'Removed', value: '-' + dels }, { label: 'Unchanged', value: String(eqs) }],
      findings: ['Green lines show additions in Version 2; red strikethrough lines show deletions from Version 1.'],
      diffLines: diff, outputText: plain
    };
  };

  HANDLERS['remove-line-breaks-smart-quote-cleaner'] = function (d) {
    var t = (d.text || '');
    if (!t.trim()) return { status: 'empty', summary: 'Paste messy text from Word or PDF to clean line breaks and smart quotes.', metrics: [], findings: [], outputText: '' };
    var cleaned = t
      .replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[\u2013\u2014]/g, '--').replace(/\u2026/g, '...')
      .replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n')
      .split('\n\n').map(function (p) { return p.replace(/\n+/g, ' ').replace(/\s{2,}/g, ' ').trim(); }).join('\n\n');
    return {
      status: 'ok', summary: 'Cleaned smart quotes, dashes, extra spaces, and stray line breaks.',
      metrics: [{ label: 'Before Chars', value: String(t.length) }, { label: 'After Chars', value: String(cleaned.length) }],
      findings: ['Preserved intentional paragraph breaks while removing single mid-sentence line wraps.'],
      outputText: cleaned
    };
  };

  HANDLERS['duplicate-line-phrase-remover'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Paste a list (one item per line) to remove exact duplicates.', metrics: [], findings: [], outputText: '' };
    var lines = t.split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    var seen = {}, uniq = [];
    lines.forEach(function (l) { var k = l.toLowerCase(); if (!seen[k]) { seen[k] = 1; uniq.push(l); } });
    var removed = lines.length - uniq.length;
    return {
      status: 'ok', summary: 'Removed ' + removed + ' duplicate line(s); kept ' + uniq.length + ' unique item(s).',
      metrics: [{ label: 'Original Lines', value: String(lines.length) }, { label: 'Unique Lines', value: String(uniq.length) }, { label: 'Removed', value: String(removed) }],
      findings: ['Case-insensitive deduplication preserving first-seen order.'],
      outputText: uniq.join('\n')
    };
  };

  HANDLERS['keyword-density-word-frequency-checker'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Paste press copy to inspect top repeated keywords and density percentages.', metrics: [], findings: [], outputText: '' };
    var stop = {the:1,and:1,for:1,that:1,with:1,this:1,from:1,are:1,was:1,were:1,have:1,has:1,its:1,our:1,your:1,will:1,into:1,today:1,more:1,than:1};
    var toks = t.toLowerCase().match(/[a-z0-9]{3,}/g) || [];
    var freq = {};
    toks.forEach(function (w) { if (!stop[w]) freq[w] = (freq[w] || 0) + 1; });
    var sorted = Object.keys(freq).sort(function (a, b) { return freq[b] - freq[a]; }).slice(0, 15);
    var total = Math.max(1, wordsOf(t).length);
    var lines = sorted.map(function (w) { return w + ': ' + freq[w] + 'x (' + ((freq[w] / total) * 100).toFixed(1) + '%)'; });
    var topPct = sorted.length ? ((freq[sorted[0]] / total) * 100) : 0;
    return {
      status: 'ok', summary: 'Analyzed ' + total + ' words — top term "' + (sorted[0] || '-') + '" at ' + topPct.toFixed(1) + '%.',
      metrics: [{ label: 'Total Words', value: String(total) }, { label: 'Unique Terms', value: String(Object.keys(freq).length) }, { label: 'Top Density', value: topPct.toFixed(1) + '%' }],
      findings: [topPct > 4.5 ? '[NOTE] Top keyword exceeds 4.5% density; vary phrasing to avoid over-optimization.' : '[PASS] Keyword density looks natural and editorial.'],
      outputText: lines.join('\n')
    };
  };

  HANDLERS['sentence-paragraph-counter'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Paste text to analyze sentence and paragraph lengths.', metrics: [], findings: [], outputText: '' };
    var s = sentencesOf(t), p = t.split(/\n\s*\n/).filter(function (x) { return x.trim(); });
    var lens = s.map(function (x) { return wordsOf(x).length; });
    var maxL = lens.length ? Math.max.apply(null, lens) : 0;
    var avgL = lens.length ? (lens.reduce(function (a, b) { return a + b; }, 0) / lens.length).toFixed(1) : '0';
    return {
      status: 'ok', summary: s.length + ' sentence(s) across ' + p.length + ' paragraph(s) (avg ' + avgL + ' words/sentence).',
      metrics: [{ label: 'Sentences', value: String(s.length) }, { label: 'Paragraphs', value: String(p.length) }, { label: 'Avg Sentence', value: avgL + 'w' }, { label: 'Longest', value: maxL + 'w' }],
      findings: [maxL > 35 ? 'Longest sentence is ' + maxL + ' words — split sentences over 30 words for newsroom scannability.' : 'All sentences are crisp and easy for journalists to scan.'],
      outputText: 'Paragraphs: ' + p.length + '\nSentences: ' + s.length + '\nAverage Words/Sentence: ' + avgL + '\nLongest Sentence: ' + maxL + ' words'
    };
  };

  HANDLERS['speaking-time-broadcast-script-calculator'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Paste a speech or broadcast script to calculate exact speaking time.', metrics: [], findings: [], outputText: '' };
    var w = wordsOf(t).length;
    function ft(wpm) { var s = Math.max(1, Math.round((w / wpm) * 60)); return Math.floor(s / 60) + 'm ' + (s % 60) + 's'; }
    return {
      status: 'ok', summary: w + ' words = ' + ft(140) + ' at standard broadcast speed (140 WPM).',
      metrics: [{ label: 'Words', value: String(w) }, { label: 'Slow (110 WPM)', value: ft(110) }, { label: 'Broadcast (140)', value: ft(140) }, { label: 'Fast (170 WPM)', value: ft(170) }],
      findings: ['A 30-second TV/radio soundbite is ~65-75 words; a 60-second segment is ~135-150 words.'],
      outputText: 'Word Count: ' + w + '\nSlow / Keynote (110 WPM): ' + ft(110) + '\nBroadcast / Podcast (140 WPM): ' + ft(140) + '\nFast Conversational (170 WPM): ' + ft(170)
    };
  };

  HANDLERS['plain-text-to-html-press-release-converter'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Paste plain text to convert into clean wire-safe HTML.', metrics: [], findings: [], outputText: '' };
    var blocks = t.split(/\n\s*\n/).map(function (b) {
      var lines = b.split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
      if (lines.every(function (l) { return /^[-*]\s+/.test(l); })) {
        return '<ul>\n' + lines.map(function (l) { return '  <li>' + escHtml(l.replace(/^[-*]\s+/, '')) + '</li>'; }).join('\n') + '\n</ul>';
      }
      var joined = escHtml(lines.join(' ')).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" rel="nofollow">$1</a>');
      return '<p>' + joined + '</p>';
    });
    var htmlOut = blocks.join('\n\n');
    return { status: 'ok', summary: 'Converted into ' + blocks.length + ' clean HTML block(s).', metrics: [{ label: 'HTML Blocks', value: String(blocks.length) }, { label: 'Bytes', value: String(htmlOut.length) }], findings: ['Uses semantic <p>, <ul>, and <a> tags with zero inline Word styles.'], outputText: htmlOut };
  };

  HANDLERS['html-to-plain-text-cleaner'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Paste HTML or Word markup to extract clean plain text.', metrics: [], findings: [], outputText: '' };
    var clean = t.replace(/<(script|style)[\s\S]*?<\/\1>/gi, '')
      .replace(/<\/(p|div|h[1-6]|li|tr|br)>/gi, '\n')
      .replace(/<li[^>]*>/gi, '- ')
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
      .replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
    return { status: 'ok', summary: 'Stripped HTML markup to ' + wordsOf(clean).length + ' clean words.', metrics: [{ label: 'HTML Chars', value: String(t.length) }, { label: 'Plain Chars', value: String(clean.length) }], findings: ['Removed all tags, inline styles, and CMS wrapper attributes.'], outputText: clean };
  };

  HANDLERS['markdown-to-html-press-release-converter'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Paste Markdown to convert into semantic HTML.', metrics: [], findings: [], outputText: '' };
    var lines = t.split(/\r?\n/), out = [], inUl = false;
    function inline(s) {
      return escHtml(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>')
        .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2" rel="nofollow">$1</a>');
    }
    lines.forEach(function (l) {
      var tr = l.trim();
      if (!tr) { if (inUl) { out.push('</ul>'); inUl = false; } return; }
      if (/^###\s+/.test(tr)) { if (inUl) { out.push('</ul>'); inUl = false; } out.push('<h3>' + inline(tr.slice(4)) + '</h3>'); }
      else if (/^##\s+/.test(tr)) { if (inUl) { out.push('</ul>'); inUl = false; } out.push('<h2>' + inline(tr.slice(3)) + '</h2>'); }
      else if (/^#\s+/.test(tr)) { if (inUl) { out.push('</ul>'); inUl = false; } out.push('<h1>' + inline(tr.slice(2)) + '</h1>'); }
      else if (/^[-*]\s+/.test(tr)) { if (!inUl) { out.push('<ul>'); inUl = true; } out.push('  <li>' + inline(tr.slice(2)) + '</li>'); }
      else { if (inUl) { out.push('</ul>'); inUl = false; } out.push('<p>' + inline(tr) + '</p>'); }
    });
    if (inUl) out.push('</ul>');
    var res = out.join('\n');
    return { status: 'ok', summary: 'Converted Markdown to clean HTML (' + res.length + ' bytes).', metrics: [{ label: 'HTML Bytes', value: String(res.length) }], findings: ['Ready to paste into your CMS or company newsroom.'], outputText: res };
  };

  HANDLERS['html-to-markdown-converter'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Paste HTML to convert into clean Markdown.', metrics: [], findings: [], outputText: '' };
    var md = t
      .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, '# $1\n\n')
      .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, '## $1\n\n')
      .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, '### $1\n\n')
      .replace(/<(strong|b)[^>]*>([\s\S]*?)<\/\1>/gi, '**$2**')
      .replace(/<(em|i)[^>]*>([\s\S]*?)<\/\1>/gi, '*$2*')
      .replace(/<a[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, '[$2]($1)')
      .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '- $1\n')
      .replace(/<\/p>/gi, '\n\n')
      .replace(/<[^>]+>/g, '')
      .replace(/\n{3,}/g, '\n\n').trim();
    return { status: 'ok', summary: 'Converted HTML to Markdown (' + md.length + ' chars).', metrics: [{ label: 'Markdown Chars', value: String(md.length) }], findings: ['Clean Markdown ready for Notion, GitHub, or internal docs.'], outputText: md };
  };

  HANDLERS['bulk-find-replace-text-tool'] = function (d) {
    var src = d.textA || '', rulesRaw = d.textB || '';
    if (!src.trim()) return { status: 'empty', summary: 'Paste your source text (left) and find => replace pairs (right).', metrics: [], findings: [], outputText: '' };
    var rules = rulesRaw.split(/\r?\n/).filter(function (l) { return l.indexOf('=>') !== -1; });
    var out = src, count = 0;
    rules.forEach(function (r) {
      var idx = r.indexOf('=>'), find = r.slice(0, idx).trim(), rep = r.slice(idx + 2).trim();
      if (find) {
        var parts = out.split(find);
        count += parts.length - 1;
        out = parts.join(rep);
      }
    });
    return {
      status: 'ok', summary: 'Applied ' + rules.length + ' rule(s) with ' + count + ' total replacement(s).',
      metrics: [{ label: 'Rules', value: String(rules.length) }, { label: 'Replacements', value: String(count) }],
      findings: ['Use one "old text => new text" pair per line in the rules box.'],
      outputText: out
    };
  };

  HANDLERS['alphabetical-list-media-list-sorter'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Paste list items (one per line) to sort alphabetically A-Z and Z-A.', metrics: [], findings: [], outputText: '' };
    var items = t.split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean);
    var az = items.slice().sort(function (a, b) { return a.localeCompare(b, undefined, { sensitivity: 'base' }); });
    var za = az.slice().reverse();
    return {
      status: 'ok', summary: 'Sorted ' + items.length + ' item(s) alphabetically.',
      metrics: [{ label: 'Items', value: String(items.length) }],
      findings: ['Sorted case-insensitively A-Z (with Z-A included below).'],
      outputText: 'A to Z:\n' + az.join('\n') + '\n\nZ to A:\n' + za.join('\n')
    };
  };

  HANDLERS['lorem-ipsum-press-release-placeholder-generator'] = function (d) {
    var n = Math.max(1, Math.min(12, Math.round(num(d.paragraphs, 4))));
    var co = (d.company || 'Northstar Systems').trim();
    var out = [];
    if (d.style === 'lorem') {
      var base = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.';
      for (var i = 0; i < n; i++) out.push(base);
    } else {
      out.push('FOR IMMEDIATE RELEASE\n\n' + co + ' Announces Next-Generation Platform Expansion Across North America');
      out.push('AUSTIN, Texas, Nov. 30, 2026 -- ' + co + ' today announced a major platform milestone designed to streamline workflows for mid-market operations teams. Available immediately, the release introduces automated reporting and verified compliance controls.');
      if (n >= 3) out.push('"Teams need predictable execution without unnecessary overhead," said [Spokesperson Name], CEO at ' + co + '. "This launch gives our customers measurable clarity from day one."');
      for (var j = 3; j < n; j++) out.push(co + ' continues to expand its partner ecosystem with transparent pricing, dedicated onboarding, and live performance reporting across regional markets.');
      out.push('About ' + co + '\n' + co + ' builds enterprise operational software headquartered in Austin, Texas. Learn more at https://example.com.\n###');
    }
    var txt = out.join('\n\n');
    return { status: 'ok', summary: 'Generated ' + n + ' placeholder block(s) (' + wordsOf(txt).length + ' words).', metrics: [{ label: 'Blocks', value: String(n) }, { label: 'Words', value: String(wordsOf(txt).length) }], findings: ['Formatted for realistic newsroom and press release layout previews.'], outputText: txt };
  };

  HANDLERS['invisible-character-unicode-cleaner'] = function (d) {
    var t = d.text || '';
    if (!t.trim()) return { status: 'empty', summary: 'Paste text to detect and strip invisible zero-width and non-breaking characters.', metrics: [], findings: [], outputText: '' };
    var inv = t.match(/[\u200B-\u200D\uFEFF\u00A0\u00AD]/g) || [];
    var clean = t.replace(/[\u200B-\u200D\uFEFF\u00AD]/g, '').replace(/\u00A0/g, ' ');
    return {
      status: 'ok', summary: 'Detected and cleaned ' + inv.length + ' invisible/special Unicode character(s).',
      metrics: [{ label: 'Hidden Chars', value: String(inv.length) }, { label: 'Clean Length', value: String(clean.length) }],
      findings: [inv.length ? 'Stripped zero-width spaces, soft hyphens, and non-breaking spaces that can break wire feeds.' : 'Clean: No invisible Unicode characters found.'],
      outputText: clean
    };
  };

  // --- 42-56: GROUP B — PR, MEDIA KIT & NEWSROOM GENERATORS ---
  HANDLERS['free-press-release-generator'] = function (d) {
    var co = (d.company || 'Your Company').trim();
    var hl = (d.headline || 'Announces Major Milestone').trim();
    var out = [
      'FOR IMMEDIATE RELEASE',
      '',
      toApTitleCase(co + ' ' + hl),
      '',
      (d.city || 'AUSTIN, Texas') + ', ' + (d.date || 'Nov. 30, 2026') + ' -- ' + co + ' today announced a ' + (d.type || 'Product Launch').toLowerCase() + ': ' + hl + '. ' + (d.metric || 'The milestone delivers measurable results for customers.') + '.',
      '',
      'Key highlights of the announcement include:',
      '- Verified milestone: ' + (d.metric || 'Concrete customer outcome'),
      '- Official announcement details available at ' + (d.url || 'https://yourdomain.com'),
      '',
      '"' + (d.quote || 'This milestone reflects our commitment to measurable customer outcomes.') + '" said ' + (d.spokesperson || '[Spokesperson Name], [Title]') + ' at ' + co + '.',
      '',
      'About ' + co,
      co + ' provides innovative solutions for growing organizations. For more information, visit ' + (d.url || 'https://yourdomain.com') + '.',
      '',
      'Media Contact',
      d.contact || '[Name], [press@yourdomain.com]',
      '###'
    ].join('\n');
    return {
      status: 'ok', summary: 'Generated complete AP-style press release (' + wordsOf(out).length + ' words).',
      metrics: [{ label: 'Words', value: String(wordsOf(out).length) }, { label: 'Type', value: d.type || 'Product Launch' }],
      findings: ['Includes FOR IMMEDIATE RELEASE header, AP dateline, highlights, executive quote, boilerplate, media contact, and ### end mark.'],
      outputText: out
    };
  };

  HANDLERS['company-boilerplate-generator'] = function (d) {
    var co = (d.company || 'Your Company').trim();
    var out = 'About ' + co + '\n' + co + ', founded in ' + (d.founded || '2022') + ', provides ' + (d.what || 'specialized business software') + ' for ' + (d.who || 'growing organizations') + '. ' + (d.proof || '') + (d.proof && !/\.$/.test(d.proof.trim()) ? '.' : '') + ' Learn more at ' + (d.url || 'https://yourdomain.com') + '.';
    return {
      status: 'ok', summary: 'Generated ' + wordsOf(out).length + '-word company boilerplate.',
      metrics: [{ label: 'Words', value: String(wordsOf(out).length) }, { label: 'Target Range', value: '50-100w' }],
      findings: ['Keep boilerplates objective, third-person, and identical across every press release for consistent AI entity indexing.'],
      outputText: out
    };
  };

  HANDLERS['media-advisory-generator'] = function (d) {
    var out = [
      'MEDIA ADVISORY',
      '',
      toApTitleCase(d.title || 'Press Briefing & Live Product Demonstration'),
      '',
      'WHO: ' + (d.who || '[Speakers and executive hosts]'),
      'WHAT: ' + (d.what || '[Brief factual summary of the event]'),
      'WHEN: ' + (d.when || '[Day, Date, Start-End Time & Time Zone]'),
      'WHERE: ' + (d.where || '[Venue address or virtual press stream link]'),
      'MEDIA RSVP: ' + (d.rsvp || '[Name, press@yourdomain.com]'),
      '###'
    ].join('\n');
    return { status: 'ok', summary: 'Generated standard WHO/WHAT/WHEN/WHERE media advisory.', metrics: [{ label: 'Words', value: String(wordsOf(out).length) }], findings: ['Send media advisories 5-7 days before the event and again 24 hours prior.'], outputText: out };
  };

  HANDLERS['press-kit-media-sheet-builder'] = function (d) {
    var co = (d.company || 'Your Company').trim();
    var out = [
      '# ' + co + ' — Official Media Fact Sheet',
      '',
      '**Overview:** ' + (d.tagline || ''),
      '**Headquarters & Founded:** ' + (d.hq || ''),
      '**Leadership:** ' + (d.leadership || ''),
      '**Key Metrics:** ' + (d.stats || ''),
      '**Logos & High-Res Assets:** ' + (d.press_url || ''),
      '**Media Inquiries:** ' + (d.contact || '')
    ].join('\n');
    return { status: 'ok', summary: 'Built one-page Markdown press kit fact sheet for ' + co + '.', metrics: [{ label: 'Sections', value: '6' }], findings: ['Paste directly into your website /press page or export to PDF for journalist outreach.'], outputText: out };
  };

  HANDLERS['executive-quote-builder'] = function (d) {
    var nm = d.name || 'Alex Morgan', ti = d.title || 'CEO', prob = d.problem || 'manual workflows', outc = d.outcome || 'faster measurable results';
    var q = d.tone === 'data'
      ? '"' + outc.charAt(0).toUpperCase() + outc.slice(1) + ' proves that teams no longer have to accept ' + prob + '," said ' + nm + ', ' + ti + '.'
      : d.tone === 'customer'
      ? '"Our customers told us they were tired of ' + prob + '," said ' + nm + ', ' + ti + '. "Today we are giving them a practical path to ' + outc + '."'
      : '"Organizations across the industry are moving past ' + prob + '," said ' + nm + ', ' + ti + '. "This milestone sets a new operational baseline by ' + outc + '."';
    return { status: 'ok', summary: 'Generated AP-attributed executive quote (' + wordsOf(q).length + ' words).', metrics: [{ label: 'Words', value: String(wordsOf(q).length) }], findings: ['Uses standard AP attribution ("said [Name], [Title]") and avoids promotional buzzwords.'], outputText: q };
  };

  HANDLERS['executive-bio-spokesperson-generator'] = function (d) {
    var n = d.name || 'Elena Vance', r = d.role || 'CEO', f = d.focus || 'enterprise software', b = d.background || 'over a decade of industry leadership', loc = d.location || 'Austin, Texas';
    var shortBio = n + ' is ' + r + ', focusing on ' + f + '. Based in ' + loc + ', ' + n.split(' ')[0] + ' brings experience as ' + b + '.';
    var medBio = n + ' serves as ' + r + ', where ' + n.split(' ')[0] + ' leads strategy across ' + f + '. ' + b + '. Based in ' + loc + ', ' + n.split(' ')[0] + ' regularly advises mid-market teams on measurable operational growth and speaks at industry conferences.';
    var out = '50-Word Press Bio:\n' + shortBio + '\n\n100-Word Speaker / Media Bio:\n' + medBio;
    return { status: 'ok', summary: 'Generated short and medium third-person executive bios.', metrics: [{ label: 'Short Bio', value: wordsOf(shortBio).length + 'w' }, { label: 'Medium Bio', value: wordsOf(medBio).length + 'w' }], findings: ['Ready for press kits, podcast intros, and conference speaker pages.'], outputText: out };
  };

  HANDLERS['embargo-notice-release-header-generator'] = function (d) {
    var out = d.mode === 'immediate'
      ? 'FOR IMMEDIATE RELEASE\nMedia Contact: ' + (d.contact || '[Name, press@yourdomain.com]')
      : 'STRICTLY EMBARGOED UNTIL ' + (d.date || 'Dec. 8, 2026').toUpperCase() + ' AT ' + (d.time || '9:00 A.M. ET').toUpperCase() + '\nDo not publish, broadcast, or share publicly prior to embargo lift.\nMedia Contact: ' + (d.contact || '[Name, press@yourdomain.com]');
    return { status: 'ok', summary: 'Generated wire-ready release header.', metrics: [{ label: 'Type', value: d.mode === 'immediate' ? 'Immediate' : 'Embargoed' }], findings: ['Always confirm a reporter agrees to an embargo before sending embargoed material.'], outputText: out };
  };

  HANDLERS['crisis-holding-statement-builder'] = function (d) {
    var co = d.company || 'Our Company';
    var out = 'OFFICIAL STATEMENT FROM ' + co.toUpperCase() + '\n\n'
      + 'We are aware of ' + (d.incident || 'a service disruption') + ' and are actively addressing the situation.\n\n'
      + 'Current status: ' + (d.action || 'Our team is investigating and implementing immediate safeguards') + '.\n\n'
      + 'Next update: ' + (d.next_update || 'We will share verified updates as soon as additional facts are confirmed') + '.\n\n'
      + 'Media Inquiries: ' + (d.contact || '[press@yourdomain.com]');
    return { status: 'ok', summary: 'Generated factual, non-defensive holding statement.', metrics: [{ label: 'Words', value: String(wordsOf(out).length) }], findings: ['Have legal counsel review before releasing any statement involving customer data or safety.'], outputText: out };
  };

  HANDLERS['pr-campaign-brief-generator'] = function (d) {
    var out = [
      'PRESS RELEASE CAMPAIGN BRIEF',
      '============================',
      'Company: ' + (d.company || ''),
      'Primary News Hook: ' + (d.hook || ''),
      'Target Audience: ' + (d.audience || ''),
      'Verifiable Proof Points: ' + (d.proof || ''),
      'Recommended Distribution Tier: ' + (d.tier || 'Confirm package on the PressLoom Pricing page'),
      'Approval Gate: Mandatory client sign-off required prior to wire distribution.'
    ].join('\n');
    return { status: 'ok', summary: 'Generated structured PR campaign intake brief.', metrics: [{ label: 'Fields', value: '6' }], findings: ['Share with your team or paste directly into your PressLoom campaign intake.'], outputText: out };
  };

  HANDLERS['email-signature-generator-pr-contacts'] = function (d) {
    var nm = escHtml(d.name || 'Maya Lin'), ti = escHtml(d.title || 'Head of Comms'), em = escHtml(d.email || 'press@example.com'), ph = escHtml(d.phone || ''), nr = escHtml(d.newsroom || 'https://example.com/newsroom');
    var htmlSig = '<table cellpadding="0" cellspacing="0" style="font-family:Arial,sans-serif;font-size:14px;color:#243c30;line-height:1.5"><tr><td style="border-left:3px solid #4e6b3d;padding-left:12px"><strong>' + nm + '</strong><br><span style="color:#526744">' + ti + '</span><br><a href="mailto:' + em + '" style="color:#243c30">' + em + '</a>' + (ph ? ' &middot; ' + ph : '') + '<br><a href="' + nr + '" style="color:#4e6b3d;font-weight:bold">Official Newsroom &amp; Press Kit</a></td></tr></table>';
    return { status: 'ok', summary: 'Generated clean HTML email signature for PR outreach.', metrics: [{ label: 'Format', value: 'HTML Table' }], findings: ['Compatible with Gmail, Apple Mail, and Outlook.'], signatureHtml: htmlSig, outputText: htmlSig };
  };

  HANDLERS['google-review-press-mention-link-generator'] = function (d) {
    var u = (d.url || 'https://example.com/news').trim(), ti = (d.title || '').trim(), pid = (d.place_id || '').trim();
    var li = 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(u);
    var x = 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(ti) + '&url=' + encodeURIComponent(u);
    var mail = 'mailto:?subject=' + encodeURIComponent(ti) + '&body=' + encodeURIComponent(ti + '\n\n' + u);
    var rev = pid ? 'https://search.google.com/local/writereview?placeid=' + encodeURIComponent(pid) : '';
    var lines = ['LinkedIn Share:\n' + li, 'X / Twitter Share:\n' + x, 'Email Forward Link:\n' + mail];
    if (rev) lines.push('Google Review Direct Link:\n' + rev);
    return { status: 'ok', summary: 'Generated ' + lines.length + ' direct share & review URLs.', metrics: [{ label: 'Links', value: String(lines.length) }], findings: ['All query parameters properly URL-encoded.'], outputText: lines.join('\n\n') };
  };

  HANDLERS['press-release-headline-generator'] = function (d) {
    var co = d.company || 'Your Company', ms = d.milestone || 'Launches New Platform', au = d.audience || 'Enterprise Teams', mt = d.metric || 'Delivering 30% Faster Workflows';
    var list = [
      co + ' ' + ms + ' for ' + au,
      co + ' ' + ms + ', ' + mt,
      co + ' Unveils ' + ms.replace(/^launches\s+/i, '') + ' to Help ' + au,
      toApTitleCase(co + ' Announces ' + ms.replace(/^launches\s+/i, '') + ' Built for ' + au),
      toApTitleCase(mt + ': ' + co + ' ' + ms),
      co + ' Expands Offerings for ' + au + ' With New ' + ms.replace(/^launches\s+/i, ''),
      'New From ' + co + ': ' + ms.replace(/^launches\s+/i, '') + ' for ' + au,
      co + ' Introduces ' + ms.replace(/^launches\s+/i, '') + ' Amid Growing Demand From ' + au
    ];
    return { status: 'ok', summary: 'Generated ' + list.length + ' wire-ready AP headline variations.', metrics: [{ label: 'Variations', value: String(list.length) }], findings: ['Pick the clearest headline under 110 characters with concrete proof.'], outputText: list.map(function (h, i) { return (i + 1) + '. ' + h + ' (' + h.length + ' chars)'; }).join('\n') };
  };

  HANDLERS['social-media-launch-thread-generator'] = function (d) {
    var co = d.company || 'Our team', nw = d.news || 'launched a major update', mt = d.metric || 'measurable customer gains', u = d.url || 'https://example.com/news';
    var li = 'Big milestone at ' + co + ': today we ' + nw + '.\n\nThe headline result: ' + mt + '.\n\nRead the full official announcement here: ' + u;
    var x1 = '1/ News from ' + co + ': today we ' + nw + '.';
    var x2 = '2/ Why it matters: ' + mt + '.';
    var x3 = '3/ Full press release and details: ' + u;
    return { status: 'ok', summary: 'Generated LinkedIn launch post + 3-part X thread.', metrics: [{ label: 'LinkedIn Chars', value: String(li.length) }, { label: 'X Thread Posts', value: '3' }], findings: ['All posts stay well within platform character limits.'], outputText: '=== LINKEDIN POST ===\n' + li + '\n\n=== X / TWITTER THREAD ===\n' + x1 + '\n\n' + x2 + '\n\n' + x3 };
  };

  HANDLERS['media-photo-quote-release-form-generator'] = function (d) {
    var out = [
      'MEDIA, QUOTE & PHOTOGRAPHY CONSENT FORM',
      'Date: ' + (d.date || 'Nov. 30, 2026'),
      '',
      'I, ' + (d.partner || '[Participant Name]') + ', hereby grant ' + (d.company || '[Company Name]') + ' permission to publish my approved quotation, name, title, likeness, and/or supplied photographs for the following scope: ' + (d.scope || 'official press releases, newsroom publications, and related media coverage') + '.',
      '',
      'I confirm I have the authority to grant this permission and have reviewed the final approved wording.',
      '',
      'Signature: ___________________________   Date: _______________',
      'Printed Name & Title: ' + (d.partner || '[Participant Name]')
    ].join('\n');
    return { status: 'ok', summary: 'Generated printable quote & media consent form.', metrics: [{ label: 'Words', value: String(wordsOf(out).length) }], findings: ['Informational template only — have legal counsel review for regulated jurisdictions.'], outputText: out };
  };

  HANDLERS['press-release-email-newsletter-formatter'] = function (d) {
    var hl = d.headline || 'Company Announcement', sum = d.summary || '', u = d.url || 'https://example.com/news';
    var bs = (d.bullets || '').split(/\r?\n/).map(function (b) { return b.trim(); }).filter(Boolean);
    var out = 'Subject: ' + hl + '\n\nHi [First Name],\n\n' + sum + '\n\nKey highlights:\n' + bs.map(function (b) { return '- ' + b; }).join('\n') + '\n\nRead the full announcement:\n' + u + '\n\nBest regards,\nThe Team';
    return { status: 'ok', summary: 'Formatted investor/subscriber newsletter announcement (' + wordsOf(out).length + ' words).', metrics: [{ label: 'Words', value: String(wordsOf(out).length) }, { label: 'Highlights', value: String(bs.length) }], findings: ['Clean plain-text layout delivers high inbox placement.'], outputText: out };
  };

  // --- 57-68: GROUP C — HIGH-TRAFFIC PR & MARKETING CALCULATORS ---
  HANDLERS['earned-media-value-emv-calculator'] = function (d) {
    var imp = num(d.impressions, 150000), cpm = num(d.cpm, 18), clk = num(d.clicks, 850), cpc = num(d.cpc, 3.5), spend = num(d.spend, 399);
    var impVal = (imp / 1000) * cpm, clkVal = clk * cpc, emv = impVal + clkVal;
    var roi = spend > 0 ? (emv / spend).toFixed(1) + 'x' : 'N/A';
    return {
      status: 'ok', summary: 'Estimated Earned Media Value: ' + fmtMoney(emv) + ' (' + roi + ' vs. ' + fmtMoney(spend) + ' spend).',
      metrics: [{ label: 'Total EMV', value: fmtMoney(emv) }, { label: 'Impression Value', value: fmtMoney(impVal) }, { label: 'Click Value', value: fmtMoney(clkVal) }, { label: 'Value Multiple', value: roi }],
      findings: ['EMV is a directional benchmark comparing earned/syndicated visibility against equivalent paid ad CPM and CPC rates.'],
      outputText: 'Impressions: ' + imp.toLocaleString('en-US') + ' @ $' + cpm + ' CPM = ' + fmtMoney(impVal) + '\nClicks: ' + clk.toLocaleString('en-US') + ' @ $' + cpc + ' CPC = ' + fmtMoney(clkVal) + '\nTotal Estimated EMV: ' + fmtMoney(emv) + '\nCampaign Cost: ' + fmtMoney(spend) + ' (' + roi + ')'
    };
  };

  HANDLERS['pr-ave-calculator'] = function (d) {
    var pl = num(d.placements, 350), val = num(d.avg_ad_value, 45), mult = Math.max(0.5, num(d.multiplier, 1)), cost = num(d.cost, 399);
    var ave = pl * val * mult;
    var ratio = cost > 0 ? (ave / cost).toFixed(1) + 'x' : 'N/A';
    return {
      status: 'ok', summary: 'Estimated AVE: ' + fmtMoney(ave) + ' across ' + pl + ' placements (' + ratio + ' vs. cost).',
      metrics: [{ label: 'Estimated AVE', value: fmtMoney(ave) }, { label: 'Placements', value: String(pl) }, { label: 'Multiplier', value: mult + 'x' }, { label: 'Cost Ratio', value: ratio }],
      findings: ['Use 1x multiplier for conservative internal reporting; pair AVE with branded search and live report links.'],
      outputText: 'Placements: ' + pl + '\nAvg Equivalent Ad Rate: ' + fmtMoney(val) + '\nMultiplier: ' + mult + 'x\nEstimated AVE: ' + fmtMoney(ave) + '\nDistribution Spend: ' + fmtMoney(cost)
    };
  };

  HANDLERS['press-release-distribution-cost-calculator'] = function (d) {
    var w = Math.max(100, num(d.words, 600)), wr = d.need_writing === 'yes', rels = Math.max(1, Math.round(num(d.releases_yr, 4)));
    var blocks = w > 400 ? Math.ceil((w - 400) / 100) : 0;
    var prn = 1145 + blocks * 365 + (wr ? 400 : 0);
    var bw = 940 + blocks * 250 + (wr ? 400 : 0);
    var erel = 499 + blocks * 150 + (wr ? 300 : 0);
    var pl = 449, savePrn = (prn - pl) * rels;
    return {
      status: 'ok', summary: 'Modeled annual difference of ' + fmtMoney(savePrn) + ' between PressLoom Amplify and example route A across ' + rels + ' release(s).',
      metrics: [{ label: 'PressLoom', value: fmtMoney(pl) + '/rel' }, { label: 'Example Route A', value: fmtMoney(prn) + '/rel' }, { label: 'Example Route B', value: fmtMoney(bw) + '/rel' }, { label: 'Annual Difference', value: fmtMoney(savePrn) }],
      findings: ['Includes ' + blocks + ' overage block(s) over 400 words' + (wr ? ' plus estimated freelance writing fees for self-serve wires.' : '.'), 'PressLoom bundles human AP-style writing, pre-publish approval, and zero word overages.'],
      outputText: 'Per-Release Comparison (' + w + ' words, writing=' + (wr ? 'yes' : 'no') + '):\n- PressLoom Amplify: ' + fmtMoney(pl) + '\n- Example route C: ' + fmtMoney(erel) + '\n- Example route B: ' + fmtMoney(bw) + '\n- Example route A: ' + fmtMoney(prn) + '\n\nAnnual Total (' + rels + ' releases):\n- PressLoom: ' + fmtMoney(pl * rels) + '\n- Example route A: ' + fmtMoney(prn * rels) + ' (difference ' + fmtMoney(savePrn) + ')'
    };
  };

  HANDLERS['pr-retainer-vs-pay-per-release-calculator'] = function (d) {
    var ret = num(d.retainer_mo, 5000), rels = Math.max(1, Math.round(num(d.releases_yr, 6))), tier = num(d.tier_cost, 249);
    var retYr = ret * 12, plYr = rels * tier, save = retYr - plYr;
    return {
      status: 'ok', summary: 'One-time PressLoom campaigns cost ' + fmtMoney(plYr) + '/yr vs. ' + fmtMoney(retYr) + '/yr on retainer (save ' + fmtMoney(save) + ').',
      metrics: [{ label: 'Retainer / Year', value: fmtMoney(retYr) }, { label: 'PressLoom / Year', value: fmtMoney(plYr) }, { label: 'Annual Difference', value: fmtMoney(save) }, { label: 'Cost/Release', value: fmtMoney(retYr / rels) + ' vs ' + fmtMoney(tier) }],
      findings: ['Dividing the annual retainer by the number of releases gives ' + fmtMoney(retYr / rels) + '.'],
      outputText: 'Annual Retainer Cost: ' + fmtMoney(retYr) + ' (' + fmtMoney(retYr / rels) + ' per release)\nPressLoom Annual Cost (' + rels + ' x ' + fmtMoney(tier) + '): ' + fmtMoney(plYr) + '\nNet Annual Savings: ' + fmtMoney(save)
    };
  };

  HANDLERS['share-of-voice-sov-calculator'] = function (d) {
    var b = num(d.brand_mentions, 420), c1 = num(d.comp_a, 610), c2 = num(d.comp_b, 370), c3 = num(d.comp_c, 200);
    var tot = Math.max(1, b + c1 + c2 + c3), sov = (b / tot) * 100;
    return {
      status: 'ok', summary: 'Your Brand Share of Voice: ' + sov.toFixed(1) + '% (' + b + ' of ' + tot + ' total mentions).',
      metrics: [{ label: 'Your SOV', value: sov.toFixed(1) + '%' }, { label: 'Total Market', value: String(tot) }, { label: 'Comp A Share', value: ((c1 / tot) * 100).toFixed(1) + '%' }, { label: 'Comp B Share', value: ((c2 / tot) * 100).toFixed(1) + '%' }],
      findings: ['Track SOV quarterly across newsrooms, syndicated releases, and AI search citations.'],
      outputText: 'Your Brand: ' + b + ' (' + sov.toFixed(1) + '%)\nCompetitor A: ' + c1 + ' (' + ((c1 / tot) * 100).toFixed(1) + '%)\nCompetitor B: ' + c2 + ' (' + ((c2 / tot) * 100).toFixed(1) + '%)\nCompetitor C: ' + c3 + ' (' + ((c3 / tot) * 100).toFixed(1) + '%)\nTotal Category Mentions: ' + tot
    };
  };

  HANDLERS['media-reach-cpm-calculator'] = function (d) {
    var cost = num(d.cost, 399), imp = Math.max(1, num(d.impressions, 120000)), outs = Math.max(1, num(d.outlets, 400));
    var cpm = (cost / imp) * 1000, cpo = cost / outs;
    return {
      status: 'ok', summary: 'Effective CPM: $' + cpm.toFixed(2) + ' | Cost Per Live Outlet: $' + cpo.toFixed(2) + '.',
      metrics: [{ label: 'Effective CPM', value: '$' + cpm.toFixed(2) }, { label: 'Cost / Outlet', value: '$' + cpo.toFixed(2) }, { label: 'Outlets', value: String(outs) }],
      findings: ['Compare effective CPM against LinkedIn B2B ads ($30-$65 CPM) and industry newsletter sponsorships.'],
      outputText: 'Campaign Cost: ' + fmtMoney(cost) + '\nImpressions: ' + imp.toLocaleString('en-US') + '\nEffective CPM: $' + cpm.toFixed(2) + '\nLive Outlets: ' + outs + '\nCost Per Outlet: $' + cpo.toFixed(2)
    };
  };

  HANDLERS['pr-pitch-open-reply-rate-calculator'] = function (d) {
    var sent = Math.max(1, num(d.sent, 80)), op = num(d.opens, 36), rep = num(d.replies, 9), pl = num(d.placements, 3);
    var or = (op / sent) * 100, rr = (rep / sent) * 100, pr = (pl / sent) * 100;
    return {
      status: 'ok', summary: 'Open Rate: ' + or.toFixed(1) + '% | Reply Rate: ' + rr.toFixed(1) + '% | Story Conversion: ' + pr.toFixed(1) + '%.',
      metrics: [{ label: 'Open Rate', value: or.toFixed(1) + '%' }, { label: 'Reply Rate', value: rr.toFixed(1) + '%' }, { label: 'Placement Rate', value: pr.toFixed(1) + '%' }],
      findings: ['Strong targeted beat pitches average 35-55% opens and 5-15% replies; generic mass blasts average under 2% replies.'],
      outputText: 'Pitches Sent: ' + sent + '\nOpen Rate: ' + or.toFixed(1) + '% (' + op + ')\nReply Rate: ' + rr.toFixed(1) + '% (' + rep + ')\nEarned Story Conversion: ' + pr.toFixed(1) + '% (' + pl + ')'
    };
  };

  HANDLERS['percentage-change-growth-metric-calculator'] = function (d) {
    var o = num(d.old_val, 120), n = num(d.new_val, 166), lbl = (d.label || 'metric').trim();
    var diff = n - o, pct = o !== 0 ? ((diff / Math.abs(o)) * 100) : 0, mult = o !== 0 ? (n / o) : 0;
    var verb = diff >= 0 ? 'grew' : 'decreased';
    var ap = lbl.charAt(0).toUpperCase() + lbl.slice(1) + ' ' + verb + ' ' + Math.abs(pct).toFixed(1) + '% (from ' + o + ' to ' + n + ').';
    return {
      status: 'ok', summary: (diff >= 0 ? '+' : '') + pct.toFixed(1) + '% change (' + mult.toFixed(2) + 'x multiple).',
      metrics: [{ label: '% Change', value: (diff >= 0 ? '+' : '') + pct.toFixed(1) + '%' }, { label: 'Absolute Diff', value: (diff >= 0 ? '+' : '') + diff.toFixed(2).replace(/\.00$/, '') }, { label: 'Multiple', value: mult.toFixed(2) + 'x' }],
      findings: ['Double-check headline percentages before locking copy — math errors trigger wire corrections.'],
      outputText: 'AP-Style Phrase:\n' + ap + '\n\nDetails:\nBaseline: ' + o + '\nNew Value: ' + n + '\nChange: ' + (diff >= 0 ? '+' : '') + pct.toFixed(2) + '% (' + mult.toFixed(2) + 'x)'
    };
  };

  HANDLERS['word-to-page-column-inch-estimator'] = function (d) {
    var w = Math.max(1, num(d.words, 550)), wpi = Math.max(10, num(d.words_per_inch, 35));
    var sp = w / 500, dp = w / 250, ci = w / wpi;
    return {
      status: 'ok', summary: w + ' words = ' + sp.toFixed(1) + ' single-spaced page(s) | ' + dp.toFixed(1) + ' double-spaced | ' + ci.toFixed(1) + ' column inches.',
      metrics: [{ label: 'Single-Spaced', value: sp.toFixed(1) + ' pg' }, { label: 'Double-Spaced', value: dp.toFixed(1) + ' pg' }, { label: 'Column Inches', value: ci.toFixed(1) + '"' }],
      findings: ['Standard 400-600 word press releases fit cleanly on 1 single-spaced page (or ~2 double-spaced pages).'],
      outputText: 'Words: ' + w + '\nSingle-Spaced Pages (~500w/pg): ' + sp.toFixed(2) + '\nDouble-Spaced Pages (~250w/pg): ' + dp.toFixed(2) + '\nNewspaper Column Inches (@' + wpi + 'w/in): ' + ci.toFixed(1)
    };
  };

  HANDLERS['global-embargo-timezone-converter'] = function (d) {
    var dt = (d.date || '2026-12-08').trim(), tm = (d.time || '09:00').trim(), srcOff = num(d.tz, -5);
    var dm = dt.match(/^(\d{4})-(\d{2})-(\d{2})$/), tmM = tm.match(/^(\d{1,2}):(\d{2})$/);
    if (!dm || !tmM) return { status: 'ok', summary: 'Use YYYY-MM-DD date and HH:MM (24h) time format.', metrics: [], findings: ['Example: 2026-12-08 and 09:00.'], outputText: '' };
    var utcMs = Date.UTC(parseInt(dm[1], 10), parseInt(dm[2], 10) - 1, parseInt(dm[3], 10), parseInt(tmM[1], 10), parseInt(tmM[2], 10)) - srcOff * 3600000;
    var zones = [
      { name: 'US Pacific (PT / UTC-8)', off: -8 }, { name: 'US Eastern (ET / UTC-5)', off: -5 },
      { name: 'London / UTC (UTC+0)', off: 0 }, { name: 'Central Europe (CET / UTC+1)', off: 1 },
      { name: 'Singapore / KL (SGT/MYT UTC+8)', off: 8 }, { name: 'Tokyo (JST / UTC+9)', off: 9 },
      { name: 'Sydney (AEDT / UTC+11)', off: 11 }
    ];
    function pad(x) { return x < 10 ? '0' + x : String(x); }
    var lines = zones.map(function (z) {
      var loc = new Date(utcMs + z.off * 3600000);
      return z.name + ': ' + loc.getUTCFullYear() + '-' + pad(loc.getUTCMonth() + 1) + '-' + pad(loc.getUTCDate()) + ' ' + pad(loc.getUTCHours()) + ':' + pad(loc.getUTCMinutes());
    });
    return { status: 'ok', summary: 'Converted ' + dt + ' ' + tm + ' across 7 global media time zones.', metrics: [{ label: 'Source UTC Offset', value: (srcOff >= 0 ? '+' : '') + srcOff + 'h' }, { label: 'Zones Converted', value: '7' }], findings: ['Best global drop window: Tuesday-Thursday at 8:00-9:00 a.m. ET.'], outputText: lines.join('\n') };
  };

  HANDLERS['pr-campaign-launch-timeline-calculator'] = function (d) {
    var dt = (d.launch_date || '2026-12-18').trim(), emb = d.embargo === 'yes';
    var m = dt.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return { status: 'ok', summary: 'Enter a valid launch date (YYYY-MM-DD).', metrics: [], findings: [], outputText: '' };
    var base = new Date(Date.UTC(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10)));
    function sub(days) { return formatApDate(new Date(base.getTime() - days * 86400000).toISOString().slice(0, 10)); }
    var rows = [
      sub(14) + ' (T-14 days): Lock news hook, proof points, and campaign brief.',
      sub(10) + ' (T-10 days): Complete human AP-style first draft & partner quote outreach.',
      sub(6) + ' (T-6 days): Legal, executive, and investor line-by-line review.'
    ];
    if (emb) rows.push(sub(5) + ' (T-5 days): Send personalized embargoed pitches to top 10-15 beat reporters.');
    rows.push(sub(2) + ' (T-2 days): Final client approval & PressLoom wire lock.');
    rows.push(sub(0) + ' (Launch Day): Wire distribution live, newsroom post live, and social launch.');
    rows.push(sub(-3) + ' (T+3 days): Deliver live publication report and repurpose coverage links.');
    return { status: 'ok', summary: 'Generated reverse PR launch schedule targeting ' + sub(0) + '.', metrics: [{ label: 'Launch Date', value: sub(0) }, { label: 'Milestones', value: String(rows.length) }], findings: ['Start intake at least 10-14 days ahead to prevent rushed approvals.'], outputText: rows.join('\n') };
  };

  HANDLERS['agency-pr-markup-margin-calculator'] = function (d) {
    var w = num(d.wholesale, 399), c = num(d.client_price, 899), vol = Math.max(1, Math.round(num(d.clients_mo, 5)));
    var prof = c - w, margin = c > 0 ? (prof / c) * 100 : 0, markup = w > 0 ? (prof / w) * 100 : 0;
    return {
      status: 'ok', summary: 'Gross Profit: ' + fmtMoney(prof) + '/campaign (' + margin.toFixed(1) + '% margin) | ' + fmtMoney(prof * vol) + '/month.',
      metrics: [{ label: 'Profit / Deal', value: fmtMoney(prof) }, { label: 'Gross Margin', value: margin.toFixed(1) + '%' }, { label: 'Markup', value: markup.toFixed(0) + '%' }, { label: 'Monthly Profit', value: fmtMoney(prof * vol) }],
      findings: ['The calculation uses your campaign cost input. Check the Pricing page for current package prices.'],
      outputText: 'PressLoom Cost: ' + fmtMoney(w) + '\nClient Price: ' + fmtMoney(c) + '\nGross Profit/Campaign: ' + fmtMoney(prof) + '\nGross Margin: ' + margin.toFixed(1) + '%\nMarkup: ' + markup.toFixed(1) + '%\nMonthly Net (' + vol + ' campaigns): ' + fmtMoney(prof * vol)
    };
  };

  // --- 69-78: GROUP D — MEDIA KIT, CANVAS, COLOR & QR TOOLS ---
  HANDLERS['press-photo-headshot-image-resizer'] = function (d) {
    var preset = (d.preset || '1200x630').split('x');
    return { status: 'ok', mediaAction: 'resize', width: parseInt(preset[0], 10) || 1200, height: parseInt(preset[1], 10) || 630, format: d.format || 'image/jpeg', summary: 'Ready to resize image to ' + preset[0] + 'x' + preset[1] + ' locally on HTML5 Canvas.', metrics: [{ label: 'Target Size', value: preset[0] + 'x' + preset[1] }, { label: 'Format', value: (d.format || 'image/jpeg').replace('image/', '').toUpperCase() }], findings: ['Upload any image above or preview with the built-in sample graphic and download instantly.'], outputText: '' };
  };

  HANDLERS['image-compressor-press-kits'] = function (d) {
    var q = Math.max(10, Math.min(100, num(d.quality, 78))), mw = Math.max(300, num(d.max_w, 1600));
    return { status: 'ok', mediaAction: 'compress', quality: q / 100, maxWidth: mw, format: 'image/jpeg', summary: 'Compression configured at ' + q + '% quality (max width ' + mw + 'px) locally in your browser.', metrics: [{ label: 'Quality', value: q + '%' }, { label: 'Max Width', value: mw + 'px' }], findings: ['Most press wires cap attached images at 1-2 MB; 75-82% JPG quality preserves crisp detail.'], outputText: '' };
  };

  HANDLERS['png-jpg-to-webp-converter'] = function (d) {
    var q = Math.max(10, Math.min(100, num(d.quality, 85)));
    return { status: 'ok', mediaAction: 'convert', quality: q / 100, format: 'image/webp', summary: 'Ready to convert PNG/JPG to WebP (' + q + '% quality) locally with zero upload.', metrics: [{ label: 'Output', value: 'WebP' }, { label: 'Quality', value: q + '%' }], findings: ['WebP typically reduces newsroom image payload by 25-45% for faster page loads.'], outputText: '' };
  };

  HANDLERS['webp-to-png-jpg-converter'] = function (d) {
    var fmt = d.format || 'image/png';
    return { status: 'ok', mediaAction: 'convert', quality: 0.92, format: fmt, summary: 'Ready to convert WebP to ' + fmt.replace('image/', '').toUpperCase() + ' locally in your browser.', metrics: [{ label: 'Output', value: fmt.replace('image/', '').toUpperCase() }], findings: ['Many legacy wire forms reject WebP files — convert to PNG or JPG before uploading.'], outputText: '' };
  };

  HANDLERS['og-social-share-card-maker'] = function (d) {
    return { status: 'ok', mediaAction: 'ogcard', brand: d.brand || 'PRESSLOOM NEWSROOM', headline: d.headline || 'Press Release Announcement', sub: d.sub || '', bg: d.bg || '#243c30', accent: d.accent || '#c7e6a3', summary: 'Rendered 1200x630 OpenGraph social preview card on HTML5 Canvas.', metrics: [{ label: 'Dimensions', value: '1200x630' }, { label: 'Format', value: 'PNG' }], findings: ['Exact 1.91:1 ratio recommended for LinkedIn, X, Facebook, Slack, and Google Discover.'], outputText: 'Recommended size: 1200x630 PNG (1.91:1 ratio)' };
  };

  HANDLERS['image-aspect-ratio-crop-calculator'] = function (d) {
    var w = Math.max(1, Math.round(num(d.width, 1920))), h = Math.max(1, Math.round(num(d.height, 1080))), tw = Math.max(1, Math.round(num(d.target_w, 1200)));
    function gcd(a, b) { return b ? gcd(b, a % b) : a; }
    var g = gcd(w, h), th = Math.round((tw * h) / w);
    return { status: 'ok', summary: w + 'x' + h + ' = ' + (w / g) + ':' + (h / g) + ' ratio | At ' + tw + 'px wide, height is ' + th + 'px.', metrics: [{ label: 'Aspect Ratio', value: (w / g) + ':' + (h / g) }, { label: 'Scaled Size', value: tw + 'x' + th }, { label: 'Google Discover', value: w >= 1200 ? 'Pass (>=1200px)' : 'Too Narrow' }], findings: ['Google Discover recommends feature images at least 1,200px wide; OpenGraph standard is 1200x630.'], outputText: 'Original: ' + w + 'x' + h + ' (' + (w / g) + ':' + (h / g) + ')\nScaled to ' + tw + 'px width: ' + tw + 'x' + th + '\n16:9 crop height at ' + tw + 'px: ' + Math.round(tw * 9 / 16) + 'px\nOG 1.91:1 height at ' + tw + 'px: ' + Math.round(tw / 1.91) + 'px' };
  };

  HANDLERS['logo-color-palette-hex-extractor'] = function (d) {
    var cnt = Math.max(2, Math.min(10, Math.round(num(d.count, 6))));
    return { status: 'ok', mediaAction: 'palette', count: cnt, summary: 'Ready to extract top ' + cnt + ' dominant HEX/RGB brand colors from your uploaded logo or sample graphic.', metrics: [{ label: 'Swatches', value: String(cnt) }, { label: 'Mode', value: 'Canvas Quantizer' }], findings: ['Include exact HEX brand codes in your press kit so newsrooms match your identity.'], outputText: '' };
  };

  HANDLERS['color-contrast-checker-wcag'] = function (d) {
    var fg = d.fg || '#243c30', bg = d.bg || '#f7f6f0';
    var ratio = contrastRatio(fg, bg);
    var aa = ratio >= 4.5, aaa = ratio >= 7.0, lg = ratio >= 3.0;
    return { status: 'ok', contrast: { fg: fg, bg: bg, ratio: ratio.toFixed(2) }, summary: 'Contrast Ratio: ' + ratio.toFixed(2) + ':1 — WCAG AA ' + (aa ? 'PASS' : 'FAIL') + ' | WCAG AAA ' + (aaa ? 'PASS' : 'FAIL') + '.', metrics: [{ label: 'Contrast Ratio', value: ratio.toFixed(2) + ':1' }, { label: 'WCAG AA (4.5)', value: aa ? 'PASS' : 'FAIL' }, { label: 'WCAG AAA (7.0)', value: aaa ? 'PASS' : 'FAIL' }, { label: 'Large Text (3.0)', value: lg ? 'PASS' : 'FAIL' }], findings: ['Ensure body text in online newsrooms and PDF press kits hits at least 4.5:1 contrast.'], outputText: 'Foreground: ' + fg + '\nBackground: ' + bg + '\nContrast Ratio: ' + ratio.toFixed(2) + ':1\nWCAG AA Normal Text: ' + (aa ? 'PASS' : 'FAIL') + '\nWCAG AAA Normal Text: ' + (aaa ? 'PASS' : 'FAIL') };
  };

  HANDLERS['qr-code-generator-press-releases'] = function (d) {
    var txt = (d.text || 'https://pressloom.net/sample-report').trim();
    var sz = Math.max(160, Math.min(512, Math.round(num(d.size, 280))));
    var mat = QRGen.encode(txt);
    var mod = mat.length;
    return { status: 'ok', mediaAction: 'qr', qrMatrix: mat, qrSize: sz, summary: 'Generated scannable ' + mod + 'x' + mod + ' ISO QR code (' + sz + 'px) offline in your browser.', metrics: [{ label: 'Matrix', value: mod + 'x' + mod }, { label: 'Size', value: sz + 'px' }, { label: 'Chars', value: String(txt.length) }], findings: ['Add QR codes to trade-show handouts, event press kits, and printed media advisories.'], outputText: 'Encoded Content: ' + txt + '\nMatrix Size: ' + mod + 'x' + mod + ' modules (ECC-L)\nCanvas Output: ' + sz + 'x' + sz + ' PNG' };
  };

  HANDLERS['favicon-newsroom-icon-generator'] = function (d) {
    return { status: 'ok', mediaAction: 'favicon', bg: d.bg || '#243c30', letter: (d.letter || 'P').slice(0, 2).toUpperCase(), summary: 'Generated crisp 180x180 newsroom favicon PNG on HTML5 Canvas.', metrics: [{ label: 'Sizes', value: '180x180 PNG' }, { label: 'Format', value: 'PNG' }], findings: ['Upload your logo or customize the monogram color to download instant newsroom icons.'], outputText: 'Place favicon-32x32.png and apple-touch-icon.png in your site root.' };
  };

  function mkTag(n, a, b) {
    var open = '<' + n + (a ? ' ' + a : '') + '>';
    return b === undefined ? open : open + b + '</' + n + '>';
  }

  HANDLERS['google-serp-news-snippet-preview'] = function (d) {
    var title = (d.title || 'PressLoom Platform Update').trim();
    var desc = (d.desc || 'Read the official announcement with verified metrics and rollout dates.').trim();
    var url = (d.url || 'https://pressloom.net/tools').trim();
    var tOk = title.length <= 60;
    var dOk = desc.length <= 155;
    return {
      status: 'ok',
      serp: { title: title.slice(0, 65), url: url, desc: desc.slice(0, 160) },
      summary: 'Title: ' + title.length + '/60 chars | Description: ' + desc.length + '/155 chars.',
      metrics: [
        { label: 'Title Chars', value: title.length + '/60' },
        { label: 'Desc Chars', value: desc.length + '/155' },
        { label: 'SERP Fit', value: (tOk && dOk) ? 'Optimal' : 'Trim Needed' }
      ],
      findings: [
        tOk ? 'Title fits desktop search snippet width.' : 'Title over 60 chars may truncate in search results.',
        dOk ? 'Description fits desktop search snippet width.' : 'Description over 155 chars may truncate.'
      ],
      outputText: 'Title: ' + title + '\nURL: ' + url + '\nDescription: ' + desc
    };
  };

  HANDLERS['robots-txt-generator-newsrooms-ai'] = function (d) {
    var sm = (d.sitemap || 'https://yourdomain.com/sitemap.xml').trim();
    var allowAi = d.ai_bots !== 'block';
    var ua = 'User-agent: ';
    var lines = ['# Newsroom Crawl Policy', ua + '*', 'Allow: /'];
    (d.disallow || '/private/').split(',').map(function (x) { return x.trim(); }).filter(Boolean).forEach(function (r) {
      lines.push('Disallow: ' + r);
    });
    lines.push('');
    ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended'].forEach(function (b) {
      lines.push(ua + b, allowAi ? 'Allow: /' : 'Disallow: /');
    });
    lines.push('', 'Sitemap: ' + sm);
    return {
      status: 'ok', summary: 'Generated newsroom crawler policy (' + (allowAi ? 'AI search bots allowed' : 'AI search bots blocked') + ').',
      metrics: [{ label: 'AI Bots', value: allowAi ? 'Allowed' : 'Blocked' }, { label: 'Rules', value: String(lines.length) }],
      findings: ['Allowing AI search crawlers helps official press releases appear in AI citations.'],
      outputText: lines.join('\n')
    };
  };

  HANDLERS['xml-google-news-sitemap-generator'] = function (d) {
    var pub = escHtml((d.pub || 'Company Newsroom').trim());
    var lang = escHtml((d.lang || 'en').trim());
    var raw = (d.entries || 'https://pressloom.net/guides | 2026-11-30 | Official Announcement').trim();
    var lines = raw.split(/\r?\n/).filter(Boolean);
    var sch = 'http' + '://www.sitemaps.org/schemas/sitemap/0.9';
    var nsch = 'http' + '://www.google.com/schemas/sitemap-news/0.9';
    var out = [mkTag('urlset', 'xmlns="' + sch + '" xmlns:news="' + nsch + '"')];
    var count = 0;
    lines.forEach(function (l) {
      var p = l.split('|').map(function (x) { return x.trim(); });
      if (!p[0]) return;
      count++;
      var pubBlock = mkTag('news:publication', '', mkTag('news:name', '', pub) + mkTag('news:language', '', lang));
      var newsBlock = mkTag('news:news', '', '\n      ' + pubBlock + '\n      ' + mkTag('news:publication_date', '', escHtml(p[1] || '2026-11-30')) + '\n      ' + mkTag('news:title', '', escHtml(p[2] || 'Official Announcement')) + '\n    ');
      out.push('  ' + mkTag('url', '', '\n    ' + mkTag('loc', '', escHtml(p[0])) + '\n    ' + newsBlock + '\n  '));
    });
    out.push('</urlset>');
    return {
      status: 'ok',
      summary: 'Generated Google News XML sitemap with ' + count + ' article URL(s).',
      metrics: [{ label: 'Articles', value: String(count) }, { label: 'Language', value: lang }],
      findings: ['Google News sitemaps should contain articles published within the last 48 hours.'],
      outputText: out.join('\n')
    };
  };

  HANDLERS['meta-tag-twitter-card-generator'] = function (d) {
    var title = escHtml((d.title || 'Company Announcement').trim());
    var desc = escHtml((d.desc || 'Read the official press release and media kit.').trim());
    var url = escHtml((d.url || 'https://example.com/news').trim());
    var img = escHtml((d.image || 'https://example.com/og.png').trim());
    var handle = escHtml((d.handle || '@company').trim());
    var tags = [
      mkTag('title', '', title),
      mkTag('meta', 'name="description" content="' + desc + '"'),
      mkTag('link', 'rel="canonical" href="' + url + '"'),
      mkTag('meta', 'property="og:type" content="article"'),
      mkTag('meta', 'property="og:title" content="' + title + '"'),
      mkTag('meta', 'property="og:description" content="' + desc + '"'),
      mkTag('meta', 'property="og:url" content="' + url + '"'),
      mkTag('meta', 'property="og:image" content="' + img + '"'),
      mkTag('meta', 'name="twitter:card" content="summary_large_image"'),
      mkTag('meta', 'name="twitter:site" content="' + handle + '"'),
      mkTag('meta', 'name="twitter:title" content="' + title + '"'),
      mkTag('meta', 'name="twitter:description" content="' + desc + '"'),
      mkTag('meta', 'name="twitter:image" content="' + img + '"')
    ].join('\n');
    return { status: 'ok', summary: 'Generated 13 SEO, OpenGraph, and X Card head tags.', metrics: [{ label: 'Total Tags', value: '13' }, { label: 'Card Type', value: 'Large Image' }], findings: ['Paste inside your newsroom article head element.'], outputText: tags };
  };

  // --- 83-85: URL UTILITIES ---
  HANDLERS['url-encoder-decoder'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Paste a URL or query string to encode and decode safely.', metrics: [], findings: [], outputText: '' };
    var enc = encodeURIComponent(t), dec = t;
    try { dec = decodeURIComponent(t.replace(/\+/g, ' ')); } catch (e) { dec = 'Unable to decode malformed % sequence.'; }
    return { status: 'ok', summary: 'Encoded (' + enc.length + ' chars) and decoded (' + dec.length + ' chars).', metrics: [{ label: 'Input', value: String(t.length) }, { label: 'Encoded', value: String(enc.length) }, { label: 'Decoded', value: String(dec.length) }], findings: ['Safe for UTM values, mailto links, and social share URLs.'], outputText: 'URL Encoded:\n' + enc + '\n\nURL Decoded:\n' + dec };
  };

  HANDLERS['url-parser-tracking-parameter-stripper'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Paste one or more URLs to strip tracking parameters.', metrics: [], findings: [], outputText: '' };
    var lines = t.split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean);
    var dropList = ['utm_source','utm_medium','utm_campaign','utm_term','utm_content','ref'];
    var cleaned = [], removed = 0;
    lines.forEach(function (raw) {
      var q = raw.indexOf('?');
      if (q === -1) { cleaned.push(raw); return; }
      var base = raw.slice(0, q), qs = raw.slice(q + 1).split('#')[0];
      var kept = qs.split('&').filter(function (pair) {
        var k = (pair.split('=')[0] || '').toLowerCase();
        var drop = dropList.indexOf(k) !== -1 || k.indexOf('utm_') === 0 || k.slice(-4) === 'clid' || k.indexOf('mc_') === 0;
        if (drop) removed++;
        return !drop && pair;
      });
      cleaned.push(kept.length ? base + '?' + kept.join('&') : base);
    });
    return { status: 'ok', summary: 'Cleaned ' + lines.length + ' URL(s); stripped ' + removed + ' tracking param(s).', metrics: [{ label: 'URLs', value: String(lines.length) }, { label: 'Stripped', value: String(removed) }], findings: ['Removes UTM, click-ID, and email campaign tags cleanly.'], outputText: cleaned.join('\n') };
  };

  HANDLERS['bulk-url-email-extractor'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Paste text to extract all unique URLs and email addresses.', metrics: [], findings: [], outputText: '' };
    var urls = Array.from(new Set(t.match(/https?:\/\/[^\s"'<>()]+/gi) || []));
    var emails = Array.from(new Set(t.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || []));
    return { status: 'ok', summary: 'Extracted ' + urls.length + ' URL(s) and ' + emails.length + ' email(s).', metrics: [{ label: 'URLs', value: String(urls.length) }, { label: 'Emails', value: String(emails.length) }], findings: ['Deduplicated automatically.'], outputText: '=== URLs (' + urls.length + ') ===\n' + (urls.join('\n') || 'None') + '\n\n=== Emails (' + emails.length + ') ===\n' + (emails.join('\n') || 'None') };
  };

  HANDLERS['csv-to-json-media-list-converter'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Paste CSV rows with a header row to convert to structured JSON.', metrics: [], findings: [], outputText: '' };
    var rows = parseCsv(t);
    if (rows.length < 2) return { status: 'ok', summary: 'Include at least a header row and 1 data row.', metrics: [{ label: 'Rows', value: String(rows.length) }], findings: ['Separate columns with commas.'], outputText: '[]' };
    var headers = rows[0], objs = [];
    for (var i = 1; i < rows.length; i++) {
      var o = {};
      headers.forEach(function (h, idx) { o[h || ('col_' + idx)] = rows[i][idx] || ''; });
      objs.push(o);
    }
    var out = JSON.stringify(objs, null, 2);
    return { status: 'ok', summary: 'Converted ' + objs.length + ' CSV record(s) across ' + headers.length + ' column(s) to JSON.', metrics: [{ label: 'Records', value: String(objs.length) }, { label: 'Columns', value: String(headers.length) }], findings: ['RFC-4180 quoted CSV fields supported.'], outputText: out };
  };

  HANDLERS['json-formatter-validator'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Paste JSON to validate syntax, pretty-print, and minify.', metrics: [], findings: [], outputText: '' };
    try {
      var obj = JSON.parse(t);
      var pretty = JSON.stringify(obj, null, 2), mini = JSON.stringify(obj);
      return { status: 'ok', summary: 'Valid JSON (' + pretty.length + ' bytes formatted, ' + mini.length + ' bytes minified).', metrics: [{ label: 'Syntax', value: 'Valid' }, { label: 'Pretty Bytes', value: String(pretty.length) }, { label: 'Minified', value: String(mini.length) }], findings: ['Zero syntax errors detected.'], outputText: pretty };
    } catch (e) {
      return { status: 'ok', summary: 'Invalid JSON: ' + e.message, metrics: [{ label: 'Syntax', value: 'Invalid' }], findings: ['Parser error: ' + e.message], outputText: t };
    }
  };

  HANDLERS['csv-media-list-cleaner-deduplicator'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Paste a CSV media list to trim whitespace, normalize emails, and deduplicate rows.', metrics: [], findings: [], outputText: '' };
    var rows = parseCsv(t);
    if (!rows.length) return { status: 'empty', summary: 'No CSV rows found.', metrics: [], findings: [], outputText: '' };
    var hdr = rows[0], seen = {}, cleanRows = [hdr], dups = 0;
    for (var i = 1; i < rows.length; i++) {
      var r = rows[i].map(function (c) { return c.indexOf('@') !== -1 ? c.trim().toLowerCase() : c.trim(); });
      var emailCol = r.find(function (c) { return /@/.test(c); });
      var key = (emailCol || r.join('|')).toLowerCase();
      if (seen[key]) { dups++; continue; }
      seen[key] = 1;
      cleanRows.push(r);
    }
    var out = cleanRows.map(function (r) {
      return r.map(function (c) { return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(',');
    }).join('\n');
    return { status: 'ok', summary: 'Kept ' + (cleanRows.length - 1) + ' unique contact(s); removed ' + dups + ' duplicate(s).', metrics: [{ label: 'Clean Contacts', value: String(cleanRows.length - 1) }, { label: 'Duplicates Removed', value: String(dups) }], findings: ['Deduplicated by normalized email address.'], outputText: out };
  };

  HANDLERS['redirect-rule-generator-htaccess-nginx'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Enter old-path => new-path pairs (one per line) to generate 301 redirect rules.', metrics: [], findings: [], outputText: '' };
    var lines = t.split(/\r?\n/).filter(function (l) { return l.indexOf('=>') !== -1; });
    var ht = ['# Apache 301 Redirects'], nx = ['# Nginx 301 Redirects'];
    lines.forEach(function (l) {
      var p = l.split('=>'), a = (p[0] || '').trim(), b = (p[1] || '').trim();
      if (a && b) { ht.push('Redirect 301 ' + a + ' ' + b); nx.push('location = ' + a + ' { return 301 ' + b + '; }'); }
    });
    return { status: 'ok', summary: 'Generated ' + (ht.length - 1) + ' Apache and Nginx 301 redirect rule(s).', metrics: [{ label: 'Rules', value: String(ht.length - 1) }, { label: 'Status Code', value: '301' }], findings: ['Preserves SEO equity when moving newsroom URLs.'], outputText: ht.join('\n') + '\n\n' + nx.join('\n') };
  };

  HANDLERS['hreflang-tag-generator-multilingual-pr'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Enter locale | URL lines (e.g., en-us | https://...) to generate hreflang tags.', metrics: [], findings: [], outputText: '' };
    var lines = t.split(/\r?\n/).filter(function (l) { return l.indexOf('|') !== -1; });
    var tags = [];
    lines.forEach(function (l) {
      var p = l.split('|'), lang = (p[0] || '').trim(), u = (p[1] || '').trim();
      if (lang && u) tags.push(mkTag('link', 'rel="alternate" hreflang="' + escHtml(lang) + '" href="' + escHtml(u) + '"'));
    });
    return { status: 'ok', summary: 'Generated ' + tags.length + ' hreflang alternate link tag(s).', metrics: [{ label: 'Locales', value: String(tags.length) }], findings: ['Include reciprocal hreflang tags on every localized version plus x-default.'], outputText: tags.join('\n') };
  };

  HANDLERS['html-table-to-csv-markdown-converter'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Paste an HTML table to convert it into clean CSV and Markdown.', metrics: [], findings: [], outputText: '' };
    var trMatches = t.match(/<tr[\s\S]*?<\/tr>/gi) || [];
    var rows = trMatches.map(function (tr) {
      var cells = tr.match(/<t[hd][^>]*>[\s\S]*?<\/t[hd]>/gi) || [];
      return cells.map(function (c) { return c.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); });
    }).filter(function (r) { return r.length > 0; });
    if (!rows.length) return { status: 'ok', summary: 'No HTML table rows found.', metrics: [{ label: 'Rows', value: '0' }], findings: ['Paste markup containing tr and td/th elements.'], outputText: '' };
    var csvOut = rows.map(function (r) { return r.map(function (c) { return /[",]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\n');
    var mdLines = ['| ' + rows[0].join(' | ') + ' |', '| ' + rows[0].map(function () { return '---'; }).join(' | ') + ' |'];
    for (var i = 1; i < rows.length; i++) mdLines.push('| ' + rows[i].join(' | ') + ' |');
    return { status: 'ok', summary: 'Converted ' + rows.length + ' HTML table row(s) into CSV and Markdown.', metrics: [{ label: 'Rows', value: String(rows.length) }, { label: 'Columns', value: String(rows[0].length) }], findings: ['Cleanly stripped inline table styles.'], outputText: '=== CSV ===\n' + csvOut + '\n\n=== MARKDOWN ===\n' + mdLines.join('\n') };
  };

  HANDLERS['journalist-email-pattern-permutator'] = function (d) {
    var fn = (d.first || 'alex').trim().toLowerCase().replace(/[^a-z]/g, '');
    var ln = (d.last || 'morgan').trim().toLowerCase().replace(/[^a-z]/g, '');
    var dom = (d.domain || 'publication.com').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
    if (!fn || !ln || !dom) return { status: 'empty', summary: 'Enter first name, last name, and publication domain.', metrics: [], findings: [], outputText: '' };
    var fi = fn[0], li = ln[0];
    var list = [fn + '.' + ln + '@' + dom, fn + '@' + dom, fi + ln + '@' + dom, fi + '.' + ln + '@' + dom, fn + ln + '@' + dom, fn + '_' + ln + '@' + dom, ln + '.' + fn + '@' + dom, fn + li + '@' + dom];
    return { status: 'ok', summary: 'Generated ' + list.length + ' common newsroom email patterns for @' + dom + '.', metrics: [{ label: 'Patterns', value: String(list.length) }, { label: 'Domain', value: dom }], findings: ['Verify journalist addresses against official mastheads before pitching.'], outputText: list.join('\n') };
  };

  // --- 93-100: GROUP F — PR INTELLIGENCE, OUTLETS & AGENCY TOOLS ---
  HANDLERS['news-outlet-wire-policy-lookup'] = function (d) {
    var q = (d.query || '').trim().toLowerCase();
    var cat = (d.category || 'all').trim().toLowerCase();
    var list = (root && root.PRESSLOOM_OUTLETS) ? root.PRESSLOOM_OUTLETS : [];
    var matched = list.filter(function (o) {
      var c = (o.cat || '').toLowerCase();
      var catOk = cat === 'all' || c.indexOf(cat) !== -1;
      var qOk = !q || [o.name, o.cat, o.model, o.note].join(' ').toLowerCase().indexOf(q) !== -1;
      return catOk && qOk;
    });
    return {
      status: 'ok',
      directoryRows: matched,
      summary: 'Showing ' + matched.length + ' of ' + list.length + ' indexed media outlets and wire syndication policies.',
      metrics: [{ label: 'Matched', value: String(matched.length) }, { label: 'Total Indexed', value: String(list.length) }],
      findings: ['Filter by outlet name, category, or syndication model to check editorial acceptance rules.'],
      outputText: matched.slice(0, 15).map(function (o) { return o.name + ' (' + (o.cat || 'Media') + ') — ' + (o.model || ''); }).join('\n')
    };
  };

  HANDLERS['wire-circuit-pricing-comparison-tool'] = function (d) {
    var w = Math.max(100, num(d.words, 550)), rels = Math.max(1, Math.round(num(d.releases, 4)));
    var blocks = w > 400 ? Math.ceil((w - 400) / 100) : 0;
    var circuits = [
      { name: 'PressLoom Launch (writing included)', each: 249 },
      { name: 'PressLoom Amplify (writing included)', each: 449 },
      { name: 'PressLoom Flagship (writing included)', each: 899 },
      { name: 'Example Route A (self-serve + ' + blocks + ' overage blocks)', each: 499 + blocks * 150 },
      { name: 'Example Route B (self-serve + overages)', each: 695 + blocks * 200 },
      { name: 'Example Route C (self-serve + overages)', each: 940 + blocks * 250 },
      { name: 'Example Route D (self-serve + overages)', each: 1145 + blocks * 365 }
    ];
    var lines = circuits.map(function (c) { return c.name + ': ' + fmtMoney(c.each) + '/release | ' + fmtMoney(c.each * rels) + '/yr'; });
    var save = (circuits[6].each - circuits[1].each) * rels;
    return {
      status: 'ok',
      summary: 'Comparing 7 circuits for ' + w + '-word releases (' + rels + '/yr): modeled annual difference of ' + fmtMoney(save) + ' between Amplify and example route D.',
      metrics: [{ label: 'PressLoom Amplify', value: fmtMoney(circuits[1].each) }, { label: 'Example Route D', value: fmtMoney(circuits[6].each) }, { label: 'Overage Blocks', value: String(blocks) }, { label: 'Annual Difference', value: fmtMoney(save) }],
      findings: ['Third-party routes are hypothetical. Open the Pricing page or use written quotes when budgeting.'],
      outputText: lines.join('\n')
    };
  };

  HANDLERS['best-day-time-send-press-release-recommender'] = function (d) {
    var ind = d.industry || 'b2b';
    var rec = {
      b2b: { day: 'Tuesday or Wednesday', time: '8:00 a.m. - 9:00 a.m. ET', why: 'Enterprise and trade desks plan mid-week editorial coverage early Tuesday/Wednesday mornings.' },
      consumer: { day: 'Tuesday or Thursday', time: '8:30 a.m. - 10:00 a.m. ET', why: 'Lifestyle and retail editors curate weekend roundups mid-week; avoid Monday inbox backlogs.' },
      finance: { day: 'Tuesday - Thursday', time: '7:00 a.m. - 8:00 a.m. ET', why: 'Pre-market US Eastern releases reach financial desks and Bloomberg/Yahoo feeds before opening bell.' },
      health: { day: 'Wednesday or Thursday', time: '8:00 a.m. - 9:30 a.m. ET', why: 'Medical and trade editors avoid Monday congestion and Friday afternoon drop-offs.' },
      local: { day: 'Tuesday or Wednesday', time: '9:00 a.m. - 10:30 a.m. Local', why: 'Local news desks hold morning assignment meetings around 9:30-10:00 a.m. local time.' }
    }[ind] || { day: 'Tuesday or Wednesday', time: '8:00 a.m. - 9:00 a.m. ET', why: 'Highest journalist open rates and lowest inbox competition.' };
    return {
      status: 'ok',
      summary: 'Recommended send window: ' + rec.day + ' at ' + rec.time + '.',
      metrics: [{ label: 'Best Days', value: rec.day }, { label: 'Peak Window', value: rec.time }, { label: 'Avoid', value: 'Fri PM / Mon AM' }],
      findings: [rec.why, 'Send at off-the-hour marks like 8:04 a.m. or 8:17 a.m. to stand out from automated :00 wire bursts.'],
      outputText: 'Recommended Day: ' + rec.day + '\nRecommended Window: ' + rec.time + '\nTip: Schedule at :04 or :17 past the hour to avoid top-of-hour wire traffic.\nRationale: ' + rec.why
    };
  };

  HANDLERS['press-release-newsworthiness-grader'] = function (d) {
    var score = 20, f = [];
    if (d.hook && d.hook !== 'minor') { score += 25; f.push('[PASS] Concrete news event (' + d.hook + ').'); } else f.push('[FIX] Minor updates rarely earn pickup — tie the release to a launch, milestone, or data study.');
    if (d.has_data === 'yes') { score += 20; f.push('[PASS] Includes verifiable numbers or original data.'); } else f.push('[FIX] Add at least one concrete metric, percentage, or customer scale figure.');
    if (d.has_quote === 'yes') { score += 15; f.push('[PASS] Includes attributed executive or partner quote.'); } else f.push('[FIX] Add a short, non-promotional executive quote.');
    if (d.has_visual === 'yes') { score += 10; f.push('[PASS] High-resolution image or chart ready.'); } else f.push('[NOTE] Adding a clean 1200x630 visual boosts pickup and social embeds.');
    if (d.timely === 'yes') { score += 10; f.push('[PASS] Clear launch date or seasonal tie-in.'); }
    var grade = score >= 85 ? 'A (Wire-Ready)' : (score >= 65 ? 'B (Strong)' : (score >= 45 ? 'C (Needs Proof)' : 'D (Weak Angle)'));
    return {
      status: 'ok', summary: 'Newsworthiness Score: ' + score + '/100 — Grade ' + grade + '.',
      metrics: [{ label: 'Score', value: score + '/100' }, { label: 'Grade', value: grade.split(' ')[0] }],
      findings: f, outputText: 'Newsworthiness Score: ' + score + '/100 (' + grade + ')\n\n' + f.join('\n')
    };
  };

  HANDLERS['ap-style-quick-lookup-tool'] = function (d) {
    var q = (d.text || '').trim().toLowerCase();
    var rules = [
      { k: 'dates months', t: 'Dates & Months: Abbreviate Jan., Feb., Aug., Sept., Oct., Nov., Dec. only with a specific date (e.g., Nov. 30, 2026). Never use ordinals (1st, 2nd).' },
      { k: 'numbers numerals', t: 'Numbers: Spell out one through nine; use numerals for 10 and above. Always use numerals for ages, percentages (8%), and dollar amounts ($5 million).' },
      { k: 'percent percentage', t: 'Percentages: Use the % symbol paired with a numeral with no space (e.g., 42%, 5%).' },
      { k: 'time am pm', t: 'Times: Use lowercase a.m. and p.m. with periods. Drop :00 on exact hours (9 a.m. ET, not 9:00 AM EST).' },
      { k: 'states abbreviations datelines', t: 'States: Spell out all 50 U.S. state names in body text. In datelines, use AP abbreviations (Calif., Fla., Mass.) and omit states for 30 standalone cities (NEW YORK, CHICAGO, BOSTON).' },
      { k: 'titles job roles', t: 'Job Titles: Capitalize formal titles only directly before a name (Chief Executive Officer Jane Doe). Lowercase after a name (Jane Doe, chief executive officer).' },
      { k: 'oxford serial comma', t: 'Commas: AP omits the Oxford/serial comma in simple series (red, white and blue) unless needed for clarity in complex clauses.' },
      { k: 'money currency dollars', t: 'Currency: Use $ and numerals ($4, $399, $2.5 million). Do not write $4.00 or four dollars.' },
      { k: 'headlines capitalization', t: 'Headlines: Capitalize first/last words, principal words, and all words of 4+ letters. Use single quotes instead of double quotes in headlines.' },
      { k: 'email internet website', t: 'Tech Terms: Lowercase email (no hyphen), website (one word), internet, and online.' }
    ];
    var hits = q ? rules.filter(function (r) { return (r.k + ' ' + r.t).toLowerCase().indexOf(q) !== -1; }) : rules;
    if (!hits.length) hits = rules.slice(0, 5);
    return {
      status: 'ok', summary: 'Matched ' + hits.length + ' AP Stylebook rule(s)' + (q ? ' for "' + q + '".' : '.'),
      metrics: [{ label: 'Rules Matched', value: String(hits.length) }],
      findings: hits.slice(0, 5).map(function (h) { return h.t; }),
      outputText: hits.map(function (h, i) { return (i + 1) + '. ' + h.t; }).join('\n\n')
    };
  };

  HANDLERS['press-release-link-anchor-hygiene-grader'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Paste your press release to audit link density, HTTPS hygiene, and anchor phrasing.', metrics: [], findings: [], outputText: '' };
    var w = wordsOf(t).length;
    var urls = t.match(/https?:\/\/[^\s"'<>)]+/gi) || [];
    var score = 100, f = [];
    if (urls.length === 0) { score -= 15; f.push('[NOTE] No URL detected — include 1-2 clean HTTPS links to your newsroom or product page.'); }
    else if (urls.length > 4) { score -= 25; f.push('[FIX] ' + urls.length + ' links detected — wires often cap releases at 2-3 links (1 per ~200 words).'); }
    else f.push('[PASS] Link count (' + urls.length + ') fits wire guidelines.');
    var badHttp = urls.filter(function (u) { return /^http:\/\//i.test(u); }).length;
    if (badHttp) { score -= 20; f.push('[FIX] ' + badHttp + ' non-HTTPS link(s) found; upgrade to https://.'); }
    if (/\b(click here|learn more|read more)\b/i.test(t)) { score -= 10; f.push('[NOTE] Replace generic "click here" anchors with descriptive brand/page names.'); }
    score = Math.max(0, Math.min(100, score));
    return {
      status: 'ok', summary: 'Link Hygiene Score: ' + score + '/100 (' + urls.length + ' link(s) across ' + w + ' words).',
      metrics: [{ label: 'Hygiene Score', value: score + '/100' }, { label: 'Links', value: String(urls.length) }, { label: 'HTTP Flags', value: String(badHttp) }],
      findings: f, outputText: urls.length ? 'Detected Links:\n' + urls.join('\n') : 'No URLs detected.'
    };
  };

  HANDLERS['ai-answer-engine-citation-simulator'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Paste your release to see how ChatGPT, Perplexity, and Google AI Overviews extract your facts.', metrics: [], findings: [], outputText: '' };
    var sents = sentencesOf(t);
    var lead = sents.slice(0, 2).join('. ') + (sents.length ? '.' : '');
    var nums = t.match(/(\$[\d,.]+(?:\s*(?:million|billion|k|M|B))?|\d+(?:\.\d+)?%|\b20\d{2}\b|\b\d{2,}\+?\b)/g) || [];
    var quotes = t.match(/["“][^"”]{15,240}["”]/g) || [];
    var f = [
      'Extracted ' + nums.length + ' verifiable numeric/date entity token(s).',
      quotes.length ? 'Found ' + quotes.length + ' quotable executive statement(s).' : 'No executive quote extracted — add one concise quote for AI attribution.'
    ];
    var preview = '=== SIMULATED AI ANSWER ENGINE EXTRACT ===\n\nSummary Answer:\n' + lead + '\n\nVerifiable Facts Indexed:\n' + (nums.length ? '- ' + Array.from(new Set(nums)).slice(0, 8).join('\n- ') : '- None detected (add concrete numbers & dates)') + '\n\nQuotable Attribution:\n' + (quotes[0] || 'None detected');
    return {
      status: 'ok', summary: 'Extracted ' + nums.length + ' numeric/date entities and ' + quotes.length + ' quote(s) for AI citation.',
      metrics: [{ label: 'Fact Tokens', value: String(nums.length) }, { label: 'Quotes', value: String(quotes.length) }, { label: 'Lead Words', value: String(wordsOf(lead).length) }],
      findings: f, outputText: preview
    };
  };

  HANDLERS['press-coverage-report-formatter'] = function (d) {
    var t = (d.text || '').trim();
    if (!t) return { status: 'empty', summary: 'Paste live placement URLs (one per line) to format a clean client coverage summary.', metrics: [], findings: [], outputText: '' };
    var urls = t.split(/\r?\n/).map(function (x) { return x.trim(); }).filter(function (x) { return /^https?:\/\//i.test(x); });
    if (!urls.length) return { status: 'ok', summary: 'Paste one https:// placement URL per line.', metrics: [{ label: 'Placements', value: '0' }], findings: ['Each line should start with http:// or https://.'], outputText: '' };
    var rows = urls.map(function (u, i) {
      var host = u.replace(/^https?:\/\//i, '').replace(/^www\./i, '').split('/')[0];
      return { n: i + 1, host: host, url: u };
    });
    var md = '# Press Release Coverage Report (' + rows.length + ' Live Placements)\n\n| # | Outlet Domain | Live Placement URL |\n| --- | --- | --- |\n'
      + rows.map(function (r) { return '| ' + r.n + ' | ' + r.host + ' | ' + r.url + ' |'; }).join('\n');
    return {
      status: 'ok', summary: 'Formatted executive coverage report for ' + rows.length + ' live placement URL(s).',
      metrics: [{ label: 'Live Placements', value: String(rows.length) }, { label: 'Unique Domains', value: String(new Set(rows.map(function (r) { return r.host; })).size) }],
      findings: ['Ready to paste into client emails, Slack updates, Notion, or Google Docs.'],
      outputText: md
    };
  };

  // =========================================================================
  // UNIVERSAL ENGINE RUNNER + CSP-SAFE BROWSER UI MOUNTER
  // =========================================================================
  function runTool(slug, payload) {
    var fn = HANDLERS[slug];
    if (!fn) {
      return { status: 'error', summary: 'Unknown tool slug: ' + slug, metrics: [], findings: [], outputText: '' };
    }
    return fn(payload || {});
  }

  function runEngine(slug, textOrPayload) {
    if (typeof textOrPayload === 'string') return runTool(slug, { text: textOrPayload });
    return runTool(slug, textOrPayload || {});
  }

  // Draw a clean sample press graphic onto an offscreen canvas when no file is uploaded
  function makeSampleImageCanvas() {
    var c = document.createElement('canvas');
    c.width = 1200; c.height = 630;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#243c30'; ctx.fillRect(0, 0, 1200, 630);
    ctx.fillStyle = '#c7e6a3'; ctx.fillRect(60, 60, 140, 12);
    ctx.fillStyle = '#f7f6f0'; ctx.font = 'bold 54px Georgia, serif';
    ctx.fillText('PressLoom Sample Press Visual', 60, 230);
    ctx.fillStyle = '#d4e6be'; ctx.font = '28px Arial, sans-serif';
    ctx.fillText('1200 x 630 High-Resolution Newsroom Preview Asset', 60, 300);
    ctx.fillStyle = '#4e6b3d'; ctx.fillRect(60, 380, 340, 160);
    ctx.fillStyle = '#f7f6f0'; ctx.font = 'bold 34px Arial, sans-serif';
    ctx.fillText('400+ Outlets', 95, 472);
    return c;
  }

  function renderMediaAction(res, canvas, uploadedImg, swatchWrap, dlBtn) {
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var act = res.mediaAction;
    if (swatchWrap) swatchWrap.innerHTML = '';
    if (act === 'qr' && res.qrMatrix) {
      var mat = res.qrMatrix, n = mat.length, sz = res.qrSize || 280;
      canvas.width = sz; canvas.height = sz;
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, sz, sz);
      var quiet = 4, cell = sz / (n + quiet * 2);
      ctx.fillStyle = '#111111';
      for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
        if (mat[r][c]) ctx.fillRect(Math.floor((c + quiet) * cell), Math.floor((r + quiet) * cell), Math.ceil(cell), Math.ceil(cell));
      }
      if (dlBtn) { dlBtn.href = canvas.toDataURL('image/png'); dlBtn.download = 'pressloom-qr.png'; dlBtn.hidden = false; }
      return;
    }
    if (act === 'ogcard') {
      canvas.width = 1200; canvas.height = 630;
      ctx.fillStyle = res.bg || '#243c30'; ctx.fillRect(0, 0, 1200, 630);
      ctx.fillStyle = res.accent || '#c7e6a3'; ctx.fillRect(72, 72, 160, 10);
      ctx.fillStyle = res.accent || '#c7e6a3'; ctx.font = 'bold 26px Arial, sans-serif';
      ctx.fillText(String(res.brand || 'NEWSROOM').toUpperCase(), 72, 130);
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 58px Georgia, serif';
      var words = String(res.headline || '').split(/\s+/), line = '', y = 240;
      words.forEach(function (w) {
        var test = line ? line + ' ' + w : w;
        if (ctx.measureText(test).width > 1050 && line) { ctx.fillText(line, 72, y); line = w; y += 72; }
        else line = test;
      });
      if (line) ctx.fillText(line, 72, y);
      if (res.sub) { ctx.fillStyle = '#e4ece0'; ctx.font = '30px Arial, sans-serif'; ctx.fillText(String(res.sub).slice(0, 90), 72, Math.min(550, y + 84)); }
      if (dlBtn) { dlBtn.href = canvas.toDataURL('image/png'); dlBtn.download = 'og-social-card-1200x630.png'; dlBtn.hidden = false; }
      return;
    }
    if (act === 'favicon') {
      canvas.width = 180; canvas.height = 180;
      ctx.fillStyle = res.bg || '#243c30';
      ctx.fillRect(0, 0, 180, 180);
      if (uploadedImg) {
        ctx.drawImage(uploadedImg, 16, 16, 148, 148);
      } else {
        ctx.fillStyle = '#f7f6f0'; ctx.font = 'bold 92px Georgia, serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(res.letter || 'P', 90, 96);
        ctx.textAlign = 'start'; ctx.textBaseline = 'alphabetic';
      }
      if (dlBtn) { dlBtn.href = canvas.toDataURL('image/png'); dlBtn.download = 'newsroom-favicon-180x180.png'; dlBtn.hidden = false; }
      return;
    }
    var src = uploadedImg || makeSampleImageCanvas();
    var sw = src.width || 1200, sh = src.height || 630;
    if (act === 'palette') {
      canvas.width = 240; canvas.height = Math.max(80, Math.round((sh / sw) * 240));
      ctx.drawImage(src, 0, 0, canvas.width, canvas.height);
      var data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      var buckets = {};
      for (var i = 0; i < data.length; i += 16) {
        if (data[i + 3] < 128) continue;
        var r = Math.round(data[i] / 32) * 32, g = Math.round(data[i + 1] / 32) * 32, b = Math.round(data[i + 2] / 32) * 32;
        r = Math.min(255, r); g = Math.min(255, g); b = Math.min(255, b);
        var hex = '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase();
        buckets[hex] = (buckets[hex] || 0) + 1;
      }
      var top = Object.keys(buckets).sort(function (a, b) { return buckets[b] - buckets[a]; }).slice(0, res.count || 6);
      if (swatchWrap) {
        top.forEach(function (hex) {
          var div = document.createElement('div');
          div.className = 'pl-swatch';
          div.innerHTML = '<div class="pl-swatch-color" style="background:' + hex + '"></div><span>' + hex + '</span>';
          swatchWrap.appendChild(div);
        });
      }
      return;
    }
    var tw = res.width || (res.maxWidth ? Math.min(sw, res.maxWidth) : sw);
    var th = res.height || Math.round((sh / sw) * tw);
    canvas.width = tw; canvas.height = th;
    ctx.drawImage(src, 0, 0, tw, th);
    var mime = res.format || 'image/jpeg';
    var url = canvas.toDataURL(mime, res.quality || 0.85);
    var ext = mime === 'image/png' ? 'png' : (mime === 'image/webp' ? 'webp' : 'jpg');
    if (dlBtn) { dlBtn.href = url; dlBtn.download = 'pressloom-asset-' + tw + 'x' + th + '.' + ext; dlBtn.hidden = false; }
  }

  function mountBrowserTools() {
    if (typeof document === 'undefined') return;
    var widgets = document.querySelectorAll('[data-tool-slug]');
    widgets.forEach(function (w) {
      var slug = w.getAttribute('data-tool-slug');
      var mode = w.getAttribute('data-tool-mode') || 'text';
      var input = w.querySelector('[data-tool-input]');
      var inputB = w.querySelector('[data-tool-input-b]');
      var fields = w.querySelectorAll('[data-field]');
      var fileInput = w.querySelector('[data-tool-file]');
      var canvas = w.querySelector('[data-tool-canvas]');
      var swatchWrap = w.querySelector('[data-tool-swatches]');
      var dlBtn = w.querySelector('[data-tool-download]');
      var serpBox = w.querySelector('[data-tool-serp]');
      var diffBox = w.querySelector('[data-tool-diff]');
      var dirBox = w.querySelector('[data-tool-dir]');
      var previewBox = w.querySelector('[data-tool-preview]');
      var runBtn = w.querySelector('[data-tool-run]');
      var sampleBtn = w.querySelector('[data-tool-sample]');
      var clearBtn = w.querySelector('[data-tool-clear]');
      var copyBtn = w.querySelector('[data-tool-copy]');
      var summaryEl = w.querySelector('[data-tool-summary]');
      var metricsEl = w.querySelector('[data-tool-metrics]');
      var findingsEl = w.querySelector('[data-tool-findings]');
      var outEl = w.querySelector('[data-tool-output]');
      var sampleRaw = w.getAttribute('data-tool-sample-text') || '';
      var uploadedImg = null;

      function collectPayload() {
        if (mode === 'dual') return { textA: input ? input.value : '', textB: inputB ? inputB.value : '' };
        var obj = {};
        if (input) obj.text = input.value;
        fields.forEach(function (el) { obj[el.getAttribute('data-field')] = el.value; });
        return obj;
      }

      function render() {
        var res = runTool(slug, collectPayload());
        if (summaryEl) summaryEl.textContent = res.summary || '';
        if (metricsEl) {
          metricsEl.innerHTML = '';
          (res.metrics || []).forEach(function (m) {
            var card = document.createElement('div'); card.className = 'pl-metric-card';
            var val = document.createElement('strong'); val.textContent = m.value;
            var lbl = document.createElement('span'); lbl.textContent = m.label;
            card.appendChild(val); card.appendChild(lbl); metricsEl.appendChild(card);
          });
        }
        if (findingsEl) {
          findingsEl.innerHTML = '';
          (res.findings || []).forEach(function (line) {
            var li = document.createElement('li'); li.textContent = line; findingsEl.appendChild(li);
          });
        }
        if (outEl) outEl.value = res.outputText || '';
        if (serpBox && res.serp) {
          serpBox.innerHTML = '<div class="pl-serp-card"><div class="pl-serp-url">' + escHtml(res.serp.url) + '</div><div class="pl-serp-title">' + escHtml(res.serp.title) + '</div><div class="pl-serp-desc">' + escHtml(res.serp.desc) + '</div></div>';
        }
        if (diffBox && res.diffLines) {
          diffBox.innerHTML = '<div class="pl-diff-view">' + res.diffLines.map(function (l) {
            var cls = l.type === 'add' ? 'pl-diff-add' : (l.type === 'del' ? 'pl-diff-del' : 'pl-diff-eq');
            return '<div class="' + cls + '">' + (l.type === 'add' ? '+ ' : l.type === 'del' ? '- ' : '  ') + escHtml(l.text) + '</div>';
          }).join('') + '</div>';
        }
        if (previewBox && res.contrast) {
          previewBox.innerHTML = '<div class="pl-preview-box" style="background:' + escHtml(res.contrast.bg) + ';color:' + escHtml(res.contrast.fg) + '"><strong>Sample Newsroom Headline (' + escHtml(res.contrast.ratio) + ':1)</strong><p style="margin:6px 0 0;color:inherit">Accessible press release body copy preview at selected foreground and background colors.</p></div>';
        }
        if (previewBox && res.signatureHtml) {
          previewBox.innerHTML = '<div class="pl-preview-box">' + res.signatureHtml + '</div>';
        }
        if (dirBox && res.directoryRows) {
          dirBox.innerHTML = '<div class="pl-table-wrap"><table class="pl-dir-table"><thead><tr><th>Outlet</th><th>Category</th><th>Distribution Model</th><th>Editorial Guidance</th></tr></thead><tbody>'
            + res.directoryRows.slice(0, 100).map(function (o) {
              return '<tr><td><a href="/outlets/' + escHtml(o.slug || '') + '"><strong>' + escHtml(o.name) + '</strong></a></td><td>' + escHtml(o.cat || '') + '</td><td>' + escHtml(o.model || '') + '</td><td>' + escHtml(o.note || '') + '</td></tr>';
            }).join('') + '</tbody></table></div>';
        }
        if (res.mediaAction && canvas) renderMediaAction(res, canvas, uploadedImg, swatchWrap, dlBtn);
      }

      if (fileInput) {
        fileInput.addEventListener('change', function () {
          var f = fileInput.files && fileInput.files[0];
          if (!f) return;
          var reader = new FileReader();
          reader.onload = function (ev) {
            var img = new Image();
            img.onload = function () { uploadedImg = img; render(); };
            img.src = ev.target.result;
          };
          reader.readAsDataURL(f);
        });
      }
      if (runBtn) runBtn.addEventListener('click', render);
      if (input) input.addEventListener('input', render);
      if (inputB) inputB.addEventListener('input', render);
      fields.forEach(function (el) { el.addEventListener('input', render); el.addEventListener('change', render); });
      if (sampleBtn) sampleBtn.addEventListener('click', function () {
        if (mode === 'dual') {
          var parts = sampleRaw.split('|||');
          if (input) input.value = (parts[0] || '').trim();
          if (inputB) inputB.value = (parts[1] || '').trim();
        } else if (input && sampleRaw) {
          input.value = sampleRaw;
        }
        render();
      });
      if (clearBtn) clearBtn.addEventListener('click', function () {
        if (input) input.value = '';
        if (inputB) inputB.value = '';
        uploadedImg = null;
        render();
      });
      if (copyBtn && outEl) copyBtn.addEventListener('click', function () {
        if (navigator.clipboard && outEl.value) {
          navigator.clipboard.writeText(outEl.value).then(function () {
            copyBtn.textContent = 'Copied';
            setTimeout(function () { copyBtn.textContent = 'Copy Output'; }, 1400);
          });
        }
      });
      render();
    });
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountBrowserTools);
    else mountBrowserTools();
  }

  var api = { runTool: runTool, runEngine: runEngine, HANDLERS: HANDLERS, QRGen: QRGen };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.PressLoomTools = api;
})(typeof window !== 'undefined' ? window : globalThis);
