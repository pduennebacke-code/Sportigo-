import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import {
  Search, Heart, Plus, X, Footprints, Dumbbell, Bike, Target,
  Snowflake, Waves, Shirt, SlidersHorizontal, MapPin, ChevronDown, Check,
  Bell, MessageCircle, LogOut, User, Star, Repeat, Camera, Trash2,
  ShieldAlert, UserX, ArrowLeft, Send, ChevronRight, ShoppingBag,
  Truck, Store, Package, CreditCard
} from "lucide-react";

const K = {
  users: "users", listings: "listings", chats: "chats",
  notifs: "notifications", reports: "reports", orders: "orders",
  session: "session", local: "local"
};

const CITY_COORDS = {
  "Köln": [50.9375, 6.9603], "Düsseldorf": [51.2277, 6.7735], "Essen": [51.4556, 7.0116],
  "Bonn": [50.7374, 7.0982], "Dortmund": [51.5136, 7.4653], "München": [48.1351, 11.5820],
  "Kiel": [54.3233, 10.1228], "Berlin": [52.5200, 13.4050], "Hamburg": [53.5511, 9.9937],
  "Frankfurt": [50.1109, 8.6821], "Stuttgart": [48.7758, 9.1829], "Leipzig": [51.3397, 12.3731],
};
const CITY_LIST = Object.keys(CITY_COORDS);

function distanceKm(cityA, cityB) {
  if (!cityA || !cityB || !CITY_COORDS[cityA] || !CITY_COORDS[cityB]) return null;
  if (cityA === cityB) return 0;
  const [lat1, lon1] = CITY_COORDS[cityA];
  const [lat2, lon2] = CITY_COORDS[cityB];
  const R = 6371, toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1), dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const AVATAR_COLORS = ["turf", "whistle", "steel", "ink"];
const colorFor = (name) => AVATAR_COLORS[[...name].reduce((s, c) => s + c.charCodeAt(0), 0) % AVATAR_COLORS.length];

const CATEGORIES = [
  { id: "alle", label: "Alle", icon: null },
  { id: "laufen", label: "Laufen", icon: Footprints },
  { id: "fussball", label: "Fußball", icon: Shirt },
  { id: "fitness", label: "Fitness", icon: Dumbbell },
  { id: "rad", label: "Rad", icon: Bike },
  { id: "tennis", label: "Tennis", icon: Target },
  { id: "winter", label: "Wintersport", icon: Snowflake },
  { id: "wasser", label: "Wassersport", icon: Waves },
];
const ICON_BY_CAT = { laufen: Footprints, fussball: Shirt, fitness: Dumbbell, rad: Bike, tennis: Target, winter: Snowflake, wasser: Waves };
const CONDITION_LABEL = { 5: "Wie neu", 4: "Sehr gut", 3: "Gut", 2: "Gebraucht", 1: "Stark gebraucht" };
const MODE_LABEL = { verkaufen: "Verkauf", tauschen: "Tausch", beides: "Verkauf oder Tausch" };

function seedUsers() {
  const mk = (u) => ({ username: u.username, password: "demo1234", name: u.name, city: u.city, bio: u.bio, avatarColor: colorFor(u.username), createdAt: u.createdAt, ratings: u.ratings || [] });
  return {
    mia_runs: mk({ username: "mia_runs", name: "Mia Weber", city: "Köln", bio: "Laufe Trails seit 10 Jahren, verkaufe was ich nicht mehr brauche.", createdAt: "2024-03-01", ratings: [{ from: "tommy.k", stars: 5, comment: "Schneller Versand, top Zustand!", at: "2024-11-02" }] }),
    "tommy.k": mk({ username: "tommy.k", name: "Tom Klein", city: "Düsseldorf", bio: "Fußball-Fan, tausche gerne Trikots.", createdAt: "2023-08-14", ratings: [] }),
    gains_jan: mk({ username: "gains_jan", name: "Jan Meyer", city: "Essen", bio: "Home-Gym wird verkleinert, Fitnessgeräte in gutem Zustand.", createdAt: "2024-01-20", ratings: [{ from: "mia_runs", stars: 4, comment: "Alles wie beschrieben.", at: "2024-09-10" }] }),
    radl_paul: mk({ username: "radl_paul", name: "Paul Radlow", city: "Bonn", bio: "Radsportler, verkaufe ausrangierte Bikes.", createdAt: "2023-05-02", ratings: [] }),
    annab: mk({ username: "annab", name: "Anna Berg", city: "Köln", bio: "Tennis seit der Kindheit, Schläger-Sammlerin.", createdAt: "2024-06-11", ratings: [] }),
    "flo.mountains": mk({ username: "flo.mountains", name: "Florian Berger", city: "München", bio: "Bergsport-Ausrüstung, saisonal aussortiert.", createdAt: "2022-12-01", ratings: [{ from: "annab", stars: 5, comment: "Top Kommunikation.", at: "2024-02-15" }] }),
    welle_nina: mk({ username: "welle_nina", name: "Nina Wellen", city: "Kiel", bio: "Wassersport-Ausrüstung, meist Neoprenzeug.", createdAt: "2023-09-19", ratings: [] }),
    keeper99: mk({ username: "keeper99", name: "Kevin Peters", city: "Dortmund", bio: "Torwart-Ausrüstung und Fußballschuhe.", createdAt: "2024-04-04", ratings: [] }),
  };
}

function seedListings() {
  const base = [
    { title: "Trailrunning-Schuh Speedgoat", brand: "Hoka", cat: "laufen", size: "EU 43", price: 62, original: 150, cond: 4, seller: "mia_runs", mode: "verkaufen" },
    { title: "Trikot Heimspiel 23/24", brand: "Adidas", cat: "fussball", size: "L", price: 28, original: 90, cond: 5, seller: "tommy.k", mode: "tauschen", swapFor: "Auswärtstrikot gleiche Größe" },
    { title: "Kurzhantel-Set verstellbar", brand: "Bowflex", cat: "fitness", size: "2x24kg", price: 140, original: 320, cond: 3, seller: "gains_jan", mode: "verkaufen" },
    { title: "Rennrad Carbon Endurance", brand: "Canyon", cat: "rad", size: "56cm", price: 890, original: 2100, cond: 4, seller: "radl_paul", mode: "beides", swapFor: "Gravelbike oder Wert in Komponenten" },
    { title: "Tennisschläger Pro Staff", brand: "Wilson", cat: "tennis", size: "L3", price: 75, original: 210, cond: 4, seller: "annab", mode: "verkaufen" },
    { title: "Skijacke Freeride", brand: "The North Face", cat: "winter", size: "M", price: 95, original: 260, cond: 5, seller: "flo.mountains", mode: "verkaufen" },
    { title: "Neoprenanzug 3/2mm", brand: "O'Neill", cat: "wasser", size: "M", price: 58, original: 140, cond: 3, seller: "welle_nina", mode: "verkaufen" },
    { title: "Laufschuh Pegasus 40", brand: "Nike", cat: "laufen", size: "EU 42", price: 48, original: 130, cond: 5, seller: "mia_runs", mode: "verkaufen" },
    { title: "Fußballschuhe Predator FG", brand: "Adidas", cat: "fussball", size: "EU 44", price: 34, original: 100, cond: 2, seller: "keeper99", mode: "tauschen", swapFor: "Andere Stollenschuhe Gr. 44" },
    { title: "Kettlebell 16kg", brand: "Reebok", cat: "fitness", size: "16kg", price: 30, original: 65, cond: 4, seller: "gains_jan", mode: "verkaufen" },
    { title: "Gravelbike Alu", brand: "Cube", cat: "rad", size: "54cm", price: 420, original: 950, cond: 3, seller: "radl_paul", mode: "verkaufen" },
    { title: "Skitourenski Set", brand: "Salomon", cat: "winter", size: "172cm", price: 260, original: 610, cond: 4, seller: "flo.mountains", mode: "beides", swapFor: "Snowboard-Set" },
  ];
  const users = seedUsers();
  return base.map((b, i) => ({
    id: "seed-" + (i + 1), sellerUsername: b.seller, title: b.title, brand: b.brand, cat: b.cat, size: b.size,
    price: b.price, original: b.original, cond: b.cond, mode: b.mode, swapFor: b.swapFor || "",
    images: [], city: users[b.seller].city, createdAt: Date.now() - (i + 1) * 86400000,
  }));
}

async function safeGet(key, shared) {
  try { const r = await window.storage.get(key, shared); return r ? JSON.parse(r.value) : null; }
  catch (e) { return null; }
}
async function safeSet(key, value, shared) {
  try { await window.storage.set(key, JSON.stringify(value), shared); return true; }
  catch (e) { return false; }
}

function resizeImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 640;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function timeAgo(ts) {
  const diff = Date.now() - ts;
  const min = Math.floor(diff / 60000);
  if (min < 1) return "gerade eben";
  if (min < 60) return `vor ${min} Min.`;
  const h = Math.floor(min / 60);
  if (h < 24) return `vor ${h} Std.`;
  const d = Math.floor(h / 24);
  return `vor ${d} Tag${d > 1 ? "en" : ""}`;
}

function Stars({ value, size = 13 }) {
  return (
    <span className="ss-stars">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} fill={n <= Math.round(value) ? "currentColor" : "none"} />
      ))}
    </span>
  );
}

function ConditionMeter({ value }) {
  return (
    <div className="ss-meter" title={CONDITION_LABEL[value]}>
      <div className="ss-meter-blocks">
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} className={`ss-meter-block ${n <= value ? `filled-${value}` : ""}`} />
        ))}
      </div>
      <span className="ss-meter-label">{CONDITION_LABEL[value]}</span>
    </div>
  );
}

export default function Sportigo() {
  const [booting, setBooting] = useState(true);
  const [users, setUsers] = useState({});
  const [listings, setListings] = useState([]);
  const [chats, setChats] = useState({});
  const [notifs, setNotifs] = useState({});
  const [orders, setOrders] = useState([]);
  const [session, setSession] = useState(null);
  const [local, setLocal] = useState({ favorites: [], blocked: [] });

  const [authMode, setAuthMode] = useState("login");
  const [authError, setAuthError] = useState("");

  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("alle");
  const [sort, setSort] = useState("neu");
  const [modeFilter, setModeFilter] = useState("alle");
  const [maxPrice, setMaxPrice] = useState(900);
  const [condFilter, setCondFilter] = useState(new Set());
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [showFilters, setShowFilters] = useState(true);

  const [showSell, setShowSell] = useState(false);
  const [showCheckout, setShowCheckout] = useState(null);
  const [showOrders, setShowOrders] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [activeChatId, setActiveChatId] = useState(null);
  const [chatDraft, setChatDraft] = useState({});
  const [showNotifs, setShowNotifs] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [profileUser, setProfileUser] = useState(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [rateStars, setRateStars] = useState(5);
  const [rateComment, setRateComment] = useState("");

  const bootedRef = useRef(false);
  useEffect(() => {
    if (bootedRef.current) return;
    bootedRef.current = true;
    (async () => {
      let u = await safeGet(K.users, true);
      if (!u) { u = seedUsers(); await safeSet(K.users, u, true); }
      let l = await safeGet(K.listings, true);
      if (!l) { l = seedListings(); await safeSet(K.listings, l, true); }
      else {
        const seen = new Set();
        const deduped = l.filter((item) => {
          const key = [item.sellerUsername, item.title, item.brand, item.size, item.price].join("|");
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });
        if (deduped.length !== l.length) { l = deduped; await safeSet(K.listings, l, true); }
      }
      let c = (await safeGet(K.chats, true)) || {};
      let n = (await safeGet(K.notifs, true)) || {};
      let o = (await safeGet(K.orders, true)) || [];
      let sess = await safeGet(K.session, false);
      let loc = (await safeGet(K.local, false)) || { favorites: [], blocked: [] };
      setUsers(u); setListings(l); setChats(c); setNotifs(n); setOrders(o);
      setSession(sess); setLocal(loc);
      setBooting(false);
    })();
  }, []);

  const me = session ? users[session.username] : null;

  const listingsRef = useRef(listings);
  useEffect(() => { listingsRef.current = listings; }, [listings]);
  const submitLockRef = useRef(false);

  const persistUsers = async (next) => { setUsers(next); await safeSet(K.users, next, true); };
  const persistListings = async (next) => { setListings(next); await safeSet(K.listings, next, true); };
  const persistChats = async (next) => { setChats(next); await safeSet(K.chats, next, true); };
  const persistNotifs = async (next) => { setNotifs(next); await safeSet(K.notifs, next, true); };
  const persistOrders = async (next) => { setOrders(next); await safeSet(K.orders, next, true); };
  const persistLocal = async (next) => { setLocal(next); await safeSet(K.local, next, false); };
  const persistSession = async (next) => { setSession(next); await safeSet(K.session, next, false); };

  const pushNotif = (targetUsername, type, text) => {
    setNotifs((prev) => {
      const next = { ...prev, [targetUsername]: [{ id: uid(), type, text, at: Date.now(), read: false }, ...(prev[targetUsername] || [])].slice(0, 40) };
      safeSet(K.notifs, next, true);
      return next;
    });
  };

  const handleRegister = async (form) => {
    setAuthError("");
    if (!form.username || !form.password || !form.name || !form.city) { setAuthError("Bitte alle Felder ausfüllen."); return; }
    if (users[form.username]) { setAuthError("Benutzername ist bereits vergeben."); return; }
    const next = { ...users, [form.username]: { username: form.username, password: form.password, name: form.name, city: form.city, bio: form.bio || "", avatarColor: colorFor(form.username), createdAt: new Date().toISOString().slice(0, 10), ratings: [] } };
    await persistUsers(next);
    await persistSession({ username: form.username });
    pushNotif(form.username, "system", "Willkommen bei Sportigo! Stell dein erstes Teil rein.");
  };
  const handleLogin = async (form) => {
    setAuthError("");
    const u = users[form.username];
    if (!u || u.password !== form.password) { setAuthError("Benutzername oder Passwort ist falsch."); return; }
    await persistSession({ username: form.username });
  };
  const handleLogout = async () => { await persistSession(null); setShowUserMenu(false); };

  const toggleFav = (id) => {
    const has = local.favorites.includes(id);
    const favorites = has ? local.favorites.filter((x) => x !== id) : [...local.favorites, id];
    persistLocal({ ...local, favorites });
  };
  const blockUser = (username) => {
    if (local.blocked.includes(username)) return;
    persistLocal({ ...local, blocked: [...local.blocked, username] });
  };

  const submitListing = async (form) => {
    if (submitLockRef.current) return;
    submitLockRef.current = true;
    const listing = {
      id: uid(), sellerUsername: me.username, title: form.title, brand: form.brand, cat: form.cat,
      size: form.size, price: Number(form.price) || 0, original: Number(form.original) || Number(form.price) || 0,
      cond: form.cond, mode: form.mode, swapFor: form.swapFor || "", images: form.images, city: me.city, createdAt: Date.now(),
    };
    await persistListings([listing, ...listingsRef.current]);
    submitLockRef.current = false;
    setShowSell(false);
  };

  const orderLockRef = useRef(false);
  const confirmPurchase = async (listing, form) => {
    if (orderLockRef.current) return;
    orderLockRef.current = true;
    const order = {
      id: uid(), listingId: listing.id, title: listing.title, price: listing.price, image: listing.images[0] || null,
      buyer: me.username, seller: listing.sellerUsername, delivery: form.delivery, address: form.delivery === "versand" ? form.address : null,
      payment: form.payment, status: "bestätigt", createdAt: Date.now(),
    };
    await persistOrders([order, ...orders]);
    await persistListings(listingsRef.current.map((l) => (l.id === listing.id ? { ...l, sold: true } : l)));
    pushNotif(listing.sellerUsername, "order", `${me.name} hat "${listing.title}" für ${listing.price} € gekauft.`);
    pushNotif(me.username, "order", `Kauf bestätigt: "${listing.title}" für ${listing.price} €.`);
    orderLockRef.current = false;
    setShowCheckout(null);
    setShowOrders(true);
  };

  const chatIdFor = (listingId, otherUser) => {
    const pair = [me.username, otherUser].sort().join("_");
    return listingId ? `L${listingId}__${pair}` : `G__${pair}`;
  };

  const openChatWith = (otherUser, listing) => {
    const id = chatIdFor(listing ? listing.id : null, otherUser);
    if (!chats[id]) {
      const next = { ...chats, [id]: { listingId: listing ? listing.id : null, listingTitle: listing ? listing.title : null, participants: [me.username, otherUser], messages: [] } };
      persistChats(next);
    }
    setActiveChatId(id);
    setShowChat(true);
    setProfileUser(null);
  };

  const sendMessage = (chatId) => {
    const text = (chatDraft[chatId] || "").trim();
    if (!text) return;
    const conv = chats[chatId];
    const other = conv.participants.find((p) => p !== me.username);
    const nextConv = { ...conv, messages: [...conv.messages, { from: me.username, text, at: Date.now() }] };
    const next = { ...chats, [chatId]: nextConv };
    persistChats(next);
    pushNotif(other, "message", `Neue Nachricht von ${me.name}${nextConv.listingTitle ? ` zu "${nextConv.listingTitle}"` : ""}`);
    setChatDraft((d) => ({ ...d, [chatId]: "" }));
  };

  const submitRating = (targetUsername) => {
    const target = users[targetUsername];
    const nextRatings = [...target.ratings, { from: me.username, stars: rateStars, comment: rateComment, at: new Date().toISOString().slice(0, 10) }];
    const next = { ...users, [targetUsername]: { ...target, ratings: nextRatings } };
    persistUsers(next);
    pushNotif(targetUsername, "rating", `${me.name} hat dich mit ${rateStars}★ bewertet.`);
    setRateComment(""); setRateStars(5);
  };
  const submitReport = (targetUsername) => {
    const reason = reportReason.trim();
    if (!reason) return;
    safeGet(K.reports, true).then((r) => {
      const next = [...(r || []), { id: uid(), reporter: me.username, target: targetUsername, reason, at: Date.now() }];
      safeSet(K.reports, next, true);
    });
    setReportReason(""); setReportOpen(false);
  };

  const myChats = useMemo(() => {
    if (!me) return [];
    return Object.entries(chats)
      .filter(([, c]) => c.participants.includes(me.username))
      .filter(([, c]) => { const other = c.participants.find((p) => p !== me.username); return !local.blocked.includes(other); })
      .map(([id, c]) => ({ id, ...c, other: c.participants.find((p) => p !== me.username), last: c.messages[c.messages.length - 1] }))
      .sort((a, b) => (b.last ? b.last.at : 0) - (a.last ? a.last.at : 0));
  }, [chats, me, local.blocked]);

  const myUnread = notifs[session?.username] || [];
  const unreadCount = myUnread.filter((n) => !n.read).length;
  const openNotifs = () => {
    setShowNotifs((s) => !s);
    if (!showNotifs && unreadCount > 0) {
      const next = { ...notifs, [session.username]: myUnread.map((n) => ({ ...n, read: true })) };
      persistNotifs(next);
    }
  };

  const filtered = useMemo(() => {
    let list = listings.filter((p) => !local.blocked.includes(p.sellerUsername) && !p.sold);
    list = list.filter((p) => {
      const matchesCat = cat === "alle" || p.cat === cat;
      const matchesQuery = query.trim() === "" || p.title.toLowerCase().includes(query.toLowerCase()) || p.brand.toLowerCase().includes(query.toLowerCase());
      const matchesMode = modeFilter === "alle" || (modeFilter === "tausch" ? p.mode !== "verkaufen" : p.mode === "verkaufen");
      const matchesPrice = p.price <= maxPrice;
      const matchesCond = condFilter.size === 0 || condFilter.has(p.cond);
      const matchesFav = !onlyFavs || local.favorites.includes(p.id);
      return matchesCat && matchesQuery && matchesMode && matchesPrice && matchesCond && matchesFav;
    });
    if (sort === "preis_auf") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "preis_ab") list = [...list].sort((a, b) => b.price - a.price);
    if (sort === "zustand") list = [...list].sort((a, b) => b.cond - a.cond);
    if (sort === "entfernung" && me) list = [...list].sort((a, b) => (distanceKm(me.city, a.city) ?? 9999) - (distanceKm(me.city, b.city) ?? 9999));
    if (sort === "neu") list = [...list].sort((a, b) => b.createdAt - a.createdAt);
    return list;
  }, [listings, query, cat, sort, modeFilter, maxPrice, condFilter, onlyFavs, local, me]);

  if (booting) return <div className="ss-root ss-boot">Lädt…</div>;

  if (!session || !me) {
    return <AuthScreen mode={authMode} setMode={setAuthMode} onLogin={handleLogin} onRegister={handleRegister} error={authError} />;
  }

  return (
    <div className="ss-root">
      <GlobalStyle />
      <header className="ss-header">
        <div className="ss-logo">
          <div className="ss-logo-mark"><span>S</span></div>
          <span className="ss-logo-text">SPORT<b>IGO</b></span>
        </div>
        <div className="ss-search">
          <Search size={16} />
          <input type="text" placeholder="Marke, Artikel oder Sportart suchen" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="ss-header-actions">
          <button className={`ss-icon-btn ${onlyFavs ? "is-active" : ""}`} aria-label="Nur Favoriten" onClick={() => setOnlyFavs((v) => !v)}>
            <Heart size={17} fill={onlyFavs ? "currentColor" : "none"} />
            {local.favorites.length > 0 && <span className="ss-badge-count">{local.favorites.length}</span>}
          </button>
          <div className="ss-dropdown-wrap">
            <button className="ss-icon-btn" aria-label="Nachrichten" onClick={() => { setShowChat(true); setActiveChatId(null); }}>
              <MessageCircle size={17} />
            </button>
          </div>
          <div className="ss-dropdown-wrap">
            <button className="ss-icon-btn" aria-label="Benachrichtigungen" onClick={openNotifs}>
              <Bell size={17} />
              {unreadCount > 0 && <span className="ss-badge-count">{unreadCount}</span>}
            </button>
            {showNotifs && (
              <div className="ss-dropdown ss-notif-dropdown">
                {myUnread.length === 0 ? <div className="ss-empty-mini">Keine Benachrichtigungen.</div> :
                  myUnread.slice(0, 12).map((n) => (
                    <div key={n.id} className="ss-notif-item">
                      <span className={`ss-notif-dot type-${n.type}`} />
                      <div><p>{n.text}</p><span>{timeAgo(n.at)}</span></div>
                    </div>
                  ))}
              </div>
            )}
          </div>
          <div className="ss-dropdown-wrap">
            <button className="ss-avatar-btn" onClick={() => setShowUserMenu((s) => !s)}>
              <span className={`ss-avatar plate-${me.avatarColor}`}>{me.name.slice(0, 1)}</span>
            </button>
            {showUserMenu && (
              <div className="ss-dropdown ss-user-dropdown">
                <button onClick={() => { setProfileUser(me.username); setShowUserMenu(false); }}><User size={14} /> Mein Profil</button>
                <button onClick={() => { setShowOrders(true); setShowUserMenu(false); }}><ShoppingBag size={14} /> Meine Bestellungen</button>
                <button onClick={handleLogout}><LogOut size={14} /> Abmelden</button>
              </div>
            )}
          </div>
          <button className="ss-btn-primary" onClick={() => setShowSell(true)}><Plus size={16} /> Verkaufen</button>
        </div>
      </header>

      <div className="ss-hero">
        <div className="ss-hero-lanes" />
        <div className="ss-hero-inner">
          <h1>Zweite Halbzeit<br />für deine Ausrüstung.</h1>
          <p>Hallo {me.name.split(" ")[0]} — gebrauchte Sportartikel kaufen, verkaufen oder tauschen, direkt aus deiner Region.</p>
          <div className="ss-stats">
            <div className="ss-stat"><b>{listings.length}</b><span>Artikel aktiv</span></div>
            <div className="ss-stat"><b>{Object.keys(users).length}</b><span>Mitglieder</span></div>
            <div className="ss-stat"><b>0 €</b><span>Verkaufsgebühr</span></div>
          </div>
        </div>
      </div>

      <div className="ss-chips">
        {CATEGORIES.map((c) => (
          <button key={c.id} className={`ss-chip ${cat === c.id ? "active" : ""}`} onClick={() => setCat(c.id)}>
            {c.icon && <c.icon size={14} />}{c.label}
          </button>
        ))}
      </div>

      <div className="ss-layout">
        <aside className="ss-sidebar">
          <div className="ss-sidebar-head" onClick={() => setShowFilters((s) => !s)}>
            <h4><SlidersHorizontal size={14} /> Filter</h4>
            <ChevronDown size={14} style={{ transform: showFilters ? "rotate(180deg)" : "none" }} />
          </div>
          {showFilters && (
            <>
              <div className="ss-filter-group">
                <h5>Preis bis {maxPrice} €</h5>
                <input type="range" min="20" max="900" step="10" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} className="ss-range" />
              </div>
              <div className="ss-filter-group">
                <h5>Zustand</h5>
                {[5, 4, 3, 2].map((n) => (
                  <label key={n} className="ss-filter-row">
                    <input type="checkbox" checked={condFilter.has(n)} onChange={() => setCondFilter((prev) => { const s = new Set(prev); s.has(n) ? s.delete(n) : s.add(n); return s; })} /> {CONDITION_LABEL[n]}
                  </label>
                ))}
              </div>
              <div className="ss-filter-group">
                <h5>Art</h5>
                {[["alle", "Alle"], ["verkauf", "Nur Verkauf"], ["tausch", "Nur Tausch"]].map(([v, l]) => (
                  <label key={v} className="ss-filter-row">
                    <input type="radio" name="mode" checked={modeFilter === v} onChange={() => setModeFilter(v)} /> {l}
                  </label>
                ))}
              </div>
            </>
          )}
        </aside>

        <main className="ss-content">
          <div className="ss-content-head">
            <h2>{filtered.length} Artikel gefunden</h2>
            <div className="ss-sort">
              <span>Sortieren:</span>
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="neu">Neueste</option>
                <option value="preis_auf">Preis aufsteigend</option>
                <option value="preis_ab">Preis absteigend</option>
                <option value="zustand">Bester Zustand</option>
                <option value="entfernung">Entfernung</option>
              </select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="ss-empty">Keine Artikel gefunden. Versuch eine andere Suche oder Kategorie.</div>
          ) : (
            <div className="ss-grid">
              {filtered.map((p) => (
                <ProductCard key={p.id} p={p} me={me} seller={users[p.sellerUsername]} isFav={local.favorites.includes(p.id)}
                  onToggleFav={toggleFav} onOpenProfile={() => setProfileUser(p.sellerUsername)}
                  onMessage={() => openChatWith(p.sellerUsername, p)} onBuy={() => setShowCheckout(p)} />
              ))}
            </div>
          )}
        </main>
      </div>

      {showSell && <SellModal me={me} onClose={() => setShowSell(false)} onSubmit={submitListing} />}

      {showChat && (
        <ChatModal me={me} chats={chats} myChats={myChats} activeChatId={activeChatId} setActiveChatId={setActiveChatId}
          chatDraft={chatDraft} setChatDraft={setChatDraft} onSend={sendMessage} onClose={() => setShowChat(false)}
          users={users} onOpenProfile={(u) => { setProfileUser(u); setShowChat(false); }} />
      )}

      {showCheckout && (
        <CheckoutModal listing={showCheckout} me={me} seller={users[showCheckout.sellerUsername]}
          onClose={() => setShowCheckout(null)} onConfirm={(form) => confirmPurchase(showCheckout, form)} />
      )}

      {showOrders && (
        <OrdersModal me={me} orders={orders} users={users} onClose={() => setShowOrders(false)} />
      )}

      {profileUser && users[profileUser] && (
        <ProfileModal user={users[profileUser]} me={me} listings={listings.filter((l) => l.sellerUsername === profileUser)}
          isBlocked={local.blocked.includes(profileUser)} onClose={() => { setProfileUser(null); setReportOpen(false); }}
          onMessage={() => openChatWith(profileUser, null)} onBlock={() => { blockUser(profileUser); setProfileUser(null); }}
          reportOpen={reportOpen} setReportOpen={setReportOpen} reportReason={reportReason} setReportReason={setReportReason}
          onSubmitReport={() => submitReport(profileUser)} rateStars={rateStars} setRateStars={setRateStars}
          rateComment={rateComment} setRateComment={setRateComment} onSubmitRating={() => submitRating(profileUser)} />
      )}
    </div>
  );
}

function AuthScreen({ mode, setMode, onLogin, onRegister, error }) {
  const [form, setForm] = useState({ username: "", password: "", name: "", city: CITY_LIST[0], bio: "" });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const submit = (e) => { e.preventDefault(); mode === "login" ? onLogin(form) : onRegister(form); };
  return (
    <div className="ss-root ss-auth">
      <GlobalStyle />
      <div className="ss-auth-card">
        <div className="ss-logo" style={{ marginBottom: 18 }}>
          <div className="ss-logo-mark"><span>S</span></div>
          <span className="ss-logo-text">SPORT<b>IGO</b></span>
        </div>
        <div className="ss-auth-tabs">
          <button className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>Anmelden</button>
          <button className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}>Registrieren</button>
        </div>
        <form onSubmit={submit} className="ss-modal-body" style={{ padding: "18px 0 0" }}>
          <label className="ss-field"><span>Benutzername</span><input value={form.username} onChange={set("username")} placeholder="mia_runs" /></label>
          <label className="ss-field"><span>Passwort</span><input type="password" value={form.password} onChange={set("password")} placeholder="••••••••" /></label>
          {mode === "register" && (
            <>
              <label className="ss-field"><span>Name</span><input value={form.name} onChange={set("name")} placeholder="Mia Weber" /></label>
              <label className="ss-field"><span>Stadt</span>
                <select value={form.city} onChange={set("city")}>{CITY_LIST.map((c) => <option key={c}>{c}</option>)}</select>
              </label>
              <label className="ss-field"><span>Kurzbio (optional)</span><input value={form.bio} onChange={set("bio")} placeholder="Was verkaufst du meistens?" /></label>
            </>
          )}
          {error && <p className="ss-auth-error">{error}</p>}
          <button className="ss-btn-primary ss-modal-submit" type="submit">
            {mode === "login" ? "Anmelden" : "Konto erstellen"}
          </button>
        </form>
        {mode === "login" && <p className="ss-auth-hint">Demo-Zugang: <b className="ss-mono">mia_runs</b> / <b className="ss-mono">demo1234</b></p>}
      </div>
    </div>
  );
}

function ProductCard({ p, me, seller, isFav, onToggleFav, onOpenProfile, onMessage, onBuy }) {
  const Icon = ICON_BY_CAT[p.cat];
  const discount = p.original > p.price ? Math.round((1 - p.price / p.original) * 100) : 0;
  const km = distanceKm(me.city, p.city);
  const isMine = p.sellerUsername === me.username;
  const canBuy = !isMine && p.mode !== "tauschen" && !p.sold;
  return (
    <div className="ss-card">
      <div className={`ss-plate plate-${["turf", "whistle", "steel", "ink"][p.id.length % 4] || "turf"}`}>
        {p.images && p.images[0] ? (
          <img src={p.images[0]} alt={p.title} className="ss-plate-img" />
        ) : (
          <span className="ss-punch" />
        )}
        {(!p.images || !p.images[0]) && <span className="ss-string" />}
        {(!p.images || !p.images[0]) && Icon && <Icon size={44} strokeWidth={1.4} className="ss-plate-icon" />}
        <button className={`ss-fav ${isFav ? "is-fav" : ""}`} onClick={() => onToggleFav(p.id)} aria-label="Merken">
          <Heart size={16} fill={isFav ? "currentColor" : "none"} />
        </button>
        {discount > 0 && <span className="ss-discount">-{discount}%</span>}
        {p.mode !== "verkaufen" && <span className="ss-swap-badge"><Repeat size={11} /> {MODE_LABEL[p.mode]}</span>}
      </div>
      <div className="ss-card-body">
        <div className="ss-card-top">
          <span className="ss-brand">{p.brand}</span>
          <span className="ss-size ss-mono">{p.size}</span>
        </div>
        <h3 className="ss-title">{p.title}</h3>
        <ConditionMeter value={p.cond} />
        {p.mode !== "verkaufen" && p.swapFor && <p className="ss-swapfor">Tausch gegen: {p.swapFor}</p>}
        <div className="ss-price-row">
          <div><span className="ss-price">{p.price} €</span>{p.original > p.price && <span className="ss-price-old">{p.original} €</span>}</div>
          {km !== null && <span className="ss-seller"><MapPin size={11} /> {km === 0 ? "gleiche Stadt" : `${km} km`}</span>}
        </div>
        <div className="ss-card-footer">
          <button className="ss-seller-link" onClick={onOpenProfile}>
            <span className={`ss-avatar sm plate-${seller.avatarColor}`}>{seller.name.slice(0, 1)}</span>
            {seller.name}
          </button>
          {!isMine && <button className="ss-msg-btn" onClick={onMessage}><MessageCircle size={13} /> Nachricht</button>}
        </div>
        {canBuy && <button className="ss-buy-btn" onClick={onBuy}><ShoppingBag size={14} /> Sofort kaufen · {p.price} €</button>}
      </div>
    </div>
  );
}

function SellModal({ me, onClose, onSubmit }) {
  const [form, setForm] = useState({ title: "", brand: "", cat: "laufen", size: "", price: "", original: "", cond: 4, mode: "verkaufen", swapFor: "", images: [] });
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const onFiles = async (e) => {
    const files = Array.from(e.target.files).slice(0, 4 - form.images.length);
    if (files.length === 0) return;
    setUploading(true);
    const results = await Promise.all(files.map(resizeImage));
    setForm((f) => ({ ...f, images: [...f.images, ...results].slice(0, 4) }));
    setUploading(false);
  };
  const removeImg = (i) => setForm((f) => ({ ...f, images: f.images.filter((_, idx) => idx !== i) }));
  const submit = async () => {
    if (submitting || !form.title || !form.price) return;
    setSubmitting(true);
    await onSubmit(form);
  };
  return (
    <div className="ss-modal-overlay" onClick={onClose}>
      <div className="ss-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ss-modal-head"><h2>Artikel einstellen</h2><button className="ss-icon-btn" onClick={onClose}><X size={18} /></button></div>
        <div className="ss-modal-body">
          <label className="ss-field"><span>Fotos (max. 4)</span>
            <div className="ss-upload-row">
              {form.images.map((src, i) => (
                <div key={i} className="ss-upload-thumb"><img src={src} alt="" /><button onClick={() => removeImg(i)}><Trash2 size={12} /></button></div>
              ))}
              {form.images.length < 4 && (
                <label className="ss-upload-add">
                  <Camera size={18} /><span>{uploading ? "Lädt…" : "Foto"}</span>
                  <input type="file" accept="image/*" multiple hidden onChange={onFiles} />
                </label>
              )}
            </div>
          </label>
          <label className="ss-field"><span>Titel</span><input value={form.title} onChange={set("title")} placeholder="z. B. Laufschuh Pegasus 40" /></label>
          <div className="ss-field-row">
            <label className="ss-field"><span>Marke</span><input value={form.brand} onChange={set("brand")} placeholder="Nike" /></label>
            <label className="ss-field"><span>Größe</span><input value={form.size} onChange={set("size")} placeholder="EU 42" /></label>
          </div>
          <label className="ss-field"><span>Sportart</span>
            <select value={form.cat} onChange={set("cat")}>{CATEGORIES.filter((c) => c.id !== "alle").map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
          </label>
          <label className="ss-field"><span>Zustand</span>
            <div className="ss-cond-picker">
              {[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} className={`ss-cond-opt ${form.cond === n ? "active" : ""}`} onClick={() => setForm((f) => ({ ...f, cond: n }))}>{n}</button>)}
              <span className="ss-cond-picker-label">{CONDITION_LABEL[form.cond]}</span>
            </div>
          </label>
          <label className="ss-field"><span>Art des Angebots</span>
            <div className="ss-cond-picker" style={{ flexWrap: "wrap" }}>
              {[["verkaufen", "Verkaufen"], ["tauschen", "Tauschen"], ["beides", "Beides"]].map(([v, l]) => (
                <button type="button" key={v} className={`ss-mode-opt ${form.mode === v ? "active" : ""}`} onClick={() => setForm((f) => ({ ...f, mode: v }))}>{l}</button>
              ))}
            </div>
          </label>
          {form.mode !== "verkaufen" && <label className="ss-field"><span>Wonach du suchst</span><input value={form.swapFor} onChange={set("swapFor")} placeholder="z. B. Trikot Größe M" /></label>}
          <div className="ss-field-row">
            <label className="ss-field"><span>Preis (€)</span><input type="number" value={form.price} onChange={set("price")} placeholder="45" /></label>
            <label className="ss-field"><span>Neupreis (optional, €)</span><input type="number" value={form.original} onChange={set("original")} placeholder="120" /></label>
          </div>
          <p className="ss-hint-text"><MapPin size={12} /> Wird mit deinem Standort {me.city} veröffentlicht.</p>
          <button className="ss-btn-primary ss-modal-submit" onClick={submit} disabled={submitting} style={submitting ? { opacity: 0.6, cursor: "default" } : undefined}>
            <Check size={16} /> {submitting ? "Wird veröffentlicht…" : "Anzeige veröffentlichen"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ChatModal({ me, myChats, activeChatId, setActiveChatId, chats, chatDraft, setChatDraft, onSend, onClose, users, onOpenProfile }) {
  const conv = activeChatId ? chats[activeChatId] : null;
  const other = conv ? conv.participants.find((p) => p !== me.username) : null;
  return (
    <div className="ss-modal-overlay" onClick={onClose}>
      <div className="ss-modal ss-chat-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ss-modal-head">
          {activeChatId ? (
            <button className="ss-back-btn" onClick={() => setActiveChatId(null)}><ArrowLeft size={16} /> {users[other]?.name}</button>
          ) : <h2>Nachrichten</h2>}
          <button className="ss-icon-btn" onClick={onClose}><X size={18} /></button>
        </div>
        {!activeChatId ? (
          <div className="ss-chat-list">
            {myChats.length === 0 ? <div className="ss-empty-mini" style={{ padding: 24 }}>Noch keine Nachrichten. Schreib einer Verkäuferin oder einem Verkäufer, um loszulegen.</div> :
              myChats.map((c) => (
                <button key={c.id} className="ss-chat-list-item" onClick={() => setActiveChatId(c.id)}>
                  <span className={`ss-avatar sm plate-${users[c.other]?.avatarColor}`}>{users[c.other]?.name.slice(0, 1)}</span>
                  <div className="ss-chat-list-text">
                    <strong>{users[c.other]?.name}</strong>
                    <span>{c.listingTitle ? c.listingTitle + " · " : ""}{c.last ? c.last.text : "Neue Unterhaltung"}</span>
                  </div>
                  <ChevronRight size={14} />
                </button>
              ))}
          </div>
        ) : (
          <>
            {conv?.listingTitle && <div className="ss-chat-context">Bezieht sich auf: <b>{conv.listingTitle}</b></div>}
            <div className="ss-chat-thread">
              {conv.messages.length === 0 && <div className="ss-empty-mini" style={{ padding: 16 }}>Schreib die erste Nachricht.</div>}
              {conv.messages.map((m, i) => (
                <div key={i} className={`ss-bubble ${m.from === me.username ? "mine" : ""}`}>
                  <p>{m.text}</p><span>{timeAgo(m.at)}</span>
                </div>
              ))}
            </div>
            <div className="ss-chat-input-row">
              <button className="ss-link-btn" onClick={() => onOpenProfile(other)}>Profil ansehen</button>
              <div style={{ display: "flex", gap: 8, flex: 1 }}>
                <input value={chatDraft[activeChatId] || ""} onChange={(e) => setChatDraft((d) => ({ ...d, [activeChatId]: e.target.value }))}
                  onKeyDown={(e) => e.key === "Enter" && onSend(activeChatId)} placeholder="Nachricht schreiben…" />
                <button className="ss-icon-btn ss-send-btn" onClick={() => onSend(activeChatId)} aria-label="Senden"><Send size={16} /></button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function CheckoutModal({ listing, me, seller, onClose, onConfirm }) {
  const [delivery, setDelivery] = useState("versand");
  const [address, setAddress] = useState({ strasse: "", plz: "", ort: me.city });
  const [payment, setPayment] = useState("ueberweisung");
  const [step, setStep] = useState("form");
  const [confirming, setConfirming] = useState(false);
  const submit = () => {
    if (delivery === "versand" && (!address.strasse || !address.plz)) return;
    setStep("confirm");
  };
  const finalize = () => {
    if (confirming) return;
    setConfirming(true);
    onConfirm({ delivery, address, payment });
  };
  return (
    <div className="ss-modal-overlay" onClick={onClose}>
      <div className="ss-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ss-modal-head"><h2>Kaufen</h2><button className="ss-icon-btn" onClick={onClose}><X size={18} /></button></div>
        <div className="ss-modal-body">
          <div className="ss-checkout-item">
            {listing.images[0] ? <img src={listing.images[0]} alt="" /> : <div className="ss-checkout-noimg"><Package size={20} /></div>}
            <div><strong>{listing.title}</strong><span>{listing.brand} · {listing.size}</span></div>
            <b className="ss-checkout-price">{listing.price} €</b>
          </div>

          {step === "form" && (
            <>
              <div className="ss-field">
                <span>Lieferung</span>
                <div className="ss-cond-picker">
                  <button type="button" className={`ss-mode-opt ${delivery === "versand" ? "active" : ""}`} onClick={() => setDelivery("versand")}><Truck size={13} /> Versand</button>
                  <button type="button" className={`ss-mode-opt ${delivery === "abholung" ? "active" : ""}`} onClick={() => setDelivery("abholung")}><Store size={13} /> Abholung</button>
                </div>
              </div>
              {delivery === "versand" ? (
                <>
                  <label className="ss-field"><span>Straße und Hausnummer</span><input value={address.strasse} onChange={(e) => setAddress((a) => ({ ...a, strasse: e.target.value }))} placeholder="Musterstraße 1" /></label>
                  <div className="ss-field-row">
                    <label className="ss-field"><span>PLZ</span><input value={address.plz} onChange={(e) => setAddress((a) => ({ ...a, plz: e.target.value }))} placeholder="50667" /></label>
                    <label className="ss-field"><span>Ort</span><input value={address.ort} onChange={(e) => setAddress((a) => ({ ...a, ort: e.target.value }))} /></label>
                  </div>
                </>
              ) : (
                <p className="ss-hint-text"><MapPin size={12} /> Abholung bei {seller.name} in {seller.city} – Details klärst du im Chat.</p>
              )}
              <label className="ss-field"><span>Zahlungsart</span>
                <div className="ss-cond-picker" style={{ flexWrap: "wrap" }}>
                  {[["ueberweisung", "Überweisung"], ["paypal", "PayPal"], ["karte", "Kreditkarte"]].map(([v, l]) => (
                    <button type="button" key={v} className={`ss-mode-opt ${payment === v ? "active" : ""}`} onClick={() => setPayment(v)}>{l}</button>
                  ))}
                </div>
              </label>
              <p className="ss-hint-text"><CreditCard size={12} /> Zahlungsabwicklung ist in dieser Demo simuliert, es wird kein echter Betrag abgebucht.</p>
              <button className="ss-btn-primary ss-modal-submit" onClick={submit}>Weiter zur Bestätigung</button>
            </>
          )}

          {step === "confirm" && (
            <>
              <div className="ss-checkout-summary">
                <div><span>Lieferung</span><b>{delivery === "versand" ? "Versand" : "Abholung"}</b></div>
                {delivery === "versand" && <div><span>Adresse</span><b>{address.strasse}, {address.plz} {address.ort}</b></div>}
                <div><span>Zahlungsart</span><b>{payment === "ueberweisung" ? "Überweisung" : payment === "paypal" ? "PayPal" : "Kreditkarte"}</b></div>
                <div><span>Gesamtpreis</span><b>{listing.price} €</b></div>
              </div>
              <button className="ss-btn-primary ss-modal-submit" onClick={finalize} disabled={confirming} style={confirming ? { opacity: 0.6, cursor: "default" } : undefined}>
                <Check size={16} /> {confirming ? "Wird abgeschlossen…" : "Kauf verbindlich abschließen"}
              </button>
              <button className="ss-link-btn" onClick={() => setStep("form")}>Zurück</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function OrdersModal({ me, orders, users, onClose }) {
  const [tab, setTab] = useState("kaeufe");
  const list = orders.filter((o) => (tab === "kaeufe" ? o.buyer === me.username : o.seller === me.username));
  return (
    <div className="ss-modal-overlay" onClick={onClose}>
      <div className="ss-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ss-modal-head"><h2>Meine Bestellungen</h2><button className="ss-icon-btn" onClick={onClose}><X size={18} /></button></div>
        <div className="ss-auth-tabs">
          <button className={tab === "kaeufe" ? "active" : ""} onClick={() => setTab("kaeufe")}>Käufe</button>
          <button className={tab === "verkaeufe" ? "active" : ""} onClick={() => setTab("verkaeufe")}>Verkäufe</button>
        </div>
        <div className="ss-modal-body">
          {list.length === 0 ? <div className="ss-empty-mini">Noch nichts hier.</div> : list.map((o) => {
            const other = users[tab === "kaeufe" ? o.seller : o.buyer];
            return (
              <div key={o.id} className="ss-order-item">
                {o.image ? <img src={o.image} alt="" /> : <div className="ss-checkout-noimg"><Package size={16} /></div>}
                <div className="ss-order-text">
                  <strong>{o.title}</strong>
                  <span>{tab === "kaeufe" ? "Verkäufer" : "Käufer"}: {other?.name} · {o.delivery === "versand" ? "Versand" : "Abholung"}</span>
                  <span>{timeAgo(o.createdAt)}</span>
                </div>
                <b>{o.price} €</b>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ProfileModal({ user, me, listings, isBlocked, onClose, onMessage, onBlock, reportOpen, setReportOpen, reportReason, setReportReason, onSubmitReport, rateStars, setRateStars, rateComment, setRateComment, onSubmitRating }) {
  const isSelf = user.username === me.username;
  const avg = user.ratings.length ? user.ratings.reduce((s, r) => s + r.stars, 0) / user.ratings.length : 0;
  const km = distanceKm(me.city, user.city);
  return (
    <div className="ss-modal-overlay" onClick={onClose}>
      <div className="ss-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ss-modal-head"><h2>Profil</h2><button className="ss-icon-btn" onClick={onClose}><X size={18} /></button></div>
        <div className="ss-modal-body">
          <div className="ss-profile-head">
            <span className={`ss-avatar lg plate-${user.avatarColor}`}>{user.name.slice(0, 1)}</span>
            <div>
              <h3>{user.name}</h3>
              <p className="ss-mono" style={{ fontSize: 12, color: "var(--steel)" }}>@{user.username}</p>
              <p className="ss-profile-meta"><MapPin size={12} /> {user.city}{km !== null && !isSelf ? ` · ${km === 0 ? "gleiche Stadt" : km + " km entfernt"}` : ""} · Mitglied seit {user.createdAt}</p>
            </div>
          </div>
          <div className="ss-profile-rating">
            <Stars value={avg} /> <span>{avg > 0 ? avg.toFixed(1) : "Noch keine"} ({user.ratings.length} Bewertungen)</span>
          </div>
          {user.bio && <p className="ss-profile-bio">{user.bio}</p>}
          {!isSelf && (
            <div className="ss-profile-actions">
              {isBlocked ? <span className="ss-hint-text">Dieser Nutzer ist blockiert.</span> : (
                <>
                  <button className="ss-btn-primary" onClick={onMessage}><MessageCircle size={14} /> Nachricht schreiben</button>
                  <button className="ss-link-btn danger" onClick={onBlock}><UserX size={14} /> Blockieren</button>
                  <button className="ss-link-btn danger" onClick={() => setReportOpen((s) => !s)}><ShieldAlert size={14} /> Melden</button>
                </>
              )}
            </div>
          )}
          {reportOpen && !isSelf && (
            <div className="ss-report-box">
              <textarea value={reportReason} onChange={(e) => setReportReason(e.target.value)} placeholder="Warum meldest du diesen Nutzer?" rows={3} />
              <button className="ss-btn-primary" onClick={onSubmitReport}>Meldung senden</button>
            </div>
          )}
          {!isSelf && !isBlocked && (
            <div className="ss-rate-box">
              <h5>Bewerten</h5>
              <div className="ss-star-picker">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} onClick={() => setRateStars(n)}><Star size={18} fill={n <= rateStars ? "currentColor" : "none"} /></button>
                ))}
              </div>
              <textarea value={rateComment} onChange={(e) => setRateComment(e.target.value)} placeholder="Kommentar (optional)" rows={2} />
              <button className="ss-btn-primary" onClick={onSubmitRating}>Bewertung abgeben</button>
            </div>
          )}
          <h5 className="ss-profile-listings-h">Artikel von {user.name.split(" ")[0]} ({listings.length})</h5>
          <div className="ss-mini-list">
            {listings.map((l) => (
              <div key={l.id} className="ss-mini-item">
                <span>{l.title}{l.sold ? " · verkauft" : ""}</span><b>{l.price} €</b>
              </div>
            ))}
            {listings.length === 0 && <p className="ss-hint-text">Keine aktiven Artikel.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

function GlobalStyle() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500&display=swap');
      .ss-root { --court:#EEF3FA; --ink:#0F2A4A; --turf:#1D4ED8; --turf-dark:#15399E; --whistle:#0EA5E9; --tag-red:#DC2626; --steel:#5B6B82; --card:#FFFFFF; --line:#D7E2F0;
        font-family:'Inter',sans-serif; background:var(--court); color:var(--ink); min-height:100vh; width:100%; }
      .ss-root * { box-sizing:border-box; }
      .ss-boot { display:flex; align-items:center; justify-content:center; min-height:300px; font-family:'Bebas Neue'; font-size:20px; }
      .ss-mono { font-family:'IBM Plex Mono',monospace; }
      .ss-header { position:sticky; top:0; z-index:30; background:var(--card); border-bottom:1px solid var(--line); display:flex; align-items:center; gap:14px; padding:14px 24px; flex-wrap:wrap; }
      .ss-logo { display:flex; align-items:baseline; gap:6px; flex-shrink:0; }
      .ss-logo-mark { width:28px; height:28px; border-radius:6px; background:var(--turf); display:flex; align-items:center; justify-content:center; }
      .ss-logo-mark span { color:#fff; font-family:'Bebas Neue'; font-size:15px; }
      .ss-logo-text { font-family:'Bebas Neue'; font-size:24px; letter-spacing:0.04em; }
      .ss-logo-text b { color:var(--whistle); }
      .ss-search { flex:1; max-width:420px; display:flex; align-items:center; gap:8px; background:var(--court); border-radius:999px; padding:9px 16px; border:1px solid transparent; }
      .ss-search:focus-within { border-color:var(--turf); }
      .ss-search input { border:none; background:transparent; outline:none; width:100%; font-size:14px; color:var(--ink); }
      .ss-search svg { color:var(--steel); flex-shrink:0; }
      .ss-header-actions { display:flex; align-items:center; gap:8px; margin-left:auto; }
      .ss-icon-btn { background:transparent; border:1px solid var(--line); border-radius:999px; width:38px; height:38px; display:flex; align-items:center; justify-content:center; cursor:pointer; color:var(--ink); position:relative; }
      .ss-icon-btn.is-active { background:var(--turf); border-color:var(--turf); color:#fff; }
      .ss-badge-count { position:absolute; top:-4px; right:-4px; background:var(--tag-red); color:#fff; font-size:10px; border-radius:999px; min-width:16px; height:16px; display:flex; align-items:center; justify-content:center; font-weight:600; padding:0 3px; }
      .ss-btn-primary { background:var(--whistle); color:#fff; border:none; border-radius:999px; padding:10px 20px; font-weight:600; font-size:14px; cursor:pointer; display:flex; align-items:center; gap:6px; white-space:nowrap; }
      .ss-btn-primary:hover { background:#0284C7; }
      .ss-dropdown-wrap { position:relative; }
      .ss-dropdown { position:absolute; top:46px; right:0; background:var(--card); border:1px solid var(--line); border-radius:12px; min-width:200px; z-index:40; box-shadow:0 8px 24px rgba(15,42,74,0.14); overflow:hidden; }
      .ss-user-dropdown button { display:flex; align-items:center; gap:8px; width:100%; padding:11px 14px; background:none; border:none; text-align:left; font-size:13px; cursor:pointer; color:var(--ink); }
      .ss-user-dropdown button:hover { background:var(--court); }
      .ss-notif-dropdown { width:280px; max-height:340px; overflow-y:auto; }
      .ss-notif-item { display:flex; gap:8px; padding:10px 14px; border-bottom:1px solid var(--line); }
      .ss-notif-item p { margin:0; font-size:13px; }
      .ss-notif-item span { font-size:11px; color:var(--steel); }
      .ss-notif-dot { width:8px; height:8px; border-radius:50%; margin-top:5px; flex-shrink:0; background:var(--steel); }
      .ss-notif-dot.type-message { background:var(--turf); }
      .ss-notif-dot.type-rating { background:var(--whistle); }
      .ss-notif-dot.type-order { background:var(--tag-red); }
      .ss-buy-btn { display:flex; align-items:center; justify-content:center; gap:6px; width:100%; background:var(--turf); color:#fff; border:none; border-radius:999px; padding:9px; font-size:13px; font-weight:600; cursor:pointer; margin-top:2px; }
      .ss-buy-btn:hover { background:var(--turf-dark); }
      .ss-checkout-item { display:flex; align-items:center; gap:10px; background:var(--court); border-radius:10px; padding:10px; }
      .ss-checkout-item img { width:44px; height:44px; border-radius:8px; object-fit:cover; }
      .ss-checkout-noimg { width:44px; height:44px; border-radius:8px; background:var(--line); display:flex; align-items:center; justify-content:center; color:var(--steel); }
      .ss-checkout-item div { flex:1; display:flex; flex-direction:column; }
      .ss-checkout-item strong { font-size:13px; }
      .ss-checkout-item span { font-size:11px; color:var(--steel); }
      .ss-checkout-price { font-family:'Bebas Neue'; font-size:18px; }
      .ss-checkout-summary { display:flex; flex-direction:column; gap:8px; background:var(--court); border-radius:10px; padding:12px; }
      .ss-checkout-summary div { display:flex; justify-content:space-between; font-size:13px; }
      .ss-checkout-summary span { color:var(--steel); }
      .ss-order-item { display:flex; align-items:center; gap:10px; padding:10px; border-bottom:1px solid var(--line); }
      .ss-order-item img { width:40px; height:40px; border-radius:8px; object-fit:cover; }
      .ss-order-text { flex:1; display:flex; flex-direction:column; }
      .ss-order-text strong { font-size:13px; }
      .ss-order-text span { font-size:11px; color:var(--steel); }
      .ss-empty-mini { font-size:13px; color:var(--steel); padding:16px; text-align:center; }
      .ss-avatar-btn { background:none; border:none; cursor:pointer; padding:0; }
      .ss-avatar { width:36px; height:36px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-family:'Bebas Neue'; font-size:16px; }
      .ss-avatar.sm { width:22px; height:22px; font-size:11px; }
      .ss-avatar.lg { width:56px; height:56px; font-size:22px; }
      .ss-avatar.plate-turf { background:#DCE8FB; color:#15399E; }
      .ss-avatar.plate-whistle { background:#D6F0FA; color:#0B6E93; }
      .ss-avatar.plate-steel { background:#E4EAF6; color:#3E4C68; }
      .ss-avatar.plate-ink { background:#D9E4F5; color:var(--ink); }
      .ss-hero { background:var(--turf); color:#fff; padding:40px 24px 28px; position:relative; overflow:hidden; }
      .ss-hero-lanes { position:absolute; inset:0; opacity:0.12; background-image:repeating-linear-gradient(90deg, white 0 2px, transparent 2px 64px); }
      .ss-hero-inner { position:relative; max-width:1180px; margin:0 auto; }
      .ss-hero h1 { font-family:'Bebas Neue'; font-size:44px; line-height:1; margin:0 0 10px; letter-spacing:0.01em; max-width:640px; }
      .ss-hero p { font-size:15px; color:#DCEBFB; max-width:480px; margin:0 0 22px; }
      .ss-stats { display:flex; gap:32px; flex-wrap:wrap; }
      .ss-stat b { font-family:'Bebas Neue'; font-size:26px; display:block; color:var(--whistle); }
      .ss-stat span { font-size:12px; color:#BFDBFE; text-transform:uppercase; letter-spacing:0.05em; }
      .ss-chips { display:flex; gap:8px; padding:16px 24px; overflow-x:auto; max-width:1180px; margin:0 auto; background:var(--court); }
      .ss-chip { display:flex; align-items:center; gap:6px; padding:8px 14px; border-radius:999px; border:1px solid var(--line); background:var(--card); font-size:13px; font-weight:500; cursor:pointer; white-space:nowrap; color:var(--ink); }
      .ss-chip.active { background:var(--ink); border-color:var(--ink); color:#fff; }
      .ss-layout { display:flex; gap:24px; max-width:1180px; margin:0 auto; padding:0 24px 60px; align-items:flex-start; }
      .ss-sidebar { width:220px; flex-shrink:0; background:var(--card); border:1px solid var(--line); border-radius:14px; padding:18px; position:sticky; top:78px; }
      .ss-sidebar-head { display:flex; align-items:center; justify-content:space-between; margin-bottom:14px; cursor:pointer; }
      .ss-sidebar-head h4 { margin:0; font-size:14px; display:flex; align-items:center; gap:6px; }
      .ss-filter-group { margin-bottom:18px; }
      .ss-filter-group h5 { font-size:11px; text-transform:uppercase; letter-spacing:0.06em; color:var(--steel); margin:0 0 8px; }
      .ss-filter-row { display:flex; align-items:center; gap:8px; font-size:13px; margin-bottom:6px; color:var(--ink); }
      .ss-range { width:100%; accent-color:var(--turf); }
      .ss-content { flex:1; min-width:0; }
      .ss-content-head { display:flex; align-items:center; justify-content:space-between; margin-bottom:16px; flex-wrap:wrap; gap:8px; }
      .ss-content-head h2 { font-family:'Bebas Neue'; font-size:22px; margin:0; letter-spacing:0.02em; }
      .ss-sort { display:flex; align-items:center; gap:6px; font-size:13px; }
      .ss-sort select { border:1px solid var(--line); border-radius:8px; padding:6px 8px; background:var(--card); color:var(--ink); font-size:13px; }
      .ss-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(220px,1fr)); gap:16px; }
      .ss-card { background:var(--card); border:1px solid var(--line); border-radius:14px; overflow:hidden; display:flex; flex-direction:column; }
      .ss-plate { position:relative; height:140px; display:flex; align-items:center; justify-content:center; overflow:hidden; }
      .ss-plate-img { width:100%; height:100%; object-fit:cover; }
      .plate-turf { background:#DCE8FB; color:#15399E; }
      .plate-whistle { background:#D6F0FA; color:#0B6E93; }
      .plate-steel { background:#E4EAF6; color:#3E4C68; }
      .plate-ink { background:#D9E4F5; color:var(--ink); }
      .ss-plate-icon { opacity:0.85; }
      .ss-punch { position:absolute; top:10px; left:14px; width:8px; height:8px; border-radius:50%; background:var(--card); border:1px solid var(--line); }
      .ss-string { position:absolute; top:10px; left:18px; width:26px; height:1px; background:var(--line); transform:rotate(18deg); }
      .ss-fav { position:absolute; top:10px; right:10px; background:rgba(255,255,255,0.85); border:none; width:30px; height:30px; border-radius:50%; display:flex; align-items:center; justify-content:center; cursor:pointer; color:var(--ink); }
      .ss-fav.is-fav { color:var(--tag-red); }
      .ss-discount { position:absolute; bottom:10px; left:10px; background:var(--tag-red); color:#fff; font-size:11px; font-weight:700; padding:3px 8px; border-radius:6px; }
      .ss-swap-badge { position:absolute; bottom:10px; right:10px; background:var(--ink); color:#fff; font-size:10px; font-weight:600; padding:3px 8px; border-radius:6px; display:flex; align-items:center; gap:4px; }
      .ss-card-body { padding:12px 14px 14px; display:flex; flex-direction:column; gap:8px; }
      .ss-card-top { display:flex; justify-content:space-between; font-size:11px; color:var(--steel); }
      .ss-brand { font-weight:600; color:var(--ink); }
      .ss-title { font-size:14px; font-weight:600; margin:0; line-height:1.3; }
      .ss-swapfor { font-size:11px; color:var(--steel); margin:0; }
      .ss-meter { display:flex; align-items:center; gap:8px; }
      .ss-meter-blocks { display:flex; gap:3px; }
      .ss-meter-block { width:12px; height:6px; border-radius:2px; background:var(--line); }
      .ss-meter-block.filled-5, .ss-meter-block.filled-4 { background:var(--turf); }
      .ss-meter-block.filled-3 { background:var(--whistle); }
      .ss-meter-block.filled-2, .ss-meter-block.filled-1 { background:var(--tag-red); }
      .ss-meter-label { font-size:11px; color:var(--steel); }
      .ss-price-row { display:flex; align-items:center; justify-content:space-between; margin-top:2px; }
      .ss-price { font-family:'Bebas Neue'; font-size:20px; margin-right:6px; }
      .ss-price-old { font-size:12px; color:var(--steel); text-decoration:line-through; }
      .ss-seller { display:flex; align-items:center; gap:3px; font-size:11px; color:var(--steel); }
      .ss-card-footer { display:flex; align-items:center; justify-content:space-between; border-top:1px solid var(--line); padding-top:8px; margin-top:2px; gap:6px; }
      .ss-seller-link { display:flex; align-items:center; gap:6px; background:none; border:none; cursor:pointer; font-size:12px; font-weight:500; color:var(--ink); padding:0; }
      .ss-msg-btn { display:flex; align-items:center; gap:4px; background:var(--court); border:1px solid var(--line); border-radius:999px; padding:5px 10px; font-size:11px; font-weight:600; cursor:pointer; color:var(--ink); white-space:nowrap; }
      .ss-modal-overlay { position:fixed; inset:0; background:rgba(15,42,74,0.55); z-index:100; display:flex; align-items:center; justify-content:center; padding:20px; }
      .ss-modal { background:var(--card); border-radius:16px; width:100%; max-width:420px; max-height:90vh; overflow-y:auto; display:flex; flex-direction:column; }
      .ss-modal-head { display:flex; align-items:center; justify-content:space-between; padding:18px 20px; border-bottom:1px solid var(--line); flex-shrink:0; }
      .ss-modal-head h2 { font-family:'Bebas Neue'; font-size:22px; margin:0; letter-spacing:0.02em; }
      .ss-back-btn { display:flex; align-items:center; gap:8px; background:none; border:none; font-weight:600; font-size:14px; cursor:pointer; color:var(--ink); }
      .ss-modal-body { padding:18px 20px; display:flex; flex-direction:column; gap:14px; }
      .ss-field { display:flex; flex-direction:column; gap:6px; font-size:12px; color:var(--steel); font-weight:500; }
      .ss-field input, .ss-field select, .ss-report-box textarea, .ss-rate-box textarea { border:1px solid var(--line); border-radius:8px; padding:9px 10px; font-size:14px; color:var(--ink); font-family:'Inter',sans-serif; outline:none; resize:vertical; }
      .ss-field input:focus, .ss-field select:focus { border-color:var(--turf); }
      .ss-field-row { display:flex; gap:10px; }
      .ss-field-row .ss-field { flex:1; }
      .ss-cond-picker { display:flex; align-items:center; gap:6px; flex-wrap:wrap; }
      .ss-cond-opt { width:30px; height:30px; border-radius:50%; border:1px solid var(--line); background:var(--card); cursor:pointer; font-size:13px; font-weight:600; color:var(--ink); }
      .ss-cond-opt.active { background:var(--turf); border-color:var(--turf); color:#fff; }
      .ss-cond-picker-label { font-size:12px; color:var(--steel); margin-left:6px; }
      .ss-mode-opt { padding:8px 12px; border-radius:999px; border:1px solid var(--line); background:var(--card); cursor:pointer; font-size:12px; font-weight:600; color:var(--ink); }
      .ss-mode-opt.active { background:var(--whistle); border-color:var(--whistle); color:#fff; }
      .ss-modal-submit { justify-content:center; margin-top:6px; }
      .ss-hint-text { display:flex; align-items:center; gap:5px; font-size:12px; color:var(--steel); margin:0; }
      .ss-upload-row { display:flex; gap:8px; flex-wrap:wrap; }
      .ss-upload-thumb { position:relative; width:64px; height:64px; border-radius:8px; overflow:hidden; border:1px solid var(--line); }
      .ss-upload-thumb img { width:100%; height:100%; object-fit:cover; }
      .ss-upload-thumb button { position:absolute; top:2px; right:2px; background:rgba(15,42,74,0.7); border:none; color:#fff; width:18px; height:18px; border-radius:50%; display:flex; align-items:center; justify-content:center; cursor:pointer; }
      .ss-upload-add { width:64px; height:64px; border-radius:8px; border:1px dashed var(--line); display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; cursor:pointer; color:var(--steel); font-size:10px; }
      .ss-empty { text-align:center; padding:60px 0; color:var(--steel); font-size:14px; }
      .ss-auth { display:flex; align-items:center; justify-content:center; padding:60px 20px; }
      .ss-auth-card { background:var(--card); border:1px solid var(--line); border-radius:16px; padding:28px; width:100%; max-width:380px; }
      .ss-auth-tabs { display:flex; border-bottom:1px solid var(--line); }
      .ss-auth-tabs button { flex:1; background:none; border:none; padding:10px; font-size:13px; font-weight:600; color:var(--steel); cursor:pointer; border-bottom:2px solid transparent; }
      .ss-auth-tabs button.active { color:var(--turf); border-color:var(--turf); }
      .ss-auth-error { color:var(--tag-red); font-size:12px; margin:0; }
      .ss-auth-hint { font-size:12px; color:var(--steel); text-align:center; margin:16px 0 0; }
      .ss-chat-modal { max-width:440px; height:560px; }
      .ss-chat-list { overflow-y:auto; flex:1; }
      .ss-chat-list-item { display:flex; align-items:center; gap:10px; width:100%; padding:12px 20px; background:none; border:none; border-bottom:1px solid var(--line); cursor:pointer; text-align:left; }
      .ss-chat-list-text { display:flex; flex-direction:column; flex:1; min-width:0; }
      .ss-chat-list-text strong { font-size:13px; }
      .ss-chat-list-text span { font-size:12px; color:var(--steel); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
      .ss-chat-context { padding:8px 20px; font-size:12px; color:var(--steel); border-bottom:1px solid var(--line); }
      .ss-chat-thread { flex:1; overflow-y:auto; padding:14px 20px; display:flex; flex-direction:column; gap:8px; }
      .ss-bubble { max-width:75%; background:var(--court); border-radius:12px; padding:8px 12px; align-self:flex-start; }
      .ss-bubble.mine { background:var(--turf); color:#fff; align-self:flex-end; }
      .ss-bubble p { margin:0; font-size:13px; }
      .ss-bubble span { font-size:10px; opacity:0.7; }
      .ss-chat-input-row { display:flex; flex-direction:column; gap:6px; padding:12px 20px; border-top:1px solid var(--line); }
      .ss-chat-input-row input { flex:1; border:1px solid var(--line); border-radius:999px; padding:9px 14px; font-size:13px; outline:none; }
      .ss-send-btn { background:var(--turf); border-color:var(--turf); color:#fff; }
      .ss-link-btn { background:none; border:none; color:var(--turf); font-size:12px; font-weight:600; cursor:pointer; padding:0; text-align:left; }
      .ss-link-btn.danger { color:var(--tag-red); }
      .ss-profile-head { display:flex; gap:14px; align-items:center; }
      .ss-profile-head h3 { margin:0; font-size:17px; }
      .ss-profile-meta { display:flex; align-items:center; gap:4px; font-size:12px; color:var(--steel); margin:4px 0 0; }
      .ss-profile-rating { display:flex; align-items:center; gap:6px; font-size:13px; color:var(--steel); }
      .ss-stars { display:flex; gap:1px; color:var(--whistle); }
      .ss-profile-bio { font-size:13px; color:var(--ink); margin:0; }
      .ss-profile-actions { display:flex; align-items:center; gap:14px; flex-wrap:wrap; }
      .ss-report-box, .ss-rate-box { background:var(--court); border-radius:10px; padding:12px; display:flex; flex-direction:column; gap:8px; }
      .ss-rate-box h5 { margin:0; font-size:12px; text-transform:uppercase; letter-spacing:0.05em; color:var(--steel); }
      .ss-star-picker { display:flex; gap:4px; color:var(--whistle); }
      .ss-star-picker button { background:none; border:none; cursor:pointer; color:inherit; padding:0; }
      .ss-profile-listings-h { font-size:12px; text-transform:uppercase; letter-spacing:0.05em; color:var(--steel); margin:6px 0 0; }
      .ss-mini-list { display:flex; flex-direction:column; gap:6px; }
      .ss-mini-item { display:flex; justify-content:space-between; font-size:13px; padding:8px 10px; background:var(--court); border-radius:8px; }
      @media (max-width:720px) { .ss-search { display:none; } .ss-sidebar { display:none; } .ss-hero h1 { font-size:32px; } }
    `}</style>
  );
}
