/* ocode.js : প্রতিটা অর্ডারের জন্য নতুন, আলাদা, একবারই ব্যবহারযোগ্য আইডি।
   আইডি বানানোর সাথে সাথে orderIds ফোল্ডারে সেভ হয়, সাথে যে জিমেল দিয়ে অর্ডার করছে সেই জিমেল
   (জিমেলটা Firebase নিজেই যাচাই করে, গ্রাহক নকল করতে পারে না)।
   একই আইডি দ্বিতীয়বার সেভ হতে পারে না, কোনো জিমেলই অন্যের আইডি নিতে পারবে না। */
async function mkCode() {
  const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  for (let i = 0; i < 6; i++) {
    const r = new Uint32Array(6);
    crypto.getRandomValues(r);
    const c = Array.from(r, function (x) { return A[x % A.length]; }).join('');
    try {
      await db.collection('orderIds').doc(c).set({
        uid: user.uid,
        email: user.email,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
      return c;
    } catch (e) {
      if (!e || e.code !== 'permission-denied') throw e;
      /* আইডি আগে থেকেই আছে, নতুন একটা চেষ্টা করি */
    }
  }
  throw new Error('অর্ডার আইডি বানানো যায়নি, আবার চেষ্টা করুন।');
}
