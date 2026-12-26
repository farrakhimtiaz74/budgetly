"use strict";
/* Budgetly v1 — demo/local mode works with no backend.
   When config.js has a Supabase URL + anon key, email/Google login and
   transaction sync switch on. Nothing is faked: without config, the login
   buttons say login is not connected yet and demo mode is labelled. */

const CFG = window.BUDGETLY_CONFIG || {};
const SUPABASE_URL = (CFG.SUPABASE_URL || "").replace(/\/+$/, "");
const SUPABASE_ANON_KEY = CFG.SUPABASE_ANON_KEY || "";
const LOGIN_CONNECTED = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

const STORE_KEY = "budgetly_v1";
const SESSION_KEY = "budgetly_session";

const CURRENCIES = { PKR: "Rs", USD: "$", EUR: "€", GBP: "£", INR: "₹", AED: "د.إ", SAR: "ر.س" };

const ICONS = {
  food: '<path d="M7 3v8M4.5 3v4a2.5 2.5 0 0 0 5 0V3M7 11v10"/><path d="M17 3c-1.8 1.6-2.6 4-2.6 6.4 0 2 .8 3.1 2.6 3.1V21M17 3v18"/>',
  transport: '<path d="M4 16 5.6 9.8A2 2 0 0 1 7.5 8.3h9a2 2 0 0 1 1.9 1.5L20 16"/><path d="M3 16h18v4h-2.5M3 20h2.5"/><circle cx="7.5" cy="17.5" r="1.6"/><circle cx="16.5" cy="17.5" r="1.6"/><path d="M9.1 17.5h5.8"/>',
  mobile: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  shopping: '<path d="M5 8h14l-1.2 12a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10"/>',
  bills: '<path d="M6 3h12v18l-2-1.4L14 21l-2-1.4L10 21l-2-1.4L6 21z"/><path d="M9 8h6M9 12h6"/>',
  health: '<path d="M12 20.5S4 15.3 4 9.6A4.6 4.6 0 0 1 12 6a4.6 4.6 0 0 1 8 3.6c0 5.7-8 10.9-8 10.9z"/><path d="M6.5 12h3l1.5-2.5 2 4 1.5-1.5h3"/>',
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
  education: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
  fun: '<path d="M6 9h12a4.5 4.5 0 0 1 4.4 5.4l-.7 2.8a2.6 2.6 0 0 1-4.5 1.2L15.6 17H8.4l-1.6 1.4a2.6 2.6 0 0 1-4.5-1.2l-.7-2.8A4.5 4.5 0 0 1 6 9z"/><path d="M8 12v3M6.5 13.5h3"/><circle cx="16" cy="12.2" r=".6" fill="currentColor"/><circle cx="18" cy="14.2" r=".6" fill="currentColor"/>',
  other: '<circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/>',
  salary: '<rect x="3" y="7.5" width="18" height="13" rx="2.5"/><path d="M9 7.5V6a3 3 0 0 1 3-3v0a3 3 0 0 1 3 3v1.5"/><path d="M3 13h18"/>',
  freelance: '<rect x="4.5" y="5" width="15" height="10.5" rx="2"/><path d="M2.5 19.5h19l-1.6-4H4.1z"/>',
  business: '<path d="M4 20V9.5L12 4l8 5.5V20"/><path d="M9.5 20v-5h5v5"/><path d="M2.5 20h19"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M4 4l16 16"/><path d="M9.9 6.2A9.6 9.6 0 0 1 12 6c6 0 9.5 6 9.5 6a17.6 17.6 0 0 1-3.2 3.7M6 8.5A16.9 16.9 0 0 0 2.5 12S6 18 12 18c1.2 0 2.3-.2 3.3-.6"/><path d="M9.6 9.8a3 3 0 0 0 4.2 4.2"/>',
  edit: '<path d="M16.8 4.2a2.3 2.3 0 0 1 3.2 3.2L8.5 19 4 20.5 5.5 16z"/>',
  trash: '<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13.5h9l1-13.5"/><path d="M10 11v6M14 11v6"/>'
};
function icon(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || ICONS.other) + "</svg>";
}

const CATEGORIES = {
  expense: [
    { id: "Food", icon: "food", color: "#f5b84c", ur: "کھانا" },
    { id: "Transport", icon: "transport", color: "#5aa9ff", ur: "سفر" },
    { id: "Mobile & Internet", icon: "mobile", color: "#b78bff", ur: "موبائل و انٹرنیٹ" },
    { id: "Shopping", icon: "shopping", color: "#ff8fb2", ur: "خریداری" },
    { id: "Bills", icon: "bills", color: "#ffd166", ur: "بل" },
    { id: "Health", icon: "health", color: "#ff7a7a", ur: "صحت" },
    { id: "Home", icon: "home", color: "#4dd0c4", ur: "گھر" },
    { id: "Education", icon: "education", color: "#7ee08a", ur: "تعلیم" },
    { id: "Fun", icon: "fun", color: "#f49bff", ur: "تفریح" },
    { id: "Other", icon: "other", color: "#93a4bc", ur: "دیگر" }
  ],
  income: [
    { id: "Salary", icon: "salary", color: "#10d98a", ur: "تنخواہ" },
    { id: "Freelance", icon: "freelance", color: "#2dd4a7", ur: "فری لانس" },
    { id: "Business", icon: "business", color: "#5aa9ff", ur: "کاروبار" },
    { id: "Other", icon: "other", color: "#93a4bc", ur: "دیگر" }
  ]
};
function categoryMeta(type, id) {
  const list = CATEGORIES[type] || CATEGORIES.expense;
  return list.find((c) => c.id === id) || list[list.length - 1];
}

const I18N = {
  en: {
    tagline: "Know where your money goes.", email: "Email", password: "Password",
    signIn: "Sign in", createAccount: "Create account", or: "or",
    continueGoogle: "Continue with Google", tryDemo: "Try demo (data on this phone)",
    demoFineprint: "Demo mode saves everything on this phone only. Connect login later to sync across phones.",
    remainingBudget: "Money remaining this month", balanceLabel: "Balance this month",
    todaySpent: "Spent today", monthIncome: "Income this month", monthExpense: "Expenses this month",
    monthBalance: "Balance this month", recent: "Recent", seeAll: "See all",
    emptyHome: "No expenses yet. Tap the + button to add your first one — it takes 5 seconds.",
    totalSpent: "total spent", emptyCharts: "Nothing spent this month yet. Your chart will appear here.",
    history: "History", search: "Search", searchPh: "Search note or category", month: "Month",
    type: "Type", category: "Category", all: "All", expense: "Expense", income: "Income",
    clearFilters: "Clear filters", emptyHistory: "No entries match. Try clearing the filters.",
    settings: "Settings", monthlyBudget: "Monthly budget limit", currency: "Currency", language: "Language",
    saveSettings: "Save settings", settingsSaved: "Settings saved.", yourData: "Your data",
    loadSample: "Load sample data", exportCsv: "Export CSV", exportJson: "Export backup (JSON)",
    importJson: "Import backup (JSON)", clearData: "Delete all entries", account: "Account", logout: "Log out",
    home: "Home", charts: "Charts", addEntry: "Add entry", editEntry: "Edit entry",
    noteOptional: "Note (optional)", notePh: "e.g. Groceries", date: "Date", save: "Save",
    ofBudget: "of {budget} budget used", warn80: "Careful — over 80% of your budget is used.",
    overBudget: "Over budget by {amount}.", setBudgetHint: "Set a monthly budget in Settings to track your limit.",
    leftToSpend: "{amount} left of your budget", demoBadge: "Demo",
    demoDataNote: "Demo mode: your entries are saved on this phone only and are not synced.",
    syncedDataNote: "Signed in: your entries sync to your account.",
    demoAccountNote: "You are in demo mode (this phone only). Tap below to create a real account or sign in — your demo entries stay on this phone.", switchReal: "Create real account / Sign in",
    signedInAs: "Signed in as {email}.",
    savedToast: "Saved.", deletedToast: "Entry deleted.", sampleToast: "Sample data loaded.",
    importedToast: "Backup imported.", clearedToast: "All entries deleted.",
    confirmDelete: "Delete this entry?", confirmClear: "Delete ALL entries? This cannot be undone.",
    confirmSample: "Add sample entries? Your current entries stay.",
    errAmount: "Enter an amount bigger than 0.", errCategory: "Tap a category.",
    loginNotConnected: "Real login is not connected yet. Tap “Try demo” to use Budgetly now — your data stays on this phone until login is connected.",
    forgotPassword: "Forgot password?", newPassword: "New password", setNewPassword: "Set new password",
    resetSent: "Reset link sent. Check your email, tap the link, then set a new password.",
    resetNeedEmail: "Type your email above first, then tap Forgot password.",
    resetDone: "Password changed. You are signed in.",
    checkEmail: "Account created. Check your email to confirm, then sign in.",
    loginFailed: "Could not sign in. Check your email and password.",
    syncFailed: "Saved on this phone, but sync failed. Check your internet.",
    hideBalance: "Hide balance", showBalance: "Show balance",
    changeCat: "Change",
    edit: "Edit", del: "Delete"
  },
  ur: {
    tagline: "جانیں آپ کا پیسہ کہاں جاتا ہے۔", email: "ای میل", password: "پاس ورڈ",
    signIn: "سائن ان کریں", createAccount: "اکاؤنٹ بنائیں", or: "یا",
    continueGoogle: "Google کے ساتھ جاری رکھیں", tryDemo: "ڈیمو آزمائیں (ڈیٹا اسی فون پر)",
    demoFineprint: "ڈیمو موڈ میں سب کچھ صرف اسی فون پر محفوظ ہوتا ہے۔ بعد میں لاگ ان جوڑ کر دوسرے فون سے ہم آہنگ کریں۔",
    remainingBudget: "اس مہینے باقی رقم", balanceLabel: "اس مہینے کا بیلنس",
    todaySpent: "آج کا خرچ", monthIncome: "اس مہینے کی آمدنی", monthExpense: "اس مہینے کے اخراجات",
    monthBalance: "اس مہینے کا بیلنس", recent: "حالیہ", seeAll: "سب دیکھیں",
    emptyHome: "ابھی کوئی خرچ نہیں۔ پہلا خرچ شامل کرنے کے لیے + بٹن دبائیں — صرف 5 سیکنڈ لگیں گے۔",
    totalSpent: "کل خرچ", emptyCharts: "اس مہینے ابھی کچھ خرچ نہیں ہوا۔ آپ کا چارٹ یہاں نظر آئے گا۔",
    history: "تاریخچہ", search: "تلاش", searchPh: "نوٹ یا زمرہ تلاش کریں", month: "مہینہ",
    type: "قسم", category: "زمرہ", all: "تمام", expense: "خرچ", income: "آمدنی",
    clearFilters: "فلٹر صاف کریں", emptyHistory: "کوئی اندراج نہیں ملا۔ فلٹر صاف کر کے دیکھیں۔",
    settings: "ترتیبات", monthlyBudget: "ماہانہ بجٹ حد", currency: "کرنسی", language: "زبان",
    saveSettings: "ترتیبات محفوظ کریں", settingsSaved: "ترتیبات محفوظ ہو گئیں۔", yourData: "آپ کا ڈیٹا",
    loadSample: "نمونہ ڈیٹا شامل کریں", exportCsv: "CSV برآمد کریں", exportJson: "بیک اپ برآمد کریں (JSON)",
    importJson: "بیک اپ درآمد کریں (JSON)", clearData: "تمام اندراجات حذف کریں", account: "اکاؤنٹ", logout: "لاگ آؤٹ",
    home: "ہوم", charts: "چارٹ", addEntry: "اندراج شامل کریں", editEntry: "اندراج بدلیں",
    noteOptional: "نوٹ (اختیاری)", notePh: "مثلاً راشن", date: "تاریخ", save: "محفوظ کریں",
    ofBudget: "{budget} بجٹ میں سے استعمال ہوا", warn80: "احتیاط — بجٹ کا 80 فیصد سے زیادہ استعمال ہو چکا ہے۔",
    overBudget: "بجٹ سے {amount} زیادہ خرچ ہوا۔", setBudgetHint: "حد دیکھنے کے لیے ترتیبات میں ماہانہ بجٹ مقرر کریں۔",
    leftToSpend: "بجٹ میں سے {amount} باقی ہے", demoBadge: "ڈیمو",
    demoDataNote: "ڈیمو موڈ: آپ کے اندراجات صرف اسی فون پر محفوظ ہیں، ہم آہنگ نہیں ہوتے۔",
    syncedDataNote: "سائن ان ہیں: آپ کے اندراجات اکاؤنٹ سے ہم آہنگ ہوتے ہیں۔",
    demoAccountNote: "آپ ڈیمو موڈ میں ہیں (صرف یہ فون)۔ اصل اکاؤنٹ بنانے یا سائن ان کرنے کے لیے نیچے دبائیں۔", switchReal: "اصل اکاؤنٹ بنائیں / سائن ان کریں",
    signedInAs: "{email} کے طور پر سائن ان ہیں۔",
    savedToast: "محفوظ ہو گیا۔", deletedToast: "اندراج حذف ہو گیا۔", sampleToast: "نمونہ ڈیٹا شامل ہو گیا۔",
    importedToast: "بیک اپ درآمد ہو گیا۔", clearedToast: "تمام اندراجات حذف ہو گئے۔",
    confirmDelete: "یہ اندراج حذف کریں؟", confirmClear: "تمام اندراجات حذف کریں؟ یہ واپس نہیں ہو سکتا۔",
    confirmSample: "نمونہ اندراجات شامل کریں؟ آپ کے موجودہ اندراجات رہیں گے۔",
    errAmount: "0 سے بڑی رقم لکھیں۔", errCategory: "ایک زمرہ منتخب کریں۔",
    loginNotConnected: "اصل لاگ ان ابھی منسلک نہیں ہے۔ ابھی Budgetly استعمال کرنے کے لیے ”ڈیمو آزمائیں“ دبائیں — لاگ ان منسلک ہونے تک ڈیٹا اسی فون پر رہے گا۔",
    forgotPassword: "پاس ورڈ بھول گئے؟", newPassword: "نیا پاس ورڈ", setNewPassword: "نیا پاس ورڈ مقرر کریں",
    resetSent: "ری سیٹ لنک بھیج دیا گیا۔ ای میل دیکھیں، لنک دبائیں، پھر نیا پاس ورڈ مقرر کریں۔",
    resetNeedEmail: "پہلے اوپر اپنی ای میل لکھیں، پھر ”پاس ورڈ بھول گئے؟“ دبائیں۔",
    resetDone: "پاس ورڈ بدل گیا۔ آپ سائن ان ہیں۔",
    checkEmail: "اکاؤنٹ بن گیا۔ تصدیق کے لیے ای میل دیکھیں، پھر سائن ان کریں۔",
    loginFailed: "سائن ان نہیں ہو سکا۔ ای میل اور پاس ورڈ جانچیں۔",
    syncFailed: "اس فون پر محفوظ ہو گیا، لیکن ہم آہنگی ناکام رہی۔ انٹرنیٹ جانچیں۔",
    hideBalance: "بیلنس چھپائیں", showBalance: "بیلنس دکھائیں",
    changeCat: "بدلیں",
    edit: "بدلیں", del: "حذف کریں"
  }
};

/* ---------------- State ---------------- */
const defaultState = () => ({
  transactions: [],
  settings: { budget: 0, currency: "PKR", language: "en", hideBalance: false }
});
let state = loadState();
let session = loadSession();
let currentScreen = "home";
let chartMonth = monthKey(new Date());
let sheetType = "expense";
let sheetCategory = null;
let editingId = null;

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const base = defaultState();
    return {
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      settings: Object.assign(base.settings, parsed.settings || {})
    };
  } catch (e) { return defaultState(); }
}
function saveState() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* storage full/blocked */ }
}
function loadSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); } catch (e) { return null; }
}
function saveSession(s) {
  session = s;
  try {
    if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    else localStorage.removeItem(SESSION_KEY);
  } catch (e) { /* ignore */ }
}
function isDemo() { return !session || session.mode === "demo"; }
function t(key, vars) {
  const lang = I18N[state.settings.language] ? state.settings.language : "en";
  let text = I18N[lang][key] || I18N.en[key] || key;
  if (vars) Object.keys(vars).forEach((k) => { text = text.replace("{" + k + "}", vars[k]); });
  return text;
}
function uid() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return "id-" + Date.now() + "-" + Math.random().toString(16).slice(2);
}
function pad(n) { return String(n).padStart(2, "0"); }
function dateKey(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
function monthKey(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1); }
function todayKey() { return dateKey(new Date()); }
function money(amount) {
  const cur = state.settings.currency;
  const sym = CURRENCIES[cur] || cur;
  const abs = Math.abs(amount);
  const locale = (cur === "PKR" || cur === "INR") ? "en-IN" : "en-US";
  const num = abs.toLocaleString(locale, {
    minimumFractionDigits: Number.isInteger(abs) ? 0 : 2,
    maximumFractionDigits: 2
  });
  return (amount < 0 ? "-" : "") + sym + " " + num;
}
function masked(amount) { return state.settings.hideBalance ? "••••••" : money(amount); }
function escapeHtml(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
}
function categoryLabel(type, id) {
  const meta = categoryMeta(type, id);
  return state.settings.language === "ur" ? meta.ur : meta.id;
}
function sortedTx() {
  return state.transactions.slice().sort((a, b) =>
    (b.date + (b.created_at || "")).localeCompare(a.date + (a.created_at || "")));
}
function sumTx(list, type) {
  return list.filter((x) => x.type === type).reduce((s, x) => s + Number(x.amount || 0), 0);
}
function monthTx(mk) { return state.transactions.filter((x) => x.date.slice(0, 7) === mk); }
function prettyDate(key) {
  const d = new Date(key + "T00:00:00");
  if (isNaN(d)) return key;
  const locale = state.settings.language === "ur" ? "ur-PK" : "en-GB";
  try { return d.toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" }); }
  catch (e) { return key; }
}
function monthLabel(mk) {
  const d = new Date(mk + "-01T00:00:00");
  const locale = state.settings.language === "ur" ? "ur-PK" : "en-GB";
  try { return d.toLocaleDateString(locale, { month: "long", year: "numeric" }); }
  catch (e) { return mk; }
}
const $ = (id) => document.getElementById(id);
let toastTimer = null;
function toast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
}

/* ---------------- Rendering ---------------- */
function txItemHtml(tx, withActions) {
  const meta = categoryMeta(tx.type, tx.category);
  const title = tx.note ? escapeHtml(tx.note) : escapeHtml(categoryLabel(tx.type, tx.category));
  const metaLine = escapeHtml(categoryLabel(tx.type, tx.category)) + " · " + escapeHtml(prettyDate(tx.date));
  const sign = tx.type === "income" ? "+" : "−";
  let actions = "";
  if (withActions) {
    actions = '<div class="tx-actions">' +
      '<button type="button" class="icon-btn" data-edit="' + tx.id + '" aria-label="' + escapeHtml(t("edit")) + '">' + icon("edit") + "</button>" +
      '<button type="button" class="icon-btn" data-delete="' + tx.id + '" aria-label="' + escapeHtml(t("del")) + '">' + icon("trash") + "</button></div>";
  }
  return '<div class="tx-item">' +
    '<span class="tx-icon" style="color:' + meta.color + '">' + icon(meta.icon) + "</span>" +
    '<div class="tx-main"><div class="tx-title">' + title + '</div><div class="tx-meta">' + metaLine + "</div></div>" +
    '<div class="tx-amount ' + tx.type + '">' + sign + masked(tx.amount) + "</div>" + actions + "</div>";
}

function renderHome() {
  const mk = monthKey(new Date());
  const list = monthTx(mk);
  const income = sumTx(list, "income");
  const expense = sumTx(list, "expense");
  const budget = Number(state.settings.budget || 0);
  const today = sumTx(state.transactions.filter((x) => x.date === todayKey()), "expense");

  const heroAmount = $("heroAmount");
  const heroLabel = $("heroLabel");
  const heroSub = $("heroSub");
  const fill = $("progressFill");
  const pText = $("progressText");
  const progress = $("budgetProgress");

  if (budget > 0) {
    const remaining = budget - expense;
    heroLabel.textContent = t("remainingBudget");
    heroAmount.textContent = masked(remaining);
    heroAmount.classList.toggle("negative", remaining < 0);
    heroSub.textContent = t("leftToSpend", { amount: masked(remaining) });
    const pct = Math.min(100, Math.round((expense / budget) * 100));
    fill.style.width = pct + "%";
    progress.setAttribute("aria-valuenow", String(pct));
    fill.className = "progress-fill" + (expense > budget ? " over" : pct >= 80 ? " warn" : "");
    pText.className = "progress-text" + (expense > budget ? " over" : pct >= 80 ? " warn" : "");
    if (expense > budget) pText.textContent = t("overBudget", { amount: money(expense - budget) });
    else if (pct >= 80) pText.textContent = pct + "% · " + t("warn80");
    else pText.textContent = pct + "% " + t("ofBudget", { budget: money(budget) });
    $("progressWrap").hidden = false;
  } else {
    const balance = income - expense;
    heroLabel.textContent = t("balanceLabel");
    heroAmount.textContent = masked(balance);
    heroAmount.classList.toggle("negative", balance < 0);
    heroSub.textContent = t("setBudgetHint");
    $("progressWrap").hidden = true;
  }

  const eye = $("eyeBtn");
  eye.innerHTML = icon(state.settings.hideBalance ? "eyeOff" : "eye");
  eye.setAttribute("aria-label", state.settings.hideBalance ? t("showBalance") : t("hideBalance"));
  eye.setAttribute("aria-pressed", String(state.settings.hideBalance));

  $("todayTotal").textContent = masked(today);
  $("monthIncome").textContent = masked(income);
  $("monthExpense").textContent = masked(expense);
  const bal = $("monthBalance");
  bal.textContent = masked(income - expense);
  bal.classList.toggle("negative", income - expense < 0);

  const recent = sortedTx().slice(0, 6);
  $("recentList").innerHTML = recent.map((tx) => txItemHtml(tx, false)).join("");
  $("homeEmpty").hidden = state.transactions.length > 0;
}

function renderCharts() {
  $("chartMonthLabel").textContent = monthLabel(chartMonth);
  const expenses = monthTx(chartMonth).filter((x) => x.type === "expense");
  const total = sumTx(expenses, "expense");
  $("donutTotal").textContent = masked(total);

  const byCat = {};
  expenses.forEach((x) => { byCat[x.category] = (byCat[x.category] || 0) + Number(x.amount || 0); });
  const rows = Object.keys(byCat)
    .map((id) => ({ id, amount: byCat[id], meta: categoryMeta("expense", id) }))
    .sort((a, b) => b.amount - a.amount);

  const R = 82, CIRC = 2 * Math.PI * R;
  let offset = 0;
  let circles = '<circle cx="100" cy="100" r="' + R + '" stroke="rgba(255,255,255,.08)" stroke-dasharray="' + CIRC + '"></circle>';
  if (total > 0) {
    rows.forEach((row) => {
      const frac = row.amount / total;
      const len = Math.max(0, frac * CIRC - 3);
      circles += '<circle cx="100" cy="100" r="' + R + '" stroke="' + row.meta.color +
        '" stroke-dasharray="' + len + " " + (CIRC - len) +
        '" stroke-dashoffset="' + (-offset) + '" stroke-linecap="round"></circle>';
      offset += frac * CIRC;
    });
  }
  $("donut").innerHTML = circles;

  $("chartBars").innerHTML = rows.map((row) => {
    const pct = total > 0 ? Math.round((row.amount / total) * 100) : 0;
    return '<div class="bar-row"><div class="bar-row-head">' +
      '<span class="bar-name"><span class="bar-dot" style="background:' + row.meta.color + '"></span>' +
      escapeHtml(categoryLabel("expense", row.id)) + "</span>" +
      '<span class="bar-val">' + masked(row.amount) + " · " + pct + "%</span></div>" +
      '<div class="bar-track"><div class="bar-fill" style="width:' + pct + "%;background:" + row.meta.color + '"></div></div></div>';
  }).join("");
  $("chartsEmpty").hidden = rows.length > 0;
}

function renderHistory() {
  const q = ($("filterSearch").value || "").trim().toLowerCase();
  const mk = $("filterMonth").value;
  const type = $("filterType").value;
  const cat = $("filterCategory").value;
  const list = sortedTx().filter((tx) => {
    if (mk && tx.date.slice(0, 7) !== mk) return false;
    if (type !== "all" && tx.type !== type) return false;
    if (cat !== "all" && tx.category !== cat) return false;
    if (q) {
      const hay = (tx.note + " " + tx.category + " " + categoryLabel(tx.type, tx.category)).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  $("historyList").innerHTML = list.map((tx) => txItemHtml(tx, true)).join("");
  $("historyEmpty").hidden = list.length > 0;
}

function renderSettings() {
  $("setBudget").value = state.settings.budget ? state.settings.budget : "";
  $("setCurrency").value = state.settings.currency;
  $("setLanguage").value = state.settings.language;
  $("dataModeNote").textContent = isDemo() ? t("demoDataNote") : t("syncedDataNote");
  $("accountNote").textContent = isDemo()
    ? t("demoAccountNote")
    : t("signedInAs", { email: (session && session.user && session.user.email) || "" });
  $("logoutBtn").textContent = isDemo() ? t("switchReal") : t("logout");
}

function renderAll() {
  renderHome();
  renderCharts();
  renderHistory();
  renderSettings();
  const badge = $("modeBadge");
  badge.hidden = !isDemo();
  badge.textContent = t("demoBadge");
}

function applyLanguage() {
  const lang = state.settings.language === "ur" ? "ur" : "en";
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ur" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.getAttribute("data-i18n")); });
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.getAttribute("data-i18n-ph")); });
  buildFilterCategories();
  renderAll();
}

function buildFilterCategories() {
  const sel = $("filterCategory");
  const current = sel.value || "all";
  const seen = {};
  let html = '<option value="all">' + escapeHtml(t("all")) + "</option>";
  ["expense", "income"].forEach((type) => {
    CATEGORIES[type].forEach((c) => {
      if (seen[c.id]) return;
      seen[c.id] = true;
      html += '<option value="' + escapeHtml(c.id) + '">' + escapeHtml(categoryLabel(type, c.id)) + "</option>";
    });
  });
  sel.innerHTML = html;
  sel.value = seen[current] ? current : "all";
}

function showScreen(name) {
  currentScreen = name;
  ["home", "charts", "history", "settings"].forEach((s) => {
    $("screen-" + s).hidden = s !== name;
  });
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-screen") === name);
  });
  renderAll();
  window.scrollTo({ top: 0 });
}
function showApp() {
  $("loginView").hidden = true;
  $("appView").hidden = false;
  applyLanguage();
  showScreen(currentScreen);
}
function showLogin(notice) {
  $("appView").hidden = true;
  $("loginView").hidden = false;
  const box = $("loginNotice");
  if (notice) { box.textContent = notice; box.hidden = false; }
  else box.hidden = true;
  applyLanguage();
}

/* ---------------- Add / edit sheet ---------------- */
function formatAmountValue(raw) {
  let s = String(raw == null ? "" : raw).replace(/,/g, "").replace(/[^\d.]/g, "");
  const dot = s.indexOf(".");
  let intPart = dot >= 0 ? s.slice(0, dot) : s;
  let decPart = dot >= 0 ? s.slice(dot + 1).replace(/\./g, "").slice(0, 2) : null;
  intPart = intPart.replace(/^0+(?=\d)/, "");
  if (intPart) intPart = Number(intPart).toLocaleString("en-US");
  if (decPart !== null) return (intPart || "0") + "." + decPart;
  return intPart;
}
function parseAmountValue(raw) {
  return parseFloat(String(raw == null ? "" : raw).replace(/,/g, ""));
}
function updateCatSelected() {
  const btn = $("catSelected");
  if (!btn) return;
  const meta = categoryMeta(sheetType, sheetCategory);
  btn.innerHTML =
    '<span class="cat-sel-main"><span class="cat-ic" style="color:' + meta.color + '">' + icon(meta.icon) + "</span>" +
    "<span>" + escapeHtml(categoryLabel(sheetType, sheetCategory)) + "</span></span>" +
    '<span class="cat-change">' + escapeHtml(t("changeCat")) + "</span>";
}
function setCatGridOpen(open) {
  $("catGrid").hidden = !open;
  $("catSelected").setAttribute("aria-expanded", String(open));
}
function buildCategoryGrid() {
  const grid = $("catGrid");
  grid.innerHTML = CATEGORIES[sheetType].map((c) =>
    '<button type="button" class="cat-btn' + (sheetCategory === c.id ? " selected" : "") +
    '" data-cat="' + escapeHtml(c.id) + '" role="option" aria-selected="' + (sheetCategory === c.id) + '">' +
    '<span class="cat-ic" style="color:' + c.color + '">' + icon(c.icon) + "</span>" +
    "<span>" + escapeHtml(categoryLabel(sheetType, c.id)) + "</span></button>"
  ).join("");
  grid.querySelectorAll(".cat-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      sheetCategory = btn.getAttribute("data-cat");
      buildCategoryGrid();
      setCatGridOpen(false);
    });
  });
  updateCatSelected();
}
function setSheetType(type) {
  sheetType = type;
  if (!CATEGORIES[type].some((c) => c.id === sheetCategory)) {
    sheetCategory = type === "expense" ? "Food" : "Salary";
  }
  $("typeExpense").classList.toggle("active", type === "expense");
  $("typeIncome").classList.toggle("active", type === "income");
  $("typeIncome").classList.toggle("income", type === "income");
  $("typeExpense").setAttribute("aria-selected", String(type === "expense"));
  $("typeIncome").setAttribute("aria-selected", String(type === "income"));
  buildCategoryGrid();
  setCatGridOpen(false);
}
function openSheet(tx) {
  editingId = tx ? tx.id : null;
  $("sheetTitle").textContent = tx ? t("editEntry") : t("addEntry");
  $("amountCurrency").textContent = CURRENCIES[state.settings.currency] || state.settings.currency;
  $("amountInput").value = tx ? formatAmountValue(tx.amount) : "";
  $("noteInput").value = tx ? (tx.note || "") : "";
  $("dateInput").value = tx ? tx.date : todayKey();
  $("sheetError").hidden = true;
  sheetCategory = tx ? tx.category : null;
  setSheetType(tx ? tx.type : "expense");
  $("sheetBackdrop").hidden = false;
  $("addSheet").hidden = false;
  setTimeout(() => { $("amountInput").focus(); }, 80);
}
function closeSheet() {
  $("sheetBackdrop").hidden = true;
  $("addSheet").hidden = true;
  editingId = null;
}
async function saveEntry() {
  const amount = parseAmountValue($("amountInput").value);
  const err = $("sheetError");
  if (!amount || amount <= 0) { err.textContent = t("errAmount"); err.hidden = false; return; }
  if (!sheetCategory) { err.textContent = t("errCategory"); err.hidden = false; return; }
  err.hidden = true;
  const entry = {
    id: editingId || uid(),
    type: sheetType,
    amount: Math.round(amount * 100) / 100,
    category: sheetCategory,
    note: $("noteInput").value.trim(),
    date: $("dateInput").value || todayKey(),
    created_at: new Date().toISOString()
  };
  if (editingId) {
    const idx = state.transactions.findIndex((x) => x.id === editingId);
    if (idx >= 0) { entry.created_at = state.transactions[idx].created_at || entry.created_at; state.transactions[idx] = entry; }
  } else {
    state.transactions.push(entry);
  }
  saveState();
  closeSheet();
  renderAll();
  toast(t("savedToast"));
  if (!isDemo()) {
    const ok = await syncPushEntry(entry);
    if (!ok) toast(t("syncFailed"));
  }
}
async function deleteEntry(id) {
  if (!window.confirm(t("confirmDelete"))) return;
  state.transactions = state.transactions.filter((x) => x.id !== id);
  saveState();
  renderAll();
  toast(t("deletedToast"));
  if (!isDemo()) {
    const ok = await syncDeleteEntry(id);
    if (!ok) toast(t("syncFailed"));
  }
}

/* ---------------- Sample / export / import ---------------- */
function loadSampleData() {
  const now = new Date();
  const day = (offset) => {
    const d = new Date(now.getFullYear(), now.getMonth(), Math.max(1, now.getDate() - offset));
    return dateKey(d);
  };
  const sample = [
    ["income", 45000, "Salary", "Monthly salary", 12],
    ["income", 8500, "Freelance", "Video editing order", 5],
    ["expense", 4500, "Food", "Groceries", 11],
    ["expense", 1450, "Food", "Chicken and vegetables", 3],
    ["expense", 900, "Food", "Tea and snacks", 1],
    ["expense", 2500, "Transport", "Petrol", 8],
    ["expense", 700, "Transport", "Rickshaw", 2],
    ["expense", 1800, "Mobile & Internet", "Mobile package", 10],
    ["expense", 2400, "Shopping", "Shoes", 7],
    ["expense", 3800, "Bills", "Electricity bill", 9],
    ["expense", 1200, "Health", "Medicine", 6],
    ["expense", 2000, "Home", "House items", 4],
    ["expense", 1000, "Education", "Course fee", 13],
    ["expense", 800, "Fun", "Movie night", 0]
  ];
  sample.forEach((row) => {
    state.transactions.push({
      id: uid(), type: row[0], amount: row[1], category: row[2], note: row[3],
      date: day(row[4]), created_at: new Date().toISOString()
    });
  });
  if (!state.settings.budget) state.settings.budget = 30000;
  saveState();
  renderAll();
  toast(t("sampleToast"));
  if (!isDemo()) syncPushAll();
}
function downloadFile(name, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
function exportCsv() {
  const rows = [["date", "type", "category", "note", "amount", "currency"]];
  sortedTx().forEach((tx) => rows.push([tx.date, tx.type, tx.category, tx.note || "", tx.amount, state.settings.currency]));
  const csv = rows.map((r) => r.map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(",")).join("\n");
  downloadFile("budgetly-export.csv", csv, "text/csv;charset=utf-8");
}
function exportJson() {
  downloadFile("budgetly-backup.json", JSON.stringify(state, null, 2), "application/json");
}
function importJson(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      const list = Array.isArray(parsed) ? parsed : parsed.transactions;
      if (!Array.isArray(list)) throw new Error("bad file");
      const clean = list.filter((x) => x && (x.type === "expense" || x.type === "income") &&
        Number(x.amount) > 0 && typeof x.date === "string").map((x) => ({
        id: typeof x.id === "string" && x.id ? x.id : uid(),
        type: x.type, amount: Number(x.amount),
        category: typeof x.category === "string" ? x.category : "Other",
        note: typeof x.note === "string" ? x.note : "",
        date: x.date.slice(0, 10),
        created_at: x.created_at || new Date().toISOString()
      }));
      state.transactions = clean;
      if (parsed.settings) state.settings = Object.assign(state.settings, parsed.settings);
      saveState();
      applyLanguage();
      toast(t("importedToast"));
      if (!isDemo()) syncPushAll();
    } catch (e) {
      toast(t("loginFailed"));
    }
  };
  reader.readAsText(file);
}

/* ---------------- Supabase auth + sync (only when configured) ---------------- */
function sessionExpiry(data) {
  if (data && data.expires_at) return Number(data.expires_at);
  if (data && data.expires_in) return Math.floor(Date.now() / 1000) + Number(data.expires_in);
  return Math.floor(Date.now() / 1000) + 3600;
}
let refreshing = null;
async function refreshSession() {
  if (!session || !session.refresh_token) return false;
  if (refreshing) return refreshing;
  refreshing = (async () => {
    try {
      const res = await fetch(SUPABASE_URL + "/auth/v1/token?grant_type=refresh_token", {
        method: "POST",
        headers: { apikey: SUPABASE_ANON_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: session.refresh_token })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.access_token) return false;
      saveSession(Object.assign({}, session, {
        access_token: data.access_token,
        refresh_token: data.refresh_token || session.refresh_token,
        expires_at: sessionExpiry(data),
        user: data.user || session.user
      }));
      return true;
    } catch (e) { return false; }
  })();
  try { return await refreshing; } finally { refreshing = null; }
}
async function ensureFreshSession() {
  if (isDemo() || !LOGIN_CONNECTED) return true;
  const now = Math.floor(Date.now() / 1000);
  if (!session.expires_at || session.expires_at - now < 300) return refreshSession();
  return true;
}
async function supabaseFetch(path, options, retried) {
  const opts = Object.assign({}, options || {});
  opts.headers = Object.assign({
    apikey: SUPABASE_ANON_KEY,
    "Content-Type": "application/json"
  }, (options && options.headers) || {});
  if (session && session.access_token) opts.headers.Authorization = "Bearer " + session.access_token;
  const res = await fetch(SUPABASE_URL + path, opts);
  if (res.status === 401 && !retried && session && session.refresh_token &&
      path.indexOf("/auth/v1/token") !== 0) {
    if (await refreshSession()) return supabaseFetch(path, options, true);
  }
  return res;
}
async function authWithPassword(mode) {
  if (!LOGIN_CONNECTED) { showLogin(t("loginNotConnected")); return; }
  const email = $("loginEmail").value.trim();
  const password = $("loginPassword").value;
  if (!email || password.length < 6) { showLogin(t("loginFailed")); return; }
  try {
    const path = mode === "signup" ? "/auth/v1/signup" : "/auth/v1/token?grant_type=password";
    const res = await supabaseFetch(path, {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { showLogin(data.msg || data.message || t("loginFailed")); return; }
    if (mode === "signup" && !data.access_token) { showLogin(t("checkEmail")); return; }
    saveSession({
      mode: "supabase",
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: sessionExpiry(data),
      user: data.user || { email }
    });
    await afterLogin();
  } catch (e) {
    showLogin(t("loginFailed"));
  }
}
function googleLogin() {
  if (!LOGIN_CONNECTED) { showLogin(t("loginNotConnected")); return; }
  const redirect = window.location.origin + window.location.pathname;
  window.location.href = SUPABASE_URL + "/auth/v1/authorize?provider=google&redirect_to=" +
    encodeURIComponent(redirect);
}
function handleOAuthReturn() {
  if (!window.location.hash || window.location.hash.indexOf("access_token=") === -1) return false;
  const params = new URLSearchParams(window.location.hash.slice(1));
  const token = params.get("access_token");
  if (!token) return false;
  saveSession({
    mode: "supabase",
    access_token: token,
    refresh_token: params.get("refresh_token") || "",
    expires_at: sessionExpiry({
      expires_at: params.get("expires_at"),
      expires_in: params.get("expires_in")
    }),
    user: { email: "" }
  });
  history.replaceState(null, "", window.location.pathname + window.location.search);
  return params.get("type") === "recovery" ? "recovery" : true;
}
async function forgotPassword() {
  if (!LOGIN_CONNECTED) { showLogin(t("loginNotConnected")); return; }
  const email = $("loginEmail").value.trim();
  if (!email || email.indexOf("@") < 0) { showLogin(t("resetNeedEmail")); $("loginEmail").focus(); return; }
  try {
    const redirect = window.location.origin + window.location.pathname;
    const res = await supabaseFetch("/auth/v1/recover?redirect_to=" + encodeURIComponent(redirect), {
      method: "POST",
      body: JSON.stringify({ email })
    });
    if (!res.ok) { const d = await res.json().catch(() => ({})); showLogin(d.msg || d.message || t("loginFailed")); return; }
    showLogin(t("resetSent"));
  } catch (e) { showLogin(t("loginFailed")); }
}
async function setNewPassword() {
  const password = $("newPassword").value;
  if (!password || password.length < 6) { showLogin(t("loginFailed")); return; }
  try {
    const res = await supabaseFetch("/auth/v1/user", {
      method: "PUT",
      body: JSON.stringify({ password })
    });
    if (!res.ok) { const d = await res.json().catch(() => ({})); showLogin(d.msg || d.message || t("loginFailed")); return; }
    $("resetForm").hidden = true;
    $("loginForm").hidden = false;
    toast(t("resetDone"));
    await afterLogin();
  } catch (e) { showLogin(t("loginFailed")); }
}
async function fetchCurrentUser() {
  try {
    const res = await supabaseFetch("/auth/v1/user", { method: "GET" });
    if (res.ok) {
      const user = await res.json();
      session.user = { id: user.id, email: user.email || "" };
      saveSession(session);
    }
  } catch (e) { /* keep going with token */ }
}
function rowToTx(row) {
  return {
    id: row.id, type: row.type, amount: Number(row.amount), category: row.category,
    note: row.note || "", date: String(row.date).slice(0, 10),
    created_at: row.created_at || new Date().toISOString()
  };
}
async function syncPull() {
  const res = await supabaseFetch(
    "/rest/v1/transactions?select=id,type,amount,category,note,date,created_at&order=date.desc",
    { method: "GET" }
  );
  if (!res.ok) throw new Error("pull failed");
  const rows = await res.json();
  return rows.map(rowToTx);
}
async function syncPushEntry(entry) {
  if (!session || !session.user || !session.user.id) return false;
  try {
    const res = await supabaseFetch("/rest/v1/transactions", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({
        id: entry.id, user_id: session.user.id, type: entry.type, amount: entry.amount,
        category: entry.category, note: entry.note, date: entry.date
      })
    });
    return res.ok;
  } catch (e) { return false; }
}
async function syncDeleteEntry(id) {
  try {
    const res = await supabaseFetch("/rest/v1/transactions?id=eq." + encodeURIComponent(id), { method: "DELETE" });
    return res.ok;
  } catch (e) { return false; }
}
async function syncPushAll() {
  for (const tx of state.transactions) { await syncPushEntry(tx); }
}
async function syncSettings() {
  if (isDemo() || !session.user || !session.user.id) return;
  try {
    await supabaseFetch("/rest/v1/profiles", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({
        user_id: session.user.id,
        monthly_budget: Number(state.settings.budget || 0),
        currency: state.settings.currency,
        language: state.settings.language
      })
    });
  } catch (e) { /* settings stay local if sync fails */ }
}
async function afterLogin() {
  showApp(); // enter immediately; sync in background, never bounce to login on slow network
  await ensureFreshSession();
  await fetchCurrentUser();
  try {
    const remote = await syncPull();
    if (remote.length > 0) {
      state.transactions = remote;
      saveState();
      renderAll();
    } else if (state.transactions.length > 0) {
      await syncPushAll();
    }
  } catch (e) {
    toast(t("syncFailed"));
  }
  renderAll();
}
async function logout() {
  if (!isDemo() && LOGIN_CONNECTED) {
    try { await supabaseFetch("/auth/v1/logout", { method: "POST" }); } catch (e) { /* ignore */ }
  }
  saveSession(null);
  closeSheet();
  showLogin();
}

/* ---------------- Events ---------------- */
function bindEvents() {
  $("demoBtn").addEventListener("click", () => {
    saveSession({ mode: "demo" });
    showApp();
  });
  $("loginForm").addEventListener("submit", (e) => { e.preventDefault(); authWithPassword("login"); });
  $("signupBtn").addEventListener("click", () => authWithPassword("signup"));
  $("forgotBtn").addEventListener("click", forgotPassword);
  $("resetForm").addEventListener("submit", (e) => { e.preventDefault(); setNewPassword(); });
  $("googleBtn").addEventListener("click", googleLogin);
  $("logoutBtn").addEventListener("click", logout);

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => showScreen(btn.getAttribute("data-screen")));
  });
  document.querySelectorAll("[data-goto]").forEach((btn) => {
    btn.addEventListener("click", () => showScreen(btn.getAttribute("data-goto")));
  });
  $("addBtn").addEventListener("click", () => openSheet(null));
  $("sheetClose").addEventListener("click", closeSheet);
  $("sheetBackdrop").addEventListener("click", closeSheet);
  $("typeExpense").addEventListener("click", () => setSheetType("expense"));
  $("typeIncome").addEventListener("click", () => setSheetType("income"));
  $("saveEntryBtn").addEventListener("click", saveEntry);
  $("catSelected").addEventListener("click", () => setCatGridOpen($("catGrid").hidden));
  $("amountInput").addEventListener("input", (e) => { e.target.value = formatAmountValue(e.target.value); });
  $("amountInput").addEventListener("keydown", (e) => { if (e.key === "Enter") saveEntry(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); });

  $("eyeBtn").addEventListener("click", () => {
    state.settings.hideBalance = !state.settings.hideBalance;
    saveState();
    renderAll();
  });

  $("chartPrev").addEventListener("click", () => { chartMonth = shiftMonth(chartMonth, -1); renderCharts(); });
  $("chartNext").addEventListener("click", () => { chartMonth = shiftMonth(chartMonth, 1); renderCharts(); });

  ["filterSearch", "filterMonth", "filterType", "filterCategory"].forEach((id) => {
    $(id).addEventListener("input", renderHistory);
    $(id).addEventListener("change", renderHistory);
  });
  $("clearFilters").addEventListener("click", () => {
    $("filterSearch").value = "";
    $("filterMonth").value = "";
    $("filterType").value = "all";
    $("filterCategory").value = "all";
    renderHistory();
  });
  $("historyList").addEventListener("click", (e) => {
    const editBtn = e.target.closest("[data-edit]");
    const delBtn = e.target.closest("[data-delete]");
    if (editBtn) {
      const tx = state.transactions.find((x) => x.id === editBtn.getAttribute("data-edit"));
      if (tx) openSheet(tx);
    } else if (delBtn) {
      deleteEntry(delBtn.getAttribute("data-delete"));
    }
  });

  $("saveSettingsBtn").addEventListener("click", () => {
    state.settings.budget = Math.max(0, parseFloat($("setBudget").value) || 0);
    state.settings.currency = $("setCurrency").value;
    state.settings.language = $("setLanguage").value;
    saveState();
    applyLanguage();
    syncSettings();
    const note = $("settingsSaved");
    note.hidden = false;
    setTimeout(() => { note.hidden = true; }, 2200);
  });
  $("setLanguage").addEventListener("change", () => {
    state.settings.language = $("setLanguage").value;
    saveState();
    applyLanguage();
  });
  $("setCurrency").addEventListener("change", () => {
    state.settings.currency = $("setCurrency").value;
    saveState();
    renderAll();
  });

  $("sampleBtn").addEventListener("click", () => {
    if (window.confirm(t("confirmSample"))) loadSampleData();
  });
  $("exportCsvBtn").addEventListener("click", exportCsv);
  $("exportJsonBtn").addEventListener("click", exportJson);
  $("importFile").addEventListener("change", (e) => {
    if (e.target.files && e.target.files[0]) importJson(e.target.files[0]);
    e.target.value = "";
  });
  $("clearDataBtn").addEventListener("click", async () => {
    if (!window.confirm(t("confirmClear"))) return;
    const ids = state.transactions.map((x) => x.id);
    state.transactions = [];
    saveState();
    renderAll();
    toast(t("clearedToast"));
    if (!isDemo()) { for (const id of ids) { await syncDeleteEntry(id); } }
  });
}
function shiftMonth(mk, delta) {
  const parts = mk.split("-").map(Number);
  const d = new Date(parts[0], parts[1] - 1 + delta, 1);
  return monthKey(d);
}

/* ---------------- Init ---------------- */
(function init() {
  bindEvents();
  const params = new URLSearchParams(window.location.search);
  if (params.get("demo") === "1" && !session) saveSession({ mode: "demo" });
  if (params.get("sample") === "1" && state.transactions.length === 0) {
    if (!session) saveSession({ mode: "demo" });
    loadSampleData();
  }
  const screenParam = params.get("screen");
  if (["home", "charts", "history", "settings"].includes(screenParam)) currentScreen = screenParam;

  const oauth = LOGIN_CONNECTED && handleOAuthReturn();
  if (oauth === "recovery") {
    showLogin();
    $("loginForm").hidden = true;
    $("resetForm").hidden = false;
    setTimeout(() => { $("newPassword").focus(); }, 80);
  } else if (oauth) {
    afterLogin();
  } else if (session) {
    showApp();
    if (!isDemo() && LOGIN_CONNECTED) {
      ensureFreshSession().then(() => fetchCurrentUser()).then(() => syncPull()).then((remote) => {
        if (remote.length > 0) { state.transactions = remote; saveState(); renderAll(); }
      }).catch(() => { /* offline: local copy stays */ });
    }
  } else {
    showLogin();
  }
  if (params.get("add") === "1" && session) openSheet(null);

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) ensureFreshSession();
  });
  window.addEventListener("focus", () => { ensureFreshSession(); });

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => { /* PWA is progressive */ });
    });
  }
})();
