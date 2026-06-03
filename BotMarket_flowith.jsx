import { useState, useEffect, useCallback } from "react";

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const PLANS = [
  {
    id: "starter", name: "Starter", price: 19, yearlyPrice: 190,
    features: ["5 قوالب شهرياً", "دعم بريد إلكتروني", "معاينة مباشرة", "تصدير الكود"],
    maxBots: 5, isPopular: false, color: "#6366f1"
  },
  {
    id: "pro", name: "Pro", price: 49, yearlyPrice: 490,
    features: ["قوالب غير محدودة", "دعم أولوية", "API مخصص", "لوحة تحليلات", "ربط OpenAI"],
    maxBots: 999, isPopular: true, color: "#0A2540"
  },
  {
    id: "agency", name: "Agency", price: 99, yearlyPrice: 990,
    features: ["كل مميزات Pro", "White Label", "حسابات متعددة", "مدير حساب مخصص", "تقارير متقدمة"],
    maxBots: 999, isPopular: false, color: "#0f766e"
  }
];

const CATEGORIES = ["الكل", "دعم العملاء", "تجارة إلكترونية", "توليد عملاء", "حجز مواعيد", "FAQ", "مبيعات"];

const TEMPLATES = [
  { id: "1", title: "بوت دعم العملاء", category: "دعم العملاء", price: 29, rating: 4.8, sales: 342, thumbnail: "🤖", description: "رد تلقائي على استفسارات العملاء مع توجيههم للقسم المناسب", seller: "Ahmed Ali", tags: ["دعم", "عملاء", "تلقائي"] },
  { id: "2", title: "بوت التجارة الإلكترونية", category: "تجارة إلكترونية", price: 49, rating: 4.9, sales: 218, thumbnail: "🛒", description: "تتبع الطلبات، إرجاع المنتجات، اقتراحات بناءً على سلوك المستخدم", seller: "Sara Mohamed", tags: ["تجارة", "طلبات", "منتجات"] },
  { id: "3", title: "بوت توليد العملاء", category: "توليد عملاء", price: 39, rating: 4.7, sales: 189, thumbnail: "🎯", description: "جمع بيانات العملاء المحتملين وتصنيفهم تلقائياً", seller: "Khalid Hassan", tags: ["leads", "مبيعات", "تسويق"] },
  { id: "4", title: "بوت حجز المواعيد", category: "حجز مواعيد", price: 35, rating: 4.6, sales: 156, thumbnail: "📅", description: "ربط الكاليندر وتأكيد المواعيد عبر واتساب أو الموقع", seller: "Noor Saleh", tags: ["حجز", "كاليندر", "مواعيد"] },
  { id: "5", title: "بوت الأسئلة الشائعة", category: "FAQ", price: 19, rating: 4.5, sales: 421, thumbnail: "❓", description: "إجابة فورية على الأسئلة الشائعة بدون تدخل بشري", seller: "Omar Faris", tags: ["FAQ", "إجابات", "سريع"] },
  { id: "6", title: "بوت المبيعات الذكي", category: "مبيعات", price: 59, rating: 4.9, sales: 134, thumbnail: "💼", description: "يقنع العميل ويوجهه لإتمام الشراء باستخدام AI متقدم", seller: "Lina Kareem", tags: ["مبيعات", "AI", "conversions"] },
  { id: "7", title: "بوت الاستقبال والتوجيه", category: "دعم العملاء", price: 25, rating: 4.4, sales: 287, thumbnail: "👋", description: "يرحب بالزوار ويوجههم للصفحة أو القسم المناسب تلقائياً", seller: "Ahmed Ali", tags: ["استقبال", "توجيه", "ترحيب"] },
  { id: "8", title: "بوت تقييم المنتجات", category: "تجارة إلكترونية", price: 29, rating: 4.7, sales: 98, thumbnail: "⭐", description: "يطلب تقييمات العملاء بعد الشراء ويحللها تلقائياً", seller: "Sara Mohamed", tags: ["تقييم", "reviews", "منتجات"] },
];

const INITIAL_USERS = [
  { id: "u1", email: "buyer@test.com", password: "123456", name: "محمد أحمد", role: "BUYER", avatar: "م" },
  { id: "u2", email: "seller@test.com", password: "123456", name: "سارة محمد", role: "SELLER", avatar: "س" },
  { id: "u3", email: "admin@test.com", password: "123456", name: "مدير النظام", role: "ADMIN", avatar: "أ" },
];

// ─── STORAGE HELPERS ──────────────────────────────────────────────────────────
const store = {
  get: (k, def = null) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch { return def; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

// ─── ICONS ───────────────────────────────────────────────────────────────────
const Icon = ({ name, size = 18, color = "currentColor" }) => {
  const icons = {
    home: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9,22 9,12 15,12 15,22"/></svg>,
    grid: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>,
    user: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
    star: <svg width={size} height={size} fill={color} viewBox="0 0 24 24"><polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"/></svg>,
    cart: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/></svg>,
    check: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2.5" viewBox="0 0 24 24"><polyline points="20,6 9,17 4,12"/></svg>,
    x: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    chart: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
    logout: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16,17 21,12 16,7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
    tag: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>,
    eye: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
    plus: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    menu: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>,
    dollar: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>,
    bot: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><line x1="12" y1="7" x2="12" y2="11"/><line x1="8" y1="15" x2="8" y2="15" strokeLinecap="round" strokeWidth="3"/><line x1="16" y1="15" x2="16" y2="15" strokeLinecap="round" strokeWidth="3"/></svg>,
    arrow: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12,5 19,12 12,19"/></svg>,
  };
  return icons[name] || null;
};

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function BotMarket() {
  const [page, setPage] = useState("landing");
  const [user, setUser] = useState(() => store.get("bm_user"));
  const [cart, setCart] = useState(() => store.get("bm_cart", []));
  const [purchases, setPurchases] = useState(() => store.get("bm_purchases", []));
  const [subscription, setSubscription] = useState(() => store.get("bm_sub", null));
  const [users, setUsers] = useState(() => store.get("bm_users", INITIAL_USERS));
  const [sellerTemplates, setSellerTemplates] = useState(() => store.get("bm_seller_templates", []));
  const [notification, setNotification] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [authMode, setAuthMode] = useState("login");
  const [yearlyBilling, setYearlyBilling] = useState(false);

  useEffect(() => { store.set("bm_user", user); }, [user]);
  useEffect(() => { store.set("bm_cart", cart); }, [cart]);
  useEffect(() => { store.set("bm_purchases", purchases); }, [purchases]);
  useEffect(() => { store.set("bm_sub", subscription); }, [subscription]);
  useEffect(() => { store.set("bm_users", users); }, [users]);
  useEffect(() => { store.set("bm_seller_templates", sellerTemplates); }, [sellerTemplates]);

  const notify = (msg, type = "success") => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const addToCart = (template) => {
    if (cart.find(i => i.id === template.id)) return notify("القالب موجود في السلة بالفعل", "info");
    setCart(c => [...c, template]);
    notify("تم إضافة القالب للسلة ✓");
  };

  const buyNow = (template) => {
    if (!user) { setPage("auth"); return; }
    if (purchases.find(p => p.id === template.id)) return notify("اشتريت هذا القالب مسبقاً", "info");
    setPurchases(p => [...p, { ...template, purchasedAt: new Date().toISOString() }]);
    setCart(c => c.filter(i => i.id !== template.id));
    notify(`تم الشراء بنجاح! 🎉 دفعت $${template.price}`);
  };

  const checkout = () => {
    if (!user) { setPage("auth"); return; }
    const newPurchases = cart.filter(i => !purchases.find(p => p.id === i.id));
    setPurchases(p => [...p, ...newPurchases.map(t => ({ ...t, purchasedAt: new Date().toISOString() }))]);
    const total = cart.reduce((s, i) => s + i.price, 0);
    setCart([]);
    notify(`تم الدفع بنجاح! $${total} 🎉`);
    setPage("dashboard");
  };

  const subscribe = (plan) => {
    if (!user) { setPage("auth"); return; }
    setSubscription({ ...plan, subscribedAt: new Date().toISOString(), yearly: yearlyBilling });
    notify(`تم الاشتراك في ${plan.name} ✓`);
    setPage("dashboard");
  };

  const login = (email, password) => {
    const found = users.find(u => u.email === email && u.password === password);
    if (!found) return notify("بيانات خاطئة", "error");
    setUser(found);
    notify(`مرحباً ${found.name}!`);
    setPage("dashboard");
  };

  const register = (data) => {
    if (users.find(u => u.email === data.email)) return notify("البريد مسجل مسبقاً", "error");
    const newUser = { ...data, id: `u${Date.now()}`, avatar: data.name[0] };
    setUsers(u => [...u, newUser]);
    setUser(newUser);
    notify(`تم إنشاء الحساب بنجاح!`);
    setPage("dashboard");
  };

  const logout = () => { setUser(null); setPage("landing"); notify("تم تسجيل الخروج"); };

  const allTemplates = [...TEMPLATES, ...sellerTemplates];

  const pages = { landing, marketplace, templateDetail, pricing, auth, dashboard, cart: cartPage, checkout: checkoutPage };

  function landing() {
    const stats = [
      { n: "2,400+", l: "قالب جاهز" }, { n: "18K+", l: "مستخدم نشط" },
      { n: "94%", l: "رضا العملاء" }, { n: "$2.4M", l: "مبيعات المطورين" }
    ];
    const features = [
      { icon: "bot", title: "قوالب AI جاهزة", desc: "أكثر من 2400 قالب شات بوت بني بأحدث تقنيات الذكاء الاصطناعي" },
      { icon: "eye", title: "معاينة مباشرة", desc: "جرب القالب قبل الشراء — شات بوت حي بدون تسجيل" },
      { icon: "tag", title: "تسعير مرن", desc: "شراء مرة واحدة، اشتراك شهري، أو بيع قوالبك الخاصة" },
      { icon: "chart", title: "لوحة تحليلات", desc: "تتبع أداء بوتاتك، معدل التحويل، ورضا العملاء لحظة بلحظة" },
    ];
    return (
      <div style={{ fontFamily: "'Segoe UI', Tahoma, sans-serif", direction: "rtl" }}>
        {/* Hero */}
        <div style={{ background: "linear-gradient(135deg, #0A2540 0%, #1a3a5c 50%, #0f2d4a 100%)", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "80px 20px 60px", textAlign: "center", position: "relative", overflow: "hidden" }}>
          {/* bg circles */}
          <div style={{ position: "absolute", width: 500, height: 500, borderRadius: "50%", background: "rgba(99,102,241,0.08)", top: -100, right: -100 }} />
          <div style={{ position: "absolute", width: 300, height: 300, borderRadius: "50%", background: "rgba(20,184,166,0.06)", bottom: -50, left: -50 }} />

          <div style={{ background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.3)", borderRadius: 100, padding: "6px 18px", fontSize: 13, color: "#a5b4fc", marginBottom: 24, display: "inline-flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#6366f1", display: "inline-block" }} />
            المنصة الأولى عربياً لبيع قوالب الشات بوت
          </div>

          <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: 800, color: "#fff", margin: "0 0 20px", lineHeight: 1.2, maxWidth: 700 }}>
            قوالب شات بوت<br />
            <span style={{ background: "linear-gradient(90deg, #6366f1, #14b8a6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>تبيع وتخدم على مدار الساعة</span>
          </h1>

          <p style={{ fontSize: 18, color: "rgba(255,255,255,0.65)", maxWidth: 550, margin: "0 0 40px", lineHeight: 1.7 }}>
            اشترِ، خصّص، واربط قالب شات بوت بموقعك في دقائق. أو بِع قوالبك واكسب دخلاً ثابتاً كل شهر.
          </p>

          <div style={{ display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center" }}>
            <button onClick={() => setPage("marketplace")} style={{ background: "linear-gradient(135deg, #6366f1, #4f46e5)", color: "#fff", border: "none", borderRadius: 12, padding: "14px 32px", fontSize: 16, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
              تصفح القوالب <Icon name="arrow" size={16} color="#fff" />
            </button>
            <button onClick={() => { setAuthMode("register"); setPage("auth"); }} style={{ background: "rgba(255,255,255,0.08)", color: "#fff", border: "1px solid rgba(255,255,255,0.2)", borderRadius: 12, padding: "14px 32px", fontSize: 16, fontWeight: 600, cursor: "pointer" }}>
              ابدأ مجاناً
            </button>
          </div>

          {/* Stats */}
          <div style={{ display: "flex", gap: 40, marginTop: 60, flexWrap: "wrap", justifyContent: "center" }}>
            {stats.map(s => (
              <div key={s.n} style={{ textAlign: "center" }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: "#fff" }}>{s.n}</div>
                <div style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", marginTop: 4 }}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Features */}
        <div style={{ padding: "80px 20px", maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <h2 style={{ fontSize: 32, fontWeight: 800, color: "#0A2540", margin: 0 }}>كل ما تحتاجه في مكان واحد</h2>
            <p style={{ color: "#64748b", marginTop: 12, fontSize: 16 }}>منصة متكاملة من الاختيار حتى النشر</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 24 }}>
            {features.map(f => (
              <div key={f.title} style={{ background: "#fff", border: "1px solid #e8ecf0", borderRadius: 16, padding: 28, transition: "all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 8px 30px rgba(10,37,64,0.1)"; e.currentTarget.style.transform = "translateY(-3px)"; }}
                onMouseLeave={e => { e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.transform = "none"; }}>
                <div style={{ width: 48, height: 48, background: "rgba(99,102,241,0.08)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
                  <Icon name={f.icon} size={22} color="#6366f1" />
                </div>
                <h3 style={{ fontSize: 17, fontWeight: 700, color: "#0A2540", margin: "0 0 8px" }}>{f.title}</h3>
                <p style={{ fontSize: 14, color: "#64748b", lineHeight: 1.6, margin: 0 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Featured Templates */}
        <div style={{ background: "#f8fafc", padding: "60px 20px" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 36, flexWrap: "wrap", gap: 16 }}>
              <h2 style={{ fontSize: 28, fontWeight: 800, color: "#0A2540", margin: 0 }}>الأكثر مبيعاً</h2>
              <button onClick={() => setPage("marketplace")} style={{ background: "none", border: "1px solid #0A2540", borderRadius: 8, padding: "8px 20px", cursor: "pointer", color: "#0A2540", fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
                عرض الكل <Icon name="arrow" size={14} color="#0A2540" />
              </button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 20 }}>
              {TEMPLATES.slice(0, 4).map(t => <TemplateCard key={t.id} template={t} onBuy={() => buyNow(t)} onCart={() => addToCart(t)} onView={() => { setSelectedTemplate(t); setPage("templateDetail"); }} purchased={purchases.find(p => p.id === t.id)} />)}
            </div>
          </div>
        </div>

        {/* CTA */}
        <div style={{ background: "linear-gradient(135deg, #0A2540, #1a3a5c)", padding: "80px 20px", textAlign: "center" }}>
          <h2 style={{ fontSize: 32, fontWeight: 800, color: "#fff", margin: "0 0 16px" }}>جاهز تبدأ؟</h2>
          <p style={{ color: "rgba(255,255,255,0.65)", fontSize: 16, margin: "0 0 32px" }}>انضم لأكثر من 18,000 مستخدم يثقون بـ BotMarket</p>
          <button onClick={() => setPage("pricing")} style={{ background: "linear-gradient(135deg, #6366f1, #4f46e5)", color: "#fff", border: "none", borderRadius: 12, padding: "14px 36px", fontSize: 16, fontWeight: 700, cursor: "pointer" }}>
            ابدأ الآن — مجاناً
          </button>
        </div>
      </div>
    );
  }

  function marketplace() {
    const [cat, setCat] = useState("الكل");
    const [search, setSearch] = useState("");
    const [sort, setSort] = useState("newest");
    const filtered = allTemplates.filter(t => {
      const matchCat = cat === "الكل" || t.category === cat;
      const matchSearch = t.title.includes(search) || t.description.includes(search);
      return matchCat && matchSearch;
    }).sort((a, b) => sort === "popular" ? b.sales - a.sales : sort === "price_asc" ? a.price - b.price : sort === "price_desc" ? b.price - a.price : 0);

    return (
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "30px 20px", direction: "rtl" }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: "#0A2540", marginBottom: 6 }}>سوق القوالب</h1>
        <p style={{ color: "#64748b", marginBottom: 28 }}>{allTemplates.length} قالب متاح</p>

        {/* Filters */}
        <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap", alignItems: "center" }}>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="ابحث عن قالب..." style={{ flex: 1, minWidth: 200, padding: "10px 16px", border: "1px solid #e2e8f0", borderRadius: 10, fontSize: 14, outline: "none", direction: "rtl" }} />
          <select value={sort} onChange={e => setSort(e.target.value)} style={{ padding: "10px 16px", border: "1px solid #e2e8f0", borderRadius: 10, fontSize: 14, cursor: "pointer", background: "#fff" }}>
            <option value="newest">الأحدث</option>
            <option value="popular">الأكثر مبيعاً</option>
            <option value="price_asc">السعر: الأقل أولاً</option>
            <option value="price_desc">السعر: الأعلى أولاً</option>
          </select>
        </div>

        {/* Categories */}
        <div style={{ display: "flex", gap: 8, marginBottom: 28, flexWrap: "wrap" }}>
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setCat(c)} style={{ padding: "7px 16px", borderRadius: 20, border: cat === c ? "none" : "1px solid #e2e8f0", background: cat === c ? "#0A2540" : "#fff", color: cat === c ? "#fff" : "#64748b", fontSize: 13, fontWeight: 500, cursor: "pointer" }}>
              {c}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(270px, 1fr))", gap: 22 }}>
          {filtered.map(t => <TemplateCard key={t.id} template={t} onBuy={() => buyNow(t)} onCart={() => addToCart(t)} onView={() => { setSelectedTemplate(t); setPage("templateDetail"); }} purchased={purchases.find(p => p.id === t.id)} />)}
        </div>

        {filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: "60px 20px", color: "#94a3b8" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
            <p>لا توجد نتائج لـ "{search}"</p>
          </div>
        )}
      </div>
    );
  }

  function templateDetail() {
    const t = selectedTemplate;
    if (!t) return null;
    const [chatInput, setChatInput] = useState("");
    const [chatLog, setChatLog] = useState([{ from: "bot", text: `مرحباً! أنا ${t.title}. كيف يمكنني مساعدتك؟` }]);
    const sendChat = () => {
      if (!chatInput.trim()) return;
      const q = chatInput;
      setChatInput("");
      setChatLog(l => [...l, { from: "user", text: q }]);
      setTimeout(() => {
        setChatLog(l => [...l, { from: "bot", text: `شكراً على سؤالك عن "${q}". هذا رد تجريبي يوضح كيف يعمل البوت في الواقع!` }]);
      }, 800);
    };
    const alreadyBought = purchases.find(p => p.id === t.id);

    return (
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "30px 20px", direction: "rtl" }}>
        <button onClick={() => setPage("marketplace")} style={{ background: "none", border: "none", color: "#6366f1", cursor: "pointer", fontSize: 14, fontWeight: 600, marginBottom: 24, display: "flex", alignItems: "center", gap: 6 }}>
          ← العودة للسوق
        </button>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 30, alignItems: "start" }}>
          {/* Left */}
          <div>
            <div style={{ fontSize: 56, marginBottom: 16 }}>{t.thumbnail}</div>
            <h1 style={{ fontSize: 28, fontWeight: 800, color: "#0A2540", margin: "0 0 12px" }}>{t.title}</h1>
            <p style={{ color: "#64748b", fontSize: 16, lineHeight: 1.7, marginBottom: 20 }}>{t.description}</p>

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 24 }}>
              {(t.tags || []).map(tag => (
                <span key={tag} style={{ background: "#f1f5f9", color: "#475569", padding: "4px 12px", borderRadius: 20, fontSize: 13 }}>{tag}</span>
              ))}
            </div>

            <div style={{ display: "flex", gap: 20, marginBottom: 32, flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Icon name="star" size={16} color="#f59e0b" />
                <span style={{ fontWeight: 700, color: "#0A2540" }}>{t.rating}</span>
                <span style={{ color: "#94a3b8", fontSize: 13 }}>تقييم</span>
              </div>
              <div style={{ color: "#64748b", fontSize: 14 }}><b>{t.sales}</b> عملية بيع</div>
              <div style={{ color: "#64748b", fontSize: 14 }}>البائع: <b>{t.seller}</b></div>
            </div>

            {/* Live preview */}
            <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 16, overflow: "hidden" }}>
              <div style={{ background: "#0A2540", padding: "12px 16px", display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#22c55e" }} />
                <span style={{ color: "#fff", fontSize: 13, fontWeight: 600 }}>معاينة مباشرة — {t.title}</span>
              </div>
              <div style={{ height: 260, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
                {chatLog.map((m, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: m.from === "user" ? "flex-start" : "flex-end" }}>
                    <div style={{ background: m.from === "bot" ? "#0A2540" : "#6366f1", color: "#fff", padding: "9px 14px", borderRadius: m.from === "bot" ? "12px 12px 4px 12px" : "12px 12px 12px 4px", maxWidth: "75%", fontSize: 14, lineHeight: 1.5 }}>
                      {m.text}
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ padding: "12px 16px", borderTop: "1px solid #e2e8f0", display: "flex", gap: 8 }}>
                <input value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === "Enter" && sendChat()} placeholder="اكتب رسالة..." style={{ flex: 1, padding: "9px 14px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 14, outline: "none" }} />
                <button onClick={sendChat} style={{ background: "#6366f1", color: "#fff", border: "none", borderRadius: 8, padding: "9px 16px", cursor: "pointer", fontWeight: 600 }}>إرسال</button>
              </div>
            </div>
          </div>

          {/* Right — Purchase card */}
          <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, padding: 24, position: "sticky", top: 20 }}>
            <div style={{ fontSize: 36, fontWeight: 800, color: "#0A2540", marginBottom: 4 }}>${t.price}</div>
            <div style={{ color: "#94a3b8", fontSize: 13, marginBottom: 24 }}>دفع مرة واحدة • وصول دائم</div>

            {alreadyBought ? (
              <div style={{ background: "#f0fdf4", border: "1px solid #86efac", borderRadius: 10, padding: 14, textAlign: "center", color: "#166534", fontWeight: 600 }}>
                ✓ تملك هذا القالب بالفعل
              </div>
            ) : (
              <>
                <button onClick={() => buyNow(t)} style={{ width: "100%", background: "linear-gradient(135deg, #0A2540, #1a3a5c)", color: "#fff", border: "none", borderRadius: 10, padding: "14px", fontSize: 15, fontWeight: 700, cursor: "pointer", marginBottom: 10 }}>
                  اشترِ الآن — ${t.price}
                </button>
                <button onClick={() => addToCart(t)} style={{ width: "100%", background: "none", border: "1px solid #0A2540", color: "#0A2540", borderRadius: 10, padding: "12px", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
                  أضف للسلة
                </button>
              </>
            )}

            <div style={{ marginTop: 20, borderTop: "1px solid #f1f5f9", paddingTop: 16 }}>
              {["وصول فوري بعد الشراء", "كود قابل للتخصيص الكامل", "توثيق شامل", "دعم 30 يوم", "تحديثات مجانية"].map(f => (
                <div key={f} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10, fontSize: 13, color: "#475569" }}>
                  <Icon name="check" size={14} color="#22c55e" />
                  {f}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  function pricing() {
    return (
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "50px 20px", direction: "rtl", textAlign: "center" }}>
        <h1 style={{ fontSize: 34, fontWeight: 800, color: "#0A2540", marginBottom: 10 }}>باقات تناسب كل احتياج</h1>
        <p style={{ color: "#64748b", fontSize: 16, marginBottom: 36 }}>ابدأ مجاناً، وسع مع نمو أعمالك</p>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, marginBottom: 44 }}>
          <span style={{ fontSize: 14, color: yearlyBilling ? "#94a3b8" : "#0A2540", fontWeight: yearlyBilling ? 400 : 600 }}>شهري</span>
          <div onClick={() => setYearlyBilling(y => !y)} style={{ width: 48, height: 26, background: yearlyBilling ? "#0A2540" : "#e2e8f0", borderRadius: 13, cursor: "pointer", position: "relative", transition: "background 0.2s" }}>
            <div style={{ width: 20, height: 20, background: "#fff", borderRadius: "50%", position: "absolute", top: 3, right: yearlyBilling ? 25 : 3, transition: "right 0.2s", boxShadow: "0 1px 4px rgba(0,0,0,0.2)" }} />
          </div>
          <span style={{ fontSize: 14, color: yearlyBilling ? "#0A2540" : "#94a3b8", fontWeight: yearlyBilling ? 600 : 400 }}>سنوي <span style={{ background: "#dcfce7", color: "#166534", fontSize: 11, padding: "2px 8px", borderRadius: 10 }}>وفر 20%</span></span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24 }}>
          {PLANS.map(plan => (
            <div key={plan.id} style={{ background: plan.isPopular ? "#0A2540" : "#fff", border: plan.isPopular ? "none" : "1px solid #e2e8f0", borderRadius: 20, padding: 32, position: "relative", textAlign: "right" }}>
              {plan.isPopular && <div style={{ position: "absolute", top: -12, right: "50%", transform: "translateX(50%)", background: "linear-gradient(90deg, #6366f1, #4f46e5)", color: "#fff", fontSize: 12, fontWeight: 600, padding: "4px 16px", borderRadius: 20 }}>الأكثر شيوعاً</div>}
              <div style={{ fontSize: 18, fontWeight: 700, color: plan.isPopular ? "#fff" : "#0A2540", marginBottom: 8 }}>{plan.name}</div>
              <div style={{ fontSize: 40, fontWeight: 800, color: plan.isPopular ? "#fff" : "#0A2540", margin: "12px 0 4px" }}>
                ${yearlyBilling ? Math.round(plan.yearlyPrice / 12) : plan.price}
                <span style={{ fontSize: 16, fontWeight: 400, color: plan.isPopular ? "rgba(255,255,255,0.6)" : "#94a3b8" }}>/شهر</span>
              </div>
              {yearlyBilling && <div style={{ fontSize: 13, color: plan.isPopular ? "rgba(255,255,255,0.5)" : "#94a3b8", marginBottom: 20 }}>${plan.yearlyPrice}/سنة</div>}
              <div style={{ borderTop: plan.isPopular ? "1px solid rgba(255,255,255,0.1)" : "1px solid #f1f5f9", margin: "20px 0" }} />
              {plan.features.map(f => (
                <div key={f} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12, fontSize: 14, color: plan.isPopular ? "rgba(255,255,255,0.85)" : "#475569" }}>
                  <Icon name="check" size={14} color={plan.isPopular ? "#6ee7b7" : "#22c55e"} />
                  {f}
                </div>
              ))}
              <button onClick={() => subscribe(plan)} style={{ width: "100%", background: plan.isPopular ? "linear-gradient(135deg, #6366f1, #4f46e5)" : "transparent", color: plan.isPopular ? "#fff" : "#0A2540", border: plan.isPopular ? "none" : "2px solid #0A2540", borderRadius: 10, padding: "13px", fontSize: 14, fontWeight: 700, cursor: "pointer", marginTop: 16 }}>
                {subscription?.id === plan.id ? "✓ مشترك حالياً" : "ابدأ الآن"}
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  function auth() {
    const [form, setForm] = useState({ email: "", password: "", name: "", role: "BUYER" });
    const upd = (k, v) => setForm(f => ({ ...f, [k]: v }));
    const submit = () => {
      if (authMode === "login") login(form.email, form.password);
      else register(form);
    };
    return (
      <div style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, direction: "rtl" }}>
        <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 20, padding: "40px 36px", width: "100%", maxWidth: 420 }}>
          <div style={{ textAlign: "center", marginBottom: 28 }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🤖</div>
            <h2 style={{ fontSize: 22, fontWeight: 800, color: "#0A2540", margin: 0 }}>
              {authMode === "login" ? "مرحباً بعودتك" : "إنشاء حساب جديد"}
            </h2>
          </div>

          {authMode === "register" && (
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>الاسم الكامل</label>
              <input value={form.name} onChange={e => upd("name", e.target.value)} placeholder="اسمك الكريم" style={{ width: "100%", padding: "10px 14px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 14, outline: "none", boxSizing: "border-box" }} />
            </div>
          )}

          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>البريد الإلكتروني</label>
            <input value={form.email} onChange={e => upd("email", e.target.value)} placeholder="email@example.com" type="email" style={{ width: "100%", padding: "10px 14px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 14, outline: "none", boxSizing: "border-box" }} />
          </div>

          <div style={{ marginBottom: authMode === "register" ? 14 : 24 }}>
            <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>كلمة المرور</label>
            <input value={form.password} onChange={e => upd("password", e.target.value)} placeholder="••••••••" type="password" style={{ width: "100%", padding: "10px 14px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 14, outline: "none", boxSizing: "border-box" }} />
          </div>

          {authMode === "register" && (
            <div style={{ marginBottom: 24 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 8 }}>نوع الحساب</label>
              <div style={{ display: "flex", gap: 10 }}>
                {[["BUYER", "مشتري"], ["SELLER", "بائع"]].map(([val, label]) => (
                  <button key={val} onClick={() => upd("role", val)} style={{ flex: 1, padding: "10px", border: form.role === val ? "2px solid #0A2540" : "1px solid #e2e8f0", borderRadius: 8, background: form.role === val ? "#f0f4f8" : "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer", color: "#0A2540" }}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button onClick={submit} style={{ width: "100%", background: "linear-gradient(135deg, #0A2540, #1a3a5c)", color: "#fff", border: "none", borderRadius: 10, padding: "13px", fontSize: 15, fontWeight: 700, cursor: "pointer", marginBottom: 16 }}>
            {authMode === "login" ? "تسجيل الدخول" : "إنشاء الحساب"}
          </button>

          <p style={{ textAlign: "center", fontSize: 13, color: "#64748b", margin: 0 }}>
            {authMode === "login" ? "ليس لديك حساب؟ " : "لديك حساب بالفعل؟ "}
            <button onClick={() => setAuthMode(authMode === "login" ? "register" : "login")} style={{ background: "none", border: "none", color: "#6366f1", fontWeight: 700, cursor: "pointer", fontSize: 13 }}>
              {authMode === "login" ? "سجل مجاناً" : "سجل دخولك"}
            </button>
          </p>

          {authMode === "login" && (
            <div style={{ marginTop: 20, background: "#f8fafc", borderRadius: 10, padding: 14 }}>
              <p style={{ fontSize: 12, color: "#94a3b8", margin: "0 0 6px", textAlign: "center" }}>حسابات تجريبية:</p>
              {[["buyer@test.com", "مشتري"], ["seller@test.com", "بائع"], ["admin@test.com", "أدمن"]].map(([email, role]) => (
                <button key={email} onClick={() => { upd("email", email); upd("password", "123456"); }} style={{ display: "block", width: "100%", background: "none", border: "none", fontSize: 12, color: "#6366f1", cursor: "pointer", padding: "3px 0", textAlign: "center" }}>
                  {email} ({role})
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  function dashboard() {
    if (!user) { setPage("auth"); return null; }
    const [activeTab, setActiveTab] = useState(user.role === "ADMIN" ? "analytics" : user.role === "SELLER" ? "myTemplates" : "purchases");
    const [showAddTemplate, setShowAddTemplate] = useState(false);
    const [newTemplate, setNewTemplate] = useState({ title: "", description: "", price: "", category: "دعم العملاء", thumbnail: "🤖", tags: "" });

    const myTemplates = sellerTemplates.filter(t => t.sellerId === user.id);
    const totalRevenue = purchases.reduce((s, p) => s + (p.price || 0), 0);
    const sellerRevenue = sellerTemplates.filter(t => t.sellerId === user.id).reduce((s, t) => {
      const sold = purchases.filter(p => p.id === t.id).length;
      return s + sold * t.price * 0.7;
    }, 0);

    const addTemplate = () => {
      if (!newTemplate.title || !newTemplate.price) return notify("يرجى ملء الحقول المطلوبة", "error");
      const t = {
        ...newTemplate, id: `st${Date.now()}`, price: parseFloat(newTemplate.price), sellerId: user.id,
        seller: user.name, rating: 0, sales: 0, status: "PENDING_REVIEW",
        tags: newTemplate.tags.split(",").map(t => t.trim()).filter(Boolean)
      };
      setSellerTemplates(s => [...s, t]);
      setShowAddTemplate(false);
      setNewTemplate({ title: "", description: "", price: "", category: "دعم العملاء", thumbnail: "🤖", tags: "" });
      notify("تم رفع القالب بنجاح! قيد المراجعة ✓");
    };

    const tabs = {
      BUYER: [{ id: "purchases", label: "مشترياتي" }, { id: "subscription", label: "اشتراكي" }],
      SELLER: [{ id: "myTemplates", label: "قوالبي" }, { id: "earnings", label: "أرباحي" }],
      ADMIN: [{ id: "analytics", label: "الإحصائيات" }, { id: "users", label: "المستخدمون" }, { id: "pending", label: "قيد المراجعة" }],
    }[user.role] || [];

    return (
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "30px 20px", direction: "rtl" }}>
        {/* Header */}
        <div style={{ background: "linear-gradient(135deg, #0A2540, #1a3a5c)", borderRadius: 16, padding: "24px 28px", marginBottom: 28, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 48, height: 48, background: "rgba(99,102,241,0.3)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, color: "#fff", fontWeight: 700 }}>{user.avatar}</div>
            <div>
              <div style={{ color: "#fff", fontWeight: 700, fontSize: 17 }}>{user.name}</div>
              <div style={{ color: "rgba(255,255,255,0.55)", fontSize: 13 }}>{user.email} · {user.role === "BUYER" ? "مشتري" : user.role === "SELLER" ? "بائع" : "مدير النظام"}</div>
            </div>
          </div>
          {user.role === "SELLER" && (
            <button onClick={() => setShowAddTemplate(true)} style={{ background: "linear-gradient(135deg, #6366f1, #4f46e5)", color: "#fff", border: "none", borderRadius: 10, padding: "10px 20px", fontSize: 14, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
              <Icon name="plus" size={16} color="#fff" /> رفع قالب جديد
            </button>
          )}
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 8, marginBottom: 24, borderBottom: "1px solid #e2e8f0", paddingBottom: 0 }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)} style={{ padding: "10px 20px", background: "none", border: "none", borderBottom: activeTab === t.id ? "2px solid #0A2540" : "2px solid transparent", color: activeTab === t.id ? "#0A2540" : "#64748b", fontWeight: activeTab === t.id ? 700 : 400, cursor: "pointer", fontSize: 14, marginBottom: -1 }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        {activeTab === "purchases" && (
          <div>
            {purchases.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 20px" }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>🛒</div>
                <p style={{ color: "#94a3b8" }}>لا توجد مشتريات بعد</p>
                <button onClick={() => setPage("marketplace")} style={{ background: "#0A2540", color: "#fff", border: "none", borderRadius: 8, padding: "10px 24px", cursor: "pointer", marginTop: 12 }}>تصفح القوالب</button>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
                {purchases.map(p => (
                  <div key={p.id} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 20 }}>
                    <div style={{ fontSize: 32, marginBottom: 10 }}>{p.thumbnail}</div>
                    <div style={{ fontWeight: 700, color: "#0A2540", marginBottom: 4 }}>{p.title}</div>
                    <div style={{ fontSize: 13, color: "#64748b", marginBottom: 12 }}>{p.category}</div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontWeight: 700, color: "#0A2540" }}>${p.price}</span>
                      <span style={{ background: "#dcfce7", color: "#166534", fontSize: 12, padding: "3px 10px", borderRadius: 20 }}>✓ مملوك</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "subscription" && (
          <div>
            {subscription ? (
              <div style={{ background: "linear-gradient(135deg, #0A2540, #1a3a5c)", borderRadius: 16, padding: 28, color: "#fff", maxWidth: 420 }}>
                <div style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", marginBottom: 6 }}>اشتراكك الحالي</div>
                <div style={{ fontSize: 26, fontWeight: 800 }}>{subscription.name}</div>
                <div style={{ fontSize: 32, fontWeight: 800, margin: "10px 0 4px" }}>${subscription.price}<span style={{ fontSize: 14, fontWeight: 400, opacity: 0.6 }}>/شهر</span></div>
                <div style={{ marginTop: 20, borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: 16 }}>
                  {(PLANS.find(p => p.id === subscription.id)?.features || []).map(f => (
                    <div key={f} style={{ display: "flex", gap: 8, marginBottom: 10, fontSize: 13 }}>
                      <Icon name="check" size={14} color="#6ee7b7" /> {f}
                    </div>
                  ))}
                </div>
                <button onClick={() => { setSubscription(null); notify("تم إلغاء الاشتراك"); }} style={{ marginTop: 16, background: "rgba(255,255,255,0.1)", color: "#fff", border: "1px solid rgba(255,255,255,0.2)", borderRadius: 8, padding: "8px 20px", cursor: "pointer", fontSize: 13 }}>
                  إلغاء الاشتراك
                </button>
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "50px 20px" }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>💎</div>
                <p style={{ color: "#64748b" }}>لا يوجد اشتراك نشط</p>
                <button onClick={() => setPage("pricing")} style={{ background: "#0A2540", color: "#fff", border: "none", borderRadius: 8, padding: "10px 24px", cursor: "pointer", marginTop: 12 }}>عرض الباقات</button>
              </div>
            )}
          </div>
        )}

        {activeTab === "myTemplates" && (
          <div>
            {myTemplates.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 20px" }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>📦</div>
                <p style={{ color: "#94a3b8" }}>لم ترفع أي قوالب بعد</p>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
                {myTemplates.map(t => (
                  <div key={t.id} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 20 }}>
                    <div style={{ fontSize: 28, marginBottom: 10 }}>{t.thumbnail}</div>
                    <div style={{ fontWeight: 700, color: "#0A2540", marginBottom: 4 }}>{t.title}</div>
                    <div style={{ fontSize: 13, color: "#64748b", marginBottom: 12 }}>{t.category}</div>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <span style={{ fontWeight: 700 }}>${t.price}</span>
                      <span style={{ background: t.status === "PUBLISHED" ? "#dcfce7" : "#fef9c3", color: t.status === "PUBLISHED" ? "#166534" : "#854d0e", fontSize: 12, padding: "3px 10px", borderRadius: 20 }}>
                        {t.status === "PUBLISHED" ? "منشور" : "قيد المراجعة"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "earnings" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
            {[
              { label: "إجمالي الأرباح", value: `$${sellerRevenue.toFixed(0)}`, icon: "dollar", color: "#22c55e" },
              { label: "القوالب المرفوعة", value: myTemplates.length, icon: "grid", color: "#6366f1" },
              { label: "إجمالي المبيعات", value: myTemplates.reduce((s, t) => s + (purchases.filter(p => p.id === t.id).length), 0), icon: "cart", color: "#f59e0b" },
              { label: "عمولة المنصة (30%)", value: `$${(sellerRevenue * 0.43).toFixed(0)}`, icon: "tag", color: "#ef4444" },
            ].map(s => (
              <div key={s.label} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 14, padding: 22 }}>
                <div style={{ width: 40, height: 40, background: `${s.color}15`, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
                  <Icon name={s.icon} size={18} color={s.color} />
                </div>
                <div style={{ fontSize: 24, fontWeight: 800, color: "#0A2540" }}>{s.value}</div>
                <div style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "analytics" && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 28 }}>
              {[
                { label: "إجمالي المستخدمين", value: users.length, icon: "user", color: "#6366f1" },
                { label: "القوالب المنشورة", value: allTemplates.length, icon: "grid", color: "#0A2540" },
                { label: "إجمالي الإيرادات", value: `$${totalRevenue}`, icon: "dollar", color: "#22c55e" },
                { label: "الاشتراكات النشطة", value: subscription ? 1 : 0, icon: "star", color: "#f59e0b" },
              ].map(s => (
                <div key={s.label} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 14, padding: 22 }}>
                  <div style={{ width: 40, height: 40, background: `${s.color}15`, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
                    <Icon name={s.icon} size={18} color={s.color} />
                  </div>
                  <div style={{ fontSize: 26, fontWeight: 800, color: "#0A2540" }}>{s.value}</div>
                  <div style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "users" && (
          <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 14, overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#f8fafc" }}>
                  {["الاسم", "البريد", "الدور", "تاريخ التسجيل"].map(h => (
                    <th key={h} style={{ padding: "14px 16px", textAlign: "right", fontSize: 13, color: "#64748b", fontWeight: 600, borderBottom: "1px solid #e2e8f0" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={{ padding: "14px 16px", fontSize: 14, color: "#0A2540", fontWeight: 600 }}>{u.name}</td>
                    <td style={{ padding: "14px 16px", fontSize: 14, color: "#64748b" }}>{u.email}</td>
                    <td style={{ padding: "14px 16px" }}>
                      <span style={{ background: u.role === "ADMIN" ? "#fee2e2" : u.role === "SELLER" ? "#ede9fe" : "#f0f9ff", color: u.role === "ADMIN" ? "#991b1b" : u.role === "SELLER" ? "#5b21b6" : "#0369a1", fontSize: 12, padding: "3px 10px", borderRadius: 20, fontWeight: 600 }}>
                        {u.role === "ADMIN" ? "أدمن" : u.role === "SELLER" ? "بائع" : "مشتري"}
                      </span>
                    </td>
                    <td style={{ padding: "14px 16px", fontSize: 13, color: "#94a3b8" }}>مستخدم نشط</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "pending" && (
          <div>
            {sellerTemplates.filter(t => t.status === "PENDING_REVIEW").length === 0 ? (
              <div style={{ textAlign: "center", padding: 50, color: "#94a3b8" }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>✅</div>
                <p>لا يوجد قوالب قيد المراجعة</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {sellerTemplates.filter(t => t.status === "PENDING_REVIEW").map(t => (
                  <div key={t.id} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 20, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                    <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                      <div style={{ fontSize: 28 }}>{t.thumbnail}</div>
                      <div>
                        <div style={{ fontWeight: 700, color: "#0A2540" }}>{t.title}</div>
                        <div style={{ fontSize: 13, color: "#64748b" }}>{t.seller} · ${t.price}</div>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button onClick={() => { setSellerTemplates(s => s.map(st => st.id === t.id ? { ...st, status: "PUBLISHED" } : st)); notify("تم نشر القالب ✓"); }} style={{ background: "#dcfce7", color: "#166534", border: "none", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontWeight: 600, fontSize: 13 }}>قبول</button>
                      <button onClick={() => { setSellerTemplates(s => s.filter(st => st.id !== t.id)); notify("تم رفض القالب"); }} style={{ background: "#fee2e2", color: "#991b1b", border: "none", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontWeight: 600, fontSize: 13 }}>رفض</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Add Template Modal */}
        {showAddTemplate && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }}>
            <div style={{ background: "#fff", borderRadius: 20, padding: 32, width: "100%", maxWidth: 480, maxHeight: "90vh", overflowY: "auto" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#0A2540" }}>رفع قالب جديد</h3>
                <button onClick={() => setShowAddTemplate(false)} style={{ background: "none", border: "none", cursor: "pointer", padding: 4 }}><Icon name="x" size={20} color="#64748b" /></button>
              </div>
              {[
                ["العنوان *", "title", "text", "اسم القالب"],
                ["الوصف *", "description", "text", "وصف مختصر للقالب"],
                ["السعر (USD) *", "price", "number", "29"],
                ["الإيموجي (thumbnail)", "thumbnail", "text", "🤖"],
                ["الوسوم (مفصولة بفاصلة)", "tags", "text", "دعم, عملاء, AI"],
              ].map(([label, key, type, ph]) => (
                <div key={key} style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>{label}</label>
                  <input value={newTemplate[key]} onChange={e => setNewTemplate(t => ({ ...t, [key]: e.target.value }))} type={type} placeholder={ph} style={{ width: "100%", padding: "10px 14px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 14, outline: "none", boxSizing: "border-box" }} />
                </div>
              ))}
              <div style={{ marginBottom: 24 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>الفئة</label>
                <select value={newTemplate.category} onChange={e => setNewTemplate(t => ({ ...t, category: e.target.value }))} style={{ width: "100%", padding: "10px 14px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 14, background: "#fff" }}>
                  {CATEGORIES.filter(c => c !== "الكل").map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <button onClick={addTemplate} style={{ width: "100%", background: "linear-gradient(135deg, #0A2540, #1a3a5c)", color: "#fff", border: "none", borderRadius: 10, padding: 13, fontSize: 15, fontWeight: 700, cursor: "pointer" }}>
                رفع القالب
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  function cartPage() {
    const total = cart.reduce((s, i) => s + i.price, 0);
    return (
      <div style={{ maxWidth: 700, margin: "0 auto", padding: "30px 20px", direction: "rtl" }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: "#0A2540", marginBottom: 24 }}>سلة المشتريات ({cart.length})</h1>
        {cart.length === 0 ? (
          <div style={{ textAlign: "center", padding: 60 }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>🛒</div>
            <p style={{ color: "#94a3b8" }}>سلتك فارغة</p>
            <button onClick={() => setPage("marketplace")} style={{ background: "#0A2540", color: "#fff", border: "none", borderRadius: 8, padding: "10px 24px", cursor: "pointer", marginTop: 12 }}>تصفح القوالب</button>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 24 }}>
              {cart.map(item => (
                <div key={item.id} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 18, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                    <div style={{ fontSize: 28 }}>{item.thumbnail}</div>
                    <div>
                      <div style={{ fontWeight: 700, color: "#0A2540" }}>{item.title}</div>
                      <div style={{ fontSize: 13, color: "#64748b" }}>{item.category}</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <span style={{ fontWeight: 700, fontSize: 16, color: "#0A2540" }}>${item.price}</span>
                    <button onClick={() => setCart(c => c.filter(i => i.id !== item.id))} style={{ background: "#fee2e2", border: "none", borderRadius: 6, padding: "4px 8px", cursor: "pointer" }}>
                      <Icon name="x" size={14} color="#ef4444" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ background: "#f8fafc", borderRadius: 14, padding: 22 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16, fontWeight: 700, color: "#0A2540", marginBottom: 16 }}>
                <span>الإجمالي</span>
                <span>${total}</span>
              </div>
              <button onClick={() => setPage("checkout")} style={{ width: "100%", background: "linear-gradient(135deg, #0A2540, #1a3a5c)", color: "#fff", border: "none", borderRadius: 10, padding: 14, fontSize: 15, fontWeight: 700, cursor: "pointer" }}>
                إتمام الشراء
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  function checkoutPage() {
    const total = cart.reduce((s, i) => s + i.price, 0);
    const [form, setForm] = useState({ name: user?.name || "", card: "4242 4242 4242 4242", expiry: "12/26", cvv: "123" });
    const upd = (k, v) => setForm(f => ({ ...f, [k]: v }));
    return (
      <div style={{ maxWidth: 520, margin: "0 auto", padding: "30px 20px", direction: "rtl" }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: "#0A2540", marginBottom: 24 }}>إتمام الدفع</h1>
        <div style={{ background: "#f8fafc", borderRadius: 12, padding: 18, marginBottom: 24 }}>
          {cart.map(i => (
            <div key={i.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: "#475569", marginBottom: 8 }}>
              <span>{i.title}</span><span>${i.price}</span>
            </div>
          ))}
          <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: 10, marginTop: 6, display: "flex", justifyContent: "space-between", fontWeight: 700, color: "#0A2540" }}>
            <span>الإجمالي</span><span>${total}</span>
          </div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, padding: 24, marginBottom: 16 }}>
          {[["الاسم على البطاقة", "name", "text", "اسمك"], ["رقم البطاقة", "card", "text", "4242 4242 4242 4242"], ["تاريخ الانتهاء", "expiry", "text", "MM/YY"], ["CVV", "cvv", "text", "123"]].map(([label, key, type, ph]) => (
            <div key={key} style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>{label}</label>
              <input value={form[key]} onChange={e => upd(key, e.target.value)} placeholder={ph} style={{ width: "100%", padding: "10px 14px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 14, outline: "none", boxSizing: "border-box" }} />
            </div>
          ))}
        </div>
        <div style={{ background: "#f0fdf4", border: "1px solid #86efac", borderRadius: 10, padding: 12, marginBottom: 16, fontSize: 13, color: "#166534", display: "flex", alignItems: "center", gap: 8 }}>
          <Icon name="check" size={14} color="#166534" /> بيانات تجريبية — لا يوجد دفع حقيقي
        </div>
        <button onClick={checkout} style={{ width: "100%", background: "linear-gradient(135deg, #0A2540, #1a3a5c)", color: "#fff", border: "none", borderRadius: 10, padding: 14, fontSize: 15, fontWeight: 700, cursor: "pointer" }}>
          ادفع ${total} الآن
        </button>
      </div>
    );
  }

  // ─── TEMPLATE CARD COMPONENT ─────────────────────────────────────────────────
  function TemplateCard({ template: t, onBuy, onCart, onView, purchased }) {
    return (
      <div style={{ background: "#fff", border: "1px solid #e8ecf0", borderRadius: 16, overflow: "hidden", transition: "all 0.2s", cursor: "pointer" }}
        onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 8px 24px rgba(10,37,64,0.1)"; e.currentTarget.style.transform = "translateY(-3px)"; }}
        onMouseLeave={e => { e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.transform = "none"; }}>
        <div onClick={onView} style={{ background: "linear-gradient(135deg, #f0f4f8, #e8ecf0)", height: 130, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 56 }}>
          {t.thumbnail}
        </div>
        <div style={{ padding: "16px 18px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
            <div onClick={onView} style={{ fontWeight: 700, fontSize: 15, color: "#0A2540", lineHeight: 1.3, flex: 1 }}>{t.title}</div>
            <div style={{ fontSize: 16, fontWeight: 800, color: "#0A2540", marginRight: 8, whiteSpace: "nowrap" }}>${t.price}</div>
          </div>
          <div style={{ fontSize: 13, color: "#64748b", marginBottom: 12, lineHeight: 1.5 }}>{t.description?.substring(0, 70)}...</div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <Icon name="star" size={13} color="#f59e0b" />
              <span style={{ fontSize: 13, fontWeight: 600, color: "#374151" }}>{t.rating}</span>
              <span style={{ fontSize: 12, color: "#94a3b8" }}>({t.sales})</span>
            </div>
            <span style={{ background: "#f1f5f9", color: "#475569", fontSize: 11, padding: "3px 8px", borderRadius: 6 }}>{t.category}</span>
          </div>
          {purchased ? (
            <div style={{ background: "#f0fdf4", border: "1px solid #86efac", borderRadius: 8, padding: "9px", textAlign: "center", fontSize: 13, color: "#166534", fontWeight: 600 }}>✓ مملوك</div>
          ) : (
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={onBuy} style={{ flex: 1, background: "#0A2540", color: "#fff", border: "none", borderRadius: 8, padding: "9px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>شراء</button>
              <button onClick={onCart} style={{ width: 38, background: "#f1f5f9", border: "none", borderRadius: 8, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon name="cart" size={15} color="#64748b" />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ─── NAV ─────────────────────────────────────────────────────────────────────
  const navLinks = [
    { id: "landing", label: "الرئيسية", icon: "home" },
    { id: "marketplace", label: "السوق", icon: "grid" },
    { id: "pricing", label: "الأسعار", icon: "tag" },
  ];

  const currentPage = pages[page];

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", fontFamily: "'Segoe UI', Tahoma, Arial, sans-serif" }}>
      {/* Notification */}
      {notification && (
        <div style={{ position: "fixed", top: 20, left: "50%", transform: "translateX(-50%)", background: notification.type === "error" ? "#ef4444" : notification.type === "info" ? "#3b82f6" : "#22c55e", color: "#fff", padding: "12px 24px", borderRadius: 12, fontSize: 14, fontWeight: 600, zIndex: 9999, boxShadow: "0 4px 20px rgba(0,0,0,0.15)", whiteSpace: "nowrap" }}>
          {notification.msg}
        </div>
      )}

      {/* Navbar */}
      <nav style={{ background: "#fff", borderBottom: "1px solid #e8ecf0", padding: "0 24px", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 62, direction: "rtl" }}>
          <div onClick={() => setPage("landing")} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
            <div style={{ width: 34, height: 34, background: "linear-gradient(135deg, #0A2540, #1a3a5c)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name="bot" size={18} color="#fff" />
            </div>
            <span style={{ fontSize: 17, fontWeight: 800, color: "#0A2540" }}>BotMarket</span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            {navLinks.map(l => (
              <button key={l.id} onClick={() => setPage(l.id)} style={{ background: page === l.id ? "#f0f4f8" : "none", border: "none", borderRadius: 8, padding: "7px 14px", cursor: "pointer", color: page === l.id ? "#0A2540" : "#64748b", fontWeight: page === l.id ? 600 : 400, fontSize: 14 }}>
                {l.label}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button onClick={() => setPage("cart")} style={{ position: "relative", background: "none", border: "none", cursor: "pointer", padding: 8 }}>
              <Icon name="cart" size={20} color="#64748b" />
              {cart.length > 0 && <span style={{ position: "absolute", top: 2, right: 2, width: 16, height: 16, background: "#ef4444", borderRadius: "50%", fontSize: 10, fontWeight: 700, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>{cart.length}</span>}
            </button>
            {user ? (
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <button onClick={() => setPage("dashboard")} style={{ background: "#0A2540", color: "#fff", border: "none", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
                  <span>{user.avatar}</span> {user.name.split(" ")[0]}
                </button>
                <button onClick={logout} style={{ background: "none", border: "1px solid #e2e8f0", borderRadius: 8, padding: "8px 10px", cursor: "pointer" }}>
                  <Icon name="logout" size={16} color="#64748b" />
                </button>
              </div>
            ) : (
              <button onClick={() => { setAuthMode("login"); setPage("auth"); }} style={{ background: "#0A2540", color: "#fff", border: "none", borderRadius: 8, padding: "8px 18px", cursor: "pointer", fontSize: 13, fontWeight: 600 }}>
                دخول
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Page Content */}
      <main>{currentPage ? currentPage() : null}</main>

      {/* Footer */}
      <footer style={{ background: "#0A2540", color: "rgba(255,255,255,0.5)", textAlign: "center", padding: "24px 20px", fontSize: 13, marginTop: 60, direction: "rtl" }}>
        © 2025 BotMarket · منصة بيع قوالب الشات بوت · جميع الحقوق محفوظة
      </footer>
    </div>
  );
}
