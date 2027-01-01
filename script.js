"use strict";

const LEGACY_STORAGE_KEY = "catatan-pengeluaran-v1";
const expenseForm = document.querySelector("#expense-form");
const nameInput = document.querySelector("#name");
const amountInput = document.querySelector("#amount");
const dateInput = document.querySelector("#date");
const categoryInput = document.querySelector("#category");
const jenisInput = document.querySelector("#jenis");
const submitExpenseButton = document.querySelector("#submit-expense-button");
const submitExpenseIcon = document.querySelector("#submit-expense-icon");
const submitExpenseLabel = document.querySelector("#submit-expense-label");
const cancelEditButton = document.querySelector("#cancel-edit-button");
const expenseList = document.querySelector("#expense-list");
const totalElement = document.querySelector("#total");
const countElement = document.querySelector("#expense-count");
const emptyState = document.querySelector("#empty-state");
const notice = document.querySelector("#notice");
const summaryMonthInput = document.querySelector("#summary-month");
const monthTotalElement = document.querySelector("#month-total");
const routineTotalElement = document.querySelector("#routine-total");
const nonRoutineTotalElement = document.querySelector("#non-routine-total");
const monthEmptyNotice = document.querySelector("#month-empty-notice");
const categoryTotals = document.querySelector("#category-totals");
const exportButton = document.querySelector("#export-button");
const importButton = document.querySelector("#import-button");
const importFileInput = document.querySelector("#import-file");
const migrateLocalButton = document.querySelector("#migrate-local-button");
const localMigrationPanel = document.querySelector("#local-migration-panel");
const localMigrationMessage = document.querySelector("#local-migration-message");
const loadingView = document.querySelector("#loading-view");
const loadingMessage = document.querySelector("#loading-message");
const loadingSpinner = document.querySelector(".loading-spinner");
const loadingActions = document.querySelector("#loading-actions");
const retryButton = document.querySelector("#retry-button");
const loadingSignOutButton = document.querySelector("#loading-sign-out-button");
const authView = document.querySelector("#auth-view");
const authForm = document.querySelector("#auth-form");
const authEmailInput = document.querySelector("#auth-email");
const authPasswordInput = document.querySelector("#auth-password");
const authTitle = document.querySelector("#auth-title");
const authDescription = document.querySelector("#auth-description");
const authSubmitButton = document.querySelector("#auth-submit-button");
const authModeButton = document.querySelector("#auth-mode-button");
const authNotice = document.querySelector("#auth-notice");
const appView = document.querySelector("#app-view");
const accountEmail = document.querySelector("#account-email");
const signOutButton = document.querySelector("#sign-out-button");
const categories = [
  "Makan",
  "Kebutuhan Dapur",
  "Kebutuhan Rumah",
  "Tagihan",
  "Pendidikan",
  "Kesehatan",
  "Transport",
  "Belanja",
  "Lainnya",
];
const expenseTypes = ["Rutin", "Tidak rutin"];
const DEFAULT_EXPENSE_TYPE = "Tidak rutin";
const EXPORT_FORMAT = "catatan-pengeluaran";
const EXPORT_VERSION = 1;
const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});
const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

let supabaseClient = null;
let currentUser = null;
let expenses = [];
let editingExpenseId = null;
let isSignUpMode = false;
let isLoadingUserExpenses = false;
let isAppReady = false;
let sessionLoadSequence = 0;

function getToday() {
  const today = new Date();
  const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
}

function isExpense(value) {
  const parsedDate = typeof value?.date === "string"
    ? new Date(`${value.date}T00:00:00.000Z`)
    : null;
  return value !== null
    && typeof value === "object"
    && typeof value.id === "string"
    && value.id.length > 0
    && typeof value.name === "string"
    && value.name.trim().length > 0
    && Number.isSafeInteger(value.amount)
    && value.amount > 0
    && typeof value.date === "string"
    && /^\d{4}-\d{2}-\d{2}$/.test(value.date)
    && parsedDate instanceof Date
    && !Number.isNaN(parsedDate.getTime())
    && parsedDate.toISOString().slice(0, 10) === value.date
    && (value.category === undefined || categories.includes(value.category))
    && (value.jenis === undefined || expenseTypes.includes(value.jenis));
}

function showNotice(message, isError) {
  notice.textContent = message;
  notice.classList.toggle("notice-success", !isError);
}

function showAuthNotice(message, isError) {
  authNotice.textContent = message;
  authNotice.classList.toggle("notice-success", !isError);
}

function showLoading(message) {
  loadingView.hidden = false;
  authView.hidden = true;
  appView.hidden = true;
  loadingMessage.textContent = message;
  loadingSpinner.hidden = false;
  loadingActions.hidden = true;
  retryButton.hidden = true;
  loadingSignOutButton.hidden = true;
}

function showLoadingError(message, canRetry, canSignOut) {
  showLoading(message);
  loadingSpinner.hidden = true;
  retryButton.hidden = !canRetry;
  loadingSignOutButton.hidden = !canSignOut;
  loadingActions.hidden = !canRetry && !canSignOut;
}

function showAuthView() {
  loadingView.hidden = true;
  authView.hidden = false;
  appView.hidden = true;
}

function showAppView() {
  loadingView.hidden = true;
  authView.hidden = true;
  appView.hidden = false;
  accountEmail.textContent = currentUser.email || "";
}

function errorMessage(error) {
  return error && typeof error.message === "string"
    ? error.message
    : "Terjadi kesalahan yang tidak diketahui.";
}

function createLocalId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function mapDatabaseExpense(row) {
  const expense = {
    id: row.local_id,
    databaseId: row.id,
    name: row.name,
    amount: Number(row.amount),
    date: row.date,
    category: row.category || "Lainnya",
    jenis: row.jenis ?? DEFAULT_EXPENSE_TYPE,
  };
  if (!expense.databaseId || !isExpense(expense)) {
    throw new Error("Supabase mengembalikan catatan dengan format yang tidak sesuai.");
  }
  return expense;
}

function toDatabaseExpense(expense, userId) {
  return {
    user_id: userId,
    local_id: expense.id,
    name: expense.name.trim(),
    amount: expense.amount,
    date: expense.date,
    category: expense.category || "Lainnya",
    jenis: expense.jenis || DEFAULT_EXPENSE_TYPE,
  };
}

function toBackupExpense(expense) {
  return {
    id: expense.id,
    name: expense.name,
    amount: expense.amount,
    date: expense.date,
    category: expense.category || "Lainnya",
    jenis: expense.jenis || DEFAULT_EXPENSE_TYPE,
  };
}

function isImportDocument(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  const allowedDocumentKeys = ["format", "version", "expenses"];
  const allowedExpenseKeys = ["id", "name", "amount", "date", "category", "jenis"];
  return value.format === EXPORT_FORMAT
    && value.version === EXPORT_VERSION
    && Array.isArray(value.expenses)
    && Object.keys(value).every((key) => allowedDocumentKeys.includes(key))
    && value.expenses.every((expense) => isExpense(expense)
      && Object.keys(expense).every((key) => allowedExpenseKeys.includes(key)));
}

function readLegacyExpenses() {
  try {
    const saved = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (saved === null) {
      return { expenses: [], error: null };
    }

    const parsed = JSON.parse(saved);
    const total = Array.isArray(parsed)
      ? parsed.reduce((sum, expense) => sum + expense.amount, 0)
      : NaN;
    if (!Array.isArray(parsed) || !parsed.every(isExpense) || !Number.isSafeInteger(total)) {
      return { expenses: [], error: new Error("Format data lama tidak sesuai.") };
    }
    return { expenses: parsed, error: null };
  } catch (error) {
    return { expenses: [], error };
  }
}

function renderLocalMigrationPanel() {
  const result = readLegacyExpenses();
  if (result.error) {
    localMigrationPanel.hidden = false;
    localMigrationMessage.textContent = "Data lama di browser tidak dapat dibaca; data tersebut dibiarkan dan tidak diubah.";
    migrateLocalButton.hidden = true;
    console.error("Gagal membaca data lama untuk migrasi:", result.error);
    return;
  }

  if (result.expenses.length === 0) {
    localMigrationPanel.hidden = true;
    return;
  }

  const existingIds = new Set(expenses.map((expense) => expense.id));
  const newCount = result.expenses.filter((expense) => !existingIds.has(expense.id)).length;
  localMigrationPanel.hidden = false;
  migrateLocalButton.hidden = false;
  migrateLocalButton.disabled = newCount === 0;
  localMigrationMessage.textContent = newCount > 0
    ? `Ada ${result.expenses.length} catatan lama di perangkat; ${newCount} belum ada di akun. Salinan lokal tidak akan dihapus.`
    : "Semua catatan lama sudah ada di akun. Data di perangkat tetap disimpan.";
}

async function fetchExpenses(userId) {
  const { data, error } = await supabaseClient
    .from("expenses")
    .select("id,user_id,local_id,name,amount,date,category,jenis")
    .eq("user_id", userId)
    .order("date", { ascending: false });

  if (error) {
    throw error;
  }

  const loadedExpenses = (data || []).map(mapDatabaseExpense);
  const total = loadedExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  if (!Number.isSafeInteger(total)) {
    throw new Error("Total pengeluaran melebihi batas angka yang dapat diproses dengan aman.");
  }
  return loadedExpenses;
}

function resetExpenseForm() {
  editingExpenseId = null;
  expenseForm.reset();
  dateInput.value = getToday();
  jenisInput.value = DEFAULT_EXPENSE_TYPE;
  submitExpenseIcon.textContent = "＋";
  submitExpenseLabel.textContent = "Simpan catatan";
  cancelEditButton.hidden = true;
}

function getSelectedMonth() {
  return summaryMonthInput.value || getToday().slice(0, 7);
}

function renderExpenses() {
  expenseList.replaceChildren();
  renderCategoryTotals();
  const visibleExpenses = expenses.filter((expense) => expense.date.slice(0, 7) === getSelectedMonth());
  const sortedExpenses = [...visibleExpenses].sort((a, b) => {
    const dateOrder = b.date.localeCompare(a.date);
    return dateOrder || b.id.localeCompare(a.id);
  });

  for (const expense of sortedExpenses) {
    const item = document.createElement("li");
    item.className = "expense-item";

    const icon = document.createElement("span");
    icon.className = "expense-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "↗";

    const details = document.createElement("div");
    details.className = "expense-details";

    const name = document.createElement("p");
    name.className = "expense-name";
    name.textContent = expense.name;

    const date = document.createElement("p");
    date.className = "expense-date";
    date.textContent = `${dateFormatter.format(new Date(`${expense.date}T00:00:00`))} · ${expense.category || "Lainnya"} · ${expense.jenis || DEFAULT_EXPENSE_TYPE}`;

    const amount = document.createElement("p");
    amount.className = "expense-amount";
    amount.textContent = rupiahFormatter.format(expense.amount);

    const actions = document.createElement("div");
    actions.className = "expense-actions";

    const editButton = document.createElement("button");
    editButton.className = "edit-button";
    editButton.type = "button";
    editButton.dataset.id = expense.id;
    editButton.dataset.action = "edit";
    editButton.setAttribute("aria-label", `Edit ${expense.name}`);
    editButton.title = `Edit ${expense.name}`;
    editButton.textContent = "✎";

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.dataset.id = expense.id;
    deleteButton.dataset.action = "delete";
    deleteButton.setAttribute("aria-label", `Hapus ${expense.name}`);
    deleteButton.title = `Hapus ${expense.name}`;
    deleteButton.textContent = "×";

    details.append(name, date);
    actions.append(editButton, deleteButton);
    item.append(icon, details, amount, actions);
    expenseList.append(item);
  }

  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  totalElement.textContent = rupiahFormatter.format(total);
  countElement.textContent = `${visibleExpenses.length} catatan`;
  emptyState.hidden = visibleExpenses.length > 0;
  expenseList.hidden = visibleExpenses.length === 0;
}

function renderCategoryTotals() {
  const selectedMonth = getSelectedMonth();
  const monthlyExpenses = expenses.filter((expense) => expense.date.slice(0, 7) === selectedMonth);
  const totals = new Map(categories.map((category) => [category, 0]));
  const typeTotals = new Map(expenseTypes.map((jenis) => [jenis, 0]));

  for (const expense of monthlyExpenses) {
    const category = expense.category || "Lainnya";
    totals.set(category, totals.get(category) + expense.amount);
    const jenis = expense.jenis || DEFAULT_EXPENSE_TYPE;
    typeTotals.set(jenis, typeTotals.get(jenis) + expense.amount);
  }

  const monthTotal = monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  monthTotalElement.textContent = rupiahFormatter.format(monthTotal);
  routineTotalElement.textContent = rupiahFormatter.format(typeTotals.get("Rutin"));
  nonRoutineTotalElement.textContent = rupiahFormatter.format(typeTotals.get(DEFAULT_EXPENSE_TYPE));
  monthEmptyNotice.hidden = monthlyExpenses.length > 0;
  categoryTotals.replaceChildren();

  for (const category of categories) {
    const item = document.createElement("li");
    item.className = "category-total";

    const name = document.createElement("span");
    name.className = "category-total-name";
    name.textContent = category;

    const amount = document.createElement("strong");
    amount.className = "category-total-amount";
    amount.textContent = rupiahFormatter.format(totals.get(category));

    item.append(name, amount);
    categoryTotals.append(item);
  }
}

async function loadCurrentUserExpenses(user) {
  const requestId = ++sessionLoadSequence;
  currentUser = user;
  isLoadingUserExpenses = true;
  isAppReady = false;
  expenses = [];
  resetExpenseForm();
  showLoading("Memuat catatan dari akun...");

  try {
    const loadedExpenses = await fetchExpenses(user.id);
    if (requestId !== sessionLoadSequence || currentUser?.id !== user.id) {
      return;
    }

    expenses = loadedExpenses;
    isLoadingUserExpenses = false;
    isAppReady = true;
    renderExpenses();
    renderLocalMigrationPanel();
    showNotice("", false);
    showAppView();
  } catch (error) {
    if (requestId !== sessionLoadSequence || currentUser?.id !== user.id) {
      return;
    }
    isLoadingUserExpenses = false;
    showLoadingError(`Gagal memuat data dari Supabase: ${errorMessage(error)}`, true, true);
    console.error("Gagal memuat pengeluaran Supabase:", error);
  }
}

async function applyAuthSession(session) {
  if (!session || !session.user) {
    sessionLoadSequence += 1;
    currentUser = null;
    expenses = [];
    isLoadingUserExpenses = false;
    isAppReady = false;
    editingExpenseId = null;
    resetExpenseForm();
    localMigrationPanel.hidden = true;
    showAuthView();
    return;
  }

  if (currentUser?.id === session.user.id && (isLoadingUserExpenses || isAppReady)) {
    return;
  }
  await loadCurrentUserExpenses(session.user);
}

function setAuthMode(signUpMode) {
  isSignUpMode = signUpMode;
  authTitle.textContent = isSignUpMode ? "Buat akun" : "Masuk";
  authDescription.textContent = isSignUpMode
    ? "Daftar dengan email dan kata sandi."
    : "Gunakan email dan kata sandi akunmu.";
  authSubmitButton.textContent = isSignUpMode ? "Daftar" : "Masuk";
  authModeButton.textContent = isSignUpMode
    ? "Sudah punya akun? Masuk"
    : "Belum punya akun? Daftar";
  authPasswordInput.autocomplete = isSignUpMode ? "new-password" : "current-password";
  showAuthNotice("", false);
}

async function initializeSupabase() {
  showLoading("Memeriksa konfigurasi dan sesi...");
  const config = window.CATATAN_SUPABASE_CONFIG;
  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    showLoadingError("Supabase JS gagal dimuat. Periksa koneksi internet atau CDN.", false, false);
    return;
  }
  if (!config || typeof config.url !== "string" || typeof config.publishableKey !== "string"
    || !config.url.trim() || !config.publishableKey.trim()
    || config.url.includes("YOUR_") || config.publishableKey.includes("YOUR_")) {
    showLoadingError("Isi Project URL dan publishable key di supabase-config.js.", false, false);
    return;
  }

  try {
    if (!supabaseClient) {
      supabaseClient = window.supabase.createClient(config.url, config.publishableKey);
      supabaseClient.auth.onAuthStateChange((_event, session) => {
        window.setTimeout(() => {
          applyAuthSession(session).catch((sessionError) => {
            showLoadingError(`Gagal memeriksa sesi: ${errorMessage(sessionError)}`, true, Boolean(currentUser));
            console.error("Gagal memproses sesi Supabase:", sessionError);
          });
        }, 0);
      });
    }

    const { data, error } = await supabaseClient.auth.getSession();
    if (error) {
      throw error;
    }
    await applyAuthSession(data.session);
  } catch (error) {
    showLoadingError(`Gagal terhubung ke Supabase: ${errorMessage(error)}`, true, Boolean(currentUser));
    console.error("Gagal menginisialisasi Supabase:", error);
  }
}

async function signOut() {
  if (!supabaseClient) {
    return;
  }
  const { error } = await supabaseClient.auth.signOut();
  if (error) {
    throw error;
  }
  await applyAuthSession(null);
}

async function refreshCurrentUserExpenses() {
  if (!currentUser) {
    throw new Error("Sesi login tidak tersedia.");
  }
  const loadedExpenses = await fetchExpenses(currentUser.id);
  expenses = loadedExpenses;
  renderExpenses();
  renderLocalMigrationPanel();
}

async function saveExpenseToDatabase(expense, existingExpense) {
  const fields = {
    name: expense.name,
    amount: expense.amount,
    date: expense.date,
    category: expense.category,
    jenis: expense.jenis,
  };
  const query = existingExpense
    ? supabaseClient
      .from("expenses")
      .update(fields)
      .eq("id", existingExpense.databaseId)
      .eq("user_id", currentUser.id)
    : supabaseClient
      .from("expenses")
      .insert(toDatabaseExpense(expense, currentUser.id));
  const { data, error } = await query
    .select("id,local_id,name,amount,date,category,jenis")
    .single();

  if (error) {
    throw error;
  }
  return mapDatabaseExpense(data);
}

async function addMissingExpensesToDatabase(records) {
  if (!currentUser) {
    throw new Error("Masuk sebelum mengimpor catatan.");
  }

  const knownIds = new Set(expenses.map((expense) => expense.id));
  const newRecords = [];
  for (const record of records) {
    if (knownIds.has(record.id)) {
      continue;
    }
    knownIds.add(record.id);
    newRecords.push(record);
  }
  if (newRecords.length === 0) {
    return { addedCount: 0, skippedCount: records.length };
  }

  const currentTotal = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const importTotal = newRecords.reduce((sum, expense) => sum + expense.amount, currentTotal);
  if (!Number.isSafeInteger(importTotal)) {
    throw new Error("Total gabungan terlalu besar untuk disimpan dengan aman.");
  }

  const { error } = await supabaseClient
    .from("expenses")
    .upsert(newRecords.map((record) => toDatabaseExpense(record, currentUser.id)), {
      onConflict: "user_id,local_id",
      ignoreDuplicates: true,
    });
  if (error) {
    throw error;
  }

  const uploadedIds = new Set(newRecords.map((record) => record.id));
  await refreshCurrentUserExpenses();
  const addedCount = expenses.filter((expense) => uploadedIds.has(expense.id)).length;
  return { addedCount, skippedCount: records.length - addedCount };
}

summaryMonthInput.value = getToday().slice(0, 7);
dateInput.value = getToday();
summaryMonthInput.addEventListener("change", () => {
  if (!summaryMonthInput.value) {
    summaryMonthInput.value = getToday().slice(0, 7);
  }
  renderExpenses();
});

authModeButton.addEventListener("click", () => setAuthMode(!isSignUpMode));

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!supabaseClient) {
    showAuthNotice("Supabase belum siap. Muat ulang halaman dan coba lagi.", true);
    return;
  }

  authSubmitButton.disabled = true;
  showAuthNotice("", false);
  try {
    const credentials = {
      email: authEmailInput.value.trim(),
      password: authPasswordInput.value,
    };
    const result = isSignUpMode
      ? await supabaseClient.auth.signUp({
        ...credentials,
        options: {
          emailRedirectTo: window.location.origin + window.location.pathname,
        },
      })
      : await supabaseClient.auth.signInWithPassword(credentials);
    if (result.error) {
      throw result.error;
    }

    if (result.data.session) {
      await applyAuthSession(result.data.session);
    } else if (isSignUpMode) {
      showAuthNotice("Akun dibuat. Periksa email untuk verifikasi sebelum masuk.", false);
    } else {
      showAuthNotice("Login berhasil. Memuat data...", false);
    }
  } catch (error) {
    showAuthNotice(`Gagal ${isSignUpMode ? "mendaftar" : "masuk"}: ${errorMessage(error)}`, true);
    console.error("Autentikasi Supabase gagal:", error);
  } finally {
    authSubmitButton.disabled = false;
  }
});

retryButton.addEventListener("click", () => {
  if (currentUser) {
    loadCurrentUserExpenses(currentUser);
  } else {
    initializeSupabase();
  }
});

loadingSignOutButton.addEventListener("click", async () => {
  loadingSignOutButton.disabled = true;
  try {
    await signOut();
  } catch (error) {
    showLoadingError(`Gagal keluar: ${errorMessage(error)}`, true, true);
    console.error("Gagal keluar dari Supabase:", error);
  } finally {
    loadingSignOutButton.disabled = false;
  }
});

signOutButton.addEventListener("click", async () => {
  signOutButton.disabled = true;
  try {
    await signOut();
  } catch (error) {
    showNotice(`Gagal keluar: ${errorMessage(error)}`, true);
    console.error("Gagal keluar dari Supabase:", error);
  } finally {
    signOutButton.disabled = false;
  }
});

migrateLocalButton.addEventListener("click", async () => {
  migrateLocalButton.disabled = true;
  try {
    const legacy = readLegacyExpenses();
    if (legacy.error) {
      throw new Error("Data lama tidak dapat dibaca dan tetap dibiarkan di perangkat.");
    }
    const result = await addMissingExpensesToDatabase(legacy.expenses);
    renderLocalMigrationPanel();
    showNotice(
      `${result.addedCount} catatan lokal disalin ke akun; ${result.skippedCount} duplikat dilewati. Data lokal tidak dihapus.`,
      false,
    );
  } catch (error) {
    showNotice(`Migrasi data lama gagal: ${errorMessage(error)} Data lokal tidak dihapus.`, true);
    console.error("Gagal menyalin data lokal ke Supabase:", error);
  } finally {
    migrateLocalButton.disabled = false;
    renderLocalMigrationPanel();
  }
});

expenseForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!currentUser) {
    showNotice("Masuk kembali sebelum menyimpan catatan.", true);
    return;
  }

  const name = nameInput.value.trim();
  const amount = Number(amountInput.value);
  const date = dateInput.value;
  const category = categoryInput.value;
  const jenis = jenisInput.value;
  const existingExpense = editingExpenseId
    ? expenses.find((expense) => expense.id === editingExpenseId)
    : null;
  if (editingExpenseId && !existingExpense) {
    resetExpenseForm();
    showNotice("Catatan tidak ditemukan. Silakan pilih kembali.", true);
    return;
  }

  const currentTotal = expenses.reduce((sum, expense) => (
    sum + (expense.id === editingExpenseId ? 0 : expense.amount)
  ), 0);
  if (!name || !Number.isSafeInteger(amount) || amount <= 0
    || !Number.isSafeInteger(currentTotal + amount) || !date || !categories.includes(category)
    || !expenseTypes.includes(jenis)) {
    showNotice("Isi nama, jumlah Rupiah berupa bilangan bulat positif, tanggal, dan kategori dengan benar.", true);
    return;
  }

  submitExpenseButton.disabled = true;
  try {
    const expense = {
      id: existingExpense ? existingExpense.id : createLocalId(),
      name,
      amount,
      date,
      category,
      jenis,
    };
    const savedExpense = await saveExpenseToDatabase(expense, existingExpense);
    expenses = existingExpense
      ? expenses.map((item) => item.id === existingExpense.id ? savedExpense : item)
      : [...expenses, savedExpense];
    resetExpenseForm();
    renderExpenses();
    showNotice(existingExpense ? "Perubahan berhasil disimpan." : "Catatan berhasil disimpan.", false);
    nameInput.focus();
  } catch (error) {
    showNotice(`Gagal menyimpan catatan ke Supabase: ${errorMessage(error)}`, true);
    console.error("Gagal menyimpan catatan Supabase:", error);
  } finally {
    submitExpenseButton.disabled = false;
  }
});

cancelEditButton.addEventListener("click", () => {
  resetExpenseForm();
  showNotice("", false);
});

exportButton.addEventListener("click", async () => {
  if (!currentUser) {
    showNotice("Masuk kembali sebelum mengekspor data.", true);
    return;
  }
  exportButton.disabled = true;
  try {
    expenses = await fetchExpenses(currentUser.id);
    renderExpenses();
    renderLocalMigrationPanel();
    const exportData = {
      format: EXPORT_FORMAT,
      version: EXPORT_VERSION,
      expenses: expenses.map(toBackupExpense),
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: "application/json",
    });
    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = `catatan-pengeluaran-${getToday()}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 0);
    showNotice("Data akun berhasil diekspor ke file JSON.", false);
  } catch (error) {
    showNotice(`Gagal mengekspor data dari Supabase: ${errorMessage(error)}`, true);
    console.error("Gagal mengekspor data Supabase:", error);
  } finally {
    exportButton.disabled = false;
  }
});

importButton.addEventListener("click", () => importFileInput.click());

importFileInput.addEventListener("change", async () => {
  const file = importFileInput.files[0];
  if (!file) {
    return;
  }
  importButton.disabled = true;
  try {
    let importedData;
    try {
      importedData = JSON.parse(await file.text());
    } catch (error) {
      throw new Error("File tidak dapat dibaca sebagai JSON yang valid.");
    }
    if (!isImportDocument(importedData)) {
      throw new Error("Format file tidak sesuai. Pilih file hasil Ekspor aplikasi.");
    }

    const result = await addMissingExpensesToDatabase(importedData.expenses);
    showNotice(
      `${result.addedCount} catatan diimpor ke akun; ${result.skippedCount} duplikat dilewati.`,
      false,
    );
  } catch (error) {
    showNotice(`Gagal mengimpor data ke Supabase: ${errorMessage(error)}`, true);
    console.error("Gagal mengimpor data Supabase:", error);
  } finally {
    importFileInput.value = "";
    importButton.disabled = false;
  }
});

expenseList.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-id][data-action]");
  if (!button || !currentUser) {
    return;
  }

  const expense = expenses.find((item) => item.id === button.dataset.id);
  if (!expense) {
    return;
  }

  if (button.dataset.action === "edit") {
    editingExpenseId = expense.id;
    nameInput.value = expense.name;
    amountInput.value = String(expense.amount);
    dateInput.value = expense.date;
    categoryInput.value = expense.category || "Lainnya";
    jenisInput.value = expense.jenis || DEFAULT_EXPENSE_TYPE;
    submitExpenseIcon.textContent = "✓";
    submitExpenseLabel.textContent = "Simpan Perubahan";
    cancelEditButton.hidden = false;
    nameInput.focus();
    return;
  }

  if (button.dataset.action !== "delete"
    || !window.confirm(`Yakin ingin menghapus "${expense.name}"?`)) {
    return;
  }

  button.disabled = true;
  try {
    const { data, error } = await supabaseClient
      .from("expenses")
      .delete()
      .eq("id", expense.databaseId)
      .eq("user_id", currentUser.id)
      .select("id")
      .maybeSingle();
    if (error) {
      throw error;
    }
    if (!data) {
      throw new Error("Catatan tidak ditemukan atau tidak dapat dihapus.");
    }

    expenses = expenses.filter((item) => item.id !== expense.id);
    if (editingExpenseId === expense.id) {
      resetExpenseForm();
    }
    renderExpenses();
    showNotice("Catatan berhasil dihapus.", false);
  } catch (error) {
    showNotice(`Gagal menghapus catatan dari Supabase: ${errorMessage(error)}`, true);
    console.error("Gagal menghapus catatan Supabase:", error);
  } finally {
    button.disabled = false;
  }
});

initializeSupabase();
