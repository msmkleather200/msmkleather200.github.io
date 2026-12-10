/* mail.js : অর্ডারের ধাপ বদলালে কাস্টমারের জিমেলে অটো মেইল (EmailJS) */
(function () {
  const PK = 'sdJ0IvKNjJ0-NMeNn';
  const SID = 'service_io30d5x';
  const TID = 'template_nkft4of';
  const SITE = 'https://msmkleather200.github.io';
  const WORKER = 'https://muddy-flower-d91b.msmkleather200.workers.dev';
  const SKIP = ['নতুন'];

  const bn = function (n) { return String(n).replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[d]; }); };
  const tk = function (n) { return '৳' + bn(+n || 0); };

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

  /* প্রতিটা ধাপের শিরোনাম, মূল বার্তা আর ডেলিভারির তথ্য */
  function info(o) {
    const dh = /ঢাকা|dhaka/i.test(String(o.district || ''));
    const t = dh ? '১ দিনের মধ্যে' : '৪ থেকে ৫ দিনের মধ্যে';
    switch (o.status) {
      case 'কনফার্মড':
        return {
          headline: 'আপনার অর্ডারটি কনফার্ম হয়েছে!',
          message: 'M/S, M.K. Leather থেকে কেনাকাটা করার জন্য আপনাকে আন্তরিক ধন্যবাদ। আপনার অর্ডারটি সফলভাবে কনফার্ম করা হয়েছে।',
          note: 'সম্মানিত গ্রাহক, আমরা আপনার অর্ডারটি আনুমানিক ' + t + ' আপনার ঠিকানায় পৌঁছে দেওয়ার চেষ্টা করব। ডেলিভারির সময় আমাদের প্রতিনিধি আপনার সাথে যোগাযোগ করতে পারেন, তাই অনুগ্রহ করে ফোনটি চালু রাখুন। পণ্য হাতে পেয়ে মূল্য পরিশোধ করবেন (ক্যাশ অন ডেলিভারি)।'
        };
      case 'প্রস্তুত হচ্ছে':
        return {
          headline: 'আপনার অর্ডারটি প্রস্তুত করা হচ্ছে',
          message: 'আপনার পণ্যটি যত্নের সাথে যাচাই ও প্যাকেজিং করা হচ্ছে। প্রস্তুত হওয়ামাত্র আমরা সেটি কুরিয়ারে পাঠিয়ে দেব।',
          note: 'সম্মানিত গ্রাহক, আমরা আনুমানিক ' + t + ' পণ্যটি আপনার হাতে পৌঁছে দেওয়ার চেষ্টা করছি। কুরিয়ার, আবহাওয়া বা অনিবার্য কোনো কারণে সামান্য দেরি হলে আমরা আন্তরিকভাবে দুঃখিত।'
        };
      case 'পাঠানো হয়েছে':
        return {
          headline: 'আপনার অর্ডারটি পাঠানো হয়েছে',
          message: 'সুখবর! আপনার পণ্যটি কুরিয়ারে হস্তান্তর করা হয়েছে এবং এখন আপনার ঠিকানার পথে রয়েছে।',
          note: 'সম্মানিত গ্রাহক, ডেলিভারি ম্যান আপনাকে ফোন করতে পারেন, তাই অনুগ্রহ করে ফোনটি চালু রাখুন এবং মোট টাকাটি প্রস্তুত রাখুন। পণ্য হাতে পেয়ে পরীক্ষা করে মূল্য পরিশোধ করবেন।'
        };
      case 'ডেলিভারি সম্পন্ন':
        return {
          headline: 'আপনার অর্ডারটি ডেলিভারি সম্পন্ন হয়েছে',
          message: 'আমাদের ওপর আস্থা রাখার জন্য আপনাকে আন্তরিক ধন্যবাদ। আশা করি পণ্যটি আপনার পছন্দ হয়েছে।',
          note: 'সম্মানিত গ্রাহক, পণ্যটি নিয়ে কোনো সমস্যা থাকলে আমাদের জানান। আর ভালো লাগলে আমাদের সাইটের "মাই অ্যাকাউন্ট" থেকে একটি রিভিউ দিলে আমরা খুব খুশি হব।'
        };
      case 'বাতিল':
        return {
          headline: 'আপনার অর্ডারটি বাতিল করা হয়েছে',
          message: 'আপনাকে জানাচ্ছি যে আপনার অর্ডারটি বাতিল করা হয়েছে। এতে কোনো অসুবিধা হয়ে থাকলে আমরা আন্তরিকভাবে দুঃখিত।',
          note: 'সম্মানিত গ্রাহক, এই অর্ডারের জন্য আপনাকে কোনো টাকা দিতে হবে না। অর্ডারটি আপনি বাতিল করতে না চাইলে বা কারণ জানতে চাইলে আমাদের কল বা হোয়াটসঅ্যাপ করুন। ভবিষ্যতে আবার আপনাকে সেবা দিতে পারলে আমরা খুশি হব।'
        };
    }
    return { headline: o.status, message: '', note: '' };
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
    const inf = info(o);
    const params = {
      to_email: to,
      name: o.name || 'গ্রাহক',
      order_id: String(o.code || o.oid || doc.id.slice(0, 8).toUpperCase()).replace(/^#/, ''),
      status: status,
      headline: inf.headline,
      message: inf.message,
      delivery_note: inf.note,
      logo: SITE + '/icon-192.png',
      orders: items.map(function (i) {
        return {
          iimg: WORKER + '/img/' + encodeURIComponent(i.id) + '/' + (i.ci || 0),
          iname: String(i.n || ''),
          idetail: [i.col, i.sz ? 'সাইজ ' + bn(i.sz) : '', '× ' + bn(i.qty || 1)].filter(Boolean).join(' · '),
          iprice: tk((+i.p || 0) * (+i.qty || 1))
        };
      }),
      subtotal: tk(o.subtotal),
      disc: (+o.discount > 0) ? [{ dlabel: 'ভাউচার ছাড়', damt: '−' + tk(o.discount) }] : [],
      delivery: tk(o.delivery),
      total: tk(o.total)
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