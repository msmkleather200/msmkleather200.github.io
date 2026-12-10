/* mail.js : অর্ডারের ধাপ বদলালে কাস্টমারের জিমেলে অটো মেইল (EmailJS) */
(function () {
  const PK = 'sdJ0IvKNjJ0-NMeNn';
  const SID = 'service_io30d5x';
  const TID = 'template_nkft4of';
  const SITE = 'https://msmkleather200.github.io';
  const SKIP = ['নতুন', 'বাতিল'];

  let lib = null;
  function load() {
    return lib || (lib = new Promise(function (res, rej) {
      if (window.emailjs) return res();
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js';
      s.onload = res;
      s.onerror = function () { lib = null; rej(new Error('EmailJS লোড হয়নি')); };
      document.head.appendChild(s);
    }));
  }

  function say(m) { try { if (typeof toast2 === 'function') toast2(m); } catch (e) {} }

  function note(o) {
    const dh = /ঢাকা|dhaka/i.test(String(o.district || ''));
    const t = dh ? '১ দিনের মধ্যে' : '৪ থেকে ৫ দিনের মধ্যে';
    const more = ' পরিস্থিতিভেদে একটু বেশি সময় লাগতে পারে।';
    switch (o.status) {
      case 'কনফার্মড': return 'আপনার অর্ডারটি কনফার্ম হয়েছে। আনুমানিক ' + t + ' ডেলিভারি হবে।' + more;
      case 'প্রস্তুত হচ্ছে': return 'আপনার পণ্যটি প্রস্তুত করা হচ্ছে। আনুমানিক ' + t + ' ডেলিভারি হবে।' + more;
      case 'পাঠানো হয়েছে': return 'আপনার পণ্যটি পাঠানো হয়েছে। খুব শীঘ্রই পৌঁছে যাবে।';
      case 'ডেলিভারি সম্পন্ন': return 'আপনার পণ্যটি ডেলিভারি সম্পন্ন হয়েছে। আমাদের কাছ থেকে কেনার জন্য ধন্যবাদ।';
    }
    return '';
  }

  async function handle(doc) {
    const o = doc.data();
    const status = o.status;
    if (!status || SKIP.indexOf(status) >= 0) return;
    if (o.mailedStatus === status) return;
    const to = String(o.email || '').trim();
    if (to.indexOf('@') < 1) return;

    /* একবারই পাঠানোর জন্য আগে চিহ্ন বসাই */
    const ref = db.collection('orders').doc(doc.id);
    let prev;
    try {
      prev = await db.runTransaction(async function (t) {
        const s = await t.get(ref);
        const d = s.data() || {};
        if (d.mailedStatus === status) return null;
        t.update(ref, { mailedStatus: status });
        return d.mailedStatus || '';
      });
    } catch (e) { return; }
    if (prev === null) return;

    const items = Array.isArray(o.items) ? o.items : [];
    const pname = items.map(function (i) {
      return String(i.n || '') + (i.col ? ' (' + i.col + ')' : '') + ' × ' + (i.qty || 1);
    }).join(', ');
    const params = {
      to_email: to,
      name: o.name || 'গ্রাহক',
      order_id: String(o.code || o.oid || doc.id.slice(0, 8).toUpperCase()).replace(/^#/, ''),
      status: status,
      product_image: SITE + '/icon-192.png',
      product_name: pname,
      total: o.total,
      delivery_note: note(o),
      product_link: SITE + '/'
    };
    try {
      await load();
      await emailjs.send(SID, TID, params, { publicKey: PK });
      say('📧 ' + (o.name || 'গ্রাহক') + '-কে মেইল গেছে: ' + status);
    } catch (e) {
      try { await ref.update({ mailedStatus: prev }); } catch (x) {}
      say('⚠️ মেইল যায়নি: ' + ((e && (e.text || e.message)) || e));
    }
  }

  let unsub = null, first = true;
  auth.onAuthStateChanged(function (u) {
    unsub && unsub();
    unsub = null;
    first = true;
    if (!u || ADMINS.indexOf(u.email) < 0) return;
    unsub = db.collection('orders').onSnapshot(function (s) {
      if (first) { first = false; return; }
      s.docChanges().forEach(function (c) {
        if (c.type === 'modified') handle(c.doc);
      });
    }, function (e) { console.error(e); });
  });

  /* অর্ডার আইডি দেখানো ও সার্চের ফাইল (orderid.js) এখান থেকেই চালু হয় */
  const s = document.createElement('script');
  s.src = 'orderid.js?v=1';
  document.head.appendChild(s);
})();
