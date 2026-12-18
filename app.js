import { firebaseConfig, ADMIN_EMAIL } from "./firebase-config.js";
import { buildSeedTrips, generateToken } from "./seed-trips.js";

/* ---------- 常數 ---------- */
const IC = {
  plan: ["M4 7a2 2 0 012-2h12a2 2 0 012 2v3H4z", "M6 5h12a2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2zM4 10h16M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2"],
  stay: ["M10.5 13.5L3 11l18-7-7 18z", "M10.5 13.5L3 11l18-7-7 18-2.5-7.5zM10.5 13.5L21 4"],
  spots: ["M12 21s-7-6-7-11a7 7 0 0114 0c0 5-7 11-7 11z", "M12 21s-7-6-7-11a7 7 0 0114 0c0 5-7 11-7 11zM12 7.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z"],
  list: ["M6 5h12a1 1 0 011 1v13a1 1 0 01-1 1H6a1 1 0 01-1-1V6a1 1 0 011-1z", "M9 3.5h6v3H9zM9 5H6.5A1.5 1.5 0 005 6.5v12A1.5 1.5 0 006.5 20h11a1.5 1.5 0 001.5-1.5v-12A1.5 1.5 0 0017.5 5H15M8.5 13l2.5 2.5 4.5-5"],
  money: ["M3 8h16a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z", "M3 8V6.5A2.5 2.5 0 015.5 4H16v4M3 8h16a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2zM21 12h-4a2 2 0 000 4h4"],
  pin: ["M12 21s-7-6-7-11a7 7 0 0114 0c0 5-7 11-7 11z", "M12 21s-7-6-7-11a7 7 0 0114 0c0 5-7 11-7 11zM12 7.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z"],
  route: ["M6 15a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM18 4a2.5 2.5 0 100 5 2.5 2.5 0 000-5z", "M6 15a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM18 4a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM8.5 17.5H15a3 3 0 000-6H9a3 3 0 010-6h6.5"],
  pen: ["M15 5l4 4-10 10H5v-4z", "M15 5l4 4-10 10H5v-4zM13 7l4 4"],
  link: ["M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1", "M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"]
};
const COL = { plan: "#4f8df5", stay: "#ff7f5c", spots: "#f2558f", list: "#22b886", money: "#14a3a8", pin: "#e0718f", route: "#3fae88", pen: "#9a86d6", link: "#4f8df5" };
const PAL = ["#4f8df5", "#ff7f5c", "#f2558f", "#8a6cf0", "#22b886", "#c77dff", "#14a3a8"];
const ico = k => `<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[k][0]}" fill="${COL[k]}" opacity=".35"/><path d="${IC[k][1]}" stroke="${COL[k]}"/></svg>`;

const TABS = [
  ["plan", "行程"],
  ["money", "記帳"]
];
const ITIN_COLS = ["plan", "flights", "hotels", "spots", "metro", "pack", "prep"];
const ALL_SUB = [...ITIN_COLS, "expenses"];
const CATS = ["景點", "餐廳", "逛街", "素食", "點心"];
const ECATS = ["餐飲", "交通", "購物", "住宿", "門票", "其他"];
const ECOL = { "餐飲": "#ff9a8a", "交通": "#4f8df5", "購物": "#a98bff", "住宿": "#22b886", "門票": "#f2558f", "其他": "#b8c4d6" };
const TRANS = ["步行", "地鐵", "公車", "計程車", "開車", "火車", "飛機", "其他"];
const TMODE = { "步行": "walking", "地鐵": "transit", "公車": "transit", "火車": "transit", "計程車": "driving", "開車": "driving" };
const WK = "日一二三四五六";
const STATUSES = ["已付款", "已付定金", "已確定", "待訂", "待付", "待確認", "未確定", "未知"];
const STC = {
  "已付款": "#2f9e7a",
  "已付定金": "#2b9497",
  "已確定": "#4f82c9",
  "待訂": "#d07a52",
  "待付": "#cc6787",
  "待確認": "#8070c4",
  "未確定": "#8994a6",
  "未知": "#a1a9b7"
};
const stChip = s => (s && STC[s]) ? `<span class="chip st" style="--c:${STC[s]}">${esc(s)}</span>` : "";
const counted = e => !e.status || e.status === "已付款" || e.status === "已付定金" || e.status === "已確定";
const EXP = () => S.expenses.filter(counted);

const LS_DB_KEY = "traveler_v1_local_db";
const LS_CHK_PREFIX = "traveler_v1_checks_";

/* ---------- 狀態 ---------- */
const S = {
  trips: [],
  membersByTrip: {}, // { [tripId]: [{ id: token, name, active, isAdmin }] }
  plan: [],
  flights: [],
  hotels: [],
  spots: [],
  metro: [],
  pack: [],
  prep: [],
  expenses: [],
  checks: {}
};

let mode = "local"; // "local" | "cloud"
let role = "none";  // "none" | "admin" | "member"
let assignedTripId = "";
let myToken = "";
let myName = "";
const ADMIN_DEFAULT_NAME = "林鈺庭";

let tid = null;
let tab = "plan";
let curDay = 1;
let autoDay = true;
let curCat = "全部";
let curArea = "全部";
let memberFilterTrip = "";
let zoom = 1;

// Cloud SDK handles (dynamically loaded only in Cloud Mode)
let fb = null;
let auth = null;
let db = null;
let tripUnsubs = [];
let listUnsubs = [];
let memberUnsubs = {};

/* ---------- 小工具 ---------- */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = v => { const n = parseFloat(v); return isFinite(n) ? n : 0; };
const fmt = n => Math.round(n).toLocaleString("zh-TW");
const okImg = u => /^data:image\/(png|jpeg|webp|gif);base64,/.test(u || "") ? u : "";
const pd = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
const p2 = n => String(n).padStart(2, "0");
const md = d => `${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const iso = d => `${d.getFullYear()}-${md(d)}`;
const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const T = () => S.trips.find(t => t.id === tid) || {};
const people = (t = T()) => {
  if (Array.isArray(t.people) && t.people.length) return t.people;
  const ms = (S.membersByTrip[t.id] || []).filter(m => m.active !== false).map(m => m.name).filter(Boolean);
  if (ms.length) return ms;
  return String(t.people || "").split(/[,，、\n]+/).map(s => s.trim()).filter(Boolean);
};
const me = () => {
  if (role === "member") return myName;
  const ms = S.membersByTrip[tid] || [];
  const adm = ms.find(m => m.isAdmin && m.active !== false);
  return (adm && adm.name) || ADMIN_DEFAULT_NAME;
};
const rates = () => {
  const r = { TWD: 1 };
  String(T().rates || "").split(/[\n,，]+/).forEach(l => {
    const m = /([A-Za-z]{3})\s*[=:：]\s*([\d.]+)/.exec(l);
    if (m) r[m[1].toUpperCase()] = num(m[2]);
  });
  return r;
};
const localCur = () => Object.keys(rates()).find(c => c !== "TWD") || "TWD";
const twd = (a, c) => num(a) * (rates()[String(c || "TWD").toUpperCase()] ?? 0);
const nDays = (t = T()) => {
  const a = pd(t.start), b = pd(t.end);
  if (a && b && b >= a) return Math.round((b - a) / 864e5) + 1;
  return Math.max(1, ...S.plan.map(p => +p.day || 1));
};
const dayDate = i => { const a = pd(T().start); if (!a) return null; const d = new Date(a); d.setDate(d.getDate() + i - 1); return d; };
const todayIdx = () => { const a = pd(T().start); if (!a) return 0; const x = Math.round((today() - a) / 864e5) + 1; return x >= 1 && x <= nDays() ? x : 0; };
const dday = t => {
  const a = pd(t.start), b = pd(t.end), now = today();
  if (!a) return "日期未定";
  const x = Math.round((a - now) / 864e5);
  return x > 0 ? "D-" + x : (b && now <= b) ? "Day " + (1 - x) : "已完成";
};
const status = t => { $("#status").textContent = t; };
const gq = s => encodeURIComponent(s);
const mapUrl = q => "https://www.google.com/maps/search/?api=1&query=" + gq(q);
const dirUrl = (o, d, m) => "https://www.google.com/maps/dir/?api=1" + (o ? "&origin=" + gq(o) : "") + "&destination=" + gq(d) + (m ? "&travelmode=" + m : "");
const where = p => (p.addr || p.place || p.name || "") + (T().cities && !p.addr ? " " + T().cities : "");
const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const strip = o => { const c = { ...o }; delete c.id; return c; };
const companionUrl = (tripId, token) => `${location.origin}${location.pathname}?trip=${encodeURIComponent(tripId)}&token=${encodeURIComponent(token)}`;
const isCloudConfigured = () => !!(firebaseConfig && firebaseConfig.apiKey && !/貼上|YOUR/i.test(firebaseConfig.apiKey) && firebaseConfig.projectId);
const fail = e => { console.error(e); status(e && e.code === "permission-denied" ? "沒有權限做這件事" : "儲存失敗，請再試一次"); };

/* ---------- 個人勾選（本機裝置保存，不影響其他旅伴） ---------- */
function checkStorageKey() {
  return LS_CHK_PREFIX + (role === "member" ? myToken : "admin") + "_" + (tid || "");
}
function loadChecks() {
  try {
    S.checks = JSON.parse(localStorage.getItem(checkStorageKey()) || "{}") || {};
  } catch { S.checks = {}; }
}
function toggleCheck(key, on) {
  S.checks[key] = on;
  try { localStorage.setItem(checkStorageKey(), JSON.stringify(S.checks)); } catch {}
  render();
}

/* ---------- 本機示範資料庫（localStorage） ---------- */
function readLocalDB() {
  try {
    const raw = localStorage.getItem(LS_DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.trips === "object") return parsed;
    }
  } catch {}
  return { trips: {} };
}
function writeLocalDB(data) {
  localStorage.setItem(LS_DB_KEY, JSON.stringify(data));
}
function refreshFromLocalDB() {
  const ldb = readLocalDB();
  if (role === "admin") {
    S.trips = Object.values(ldb.trips).map(t => {
      const meta = { ...t };
      ALL_SUB.forEach(c => delete meta[c]);
      delete meta.members;
      return meta;
    });
    S.membersByTrip = {};
    Object.entries(ldb.trips).forEach(([id, t]) => {
      S.membersByTrip[id] = Object.entries(t.members || {}).map(([tok, m]) => ({ ...m, id: tok }));
    });
  } else if (role === "member" && assignedTripId) {
    const t = ldb.trips[assignedTripId];
    const m = t && t.members && t.members[myToken];
    if (!t || !m || m.active === false) {
      role = "none";
      gate("無法存取這趟旅行", "這條專屬連結無效、已停用，或沒有這趟旅行的權限。請向管理員索取正確的專屬連結。", false);
      return;
    }
    myName = m.name || myName;
    const meta = { ...t };
    ALL_SUB.forEach(c => delete meta[c]);
    delete meta.members;
    S.trips = [meta];
    S.membersByTrip = { [assignedTripId]: [{ ...m, id: myToken }] };
  }
  if (tid && ldb.trips[tid]) {
    const t = ldb.trips[tid];
    ALL_SUB.forEach(c => {
      S[c] = Array.isArray(t[c]) ? t[c].map(x => ({ ...x })) : [];
    });
  } else {
    ALL_SUB.forEach(c => { S[c] = []; });
  }
  render();
}

/* ---------- 資料讀寫抽象層（支援 Local 與 Cloud） ---------- */
async function putTripMeta(tripId, data) {
  if (role !== "admin") throw new Error("沒有權限");
  if (mode === "local") {
    const ldb = readLocalDB();
    const cur = ldb.trips[tripId] || { id: tripId, members: {} };
    ALL_SUB.forEach(c => { if (!Array.isArray(cur[c])) cur[c] = []; });
    ldb.trips[tripId] = { ...cur, ...data, id: tripId };
    writeLocalDB(ldb);
    refreshFromLocalDB();
    return;
  }
  await fb.setDoc(fb.doc(db, "trips", tripId), data, { merge: true });
}

async function putSub(col, id, data, targetTid = tid) {
  if (col !== "expenses" && role !== "admin") throw new Error("旅伴僅可編輯共用記帳，行程為唯讀");
  if (col === "expenses" && role === "member" && targetTid !== assignedTripId) throw new Error("無法跨趟寫入");
  if (mode === "local") {
    const ldb = readLocalDB();
    const t = ldb.trips[targetTid];
    if (!t) return;
    if (!Array.isArray(t[col])) t[col] = [];
    const idx = t[col].findIndex(x => x.id === id);
    const rec = { ...data, id };
    if (idx >= 0) t[col][idx] = rec; else t[col].push(rec);
    writeLocalDB(ldb);
    refreshFromLocalDB();
    return;
  }
  await fb.setDoc(fb.doc(db, "trips", targetTid, col, id), data);
}

async function delSub(col, id, targetTid = tid) {
  if (col !== "expenses" && role !== "admin") throw new Error("旅伴僅可編輯共用記帳，行程為唯讀");
  if (col === "expenses" && role === "member" && targetTid !== assignedTripId) throw new Error("無法跨趟刪除");
  if (mode === "local") {
    const ldb = readLocalDB();
    const t = ldb.trips[targetTid];
    if (!t || !Array.isArray(t[col])) return;
    t[col] = t[col].filter(x => x.id !== id);
    writeLocalDB(ldb);
    refreshFromLocalDB();
    return;
  }
  await fb.deleteDoc(fb.doc(db, "trips", targetTid, col, id));
}

async function putMember(tripId, token, data) {
  if (role !== "admin") throw new Error("沒有權限");
  if (mode === "local") {
    const ldb = readLocalDB();
    const t = ldb.trips[tripId];
    if (!t) return;
    if (!t.members) t.members = {};
    t.members[token] = { ...data };
    t.people = Object.values(t.members).filter(m => m.active !== false).map(m => m.name).filter(Boolean);
    writeLocalDB(ldb);
    refreshFromLocalDB();
    return;
  }
  await fb.setDoc(fb.doc(db, "trips", tripId, "members", token), data);
  await syncTripPeopleCloud(tripId, token, data);
}

async function delMember(tripId, token) {
  if (role !== "admin") throw new Error("沒有權限");
  if (mode === "local") {
    const ldb = readLocalDB();
    const t = ldb.trips[tripId];
    if (!t || !t.members) return;
    delete t.members[token];
    t.people = Object.values(t.members).filter(m => m.active !== false).map(m => m.name).filter(Boolean);
    writeLocalDB(ldb);
    refreshFromLocalDB();
    return;
  }
  await fb.deleteDoc(fb.doc(db, "trips", tripId, "members", token));
  await syncTripPeopleCloud(tripId, token, null);
}

async function syncTripPeopleCloud(tripId, changedToken, changedData) {
  const existing = (S.membersByTrip[tripId] || []).filter(m => m.id !== changedToken);
  const next = changedData ? existing.concat([{ ...changedData, id: changedToken }]) : existing;
  const names = next.filter(m => m.active !== false).map(m => m.name).filter(Boolean);
  await fb.setDoc(fb.doc(db, "trips", tripId), { people: names }, { merge: true });
}

async function removeTrip(id) {
  if (role !== "admin") return;
  if (mode === "local") {
    const ldb = readLocalDB();
    delete ldb.trips[id];
    writeLocalDB(ldb);
    location.hash = "trips";
    refreshFromLocalDB();
    return;
  }
  for (const c of [...ALL_SUB, "members"]) {
    const snap = await fb.getDocs(fb.collection(db, "trips", id, c)).catch(() => null);
    if (snap) await Promise.all(snap.docs.map(d => fb.deleteDoc(d.ref).catch(() => {})));
  }
  await fb.deleteDoc(fb.doc(db, "trips", id)).catch(fail);
  location.hash = "trips";
}

/* ---------- 預載四趟行程（安全不覆蓋既有記帳與旅伴權杖） ---------- */
async function seedFourTrips({ silent = false } = {}) {
  const seeds = buildSeedTrips();
  let created = 0, updated = 0;

  if (mode === "local") {
    const ldb = readLocalDB();
    for (const s of seeds) {
      const exists = !!ldb.trips[s.id];
      const existing = ldb.trips[s.id] || {};
      const members = existing.members && Object.keys(existing.members).length ? existing.members : {};
      if (!Object.keys(members).length) {
        for (const dm of s.defaultMembers) {
          members[generateToken(24)] = { name: dm.name, active: true, isAdmin: !!dm.isAdmin, createdAt: new Date().toISOString() };
        }
      }
      const peopleList = Object.values(members).filter(m => m.active !== false).map(m => m.name);
      const expenses = exists && Array.isArray(existing.expenses) ? existing.expenses : s.expenses;
      const rec = {
        id: s.id,
        title: s.title,
        country: s.country,
        cities: s.cities,
        start: s.start,
        end: s.end,
        budget: s.budget,
        rates: s.rates,
        prefs: s.prefs,
        booked: s.booked,
        prepNotes: s.prepNotes || "",
        people: peopleList,
        members,
        expenses
      };
      for (const c of ITIN_COLS) rec[c] = s[c] || [];
      ldb.trips[s.id] = rec;
      if (exists) updated++; else created++;
    }
    writeLocalDB(ldb);
    refreshFromLocalDB();
    if (!silent) status(`已預載四趟行程（新增 ${created}、更新 ${updated}，記帳已保留）`);
    return;
  }

  // Cloud mode
  status("正在寫入四趟行程到雲端…");
  for (const s of seeds) {
    const tripRef = fb.doc(db, "trips", s.id);
    const snap = await fb.getDoc(tripRef);
    const exists = snap.exists();
    const existingMemSnap = await fb.getDocs(fb.collection(db, "trips", s.id, "members"));
    let peopleList = s.people;

    if (existingMemSnap.empty) {
      for (const dm of s.defaultMembers) {
        await fb.setDoc(fb.doc(db, "trips", s.id, "members", generateToken(24)), {
          name: dm.name,
          active: true,
          isAdmin: !!dm.isAdmin,
          createdAt: new Date().toISOString()
        });
      }
    } else {
      peopleList = existingMemSnap.docs.map(d => d.data()).filter(m => m.active !== false).map(m => m.name);
    }

    await fb.setDoc(tripRef, {
      title: s.title,
      country: s.country,
      cities: s.cities,
      start: s.start,
      end: s.end,
      budget: s.budget,
      rates: s.rates,
      prefs: s.prefs,
      booked: s.booked,
      prepNotes: s.prepNotes || "",
      people: peopleList
    }, { merge: true });

    for (const c of ITIN_COLS) {
      const oldSnap = await fb.getDocs(fb.collection(db, "trips", s.id, c));
      await Promise.all(oldSnap.docs.map(d => fb.deleteDoc(d.ref)));
      for (const item of (s[c] || [])) {
        const rid = item.id || nid();
        await fb.setDoc(fb.doc(db, "trips", s.id, c, rid), strip(item));
      }
    }

    if (!exists) {
      const expSnap = await fb.getDocs(fb.collection(db, "trips", s.id, "expenses"));
      if (expSnap.empty) {
        for (const e of (s.expenses || [])) {
          const rid = e.id || nid();
          await fb.setDoc(fb.doc(db, "trips", s.id, "expenses", rid), strip(e));
        }
      }
      created++;
    } else {
      updated++;
    }
  }
  if (!silent) status(`已完成四趟預載（新增 ${created}、更新 ${updated}，記帳已保留）`);
}

/* ---------- 訂閱（Cloud Mode） ---------- */
function openTrip(id) {
  if (id === tid) return;
  tripUnsubs.forEach(u => u());
  tripUnsubs = [];
  tid = id;
  curDay = 1;
  autoDay = true;
  curCat = "全部";
  curArea = "全部";
  ALL_SUB.forEach(c => { S[c] = []; });
  S.checks = {};
  if (!id) return;
  loadChecks();

  if (mode === "local") {
    refreshFromLocalDB();
    return;
  }
  ALL_SUB.forEach(c => {
    tripUnsubs.push(fb.onSnapshot(fb.collection(db, "trips", id, c), snap => {
      S[c] = snap.docs.map(x => ({ ...x.data(), id: x.id }));
      render();
    }, e => console.warn(c, e.code)));
  });
}

function subAdminCloud() {
  listUnsubs.push(fb.onSnapshot(fb.collection(db, "trips"), snap => {
    S.trips = snap.docs.map(x => ({ ...x.data(), id: x.id }));
    const ids = new Set(S.trips.map(t => t.id));
    Object.keys(memberUnsubs).forEach(k => {
      if (!ids.has(k)) { memberUnsubs[k](); delete memberUnsubs[k]; delete S.membersByTrip[k]; }
    });
    S.trips.forEach(t => {
      if (!memberUnsubs[t.id]) {
        memberUnsubs[t.id] = fb.onSnapshot(fb.collection(db, "trips", t.id, "members"), ms => {
          S.membersByTrip[t.id] = ms.docs.map(d => ({ ...d.data(), id: d.id }));
          render();
        }, () => {});
      }
    });
    render();
  }, e => {
    status("讀不到資料，請確認 Firestore 規則裡的管理員 Email");
    console.warn(e);
  }));
}

function subMemberCloud() {
  listUnsubs.push(fb.onSnapshot(fb.doc(db, "trips", assignedTripId), tSnap => {
    if (!tSnap.exists()) {
      role = "none";
      gate("找不到這趟旅行", "這趟旅行可能已被管理員移除。", false);
      return;
    }
    S.trips = [{ ...tSnap.data(), id: tSnap.id }];
    render();
  }, e => {
    console.warn(e);
    role = "none";
    gate("無法存取這趟旅行", "這條專屬連結無效、已停用，或沒有這趟旅行的權限。", false);
  }));
}

/* ---------- 畫面切換與嚴格路由控管 ---------- */
const OLD = { split: "money", stay: "plan", spots: "plan", list: "plan" };
function show(v) { ["vGate", "vHome", "vMembers", "vTrip"].forEach(x => { $("#" + x).hidden = x !== v; }); }
function gate(title, text, showLogin = true) {
  $("#gTitle").textContent = title;
  $("#gText").textContent = text;
  $("#gateActions").hidden = !showLogin;
  show("vGate");
  status("");
}

function route() {
  if (role === "none") return;

  // 旅伴模式：嚴格鎖定在 assignedTripId，絕對不可切去其他趟或管理頁
  if (role === "member") {
    const h = location.hash.slice(1);
    const m = /^trip-([a-zA-Z0-9_-]+)-([a-z]+)$/.exec(h);
    const k = m ? (OLD[m[2]] || m[2]) : "plan";
    tab = TABS.some(x => x[0] === k) ? k : "plan";
    const expectedHash = `#trip-${assignedTripId}-${tab}`;
    if (location.hash !== expectedHash) {
      history.replaceState(null, "", location.pathname + location.search + expectedHash);
    }
    openTrip(assignedTripId);
    show("vTrip");
    render();
    return;
  }

  // 管理員模式
  const h = location.hash.slice(1);
  const m = /^trip-([a-zA-Z0-9_-]+)-([a-z]+)$/.exec(h);
  if (m) {
    openTrip(m[1]);
    const k = OLD[m[2]] || m[2];
    tab = TABS.some(x => x[0] === k) ? k : "plan";
    show("vTrip");
  } else if (h === "members" || /^members-([a-zA-Z0-9_-]+)$/.test(h)) {
    const mf = /^members-([a-zA-Z0-9_-]+)$/.exec(h);
    if (mf) memberFilterTrip = mf[1];
    openTrip(null);
    show("vMembers");
  } else {
    openTrip(null);
    show("vHome");
  }
  render();
}
addEventListener("hashchange", () => {
  const was = tid;
  route();
  if (tid !== was) scrollTo(0, 0);
});

/* ---------- 繪製 ---------- */
function render() {
  document.body.classList.toggle("ed", role === "admin");
  document.body.classList.toggle("mem", role === "admin" || role === "member");
  if (role === "none") return;
  if (!$("#vMembers").hidden && role === "admin") { renderMembers(); return; }
  if (!tid) { renderHome(); tidy(); return; }
  if (renderTrip() === false) return;
  document.querySelectorAll(".pan").forEach(p => p.classList.toggle("on", p.id === "p-" + tab));
  ({ plan: renderPlan, money: renderMoney })[tab]();
  renderPrep();
  tidy();
}

const cover = i => {
  const g = [["#d9e7f8", "#9fc0f2"], ["#ffe3ea", "#f7a8c2"], ["#e0f6ec", "#93dcbc"], ["#efe6ff", "#c2aef5"]][i % 4];
  return `<svg viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="150" fill="${g[0]}"/><path d="M0 110 Q60 80 120 100 T240 90 T300 95 V150 H0Z" fill="${g[1]}"/><circle cx="240" cy="42" r="18" fill="#ffc6d9"/><g fill="#fff" opacity=".85"><ellipse cx="70" cy="40" rx="26" ry="10"/><ellipse cx="86" cy="34" rx="14" ry="10"/></g><path d="M40 70 Q120 30 200 60" fill="none" stroke="#4a7fc8" stroke-width="2" stroke-dasharray="5 6"/><g transform="translate(196 52) rotate(12)" fill="#4a7fc8"><path d="M0 4 L22 0 L26 2 L24 5 L3 8Z"/><path d="M11 3 L15 -5 L18 -4 L16 4Z"/></g></svg>`;
};

function renderHome() {
  $("#hello").hidden = true;
  const list = [...S.trips].sort((a, b) => String(a.start || "9999").localeCompare(String(b.start || "9999")));
  $("#tripList").innerHTML = list.length
    ? list.map((t, i) => {
      const ps = people(t);
      const ms = (S.membersByTrip[t.id] || []).filter(m => m.active !== false);
      return `<a class="card trip" href="#trip-${esc(t.id)}-plan">
        <div class="cov">${cover(i)}<span class="d">${esc(dday(t))}</span></div>
        <h3>${esc(t.title || t.cities || "未命名旅行")}</h3>
        <div class="meta">${t.start ? esc(t.start) + (t.end ? " – " + esc(t.end) : "") : "日期未定"}${ps.length ? ` ・ ${ps.length} 人` : ""}${ms.length ? ` ・ ${ms.length} 條連結` : ""}</div>
      </a>`;
    }).join("")
    : `<div class="empty">還沒有旅行。按上方「預載四趟行程」可一鍵匯入四趟最新行程，或按「＋ 建立旅行」新增。</div>`;
}

function renderMembers() {
  const trips = [...S.trips].sort((a, b) => String(a.start || "9999").localeCompare(String(b.start || "9999")));
  if (!trips.length) {
    $("#memberTripFilter").innerHTML = "";
    $("#memberList").innerHTML = '<div class="empty">請先建立或預載旅行，再設定該趟的旅伴與專屬連結。</div>';
    $("#backToTripBtn").hidden = true;
    return;
  }
  if (!memberFilterTrip || !trips.some(t => t.id === memberFilterTrip)) {
    memberFilterTrip = trips[0].id;
  }
  const curTrip = trips.find(t => t.id === memberFilterTrip);
  $("#backToTripBtn").hidden = false;
  $("#backToTripBtn").href = `#trip-${curTrip.id}-plan`;
  $("#backToTripBtn").textContent = `← 回到「${curTrip.title}」`;

  $("#memberTripFilter").innerHTML = trips.map(t =>
    `<button data-mtrip="${esc(t.id)}" aria-pressed="${memberFilterTrip === t.id}">${esc(t.title)}（${(S.membersByTrip[t.id] || []).length}）</button>`
  ).join("");

  const list = [...(S.membersByTrip[memberFilterTrip] || [])].sort((a, b) => (b.isAdmin ? 1 : 0) - (a.isAdmin ? 1 : 0) || String(a.name).localeCompare(String(b.name)));
  $("#memberList").innerHTML = list.length
    ? list.map(m => {
      const url = companionUrl(memberFilterTrip, m.id);
      const isActive = m.active !== false;
      return `<div class="card mem-card ${isActive ? "" : "inactive"}">
        <h3>
          <span>${esc(m.name)} ${m.isAdmin ? '<span class="chip" style="color:#4f8df5">管理員</span>' : ""}</span>
          <span class="chip ${isActive ? "badge-on" : "badge-off"}">${isActive ? "連結啟用中" : "已停用"}</span>
        </h3>
        <input readonly value="${esc(url)}" aria-label="${esc(m.name)} 的專屬連結">
        <div class="r">
          <button class="btn s" style="--c:#4f8df5" data-copy-url="${esc(url)}">${ico("link")}複製專屬連結</button>
          <button class="btn s" style="--c:#c77dff" data-ed-member="${esc(m.id)}">${ico("pen")}改名／設定</button>
          <button class="btn s" data-toggle-member="${esc(m.id)}">${isActive ? "停用連結" : "重新啟用"}</button>
        </div>
      </div>`;
    }).join("")
    : '<div class="empty">這趟旅行還沒有旅伴，按右上角「＋ 新增旅伴」建立專屬連結。</div>';
}

function renderTrip() {
  const t = T();
  if (!t.id) {
    $("#tTitle").textContent = role === "member" ? "找不到這趟旅行" : "載入中…";
    $("#tSub").innerHTML = "";
    $("#tInfo").hidden = true;
    $("#roBanner").hidden = true;
    $("#tiles").innerHTML = "";
    document.querySelectorAll(".pan").forEach(p => p.classList.remove("on"));
    return false;
  }
  $("#tInfo").hidden = false;
  const bud = num(t.budget), spent = EXP().reduce((s, e) => s + twd(e.amount, e.cur), 0), ps = people(), m = me();
  $("#tTitle").textContent = t.title || t.cities || "旅行";
  $("#tSub").innerHTML = `${t.start ? `<span>${esc(t.start.slice(5))} – ${esc((t.end || "").slice(5))}</span>` : "<span>日期未定</span>"}<span>${nDays()} 天</span><span class="dd">${esc(dday(t))}</span><span class="who" style="cursor:default">目前身分：${esc(m)}${role === "admin" ? "（管理員）" : "（旅伴）"}</span>`;

  if (role === "member") {
    $("#roBanner").hidden = false;
    $("#roBanner").innerHTML = `👋 嗨，<strong>${esc(myName)}</strong>！這是「${esc(t.title)}」的專屬連結。行程為<strong>唯讀檢視</strong>；你可以在「記帳」分頁和大家一起記帳與自動分帳。`;
  } else {
    $("#roBanner").hidden = true;
  }

  const open = $("#tInfo").open;
  $("#tInfo").innerHTML = `<summary>${[t.country, t.cities].filter(Boolean).length ? `<span class="chip" style="color:#4f8df5">${esc([t.country, t.cities].filter(Boolean).join("・"))}</span>` : ""}${ps.length ? `<span class="chip" style="color:#f2558f">${ps.length} 人</span>` : ""}${bud ? `<span class="chip" style="color:${spent > bud ? "var(--warn)" : "#22b886"}">已知花費 ${Math.round(spent / bud * 100)}%</span>` : ""}</summary>
    <div class="body"><dl><dt>旅伴</dt><dd>${ps.length ? esc(ps.join("、")) : "—"}</dd>${bud ? `<dt>已知預算</dt><dd class="n">NT$${fmt(spent)} / ${fmt(bud)}</dd>` : ""}${t.prefs ? `<dt>旅遊偏好</dt><dd>${esc(t.prefs)}</dd>` : ""}${t.booked ? `<dt>已預約／重點</dt><dd>${esc(t.booked)}</dd>` : ""}</dl>
    ${bud ? `<div class="meter"><i style="width:${Math.min(100, spent / bud * 100)}%;background:${spent > bud ? "var(--warn)" : "#22b886"}"></i></div>` : ""}
    <div class="mute small">${role === "admin" ? "你是管理員，可編輯行程、行前重點備註、記帳與旅伴專屬連結。" : "此頁面僅顯示你所屬的這趟旅行；行程由管理員維護，記帳由大家共同編輯。"}</div></div>`;
  $("#tInfo").open = open;

  $("#tiles").style.gridTemplateColumns = `repeat(${TABS.length},minmax(0,1fr))`;
  $("#tiles").innerHTML = TABS.map(([k, l]) =>
    `<a href="#trip-${esc(tid)}-${k}" style="--c:${COL[k]}" ${tab === k ? 'aria-current="page"' : ""}><span class="ib">${ico(k)}</span>${l}</a>`
  ).join("");
}

const showMap = p => p.map === "顯示" || (p.map !== "隱藏" && !!(p.addr || p.transport));
const isAdm = () => role === "admin";

function tidy() {
  const hero = document.querySelector(".hero");
  if (hero) hero.hidden = S.trips.length > 0;
  if (!tid) return;
  const bs = document.querySelector("#bSplit");
  if (bs) bs.hidden = people().length < 2;
  const m = me(), yb = $("#youBox");
  if (yb) yb.hidden = !(people().length > 1 && m && people().includes(m));
}

/* ---------- 行前重點備註（收在「行程」分頁頂部） ---------- */
const PREP_SECTIONS = [
  ["flights", "交通與票券", f => [f.dir, f.no, f.date, [f.from, f.to].filter(Boolean).join(" → "), [f.dep, f.arr].filter(Boolean).join(" → "), f.status].filter(Boolean).join("｜") + (f.note ? "\n  " + String(f.note).replace(/\n/g, "\n  ") : "")],
  ["hotels", "住宿", h => [h.name, [h.checkin, h.checkout].filter(Boolean).join(" – "), h.addr, h.code ? "訂房代號 " + h.code : "", h.status].filter(Boolean).join("｜") + (h.note ? "\n  " + String(h.note).replace(/\n/g, "\n  ") : "")],
  ["spots", "參觀地點與備註", x => [x.name, x.area, x.status].filter(Boolean).join("｜") + (x.note ? "：" + x.note : "")],
  ["pack", "打包重點", x => x.name + (x.status && x.status !== "已確定" ? "｜" + x.status : "")],
  ["prep", "行前待辦", x => x.name + (x.status ? "｜" + x.status : "")]
];
// v1 匯出檔若含舊分頁資料且沒有 prepNotes，轉成文字併入行前重點備註，避免資訊遺失
function legacyToPrepNotes(t) {
  const parts = [];
  for (const [col, title, fmtRow] of PREP_SECTIONS) {
    const rows = Array.isArray(t[col]) ? t[col] : [];
    if (rows.length) parts.push("【" + title + "】\n" + rows.map(r => "・" + fmtRow(r)).join("\n"));
  }
  return parts.join("\n\n");
}
const prepNotesOf = t => (typeof t.prepNotes === "string" && t.prepNotes.trim()) ? t.prepNotes : legacyToPrepNotes(t);
let prepOpenFor = null;
function renderPrep() {
  const box = $("#prepBox");
  if (!box) return;
  box.hidden = tab !== "plan";
  const txt = prepNotesOf(T());
  if (prepOpenFor !== tid) { prepOpenFor = tid; box.open = false; }
  $("#prepText").textContent = txt || (role === "admin" ? "還沒有行前重點備註，按下方「編輯行前重點備註」新增。" : "還沒有行前重點備註。");
  $("#prepText").classList.toggle("mute", !txt);
  $("#prepHint").textContent = role === "admin" ? "（管理員可編輯）" : "（唯讀）";
}

function renderPlan() {
  const n = nDays(), ti = todayIdx();
  if (autoDay && T().start) { autoDay = false; if (ti) curDay = ti; }
  if (curDay > n) curDay = 1;
  $("#dayBar").innerHTML = Array.from({ length: n }, (_, i) => {
    const d = dayDate(i + 1);
    return `<button data-day="${i + 1}" aria-pressed="${curDay === i + 1}">${ti === i + 1 ? '<span class="today">今天</span>' : ""}<b>Day ${i + 1}</b><small>${d ? md(d) : ""}</small></button>`;
  }).join("");
  const d = dayDate(curDay);
  $("#dayH").innerHTML = d ? `<span class="n">${md(d)}</span>（${WK[d.getDay()]}）` : "Day " + curDay;
  const items = S.plan.filter(p => (+p.day || 1) === curDay).sort((a, b) => (num(a.order) - num(b.order)) || String(a.start).localeCompare(String(b.start)));
  $("#planList").innerHTML = items.length ? items.map((p, i) => {
    const prev = items[i - 1];
    return `<li style="--c:${["#6f9be0", "#e58aa6", "#5fb99a", "#a48ddc", "#e8a06f"][i % 5]}">
      <div class="hd"><span class="tm">${esc(p.start || "--:--")}${p.end ? `<small>→ ${esc(p.end)}</small>` : ""}</span><h3>${esc(p.place)}</h3>${p.transport ? `<span class="chip">${esc(p.transport)}</span>` : ""}${stChip(p.status)}</div>
      ${p.note ? `<p>${esc(p.note)}</p>` : ""}
      ${showMap(p) || isAdm() ? `<div class="ops">${showMap(p) ? `<a class="btn s" style="--c:#f2558f" href="${esc(mapUrl(where(p)))}" target="_blank" rel="noopener">${ico("pin")}地點</a><a class="btn s" style="--c:#22b886" href="${esc(dirUrl(prev ? where(prev) : "", where(p), TMODE[p.transport]))}" target="_blank" rel="noopener">${ico("route")}路線</a>` : ""}<button class="btn s adm nos" style="--c:#c77dff" data-ed="plan" data-id="${esc(p.id)}">${ico("pen")}編輯</button><button class="btn s adm mv" data-mv="-1" data-id="${esc(p.id)}" aria-label="上移">▲ 上移</button><button class="btn s adm mv" data-mv="1" data-id="${esc(p.id)}" aria-label="下移">▼ 下移</button></div>` : ""}
    </li>`;
  }).join("") : `<div class="empty">這天還沒有行程${role === "admin" ? "，按「新增行程」開始安排" : ""}</div>`;
}

function settle() {
  const ps = people(), bal = {}, paid = {}, owe = {};
  ps.forEach(p => { bal[p] = 0; paid[p] = 0; owe[p] = 0; });
  EXP().forEach(e => {
    const v = twd(e.amount, e.cur);
    if (!v) return;
    const sp = (e.split && e.split.length ? e.split : ps).filter(p => p in bal);
    if (!(e.payer in bal) || !sp.length) return;
    paid[e.payer] += v;
    bal[e.payer] += v;
    sp.forEach(p => { owe[p] += v / sp.length; bal[p] -= v / sp.length; });
  });
  const cr = ps.filter(p => bal[p] > 0.5).map(p => [p, bal[p]]).sort((a, b) => b[1] - a[1]);
  const dr = ps.filter(p => bal[p] < -0.5).map(p => [p, -bal[p]]).sort((a, b) => b[1] - a[1]);
  const tx = [];
  let i = 0, j = 0;
  while (i < dr.length && j < cr.length) {
    const m = Math.min(dr[i][1], cr[j][1]);
    tx.push([dr[i][0], cr[j][0], m]);
    dr[i][1] -= m;
    cr[j][1] -= m;
    if (dr[i][1] < 0.5) i++;
    if (cr[j][1] < 0.5) j++;
  }
  return { ps, bal, paid, owe, tx };
}

function renderMoney() {
  const tot = EXP().reduce((s, e) => s + twd(e.amount, e.cur), 0);
  const est = S.expenses.filter(e => !counted(e)).reduce((s, e) => s + twd(e.amount, e.cur), 0);
  const bud = num(T().budget), n = Math.max(people().length, 1);
  const { ps, bal, paid, owe, tx } = settle(), m = me();
  const r = rates(), missing = [...new Set(S.expenses.map(e => String(e.cur || "TWD").toUpperCase()).filter(c => r[c] == null))];

  if (!ps.length) {
    $("#youBox").innerHTML = '<div class="big">還沒有旅伴</div><div class="small">加入旅伴後就能自動分帳</div>';
  } else if (!m || !ps.includes(m)) {
    $("#youBox").innerHTML = '<div class="big">分帳結果在下方</div><div class="small">所有人已付與應分攤明細已自動算好</div>';
  } else {
    const pay = tx.filter(x => x[0] === m), get = tx.filter(x => x[1] === m);
    $("#youBox").innerHTML = `<div class="small">你（${esc(m)}）目前結算</div><div class="big">${pay.length ? pay.map(x => `要付給 ${esc(x[1])} NT$${fmt(x[2])}`).join("<br>") : get.length ? get.map(x => `${esc(x[0])} 要給你 NT$${fmt(x[2])}`).join("<br>") : "目前互不相欠"}</div><div class="small">你已付 NT$${fmt(paid[m] || 0)}・應分攤 NT$${fmt(owe[m] || 0)}</div>`;
  }

  $("#moneyStats").innerHTML = [
    ["已付／已確定", "NT$" + fmt(tot), 1],
    ["預估／待付", "NT$" + fmt(est), est > 0],
    ["每人平均", "NT$" + fmt(tot / n), people().length > 1],
    ["已知預算剩餘", bud ? "NT$" + fmt(bud - tot) : "", !!bud]
  ].filter(x => x[2]).map(([k, v], i) => `<div class="card stat" style="--c:${PAL[[4, 1, 0, 3][i % 4]]}"><div class="small mute">${k}</div><div class="v">${v}</div></div>`).join("") +
    (missing.length ? `<div class="card stat" style="--c:var(--warn)">缺少匯率：${esc(missing.join("、"))}，請管理員到「修改旅行」填入</div>` : "");

  const by = ECATS.map(c => [c, EXP().filter(e => (e.cat || "其他") === c).reduce((s, e) => s + twd(e.amount, e.cur), 0)]).sort((a, b) => b[1] - a[1]);
  const mx = Math.max(1, ...by.map(x => x[1]));
  const byv = by.filter(x => x[1] > 0);
  $("#catBars").parentElement.hidden = !byv.length;
  $("#catBars").innerHTML = byv.map(([c, v]) => `<div class="brow"><span>${c}</span><div class="meter"><i style="width:${v / mx * 100}%;background:${ECOL[c]}"></i></div><span>NT$${fmt(v)}</span></div>`).join("");

  const ex = [...S.expenses].sort((a, b) => (counted(b) - counted(a)) || String(b.date || "").localeCompare(String(a.date || "")) || String(b.ts || "").localeCompare(String(a.ts || "")));
  let last = "";
  const lbl = e => counted(e) ? (e.date || "未填日期") : "預估／待付";
  $("#expList").innerHTML = ex.length ? ex.map(e => {
    const h = lbl(e) !== last ? `<li style="display:block;border:0;padding:0"><div class="dayh">${esc(lbl(e))}</div></li>` : "";
    last = lbl(e);
    const c = String(e.cur || "TWD").toUpperCase(), sp = e.split || [];
    const recBy = e.recordedBy || "管理員";
    return h + `<li style="${counted(e) ? "" : "opacity:.78"}"><div><b>${esc(e.item)}</b>${e.note ? `<div class="meta">${esc(e.note)}</div>` : ""}<div class="meta">${stChip(e.status)}<span class="chip" style="background:${ECOL[e.cat] || "#b8c4d6"};color:#1d2f4a">${esc(e.cat || "其他")}</span><span class="chip rec-badge">記錄人：${esc(recBy)}</span>${e.payer ? `<span>${esc(e.payer)} 付</span>` : ""}${sp.length && sp.length < ps.length ? " ・ 分攤：" + esc(sp.join("、")) : " ・ 全員平分"}</div></div><div class="amt">${e.amount === "" || e.amount == null ? '<span class="mute">金額未知</span>' : `${esc(c)} ${num(e.amount).toLocaleString("zh-TW")}${c !== "TWD" ? `<small>≈ NT$${fmt(twd(e.amount, c))}</small>` : ""}`}<button class="btn s mem" data-ed="expenses" data-id="${esc(e.id)}" style="margin-top:4px;--c:#c77dff" aria-label="編輯">${ico("pen")}</button></div></li>`;
  }).join("") : '<li class="mute" style="display:block">還沒有花費紀錄，按「＋ 記一筆」開始</li>';

  $("#xferList").innerHTML = !ps.length ? '<li>還沒有旅伴</li>' : tx.length
    ? tx.map(([a, b, v]) => `<li class="${a === m || b === m ? "me" : ""}">${esc(a)} → ${esc(b)}<span class="m">NT$${fmt(v)}</span></li>`).join("")
    : '<li>目前大家互不相欠</li>';
  $("#pBody").innerHTML = ps.map(p => `<tr><td><b>${esc(p)}${p === m ? "（你）" : ""}</b></td><td>${fmt(paid[p])}</td><td>${fmt(owe[p])}</td><td class="${bal[p] >= 0 ? "pos" : "neg"}">${bal[p] >= 0 ? "+" : "−"}${fmt(Math.abs(bal[p]))}</td></tr>`).join("");
}

/* ---------- 表單 ---------- */
const F = {
  trips: () => [
    ["title", "旅行名稱", "text"],
    ["country", "旅遊國家", "text"],
    ["cities", "城市", "text"],
    ["start", "出發日期（未定可留空）", "date"],
    ["end", "回程日期（未定可留空）", "date"],
    ["budget", "旅行預算（台幣）", "number"],
    ["rates", "匯率：1 外幣 = ? 台幣（每行一個，例 JPY=0.215）", "textarea"],
    ["prefs", "旅遊偏好與備註", "textarea"],
    ["booked", "已確定的預約重點", "textarea"]
  ],
  member: () => [
    ["name", "旅伴名稱（例如：旅伴 A、媽媽）", "text"],
    ["isAdmin", "身分標記", "select", [["", "一般旅伴（行程唯讀、可共用記帳）"], ["1", "管理員本人"]]]
  ],
  plan: () => [
    ["day", "第幾天", "select", Array.from({ length: nDays() }, (_, i) => [i + 1, "Day " + (i + 1) + (dayDate(i + 1) ? " ・ " + md(dayDate(i + 1)) : "")])],
    ["start", "開始時間（例 09:00、約 07:50）", "text"],
    ["end", "結束時間", "text"],
    ["place", "地點／活動", "text"],
    ["transport", "交通工具（前往此處）", "select", ["", ...TRANS]],
    ["status", "狀態", "select", ["", ...STATUSES]],
    ["addr", "地址或 Google Maps 搜尋字", "text", 0, 1],
    ["map", "地點／路線按鈕", "select", [["", "自動（有地址或交通工具才顯示）"], ["顯示", "一律顯示"], ["隱藏", "隱藏"]], 0, 1],
    ["note", "備註", "textarea"]
  ],
  prepNotes: () => [
    ["prepNotes", "行前重點備註（以【標題】分段，每行一項）", "textarea"]
  ],
  expenses: () => [
    ["amount", "金額（不知道可留空）", "number"],
    ["item", "項目", "text"],
    ["payer", "付款人（誰付的）", "select", ["", ...people()]],
    ["split", "分攤對象（不勾＝全部人平分）", "people"],
    ["cat", "分類", "select", ECATS],
    ["status", "狀態（已付款／已付定金／已確定才會計入分帳）", "select", ["", ...STATUSES], 1],
    ["date", "日期", "date", 0, 1],
    ["cur", "幣別", "select", Object.keys(rates()), 1],
    ["note", "備註", "text", 0, 1]
  ]
};
const NAMES = { trips: "旅行", member: "旅伴", plan: "行程", prepNotes: "行前重點備註", expenses: "花費" };
let fCtx = null;

function field([k, l, t, o], row) {
  const v = row[k] ?? "";
  if (t === "textarea") return `<label>${l}<textarea name="${k}">${esc(v)}</textarea></label>`;
  if (t === "select") return `<label>${l}<select name="${k}">${o.map(x => { const [val, lab] = Array.isArray(x) ? x : [x, x || "—"]; return `<option value="${esc(val)}" ${String(val) === String(v) ? "selected" : ""}>${esc(lab)}</option>`; }).join("")}</select></label>`;
  if (t === "people") return `<div><b class="small">${l}</b><div class="ppl">${people().map(p => `<label><input type="checkbox" name="${k}" value="${esc(p)}" ${(v || []).includes(p) ? "checked" : ""}>${esc(p)}</label>`).join("") || '<span class="hint">還沒有旅伴</span>'}</div></div>`;
  if (t === "file") return `<label>${l}<input type="file" name="${k}" accept="image/*"><span class="hint">${v ? "已有圖片，選新檔會取代" : "可選擇相簿圖片，會自動壓縮"}</span></label>`;
  return `<label>${l}<input type="${t}" name="${k}" value="${esc(v)}" ${t === "number" ? 'step="any" inputmode="decimal"' : ""}></label>`;
}

function openForm(col, id, defs = {}) {
  if (col !== "expenses" && role !== "admin") return;
  let row = defs;
  if (col === "trips") row = S.trips.find(x => x.id === id) || defs;
  else if (col === "prepNotes") {
    row = { prepNotes: prepNotesOf(T()) };
  } else if (col === "member") {
    const found = (S.membersByTrip[memberFilterTrip] || []).find(x => x.id === id);
    row = found ? { ...found, isAdmin: found.isAdmin ? "1" : "" } : defs;
  } else {
    row = S[col].find(x => x.id === id) || defs;
  }
  fCtx = { col, id, row };
  $("#fTitle").textContent = (id ? "編輯" : col === "expenses" ? "記一筆" : "新增") + (col === "expenses" && !id ? "" : NAMES[col]);
  $("#fErr").textContent = "";
  $("#fDel").hidden = !id;

  const fs = F[col](), main = fs.filter(f => !f[4]), more = fs.filter(f => f[4]);
  const recBanner = col === "expenses"
    ? `<div class="rec-info">記錄人（自動帶入）：${esc(id ? (row.recordedBy || me()) : me())}</div>`
    : "";
  const sum = col === "expenses"
    ? `更多選項（${esc(row.date || iso(new Date()))}・${esc(row.cur || localCur())}・${esc(row.status || "已付款")}）`
    : "更多選項";
  $("#fBody").innerHTML = recBanner + main.map(f => field(f, row)).join("") +
    (more.length ? `<details><summary>${sum}</summary><div class="more">${more.map(f => field(f, row)).join("")}</div></details>` : "");
  $("#form").showModal();
  if (col === "expenses" && !id) setTimeout(() => $("#fBody [name=amount]")?.focus(), 50);
}

async function saveForm() {
  const { col, id, row } = fCtx;
  if (col !== "expenses" && role !== "admin") throw new Error("沒有權限編輯此項目");
  const fd = new FormData($("#fBody"));
  const out = { ...strip(row) };
  for (const [k, , t] of F[col]()) {
    if (t === "people") out[k] = fd.getAll(k);
 else if (t === "number") out[k] = fd.get(k) === "" ? "" : num(fd.get(k));
    else out[k] = String(fd.get(k) ?? "").trim();
  }

  const first = F[col]()[0];
  if (col === "expenses") {
    if (out.amount === "" && !out.item) throw new Error("請填寫金額或項目");
    if (!out.item) out.item = out.cat || "花費";
    if (!id) {
      out.ts = new Date().toISOString();
      out.recordedBy = me();
      if (role === "member") out.recordedByToken = myToken;
    } else {
      out.recordedBy = row.recordedBy || me();
      out.updatedAt = new Date().toISOString();
    }
    if (!out.cur) out.cur = localCur();
    if (!out.status) out.status = "已付款";
  } else if (col !== "prepNotes" && !out[first[0]]) {
    throw new Error("請填寫" + first[1]);
  }

  if (col === "plan") {
    out.day = +out.day || 1;
    if (!id) out.order = Math.max(0, ...S.plan.filter(p => +p.day === out.day).map(p => num(p.order))) + 1;
  }
  if (col === "member") {
    const token = id || generateToken(24);
    await putMember(memberFilterTrip, token, {
      name: out.name,
      isAdmin: out.isAdmin === "1",
      active: id ? (row.active !== false) : true,
      createdAt: row.createdAt || new Date().toISOString()
    });
    return;
  }
  if (col === "prepNotes") {
    await putTripMeta(tid, { prepNotes: out.prepNotes || "" });
    return;
  }
  const nid2 = id || nid();
  if (col === "trips") {
    await putTripMeta(nid2, out);
    if (!id) {
      // Auto-add admin as first member of new trip
      await putMember(nid2, generateToken(24), { name: ADMIN_DEFAULT_NAME, isAdmin: true, active: true, createdAt: new Date().toISOString() });
      location.hash = "trip-" + nid2 + "-plan";
    }
    return;
  }
  await putSub(col, nid2, out);
}

$("#fSave").onclick = async e => {
  e.preventDefault();
  const b = e.currentTarget;
  b.disabled = true;
  try {
    await saveForm();
    $("#form").close();
    status(mode === "local" ? "已儲存（本機模式）" : (navigator.onLine ? "已同步至雲端" : "已存在手機，恢復網路後同步"));
  } catch (err) {
    $("#fErr").textContent = err.message || "儲存失敗，請再試一次";
  }
  b.disabled = false;
};

$("#fDel").onclick = async e => {
  e.preventDefault();
  const b = e.currentTarget;
  if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = "再按一次確認刪除"; return; }
  const { col, id } = fCtx;
  if (col === "trips") await removeTrip(id);
  else if (col === "member") await delMember(memberFilterTrip, id);
  else await delSub(col, id);
  $("#form").close();
};
$("#fClose").onclick = e => { e.preventDefault(); $("#form").close(); };
$("#fBody").onsubmit = e => { e.preventDefault(); $("#fSave").click(); };
$("#form").addEventListener("close", () => { $("#fDel").dataset.sure = ""; $("#fDel").textContent = "刪除"; });

/* ---------- 匯出行程 JSON（行程＋行前重點備註，不含記帳與旅伴權杖） ---------- */
async function openExport(singleTripId = null) {
  if (role !== "admin") return;
  $("#expText").value = "";
  $("#expDlgTitle").textContent = singleTripId ? "匯出此趟行程 JSON" : "匯出全部行程 JSON";
  $("#expMsg").textContent = "讀取中…";
  $("#expDlg").showModal();
  try {
    const targets = singleTripId ? S.trips.filter(t => t.id === singleTripId) : S.trips;
    const out = [];
    if (mode === "local") {
      const ldb = readLocalDB();
      for (const t of targets) {
        const full = ldb.trips[t.id];
        if (!full) continue;
        const row = { id: t.id };
        for (const k of ["title", "country", "cities", "start", "end", "budget", "rates", "prefs", "booked", "people"]) {
          if (full[k] != null) row[k] = full[k];
        }
        row.prepNotes = prepNotesOf(full);
        row.plan = full.plan || [];
        out.push(row);
      }
    } else {
      for (const t of targets) {
        const row = { id: t.id };
        for (const k of ["title", "country", "cities", "start", "end", "budget", "rates", "prefs", "booked", "people"]) {
          if (t[k] != null) row[k] = t[k];
        }
        const legacy = { ...t };
        for (const c of ["flights", "hotels", "spots", "metro", "pack", "prep"]) {
          if (!(typeof t.prepNotes === "string" && t.prepNotes.trim())) {
            const q = await fb.getDocs(fb.collection(db, "trips", t.id, c));
            legacy[c] = q.docs.map(x => ({ ...x.data(), id: x.id }));
          }
        }
        row.prepNotes = prepNotesOf(legacy);
        const qp = await fb.getDocs(fb.collection(db, "trips", t.id, "plan"));
        row.plan = qp.docs.map(x => ({ ...x.data(), id: x.id }));
        out.push(row);
      }
    }
    const payload = {
      version: 3,
      type: "traveler-itinerary",
      exportedAt: new Date().toISOString(),
      note: "僅含行程與行前重點備註（不含記帳與旅伴權杖），匯入時不會覆蓋現有記帳。",
      trips: out
    };
    $("#expText").value = JSON.stringify(payload, null, 2);
    $("#expMsg").textContent = `共 ${out.length} 趟旅行（含行程與行前重點備註，不含記帳與旅伴權杖）。可傳給總管更新行程後再匯入，現有記帳絕對不會被覆蓋。`;
  } catch (e) {
    $("#expMsg").textContent = "讀取失敗，請再試一次";
  }
}

$("#expBtn").onclick = () => openExport(null);
$("#expTripBtn").onclick = () => openExport(tid);
$("#expClose").onclick = () => $("#expDlg").close();
$("#expCopy").onclick = async () => {
  const t = $("#expText");
  try { await navigator.clipboard.writeText(t.value); $("#expMsg").textContent = "已複製到剪貼簿！"; }
  catch { t.focus(); t.select(); $("#expMsg").textContent = "請長按文字框選取全部後複製"; }
};
$("#expDownload").onclick = () => {
  const txt = $("#expText").value;
  if (!txt) return;
  const blob = new Blob([txt], { type: "application/json;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `traveler-itinerary-${iso(new Date())}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};

/* ---------- 匯入行程 JSON（嚴格只更新行程與行前重點備註，絕不覆蓋現有記帳與旅伴連結） ---------- */
$("#impBtn").onclick = () => { $("#impMsg").textContent = ""; $("#imp").showModal(); };
$("#impClose").onclick = () => $("#imp").close();
$("#impFile").onchange = async e => { const f = e.target.files[0]; if (f) $("#impText").value = await f.text(); };

$("#impGo").onclick = async () => {
  if (role !== "admin") return;
  let data;
  try { data = JSON.parse($("#impText").value); }
  catch { $("#impMsg").textContent = "JSON 格式不正確，請確認已完整貼上。"; return; }
  const trips = Array.isArray(data) ? data : (Array.isArray(data.trips) ? data.trips : (data && data.title ? [data] : null));
  if (!Array.isArray(trips) || !trips.length) { $("#impMsg").textContent = "找不到旅行資料（需要 trips 陣列）。"; return; }

  let count = 0;
  const clean = o => { const c = { ...o }; delete c.id; delete c.tid; return c; };

  if (mode === "local") {
    const ldb = readLocalDB();
    for (const t of trips) {
      const id = /^[a-zA-Z0-9_-]{3,40}$/.test(t.id || "") ? t.id : nid();
      const existing = ldb.trips[id] || { id, members: {}, expenses: [] };
      const body = { ...existing, id };
      for (const k of ["title", "country", "cities", "start", "end", "budget", "rates", "prefs", "booked"]) {
        if (t[k] != null) body[k] = t[k];
      }
      if (typeof t.prepNotes === "string") body.prepNotes = t.prepNotes;
      else { const lg = legacyToPrepNotes(t); if (lg) body.prepNotes = lg; }
      if (!Object.keys(body.members || {}).length) {
        const names = people(t);
        const list = names.length ? names : [ADMIN_DEFAULT_NAME];
        body.members = {};
        list.forEach((nm, idx) => {
          body.members[generateToken(24)] = { name: nm, active: true, isAdmin: idx === 0, createdAt: new Date().toISOString() };
        });
        body.people = list;
      }
      // 嚴格只更新行程與行前重點備註，絕對不動 expenses 與 members
      if (Array.isArray(t.plan)) {
        body.plan = t.plan.map(r => ({ ...clean(r), id: /^[A-Za-z0-9_-]{1,60}$/.test(r.id || "") ? r.id : nid() }));
        count += body.plan.length;
      } else if (!Array.isArray(body.plan)) {
        body.plan = [];
      }
      ldb.trips[id] = body;
      count++;
    }
    writeLocalDB(ldb);
    refreshFromLocalDB();
  } else {
    for (const t of trips) {
      const id = /^[a-zA-Z0-9_-]{3,40}$/.test(t.id || "") ? t.id : nid();
      const body = {};
      for (const k of ["title", "country", "cities", "start", "end", "budget", "rates", "prefs", "booked"]) {
        if (t[k] != null) body[k] = t[k];
      }
      if (typeof t.prepNotes === "string") body.prepNotes = t.prepNotes;
      else { const lg = legacyToPrepNotes(t); if (lg) body.prepNotes = lg; }
      const existingMem = await fb.getDocs(fb.collection(db, "trips", id, "members"));
      if (existingMem.empty) {
        const names = people(t);
        const list = names.length ? names : [ADMIN_DEFAULT_NAME];
        body.people = list;
        for (let idx = 0; idx < list.length; idx++) {
          await fb.setDoc(fb.doc(db, "trips", id, "members", generateToken(24)), {
            name: list[idx], active: true, isAdmin: idx === 0, createdAt: new Date().toISOString()
          });
        }
      }
      await fb.setDoc(fb.doc(db, "trips", id), body, { merge: true });
      count++;
      // 嚴格只更新行程與行前重點備註，絕對不動 expenses 與 members
      if (Array.isArray(t.plan)) {
        const oldSnap = await fb.getDocs(fb.collection(db, "trips", id, "plan"));
        await Promise.all(oldSnap.docs.map(d => fb.deleteDoc(d.ref)));
        for (const r of t.plan) {
          const rid = /^[A-Za-z0-9_-]{1,60}$/.test(r.id || "") ? r.id : nid();
          await fb.setDoc(fb.doc(db, "trips", id, "plan", rid), clean(r));
          count++;
        }
      }
    }
  }
  $("#impMsg").textContent = `已匯入 ${trips.length} 趟旅行（更新 ${count} 筆行程與行前重點備註）；現有記帳紀錄與旅伴專屬連結完全保留！`;
};

/* ---------- 事件 ---------- */
$("#addTrip").onclick = () => openForm("trips", null, { rates: "TWD=1" });
$("#seedBtn").onclick = () => seedFourTrips({ silent: false });
$("#addMember").onclick = () => openForm("member", null, { isAdmin: "" });
$("#editTrip").onclick = () => openForm("trips", tid);
$("#tripMembersBtn").onclick = () => { memberFilterTrip = tid; location.hash = "members-" + tid; };
$("#delTrip").onclick = e => {
  const b = e.currentTarget;
  if (b.dataset.sure !== "1") {
    b.dataset.sure = "1";
    b.textContent = "再按一次確認刪除";
    setTimeout(() => { b.dataset.sure = ""; b.textContent = "刪除"; }, 4000);
    return;
  }
  removeTrip(tid);
};
$("#sortBtn").onclick = e => {
  const on = document.body.classList.toggle("sorting");
  e.currentTarget.textContent = on ? "完成排序" : "調整順序";
};
$("#addPlan").onclick = () => openForm("plan", null, { day: curDay });
$("#editPrepNotes").onclick = () => { if (role === "admin") openForm("prepNotes", tid); };
$("#addExp").onclick = () => openForm("expenses", null, { date: iso(new Date()), cur: localCur(), cat: "餐飲", payer: me(), status: "已付款" });

document.addEventListener("click", async e => {
  const t = e.target.closest("button,input");
  if (!t) return;
  if (t.dataset.mtrip) { memberFilterTrip = t.dataset.mtrip; renderMembers(); }
  else if (t.dataset.copyUrl) {
    try { await navigator.clipboard.writeText(t.dataset.copyUrl); status("已複製專屬連結，私訊給本人即可"); }
    catch { status("請長按連結框手動複製"); }
  }
  else if (t.dataset.edMember) { openForm("member", t.dataset.edMember); }
  else if (t.dataset.toggleMember) {
    const m = (S.membersByTrip[memberFilterTrip] || []).find(x => x.id === t.dataset.toggleMember);
    if (!m) return;
    await putMember(memberFilterTrip, m.id, { ...strip(m), active: m.active === false });
    status(m.active === false ? "已重新啟用連結" : "已停用該旅伴連結");
  }
  else if (t.dataset.day) { curDay = +t.dataset.day; renderPlan(); }
  else if (t.dataset.ed) { openForm(t.dataset.ed, t.dataset.id); }
  else if (t.dataset.mv && role === "admin") {
    const p = S.plan.find(x => x.id === t.dataset.id);
    if (!p) return;
    const items = S.plan.filter(x => (+x.day || 1) === (+p.day || 1)).sort((a, b) => (num(a.order) - num(b.order)) || String(a.start).localeCompare(String(b.start)));
    const i = items.indexOf(p), j = i + +t.dataset.mv;
    if (j < 0 || j >= items.length) return;
    [items[i], items[j]] = [items[j], items[i]];
    for (let k = 0; k < items.length; k++) {
      if (num(items[k].order) !== k + 1) await putSub("plan", items[k].id, { ...strip(items[k]), order: k + 1 });
    }
  }

});

document.addEventListener("focusin", e => { if (e.target.matches(".mem-card input")) e.target.select(); });

const net = () => { $("#offline").hidden = navigator.onLine || mode === "local"; };
addEventListener("online", net);
addEventListener("offline", net);

/* ---------- 登入與啟動 ---------- */
const isIOSApp = () => window.navigator.standalone === true;
$("#login").onclick = async () => {
  if (mode !== "cloud" || !fb) return;
  const p = new fb.GoogleAuthProvider();
  try {
    isIOSApp() ? await fb.signInWithRedirect(auth, p) : await fb.signInWithPopup(auth, p);
  } catch (e) {
    if (e.code === "auth/popup-blocked") fb.signInWithRedirect(auth, p);
    else status("登入失敗：" + (e.code || ""));
  }
};
$("#emailLoginForm").onsubmit = async e => {
  e.preventDefault();
  if (mode !== "cloud" || !fb) return;
  const em = $("#loginEmail").value.trim(), pw = $("#loginPass").value;
  try {
    await fb.signInWithEmailAndPassword(auth, em, pw);
  } catch (err) {
    status("Email 登入失敗：" + (err.code || err.message));
  }
};
$("#logout").onclick = async () => {
  if (mode === "cloud" && fb && auth) {
    await fb.signOut(auth);
    location.href = location.pathname;
  } else {
    status("目前為本機示範模式（無需登出）");
  }
};

async function boot() {
  const qs = new URLSearchParams(location.search);
  const qTrip = qs.get("trip") || "";
  const qToken = qs.get("token") || "";
  const hasCompanionParams = !!(qTrip || qToken);

  if (!isCloudConfigured()) {
    // ===== 本機離線示範模式（LocalStorage） =====
    mode = "local";
    net();
    $("#modeBanner").hidden = false;
    $("#modeBanner").textContent = "本機離線示範模式（資料存於瀏覽器；填妥 firebase-config.js 後即自動啟用 Firebase 免費雲端多人即時同步）";

    // 若首次開啟且無資料，自動預載四趟最新行程
    const ldb = readLocalDB();
    if (!Object.keys(ldb.trips).length) {
      role = "admin";
      await seedFourTrips({ silent: true });
    }

    // 跨分頁即時同步（方便本機同時開兩個旅伴分頁實測共用記帳）
    addEventListener("storage", e => {
      if (e.key === LS_DB_KEY) refreshFromLocalDB();
    });

    if (hasCompanionParams) {
      if (!qTrip || !qToken) {
        role = "none";
        gate("無法存取這趟旅行", "專屬連結缺少必要參數（trip 或 token），請向管理員索取完整連結。", false);
        return;
      }
      const latest = readLocalDB();
      const targetTrip = latest.trips[qTrip];
      const member = targetTrip && targetTrip.members && targetTrip.members[qToken];
      if (!targetTrip || !member || member.active === false) {
        role = "none";
        gate("無法存取這趟旅行", "這條專屬連結無效、已停用，或沒有這趟旅行的權限。請向管理員索取正確的專屬連結。", false);
        return;
      }
      role = "member";
      assignedTripId = qTrip;
      myToken = qToken;
      myName = member.name || "旅伴";
      status(`旅伴模式：${myName}`);
      refreshFromLocalDB();
      route();
      return;
    }

    // 本機管理員模式
    role = "admin";
    status("本機管理員模式");
    refreshFromLocalDB();
    route();
    return;
  }

  // ===== Firebase 雲端模式（Spark 免費方案） =====
  mode = "cloud";
  net();
  $("#modeBanner").hidden = true;
  try {
    const [appMod, authMod, fsMod] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js"),
      import("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js")
    ]);
    fb = { ...appMod, ...authMod, ...fsMod };
    const app = fb.initializeApp(firebaseConfig);
    auth = fb.getAuth(app);
    try {
      db = fb.initializeFirestore(app, { localCache: fb.persistentLocalCache({ tabManager: fb.persistentMultipleTabManager() }) });
    } catch {
      db = fb.getFirestore(app);
    }
    fb.getRedirectResult(auth).catch(() => {});

    let started = false;
    fb.onAuthStateChanged(auth, async u => {
      if (started) return;

      // 1. 旅伴專屬連結優先（?trip=...&token=...）
      if (hasCompanionParams) {
        if (!qTrip || !qToken) {
          gate("無法存取這趟旅行", "專屬連結缺少必要參數（trip 或 token），請向管理員索取完整連結。", false);
          return;
        }
        try {
          const cu = (u && u.isAnonymous) ? u : (await fb.signInAnonymously(auth)).user;
          const mSnap = await fb.getDoc(fb.doc(db, "trips", qTrip, "members", qToken));
          if (!mSnap.exists() || mSnap.data().active === false) {
            gate("無法存取這趟旅行", "這條專屬連結無效、已停用，或沒有這趟旅行的權限。", false);
            return;
          }
          const mData = mSnap.data();
          await fb.setDoc(fb.doc(db, "trips", qTrip, "sessions", cu.uid), {
            token: qToken,
            name: mData.name || "旅伴"
          });
          started = true;
          role = "member";
          assignedTripId = qTrip;
          myToken = qToken;
          myName = mData.name || "旅伴";
          status(`旅伴：${myName}`);
          subMemberCloud();
          route();
        } catch (err) {
          console.warn(err);
          gate("無法存取這趟旅行", "這條專屬連結無效、已停用，或沒有這趟旅行的權限。", false);
        }
        return;
      }

      // 2. 管理員登入
      if (u && !u.isAnonymous) {
        if (String(u.email || "").toLowerCase() !== String(ADMIN_EMAIL).toLowerCase()) {
          await fb.signOut(auth);
          gate("這個帳號不是管理員", "旅伴請直接開啟管理員提供的專屬連結，不需要登入。", true);
          return;
        }
        started = true;
        role = "admin";
        status("雲端管理員模式");
        subAdminCloud();
        route();
        return;
      }

      gate("歡迎來到 TRAVELER", "管理員請先登入；旅伴請直接點開專屬連結，不用註冊或登入。", true);
    });
  } catch (err) {
    console.error(err);
    gate("Firebase 載入失敗", "請確認網路連線正常，且 firebase-config.js 內容正確。", false);
  }
}

boot();
