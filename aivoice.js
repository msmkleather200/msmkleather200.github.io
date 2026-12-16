/* M/S, M.K. Leather: ভয়েস এআই সহকারী (শুধু ভয়েস, অর্ডার-সংক্রান্ত কোনো কাজ করে না) */
(function () {
  if (window.__mkai) return;
  window.__mkai = 1;
  var W = 'https://muddy-flower-d91b.msmkleather200.workers.dev/ai';
  var GREET = 'আসসালামু আলাইকুম স্যার, আপনাকে কীভাবে সাহায্য করতে পারি?';
  var CN = { wallet: 'মানিব্যাগ', shoe: 'জুতা', bag: 'ব্যাগ', belt: 'বেল্ট' };
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var syn = window.speechSynthesis;
  var st = { open: false, min: false, mode: 'idle', hist: [], idle: 0, n: 0, rec: null, busy: false };
  var fab, panel, msgs, interim, stat, mic, fb, fin;

  var css = '' +
    '.mkai-fab{position:fixed;right:12px;bottom:170px;z-index:54;width:56px;height:56px;border-radius:50%;border:2px solid #fff3c4;background:linear-gradient(135deg,#f3c94a,#d4a017 50%,#8a5a0b);color:#1a0f05;font:800 18px system-ui,sans-serif;cursor:pointer;box-shadow:0 0 16px rgba(243,201,74,.6),0 3px 10px rgba(0,0,0,.4)}' +
    '.mkai-fab.act{animation:mkp 1.6s ease-in-out infinite}' +
    '@keyframes mkp{0%,100%{box-shadow:0 0 0 0 rgba(243,201,74,.7)}50%{box-shadow:0 0 0 12px rgba(243,201,74,0)}}' +
    '.mkai-w{position:relative;flex:1;min-width:0}.mkai-w input{width:100%;padding-right:52px}' +
    '.mkai-sb{position:absolute;right:5px;top:50%;transform:translateY(-50%);width:34px;height:34px;border-radius:50%;border:1px solid #8a5a0b;background:linear-gradient(135deg,#f3c94a,#d4a017);color:#1a0f05;font:800 13px system-ui,sans-serif;cursor:pointer;padding:0}' +
    '.mkai-p{position:fixed;right:8px;bottom:96px;z-index:55;width:min(340px,calc(100% - 16px));max-height:66vh;display:flex;flex-direction:column;background:#1a0f05;border:2px solid #d4a537;border-radius:20px;box-shadow:0 8px 30px rgba(0,0,0,.55);transform:translateY(40px);opacity:0;pointer-events:none;transition:transform .25s ease,opacity .25s ease;color:#f3e6c8;font-family:"Noto Sans Bengali",system-ui,sans-serif}' +
    '.mkai-p.on{transform:translateY(0);opacity:1;pointer-events:auto}' +
    '.mkai-h{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid rgba(212,165,55,.35)}' +
    '.mkai-h i{flex:none;width:26px;height:26px;border-radius:50%;background:#d4a537;color:#1a0f05;font:800 12px/26px system-ui,sans-serif;text-align:center;font-style:normal}' +
    '.mkai-h b{flex:1;font-size:14px;color:#e8c766}' +
    '.mkai-x{width:28px;height:28px;border:1.5px solid #d4a537;border-radius:50%;background:none;color:#d4a537;font-size:14px;cursor:pointer;padding:0}' +
    '.mkai-m{flex:1;min-height:90px;overflow-y:auto;padding:10px 12px;display:flex;flex-direction:column;gap:8px}' +
    '.mkai-b{max-width:88%;padding:8px 11px;border-radius:12px;font-size:13px;line-height:1.5;word-break:break-word}' +
    '.mkai-b.ai{align-self:flex-start;background:#2b1a0a;color:#f3e6c8}' +
    '.mkai-b.me{align-self:flex-end;background:#d4a537;color:#1a0f05;font-weight:600}' +
    '.mkai-b.sys{align-self:center;background:none;color:#e0b94a;font-size:12px;text-align:center}' +
    '.mkai-c{align-self:stretch;display:flex;gap:8px;align-items:center;background:#3a2410;border:1px solid #d4a537;border-radius:10px;padding:8px 10px;font-size:12.5px}' +
    '.mkai-c small{display:block;color:#e0b94a;font-size:11px}' +
    '.mkai-i{min-height:18px;padding:0 14px;font-size:12px;color:#c9b98f}' +
    '.mkai-f{display:flex;align-items:center;gap:12px;padding:10px 14px 14px}' +
    '.mkai-mic{flex:none;width:52px;height:52px;border-radius:50%;border:0;background:#d4a537;color:#1a0f05;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center}' +
    '.mkai-mic svg{width:26px;height:26px}' +
    '.mkai-mic.ls{animation:mkp 1.2s ease-in-out infinite}' +
    '.mkai-s{flex:1;font-size:13px;color:#e8c766}' +
    '.mkai-fb{display:none;gap:6px;padding:0 12px 12px}.mkai-fb input{flex:1;min-width:0;padding:9px 12px;border-radius:18px;border:1px solid #d4a537;background:#2b1a0a;color:#f3e6c8;font:13px inherit}.mkai-fb button{padding:0 14px;border:0;border-radius:18px;background:#d4a537;color:#1a0f05;font-weight:700;cursor:pointer}' +
    '@media(prefers-reduced-motion:reduce){.mkai-p{transition:none}.mkai-fab.act,.mkai-mic.ls{animation:none}}';

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function build() {
    var s = el('style'); s.textContent = css; document.head.appendChild(s);
    fab = el('button', 'mkai-fab', 'AI'); fab.setAttribute('aria-label', 'এআই সহকারী'); fab.onclick = toggle; document.body.appendChild(fab);
    var inp = document.getElementById('q');
    if (inp && inp.parentNode && !inp.parentNode.classList.contains('mkai-w')) {
      var w = el('div', 'mkai-w'); inp.parentNode.insertBefore(w, inp); w.appendChild(inp);
      var b = el('button', 'mkai-sb', 'AI'); b.type = 'button'; b.setAttribute('aria-label', 'এআই সহকারী'); b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); if (!st.open) openP(); }; w.appendChild(b);
    }
    panel = el('div', 'mkai-p');
    panel.innerHTML = '<div class="mkai-h"><i>AI</i><b>M.K. এআই সহকারী</b><button class="mkai-x" aria-label="বন্ধ করুন">✕</button></div>' +
      '<div class="mkai-m"></div><div class="mkai-i"></div>' +
      '<div class="mkai-fb"><input placeholder="এখানে লিখুন..."><button>পাঠান</button></div>' +
      '<div class="mkai-f"><button class="mkai-mic" aria-label="মাইক"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="12" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button><div class="mkai-s"></div></div>';
    document.body.appendChild(panel);
    msgs = panel.querySelector('.mkai-m'); interim = panel.querySelector('.mkai-i'); stat = panel.querySelector('.mkai-s');
    mic = panel.querySelector('.mkai-mic'); fb = panel.querySelector('.mkai-fb'); fin = fb.querySelector('input');
    panel.querySelector('.mkai-x').onclick = closeP;
    mic.onclick = micTap;
    fb.querySelector('button').onclick = function () { var t = fin.value.trim(); fin.value = ''; if (t) handle(t); };
    fin.onkeydown = function (e) { if (e.key === 'Enter') { var t = fin.value.trim(); fin.value = ''; if (t) handle(t); } };
    if (!SR) fb.style.display = 'flex';
    if (syn) try { loadVoices(); syn.onvoiceschanged = loadVoices; } catch (e) {}
  }

  function addMsg(k, t) {
    var d = el('div', 'mkai-b ' + k); d.textContent = t;
    if (k === 'ai') {
      d.textContent = '🔊 ' + t; d.style.cursor = 'pointer'; d.title = 'চাপলে আবার শুনতে পাবেন';
      d.onclick = function () { stopAll(); speak(t, function () { setStatus('মাইক চেপে বলুন'); }); };
    }
    msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; return d;
  }
  function addChip(p) {
    var d = el('div', 'mkai-c', '<div><b>' + esc(p.n) + '</b> · ৳' + esc(p.p) + '<small>পণ্যটি খোলা হচ্ছে →</small></div>');
    msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight;
  }
  function setStatus(t) { stat.textContent = t; mic.classList.toggle('ls', st.mode === 'listening'); }

  var TTS = W.replace(/\/ai$/, '/tts');
  var aud = null, gUrl = null, spkId = 0;

  function pcm2wav(b64, rate) {
    var bin = atob(b64 || ''), n = bin.length, buf = new ArrayBuffer(44 + n), v = new DataView(buf);
    function w(o, t) { for (var i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); }
    w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true);
    v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true);
    v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n, true);
    var u = new Uint8Array(buf, 44); for (var i = 0; i < n; i++) u[i] = bin.charCodeAt(i);
    return new Blob([buf], { type: 'audio/wav' });
  }
  function primeAudio() {
    try {
      if (!aud) aud = new Audio();
      aud.src = URL.createObjectURL(pcm2wav('', 24000));
      var pr = aud.play(); if (pr && pr.catch) pr.catch(function () {});
    } catch (e) {}
  }

  var VCACHE = [], failBn = false, failEn = false;
  function loadVoices() { try { VCACHE = (syn && syn.getVoices()) || []; } catch (e) { VCACHE = []; } return VCACHE; }
  function rank(v, bn) {
    var l = String(v.lang || '').replace('_', '-').toLowerCase(), n = String(v.name || '').toLowerCase();
    if (bn) {
      if (l === 'bn-bd') return 0;
      if (l === 'bn-in') return 1;
      if (l.indexOf('bn') === 0) return 2;
      if (/bengali|bangla|বাংলা/.test(n)) return 3;
      return 99;
    }
    if (l === 'en-in') return 0;
    if (l === 'en-gb') return 1;
    if (l === 'en-us') return 2;
    if (l.indexOf('en') === 0) return 3;
    return 99;
  }
  function voicesFor(text) {
    var bn = /[\u0980-\u09FF]/.test(text), all = loadVoices(), out = [];
    for (var i = 0; i < all.length; i++) { var r = rank(all[i], bn); if (r < 99) out.push({ v: all[i], r: r }); }
    out.sort(function (x, y) { return x.r - y.r; });
    return out.map(function (x) { return x.v; }).slice(0, 4);
  }

  function serverSpeak(text, cb) {
    var id = ++spkId, done = false;
    function fin2() { if (done) return; done = true; if (id === spkId && st.mode === 'speaking') st.mode = 'idle'; if (cb) cb(); }
    st.mode = 'speaking'; setStatus('বলছি...');
    var useCache = (text === GREET && gUrl);
    var ctl = new AbortController(), tmo = setTimeout(function () { ctl.abort(); }, 15000);
    var get = useCache ? Promise.resolve(gUrl) : fetch(TTS, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal, body: JSON.stringify({ text: text })
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.ok || !j.audio) throw new Error('no-audio');
      var m = /rate=(\d+)/.exec(j.mime || ''), rate = m ? parseInt(m[1], 10) : 24000;
      var url = URL.createObjectURL(pcm2wav(j.audio, rate));
      if (text === GREET) gUrl = url;
      return url;
    });
    get.then(function (url) {
      clearTimeout(tmo);
      if (id !== spkId || !st.open && !st.min) { fin2(); return; }
      if (!aud) aud = new Audio();
      aud.onended = fin2;
      aud.onerror = function () { addMsg('sys', 'ভয়েস চালানো যায়নি। লেখা দেখুন।'); fin2(); };
      aud.src = url;
      var pr = aud.play();
      if (pr && pr.catch) pr.catch(function () { addMsg('sys', 'ব্রাউজার ভয়েস আটকে দিয়েছে। মাইক বোতাম চাপুন।'); fin2(); });
    }).catch(function () { clearTimeout(tmo); addMsg('sys', 'ভয়েস আসতে দেরি হচ্ছে বা আনা যায়নি। উত্তর লেখায় দেখুন।'); fin2(); });
  }

  function browserSpeak(text, cb) {
    var cands = voicesFor(text), k = 0, isBn = /[\u0980-\u09FF]/.test(text);
    if (!cands.length) { cb(false); return; }
    function tryNext() {
      if (k >= cands.length || k >= 2) { if (isBn) failBn = true; else failEn = true; cb(false); return; }
      var v = cands[k++], started = false, done = false, to, hard, t0 = Date.now();
      function fin2(ok) {
        if (done) return; done = true; clearTimeout(to); clearTimeout(hard);
        if (ok) { if (st.mode === 'speaking') st.mode = 'idle'; cb(true); } else tryNext();
      }
      try {
        syn.cancel();
        var u = new SpeechSynthesisUtterance(text);
        u.voice = v; u.lang = String(v.lang || (isBn ? 'bn-BD' : 'en-US')).replace('_', '-'); u.rate = 1;
        u.onstart = function () { started = true; };
        u.onend = function () { fin2(started || (Date.now() - t0) > 1500); };
        u.onerror = function () { fin2(started); };
        st.mode = 'speaking'; setStatus('বলছি...');
        syn.speak(u);
        to = setTimeout(function () { if (!started) { try { syn.cancel(); } catch (e) {} fin2(false); } }, 2500);
        hard = setTimeout(function () { fin2(started); }, Math.max(8000, text.length * 180));
      } catch (e) { fin2(false); }
    }
    tryNext();
  }

  function speak(text, cb) {
    var isBn = /[\u0980-\u09FF]/.test(text), went = false;
    function go() {
      if (went) return; went = true;
      if (!syn || !window.SpeechSynthesisUtterance || (isBn ? failBn : failEn) || !voicesFor(text).length) { serverSpeak(text, cb); return; }
      browserSpeak(text, function (ok) { if (ok) { if (cb) cb(); } else { serverSpeak(text, cb); } });
    }
    if (syn && !loadVoices().length) {
      var t0 = setTimeout(go, 1200);
      syn.onvoiceschanged = function () { clearTimeout(t0); syn.onvoiceschanged = loadVoices; loadVoices(); go(); };
    } else go();
  }

  function stopAll() {
    try { if (st.rec) { st.rec.onend = null; st.rec.abort(); } } catch (e) {}
    st.rec = null;
    try { if (syn) syn.cancel(); } catch (e) {}
    try { spkId++; if (aud) { aud.onended = null; aud.pause(); } } catch (e) {}
    st.mode = 'idle';
  }

  function listen() {
    if (!st.open) return;
    if (!SR) { setStatus('এই ব্রাউজারে ভয়েস শোনা চলে না। নিচে লিখুন।'); return; }
    try { if (st.rec) { st.rec.onend = null; st.rec.abort(); } } catch (e) {}
    var rec = new SR(), got = false;
    rec.lang = 'bn-BD'; rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1;
    rec.onresult = function (e) {
      var t = '', final = false;
      for (var i = e.resultIndex; i < e.results.length; i++) { t += e.results[i][0].transcript; if (e.results[i].isFinal) final = true; }
      interim.textContent = t;
      if (final && !got) { got = true; interim.textContent = ''; handle(t); }
    };
    rec.onerror = function (e) {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        got = true; st.mode = 'idle'; addMsg('sys', 'মাইকের অনুমতি দিন, তারপর মাইক বোতাম চাপুন।'); setStatus('মাইক বন্ধ আছে');
      } else if (e.error !== 'no-speech' && e.error !== 'aborted') {
        got = true; st.mode = 'idle'; addMsg('sys', 'মাইক সমস্যা (' + e.error + ')। মাইক বোতাম আবার চাপুন, না হলে নিচে লিখুন।'); setStatus('মাইক চেপে বলুন'); fb.style.display = 'flex';
      }
    };
    rec.onend = function () {
      if (got || !st.open) return;
      if (st.mode === 'listening') {
        st.idle++;
        if (st.idle < 2) listen(); else { st.mode = 'idle'; setStatus('মাইক চেপে বলুন'); }
      }
    };
    st.rec = rec; st.mode = 'listening'; setStatus('শুনছি... বলুন');
    try { rec.start(); } catch (e) { st.mode = 'idle'; setStatus('মাইক চেপে বলুন'); }
  }

  function micTap() {
    if (st.mode === 'listening') { stopAll(); setStatus('মাইক চেপে বলুন'); return; }
    if (st.mode === 'thinking') return;
    stopAll(); st.idle = 0; listen();
  }

  function prodText() {
    try {
      return P.map(function (x) {
        return '[' + x.id + '] ' + x.n + ' | ক্যাটাগরি: ' + (CN[x.c] || x.c) + ' (' + x.c + ') | দাম ৳' + x.p + (x.o ? ' (আগে ৳' + x.o + ')' : '') +
          ' | রং: ' + (x.col || []).join('/') + (x.sz && x.sz.length ? ' | সাইজ: ' + x.sz.join('/') : '') +
          (x.desc ? ' | ' + String(x.desc).slice(0, 80).replace(/\s+/g, ' ') : '');
      }).join('\n');
    } catch (e) { return ''; }
  }

  function doAction(a) {
    try {
      if (!a || !a.type) return false;
      if (a.type === 'open') {
        var p = null; for (var i = 0; i < P.length; i++) if (String(P[i].id) === String(a.id)) p = P[i];
        if (!p) return false;
        addChip(p); minimize(); setTimeout(function () { showP(p.id); }, 250); return true;
      }
      if (a.type === 'cat' && CN[a.cat]) { minimize(); setTimeout(function () { catM(a.cat); }, 250); return true; }
      if (a.type === 'search' && a.q) {
        minimize();
        setTimeout(function () { try { closeM(); } catch (e) {} var inp = document.getElementById('q'); if (inp) inp.value = a.q; q = a.q; render(); window.scrollTo(0, 0); }, 250);
        return true;
      }
    } catch (e) { console.error(e); }
    return false;
  }

  async function handle(text) {
    text = String(text || '').trim().slice(0, 300);
    if (!text || st.busy) return;
    if (st.n >= 40) { addMsg('sys', 'আজকের জন্য প্রশ্নের সীমা শেষ। কাস্টমার কেয়ারে ০১৮৪৫৯০৭৩২১ নম্বরে যোগাযোগ করুন।'); return; }
    st.busy = true; st.n++; st.idle = 0;
    stopAll(); st.mode = 'thinking'; setStatus('ভাবছি...');
    addMsg('me', text); st.hist.push({ from: 'user', text: text });
    var reply = '', action = null;
    try {
      var ctl = new AbortController(), tm = setTimeout(function () { ctl.abort(); }, 20000);
      var r = await fetch(W, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal,
        body: JSON.stringify({ messages: st.hist.slice(-8), products: prodText(), dhaka: (typeof ST !== 'undefined' && ST.dhaka) || 80, out: (typeof ST !== 'undefined' && ST.out) || 130 })
      });
      clearTimeout(tm);
      var j = await r.json(); reply = (j && j.reply) || ''; action = j && j.action;
    } catch (e) { reply = ''; }
    st.busy = false;
    if (!reply) reply = 'দুঃখিত স্যার, এখন উত্তর দিতে পারছি না। কাস্টমার কেয়ারে ০১৮৪৫৯০৭৩২১ নম্বরে কল করুন।';
    st.hist.push({ from: 'ai', text: reply });
    if (!st.open && !st.min) return;
    addMsg('ai', reply);
    var acted = doAction(action);
    speak(reply, function () { if (!acted && st.open) { st.idle = 0; listen(); } else { setStatus('মাইক চেপে বলুন'); } });
  }

  function openP() {
    if (st.open) return;
    st.open = true; panel.classList.add('on'); fab.classList.add('act'); primeAudio();
    if (st.min) { st.min = false; st.idle = 0; listen(); return; }
    msgs.innerHTML = ''; st.hist = []; st.idle = 0; st.busy = false;
    addMsg('ai', GREET);
    speak(GREET, function () { if (st.open) { st.idle = 0; listen(); } });
  }
  function closeP() { st.open = false; st.min = false; panel.classList.remove('on'); fab.classList.remove('act'); stopAll(); }
  function minimize() { st.open = false; st.min = true; panel.classList.remove('on'); try { if (st.rec) { st.rec.onend = null; st.rec.abort(); } } catch (e) {} st.rec = null; }
  function toggle() { if (st.open) closeP(); else openP(); }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
