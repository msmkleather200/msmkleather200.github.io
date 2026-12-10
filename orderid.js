/* orderid.js : অ্যাডমিন পাতায় ছোট অর্ডার আইডি (code) দেখানো + সার্চ বক্স */
(function () {
  if (typeof drawO !== 'function' || window.__oidOn) return;
  window.__oidOn = 1;

  const orig = drawO;
  let sQ = '';
  const norm = function (s) { return String(s || '').toLowerCase().replace(/[#\s]/g, ''); };

  function box() {
    const fl = document.querySelector('#fl');
    if (!fl || document.querySelector('#sq')) return;
    sQ = '';
    const w = document.createElement('div');
    w.style.cssText = 'margin-bottom:10px';
    w.innerHTML =
      '<input id="sq" placeholder="🔍 অর্ডার আইডি, নাম বা ফোন দিয়ে খুঁজুন" ' +
      'style="width:100%;padding:12px;border:1.5px solid #d4a017;border-radius:10px;font-size:14px;font-family:inherit">' +
      '<div id="sqm" style="font-size:13px;color:#8a5a0b;margin-top:6px"></div>';
    fl.parentNode.insertBefore(w, fl);
    w.querySelector('input').oninput = function () {
      sQ = norm(this.value);
      window.drawO();
    };
  }

  function post() {
    const ol = document.querySelector('#ol');
    if (!ol) return;
    let shown = 0;
    ol.querySelectorAll('.oc').forEach(function (c) {
      const b = c.querySelector('.bt .ok');
      const m = b && /st\('([^']+)'/.exec(b.getAttribute('onclick') || '');
      const o = m && OR.find(function (x) { return x.id === m[1]; });
      if (o) {
        const code = o.code || o.id.slice(0, 8).toUpperCase();
        const e = c.querySelector('.oid');
        if (e) e.textContent = '#' + code;
        c.dataset.k = norm(code + ' ' + o.name + ' ' + o.phone + ' ' + o.email + ' ' + o.id);
      }
      const hit = !sQ || (c.dataset.k || '').indexOf(sQ) >= 0;
      c.style.display = hit ? '' : 'none';
      if (hit) shown++;
    });
    const mm = document.querySelector('#sqm');
    if (mm) mm.textContent = sQ ? (shown ? shown + 'টি অর্ডার পাওয়া গেছে' : 'কোনো অর্ডার মেলেনি') : '';
  }

  window.drawO = function () {
    box();
    if (sQ && typeof flt !== 'undefined' && flt !== 'সব') flt = 'সব';
    orig.apply(this, arguments);
    post();
  };

  if (document.querySelector('#fl')) window.drawO();
})();
