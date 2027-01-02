"use strict";

const LEGACY_STORAGE_KEY = "catatan-pengeluaran-v1";
const expenseForm = document.querySelector("#expense-form");
const nameInput = document.querySelector("#name");
const amountInput = document.querySelector("#amount");
const amountCalculator = document.querySelector("#amount-calculator");
const calculatorEntryForm = document.querySelector("#calculator-entry-form");
const calculatorPriceInput = document.querySelector("#calculator-price-input");
const calculatorNotice = document.querySelector("#calculator-notice");
const calculatorPriceList = document.querySelector("#calculator-price-list");
const calculatorTotalElement = document.querySelector("#calculator-total");
const calculatorUseTotalButton = document.querySelector("#calculator-use-total");
const calculatorCancelButton = document.querySelector("#calculator-cancel");
const dateInput = document.querySelector("#date");
const categoryInput = document.querySelector("#category");
const subcategoryInput = document.querySelector("#subcategory");
const jenisInput = document.querySelector("#jenis");
const incomeForm = document.querySelector("#income-form");
const incomeNameInput = document.querySelector("#income-name");
const incomeAmountInput = document.querySelector("#income-amount");
const incomeAmountLabel = document.querySelector("#income-amount-label");
const incomeDeductionInput = document.querySelector("#income-deduction");
const incomeDeductionField = document.querySelector("#income-deduction-field");
const incomeDateInput = document.querySelector("#income-date");
const incomeCategoryInput = document.querySelector("#income-category");
const incomeSubcategoryInput = document.querySelector("#income-subcategory");
const submitIncomeButton = document.querySelector("#submit-income-button");
const submitIncomeIcon = document.querySelector("#submit-income-icon");
const submitIncomeLabel = document.querySelector("#submit-income-label");
const cancelIncomeEditButton = document.querySelector("#cancel-income-edit-button");
const incomeList = document.querySelector("#income-list");
const incomeCountElement = document.querySelector("#income-count");
const incomeEmptyState = document.querySelector("#income-empty-state");
const incomeNotice = document.querySelector("#income-notice");
const incomeSummaryMonthInput = document.querySelector("#income-summary-month");
const expenseSummaryMonthInput = document.querySelector("#expense-summary-month");
const reportNotice = document.querySelector("#report-notice");
const expensesView = document.querySelector("#expenses-view");
const incomesView = document.querySelector("#incomes-view");
const reportsView = document.querySelector("#reports-view");
const expensesMenuButton = document.querySelector("#expenses-menu-button");
const incomesMenuButton = document.querySelector("#incomes-menu-button");
const reportsMenuButton = document.querySelector("#reports-menu-button");
const standardReportTab = document.querySelector("#standard-report-tab");
const miniPdbTab = document.querySelector("#mini-pdb-tab");
const standardReportContent = document.querySelector("#standard-report-content");
const miniPdbContent = document.querySelector("#mini-pdb-content");
const summaryCard = document.querySelector(".summary-card");
const summaryTitleElement = document.querySelector("#summary-title");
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
const reportIncomeTotal = document.querySelector("#report-income-total");
const reportDeductionTotal = document.querySelector("#report-deduction-total");
const reportExpenseTotal = document.querySelector("#report-expense-total");
const reportBalanceTotal = document.querySelector("#report-balance-total");
const miniPdbPkrtList = document.querySelector("#mini-pdb-pkrt-list");
const miniPdbOtherExpenses = document.querySelector("#mini-pdb-other-expenses");
const miniPdbUnmapped = document.querySelector("#mini-pdb-unmapped");
const miniPdbNonconsumption = document.querySelector("#mini-pdb-nonconsumption");
const miniPdbCompensation = document.querySelector("#mini-pdb-compensation");
const miniPdbSavings = document.querySelector("#mini-pdb-savings");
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
const incomeCategories = ["Gaji", "Pemberian", "Lainnya"];
const pdbGroups = window.CATATAN_PENGELUARAN_MAPPING.pdbGroups;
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
const monthFormatter = new Intl.DateTimeFormat("id-ID", {
  month: "long",
  year: "numeric",
});

function formatRupiah(amount) {
  return amount === 0 || amount === 0n ? "Rp0" : rupiahFormatter.format(amount);
}

let supabaseClient = null;
let currentUser = null;
let expenses = [];
let incomes = [];
let calculatorPrices = [];
let calculatorDraftHasNegative = false;
let editingExpenseId = null;
let editingIncomeId = null;
let activeView = "expenses";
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
    && (value.jenis === undefined || expenseTypes.includes(value.jenis))
    && (value.subcategory === undefined || value.subcategory === null
      || typeof value.subcategory === "string");
}

function isIncome(value) {
  const parsedDate = typeof value?.date === "string"
    ? new Date(`${value.date}T00:00:00.000Z`)
    : null;
  const deduction = value?.deduction ?? 0;
  return value !== null
    && typeof value === "object"
    && typeof value.id === "string"
    && value.id.length > 0
    && typeof value.name === "string"
    && value.name.trim().length > 0
    && Number.isSafeInteger(value.amount)
    && value.amount > 0
    && Number.isSafeInteger(deduction)
    && deduction >= 0
    && deduction <= value.amount
    && (value.category === "Gaji" || deduction === 0)
    && typeof value.date === "string"
    && /^\d{4}-\d{2}-\d{2}$/.test(value.date)
    && parsedDate instanceof Date
    && !Number.isNaN(parsedDate.getTime())
    && parsedDate.toISOString().slice(0, 10) === value.date
    && incomeCategories.includes(value.category)
    && typeof value.subcategory === "string"
    && window.CATATAN_PENGELUARAN_MAPPING.incomeSubcategories[value.category]
      .includes(value.subcategory);
}

function getLegacySubcategory(category) {
  return window.CATATAN_PENGELUARAN_MAPPING.legacySubcategories[category]
    || "Belum dipetakan";
}

function withResolvedSubcategory(expense) {
  return {
    ...expense,
    subcategory: typeof expense.subcategory === "string" && expense.subcategory.trim()
      ? expense.subcategory
      : getLegacySubcategory(expense.category || "Lainnya"),
  };
}

function updateSubcategoryOptions(category, selectedSubcategory = "") {
  const subcategories = window.CATATAN_PENGELUARAN_MAPPING.categorySubcategories[category] || {};
  const options = Object.keys(subcategories);
  subcategoryInput.replaceChildren();

  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.disabled = true;
  placeholder.textContent = "Pilih subkategori";
  subcategoryInput.append(placeholder);

  for (const subcategory of options) {
    const option = document.createElement("option");
    option.value = subcategory;
    option.textContent = subcategory;
    subcategoryInput.append(option);
  }

  if (selectedSubcategory && !options.includes(selectedSubcategory)) {
    const legacyOption = document.createElement("option");
    legacyOption.value = selectedSubcategory;
    legacyOption.textContent = selectedSubcategory;
    subcategoryInput.append(legacyOption);
  }

  subcategoryInput.disabled = options.length === 0;
  subcategoryInput.value = selectedSubcategory;
}

function updateIncomeSubcategoryOptions(category, selectedSubcategory = "") {
  const options = window.CATATAN_PENGELUARAN_MAPPING.incomeSubcategories[category] || [];
  incomeSubcategoryInput.replaceChildren();

  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.disabled = true;
  placeholder.textContent = "Pilih subkategori";
  incomeSubcategoryInput.append(placeholder);

  for (const subcategory of options) {
    const option = document.createElement("option");
    option.value = subcategory;
    option.textContent = subcategory;
    incomeSubcategoryInput.append(option);
  }

  incomeSubcategoryInput.disabled = options.length === 0;
  incomeSubcategoryInput.value = selectedSubcategory;
}

function mapDatabaseIncome(row) {
  const income = {
    id: row.local_id,
    databaseId: row.id,
    name: row.name,
    amount: Number(row.amount),
    deduction: Number(row.deduction),
    date: row.date,
    category: row.category,
    subcategory: row.subcategory,
  };
  if (!income.databaseId || !isIncome(income)) {
    throw new Error("Supabase mengembalikan pemasukan dengan format yang tidak sesuai.");
  }
  return income;
}

function toDatabaseIncome(income, userId) {
  return {
    user_id: userId,
    local_id: income.id,
    name: income.name.trim(),
    amount: income.amount,
    deduction: income.deduction ?? 0,
    date: income.date,
    category: income.category,
    subcategory: income.subcategory,
  };
}

function toBackupIncome(income) {
  return {
    id: income.id,
    name: income.name,
    amount: income.amount,
    deduction: income.deduction ?? 0,
    date: income.date,
    category: income.category,
    subcategory: income.subcategory,
  };
}

function showNotice(message, isError) {
  const target = activeView === "incomes"
    ? incomeNotice
    : activeView === "reports" ? reportNotice : notice;
  target.textContent = message;
  target.classList.toggle("notice-success", !isError);
}

function showIncomeNotice(message, isError) {
  incomeNotice.textContent = message;
  incomeNotice.classList.toggle("notice-success", !isError);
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
    subcategory: row.subcategory,
  };
  const resolvedExpense = withResolvedSubcategory(expense);
  if (!expense.databaseId || !isExpense(resolvedExpense)) {
    throw new Error("Supabase mengembalikan catatan dengan format yang tidak sesuai.");
  }
  return resolvedExpense;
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
    subcategory: expense.subcategory,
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
    subcategory: withResolvedSubcategory(expense).subcategory,
  };
}

function isImportDocument(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  const allowedDocumentKeys = ["format", "version", "expenses", "incomes"];
  const allowedExpenseKeys = ["id", "name", "amount", "date", "category", "jenis", "subcategory"];
  const allowedIncomeKeys = ["id", "name", "amount", "deduction", "date", "category", "subcategory"];
  return value.format === EXPORT_FORMAT
    && value.version === EXPORT_VERSION
    && Array.isArray(value.expenses)
    && Object.keys(value).every((key) => allowedDocumentKeys.includes(key))
    && value.expenses.every((expense) => isExpense(expense)
      && Object.keys(expense).every((key) => allowedExpenseKeys.includes(key)))
    && (value.incomes === undefined || (Array.isArray(value.incomes)
      && value.incomes.every((income) => isIncome(income)
        && Object.keys(income).every((key) => allowedIncomeKeys.includes(key)))));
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
    return { expenses: parsed.map(withResolvedSubcategory), error: null };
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
    .select("id,user_id,local_id,name,amount,date,category,jenis,subcategory")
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

async function fetchIncomes(userId) {
  const { data, error } = await supabaseClient
    .from("incomes")
    .select("id,user_id,local_id,name,amount,deduction,date,category,subcategory")
    .eq("user_id", userId)
    .order("date", { ascending: false });

  if (error) {
    throw error;
  }

  return (data || []).map(mapDatabaseIncome);
}

function resetExpenseForm() {
  editingExpenseId = null;
  expenseForm.reset();
  dateInput.value = getToday();
  updateSubcategoryOptions(categoryInput.value);
  jenisInput.value = DEFAULT_EXPENSE_TYPE;
  submitExpenseIcon.textContent = "＋";
  submitExpenseLabel.textContent = "Simpan catatan";
  cancelEditButton.hidden = true;
}

function formatCalculatorDraftInput() {
  const raw = calculatorPriceInput.value;
  const start = calculatorPriceInput.selectionStart ?? raw.length;
  const end = calculatorPriceInput.selectionEnd ?? start;
  const digitsBeforeStart = raw.slice(0, start).replace(/\D/g, "").length;
  const digitsBeforeEnd = raw.slice(0, end).replace(/\D/g, "").length;
  calculatorDraftHasNegative = raw.includes("-");
  const digits = raw.replace(/\D/g, "");
  const formatted = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  calculatorPriceInput.value = formatted;

  const positionAfterDigits = (digitCount) => {
    let digitsSeen = 0;
    for (let position = 0; position < formatted.length; position += 1) {
      if (/\d/.test(formatted[position]) && ++digitsSeen === digitCount) {
        return position + 1;
      }
    }
    return digitCount === 0 ? 0 : formatted.length;
  };
  calculatorPriceInput.setSelectionRange(
    positionAfterDigits(digitsBeforeStart),
    positionAfterDigits(digitsBeforeEnd),
  );
}

function parseCalculatorPrice(value) {
  const digits = value.replace(/\./g, "");
  if (!/^\d+$/.test(digits)) {
    return null;
  }
  const price = Number(digits);
  return Number.isSafeInteger(price) && price > 0 ? price : null;
}

function renderCalculatorPrices() {
  calculatorPriceList.replaceChildren();
  if (calculatorPrices.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.className = "calculator-empty";
    emptyItem.textContent = "Belum ada harga ditambahkan.";
    calculatorPriceList.append(emptyItem);
  } else {
    calculatorPrices.forEach((price, index) => {
      const item = document.createElement("li");
      const value = document.createElement("span");
      value.textContent = formatRupiah(price);

      const removeButton = document.createElement("button");
      removeButton.className = "delete-button";
      removeButton.type = "button";
      removeButton.dataset.index = String(index);
      removeButton.setAttribute("aria-label", `Hapus harga ${formatRupiah(price)}`);
      removeButton.textContent = "×";

      item.append(value, removeButton);
      calculatorPriceList.append(item);
    });
  }

  const total = calculatorPrices.reduce((sum, price) => sum + price, 0);
  calculatorTotalElement.textContent = formatRupiah(total);
}

function addCalculatorPrice() {
  if (calculatorDraftHasNegative) {
    calculatorNotice.textContent = "Harga tidak boleh negatif.";
    return false;
  }
  const price = parseCalculatorPrice(calculatorPriceInput.value);
  if (price === null) {
    calculatorNotice.textContent = "Masukkan harga bilangan bulat yang lebih besar dari 0.";
    return false;
  }

  const currentTotal = calculatorPrices.reduce((sum, item) => sum + item, 0);
  if (!Number.isSafeInteger(currentTotal + price)) {
    calculatorNotice.textContent = "Total harga melebihi batas angka yang dapat diproses dengan aman.";
    return false;
  }

  calculatorPrices.push(price);
  calculatorPriceInput.value = "";
  calculatorDraftHasNegative = false;
  calculatorNotice.textContent = "";
  renderCalculatorPrices();
  calculatorPriceInput.focus();
  return true;
}

function openAmountCalculator() {
  if (amountCalculator.open) {
    return;
  }

  calculatorPrices = [];
  calculatorPriceInput.value = "";
  calculatorDraftHasNegative = false;
  calculatorNotice.textContent = "";
  if (editingExpenseId) {
    const currentAmount = parseCalculatorPrice(amountInput.value);
    if (currentAmount !== null) {
      calculatorPrices.push(currentAmount);
    }
  }
  renderCalculatorPrices();
  amountCalculator.showModal();
  calculatorPriceInput.focus();
}

function closeAmountCalculator() {
  amountCalculator.close();
}

function resetIncomeForm() {
  editingIncomeId = null;
  incomeForm.reset();
  incomeDateInput.value = getToday();
  incomeDeductionField.hidden = true;
  incomeAmountLabel.textContent = "Jumlah (Rupiah)";
  updateIncomeSubcategoryOptions(incomeCategoryInput.value);
  submitIncomeIcon.textContent = "＋";
  submitIncomeLabel.textContent = "Simpan pemasukan";
  cancelIncomeEditButton.hidden = true;
}

function getSelectedMonth() {
  return summaryMonthInput.value || getToday().slice(0, 7);
}

function setSelectedMonth(month) {
  summaryMonthInput.value = month;
  expenseSummaryMonthInput.value = month;
  incomeSummaryMonthInput.value = month;
  renderExpenses();
  renderIncomes();
}

function setActiveView(view) {
  activeView = view;
  expensesView.hidden = view !== "expenses";
  incomesView.hidden = view !== "incomes";
  reportsView.hidden = view !== "reports";
  summaryCard.hidden = view !== "expenses";
  expensesMenuButton.classList.toggle("active", view === "expenses");
  incomesMenuButton.classList.toggle("active", view === "incomes");
  reportsMenuButton.classList.toggle("active", view === "reports");
  expensesMenuButton.setAttribute("aria-pressed", String(view === "expenses"));
  incomesMenuButton.setAttribute("aria-pressed", String(view === "incomes"));
  reportsMenuButton.setAttribute("aria-pressed", String(view === "reports"));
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
    amount.textContent = formatRupiah(expense.amount);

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

  const total = visibleExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const monthLabel = monthFormatter.format(new Date(`${getSelectedMonth()}-01T00:00:00`));
  summaryTitleElement.textContent = `Total pengeluaran ${monthLabel}`;
  totalElement.textContent = formatRupiah(total);
  countElement.textContent = `${visibleExpenses.length} catatan`;
  emptyState.hidden = visibleExpenses.length > 0;
  expenseList.hidden = visibleExpenses.length === 0;
  renderReportSummary();
}

function renderIncomes() {
  incomeList.replaceChildren();
  const selectedMonth = getSelectedMonth();
  const visibleIncomes = incomes
    .filter((income) => income.date.slice(0, 7) === selectedMonth)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));

  for (const income of visibleIncomes) {
    const item = document.createElement("li");
    item.className = "expense-item";

    const icon = document.createElement("span");
    icon.className = "expense-icon income-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "↙";

    const details = document.createElement("div");
    details.className = "expense-details";

    const name = document.createElement("p");
    name.className = "expense-name";
    name.textContent = income.name;

    const date = document.createElement("p");
    date.className = "expense-date";
    const dateAndCategory = `${dateFormatter.format(new Date(`${income.date}T00:00:00`))} · ${income.category} · ${income.subcategory}`;
    const deduction = income.category === "Gaji" && income.deduction > 0
      ? ` · Potongan ${formatRupiah(income.deduction)}`
      : "";
    date.textContent = `${dateAndCategory}${deduction}`;

    const amount = document.createElement("p");
    amount.className = "expense-amount";
    amount.textContent = income.category === "Gaji"
      ? `Bruto ${formatRupiah(income.amount)}`
      : formatRupiah(income.amount);
    amount.title = "Jumlah bruto";

    const actions = document.createElement("div");
    actions.className = "expense-actions";

    const editButton = document.createElement("button");
    editButton.className = "edit-button";
    editButton.type = "button";
    editButton.dataset.id = income.id;
    editButton.dataset.action = "edit";
    editButton.setAttribute("aria-label", `Edit ${income.name}`);
    editButton.title = `Edit ${income.name}`;
    editButton.textContent = "✎";

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.dataset.id = income.id;
    deleteButton.dataset.action = "delete";
    deleteButton.setAttribute("aria-label", `Hapus ${income.name}`);
    deleteButton.title = `Hapus ${income.name}`;
    deleteButton.textContent = "×";

    details.append(name, date);
    actions.append(editButton, deleteButton);
    item.append(icon, details, amount, actions);
    incomeList.append(item);
  }

  incomeCountElement.textContent = `${visibleIncomes.length} catatan`;
  incomeEmptyState.hidden = visibleIncomes.length > 0;
  incomeList.hidden = visibleIncomes.length === 0;
  renderReportSummary();
}

function renderReportSummary() {
  const month = getSelectedMonth();
  const monthlyIncomes = incomes.filter((income) => income.date.slice(0, 7) === month);
  const monthlyExpenses = expenses.filter((expense) => expense.date.slice(0, 7) === month);
  const grossIncome = monthlyIncomes.reduce((total, income) => total + BigInt(income.amount), 0n);
  const totalDeductions = monthlyIncomes.reduce((total, income) => total + BigInt(income.deduction), 0n);
  const totalExpenses = monthlyExpenses.reduce((total, expense) => total + BigInt(expense.amount), 0n);

  reportIncomeTotal.textContent = formatRupiah(grossIncome);
  reportDeductionTotal.textContent = formatRupiah(totalDeductions);
  reportExpenseTotal.textContent = formatRupiah(totalExpenses);
  reportBalanceTotal.textContent = formatRupiah(grossIncome - totalDeductions - totalExpenses);
  renderMiniPdbSummary(monthlyIncomes, monthlyExpenses);
}

function appendMiniPdbRow(list, label, amount, className = "") {
  const item = document.createElement("li");
  if (className) {
    item.className = className;
  }
  const name = document.createElement("span");
  name.textContent = label;
  const value = document.createElement("strong");
  value.textContent = formatRupiah(amount);
  item.append(name, value);
  list.append(item);
}

function renderMiniPdbSummary(monthlyIncomes, monthlyExpenses) {
  const groupTotals = new Map(pdbGroups.map((group) => [group, 0n]));
  let unmappedTotal = 0n;
  let nonconsumptionTotal = 0n;

  for (const expense of monthlyExpenses) {
    const subcategory = expense.subcategory || "";
    const mappedGroup = window.CATATAN_PENGELUARAN_MAPPING
      .categorySubcategories[expense.category]?.[subcategory];
    const group = pdbGroups.includes(subcategory) ? subcategory : mappedGroup;
    const amount = BigInt(expense.amount);

    if (pdbGroups.includes(group)) {
      groupTotals.set(group, groupTotals.get(group) + amount);
    } else if (group === "Bukan konsumsi" || subcategory === "Bukan konsumsi") {
      nonconsumptionTotal += amount;
    } else {
      unmappedTotal += amount;
    }
  }

  const pkrtTotal = [...groupTotals.values()].reduce((total, amount) => total + amount, 0n);
  miniPdbPkrtList.replaceChildren();
  for (const group of pdbGroups) {
    appendMiniPdbRow(miniPdbPkrtList, group, groupTotals.get(group));
  }
  appendMiniPdbRow(miniPdbPkrtList, "Total PKRT", pkrtTotal, "mini-pdb-total");
  miniPdbUnmapped.textContent = formatRupiah(unmappedTotal);
  miniPdbNonconsumption.textContent = formatRupiah(nonconsumptionTotal);

  miniPdbOtherExpenses.replaceChildren();
  for (const component of ["PKLNPRT", "PKP", "PMTB", "Perubahan inventori", "Ekspor", "Impor"]) {
    appendMiniPdbRow(miniPdbOtherExpenses, component, 0n);
  }

  const salaryIncome = monthlyIncomes
    .filter((income) => income.category === "Gaji");
  const grossSalary = salaryIncome.reduce((total, income) => total + BigInt(income.amount), 0n);
  const salaryDeductions = salaryIncome.reduce((total, income) => total + BigInt(income.deduction), 0n);
  const gifts = monthlyIncomes
    .filter((income) => income.category === "Pemberian")
    .reduce((total, income) => total + BigInt(income.amount), 0n);
  const dividends = monthlyIncomes
    .filter((income) => income.category === "Lainnya" && income.subcategory === "Bunga/dividen")
    .reduce((total, income) => total + BigInt(income.amount), 0n);
  const familyTransfers = monthlyExpenses
    .filter((expense) => expense.subcategory === "Kiriman ke keluarga")
    .reduce((total, expense) => total + BigInt(expense.amount), 0n);

  miniPdbCompensation.textContent = formatRupiah(grossSalary);
  miniPdbSavings.textContent = formatRupiah(
    grossSalary - salaryDeductions + gifts + dividends - familyTransfers - pkrtTotal,
  );
}

function setReportTab(tab) {
  const isMiniPdb = tab === "mini-pdb";
  standardReportContent.hidden = isMiniPdb;
  miniPdbContent.hidden = !isMiniPdb;
  standardReportTab.classList.toggle("active", !isMiniPdb);
  miniPdbTab.classList.toggle("active", isMiniPdb);
  standardReportTab.setAttribute("aria-selected", String(!isMiniPdb));
  miniPdbTab.setAttribute("aria-selected", String(isMiniPdb));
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
  monthTotalElement.textContent = formatRupiah(monthTotal);
  routineTotalElement.textContent = formatRupiah(typeTotals.get("Rutin"));
  nonRoutineTotalElement.textContent = formatRupiah(typeTotals.get(DEFAULT_EXPENSE_TYPE));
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
    amount.textContent = formatRupiah(totals.get(category));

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
  incomes = [];
  resetExpenseForm();
  resetIncomeForm();
  showLoading("Memuat catatan dari akun...");

  try {
    const [loadedExpenses, loadedIncomes] = await Promise.all([
      fetchExpenses(user.id),
      fetchIncomes(user.id),
    ]);
    if (requestId !== sessionLoadSequence || currentUser?.id !== user.id) {
      return;
    }

    expenses = loadedExpenses;
    incomes = loadedIncomes;
    isLoadingUserExpenses = false;
    isAppReady = true;
    renderExpenses();
    renderIncomes();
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
    incomes = [];
    isLoadingUserExpenses = false;
    isAppReady = false;
    editingExpenseId = null;
    resetExpenseForm();
    resetIncomeForm();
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
    subcategory: expense.subcategory,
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
    .select("id,local_id,name,amount,date,category,jenis,subcategory")
    .single();

  if (error) {
    throw error;
  }
  return mapDatabaseExpense(data);
}

async function saveIncomeToDatabase(income, existingIncome) {
  const fields = {
    name: income.name,
    amount: income.amount,
    deduction: income.deduction,
    date: income.date,
    category: income.category,
    subcategory: income.subcategory,
  };
  const query = existingIncome
    ? supabaseClient
      .from("incomes")
      .update(fields)
      .eq("id", existingIncome.databaseId)
      .eq("user_id", currentUser.id)
    : supabaseClient
      .from("incomes")
      .insert(toDatabaseIncome(income, currentUser.id));
  const { data, error } = await query
    .select("id,local_id,name,amount,deduction,date,category,subcategory")
    .single();

  if (error) {
    throw error;
  }
  return mapDatabaseIncome(data);
}

async function addMissingExpensesToDatabase(records) {
  if (!currentUser) {
    throw new Error("Masuk sebelum mengimpor catatan.");
  }

  const resolvedRecords = records.map(withResolvedSubcategory);
  const knownIds = new Set(expenses.map((expense) => expense.id));
  const newRecords = [];
  for (const record of resolvedRecords) {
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

async function addMissingIncomesToDatabase(records) {
  if (!currentUser) {
    throw new Error("Masuk sebelum mengimpor pemasukan.");
  }

  const normalizedRecords = records.map((record) => ({
    ...record,
    deduction: record.deduction ?? 0,
  }));
  const knownIds = new Set(incomes.map((income) => income.id));
  const newRecords = [];
  for (const record of normalizedRecords) {
    if (knownIds.has(record.id)) {
      continue;
    }
    knownIds.add(record.id);
    newRecords.push(record);
  }
  if (newRecords.length === 0) {
    return { addedCount: 0, skippedCount: records.length };
  }

  const { error } = await supabaseClient
    .from("incomes")
    .upsert(newRecords.map((record) => toDatabaseIncome(record, currentUser.id)), {
      onConflict: "user_id,local_id",
      ignoreDuplicates: true,
    });
  if (error) {
    throw error;
  }

  const uploadedIds = new Set(newRecords.map((income) => income.id));
  incomes = await fetchIncomes(currentUser.id);
  renderIncomes();
  const addedCount = incomes.filter((income) => uploadedIds.has(income.id)).length;
  return { addedCount, skippedCount: records.length - addedCount };
}

summaryMonthInput.value = getToday().slice(0, 7);
expenseSummaryMonthInput.value = summaryMonthInput.value;
incomeSummaryMonthInput.value = summaryMonthInput.value;
dateInput.value = getToday();
incomeDateInput.value = getToday();
updateSubcategoryOptions(categoryInput.value);
updateIncomeSubcategoryOptions(incomeCategoryInput.value);
amountInput.addEventListener("click", openAmountCalculator);
amountInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    openAmountCalculator();
  }
});
calculatorPriceInput.addEventListener("input", formatCalculatorDraftInput);
calculatorEntryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addCalculatorPrice();
});
calculatorPriceList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-index]");
  if (!button) {
    return;
  }
  calculatorPrices.splice(Number(button.dataset.index), 1);
  calculatorNotice.textContent = "";
  renderCalculatorPrices();
  calculatorPriceInput.focus();
});
calculatorUseTotalButton.addEventListener("click", () => {
  if (calculatorPriceInput.value && !addCalculatorPrice()) {
    return;
  }
  if (calculatorPrices.length === 0) {
    calculatorNotice.textContent = "Tambahkan setidaknya satu harga sebelum memakai total.";
    return;
  }

  amountInput.value = String(calculatorPrices.reduce((sum, price) => sum + price, 0));
  closeAmountCalculator();
});
calculatorCancelButton.addEventListener("click", closeAmountCalculator);
amountCalculator.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    closeAmountCalculator();
  }
});
amountCalculator.addEventListener("cancel", (event) => {
  event.preventDefault();
  closeAmountCalculator();
});
amountCalculator.addEventListener("close", () => {
  calculatorPrices = [];
  calculatorPriceInput.value = "";
  calculatorDraftHasNegative = false;
  calculatorNotice.textContent = "";
  renderCalculatorPrices();
});
categoryInput.addEventListener("change", () => updateSubcategoryOptions(categoryInput.value));
incomeCategoryInput.addEventListener("change", () => {
  updateIncomeSubcategoryOptions(incomeCategoryInput.value);
  const isSalary = incomeCategoryInput.value === "Gaji";
  incomeDeductionField.hidden = !isSalary;
  incomeAmountLabel.textContent = isSalary ? "Jumlah bruto (Rupiah)" : "Jumlah (Rupiah)";
  if (!isSalary) {
    incomeDeductionInput.value = "";
  }
});
summaryMonthInput.addEventListener("change", () => {
  setSelectedMonth(summaryMonthInput.value || getToday().slice(0, 7));
});
expenseSummaryMonthInput.addEventListener("change", () => {
  setSelectedMonth(expenseSummaryMonthInput.value || getToday().slice(0, 7));
});
incomeSummaryMonthInput.addEventListener("change", () => {
  setSelectedMonth(incomeSummaryMonthInput.value || getToday().slice(0, 7));
});
expensesMenuButton.addEventListener("click", () => setActiveView("expenses"));
incomesMenuButton.addEventListener("click", () => setActiveView("incomes"));
reportsMenuButton.addEventListener("click", () => setActiveView("reports"));
standardReportTab.addEventListener("click", () => setReportTab("standard"));
miniPdbTab.addEventListener("click", () => setReportTab("mini-pdb"));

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
  const subcategory = subcategoryInput.value;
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
    || !expenseTypes.includes(jenis) || !subcategory) {
    showNotice("Isi nama, jumlah Rupiah berupa bilangan bulat positif, tanggal, kategori, dan subkategori dengan benar.", true);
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
      subcategory,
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

incomeForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!currentUser) {
    showIncomeNotice("Masuk kembali sebelum menyimpan pemasukan.", true);
    return;
  }

  const name = incomeNameInput.value.trim();
  const amount = Number(incomeAmountInput.value);
  const deduction = incomeCategoryInput.value === "Gaji" && incomeDeductionInput.value
    ? Number(incomeDeductionInput.value)
    : 0;
  const date = incomeDateInput.value;
  const category = incomeCategoryInput.value;
  const subcategory = incomeSubcategoryInput.value;
  const existingIncome = editingIncomeId
    ? incomes.find((income) => income.id === editingIncomeId)
    : null;
  if (editingIncomeId && !existingIncome) {
    resetIncomeForm();
    showIncomeNotice("Pemasukan tidak ditemukan. Silakan pilih kembali.", true);
    return;
  }

  const income = {
    id: existingIncome ? existingIncome.id : createLocalId(),
    name,
    amount,
    deduction,
    date,
    category,
    subcategory,
  };
  if (!name || !Number.isSafeInteger(amount) || amount <= 0
    || !Number.isSafeInteger(deduction) || deduction < 0 || deduction > amount
    || !date || !isIncome(income)) {
    showIncomeNotice("Isi keterangan, jumlah bruto, tanggal, kategori, dan subkategori dengan benar. Potongan tidak boleh melebihi jumlah bruto.", true);
    return;
  }

  submitIncomeButton.disabled = true;
  try {
    const savedIncome = await saveIncomeToDatabase(income, existingIncome);
    incomes = existingIncome
      ? incomes.map((item) => item.id === existingIncome.id ? savedIncome : item)
      : [...incomes, savedIncome];
    resetIncomeForm();
    renderIncomes();
    showIncomeNotice(existingIncome ? "Perubahan pemasukan berhasil disimpan." : "Pemasukan berhasil disimpan.", false);
    incomeNameInput.focus();
  } catch (error) {
    showIncomeNotice(`Gagal menyimpan pemasukan ke Supabase: ${errorMessage(error)}`, true);
    console.error("Gagal menyimpan pemasukan Supabase:", error);
  } finally {
    submitIncomeButton.disabled = false;
  }
});

cancelEditButton.addEventListener("click", () => {
  resetExpenseForm();
  showNotice("", false);
});

cancelIncomeEditButton.addEventListener("click", () => {
  resetIncomeForm();
  showIncomeNotice("", false);
});

exportButton.addEventListener("click", async () => {
  if (!currentUser) {
    showNotice("Masuk kembali sebelum mengekspor data.", true);
    return;
  }
  exportButton.disabled = true;
  try {
    const [loadedExpenses, loadedIncomes] = await Promise.all([
      fetchExpenses(currentUser.id),
      fetchIncomes(currentUser.id),
    ]);
    expenses = loadedExpenses;
    incomes = loadedIncomes;
    renderExpenses();
    renderIncomes();
    renderLocalMigrationPanel();
    const exportData = {
      format: EXPORT_FORMAT,
      version: EXPORT_VERSION,
      expenses: expenses.map(toBackupExpense),
      incomes: incomes.map(toBackupIncome),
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
    showNotice("Data pengeluaran dan pemasukan berhasil diekspor ke file JSON.", false);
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

    const expenseResult = await addMissingExpensesToDatabase(importedData.expenses);
    const incomeResult = await addMissingIncomesToDatabase(importedData.incomes || []);
    showNotice(
      `${expenseResult.addedCount} pengeluaran dan ${incomeResult.addedCount} pemasukan diimpor; ${expenseResult.skippedCount + incomeResult.skippedCount} duplikat dilewati.`,
      false,
    );
  } catch (error) {
    showNotice(`Impor gagal: ${errorMessage(error)} Jika sebagian data sudah tersimpan, impor ulang file untuk melewati data yang sudah ada.`, true);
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
    updateSubcategoryOptions(categoryInput.value, withResolvedSubcategory(expense).subcategory);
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

incomeList.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-id][data-action]");
  if (!button || !currentUser) {
    return;
  }

  const income = incomes.find((item) => item.id === button.dataset.id);
  if (!income) {
    return;
  }

  if (button.dataset.action === "edit") {
    editingIncomeId = income.id;
    incomeNameInput.value = income.name;
    incomeAmountInput.value = String(income.amount);
    incomeDeductionInput.value = income.deduction ? String(income.deduction) : "";
    incomeDateInput.value = income.date;
    incomeCategoryInput.value = income.category;
    incomeDeductionField.hidden = income.category !== "Gaji";
    incomeAmountLabel.textContent = income.category === "Gaji"
      ? "Jumlah bruto (Rupiah)"
      : "Jumlah (Rupiah)";
    updateIncomeSubcategoryOptions(income.category, income.subcategory);
    submitIncomeIcon.textContent = "✓";
    submitIncomeLabel.textContent = "Simpan Perubahan";
    cancelIncomeEditButton.hidden = false;
    incomeNameInput.focus();
    return;
  }

  if (button.dataset.action !== "delete"
    || !window.confirm(`Yakin ingin menghapus pemasukan "${income.name}"?`)) {
    return;
  }

  button.disabled = true;
  try {
    const { data, error } = await supabaseClient
      .from("incomes")
      .delete()
      .eq("id", income.databaseId)
      .eq("user_id", currentUser.id)
      .select("id")
      .maybeSingle();
    if (error) {
      throw error;
    }
    if (!data) {
      throw new Error("Pemasukan tidak ditemukan atau tidak dapat dihapus.");
    }

    incomes = incomes.filter((item) => item.id !== income.id);
    if (editingIncomeId === income.id) {
      resetIncomeForm();
    }
    renderIncomes();
    showIncomeNotice("Pemasukan berhasil dihapus.", false);
  } catch (error) {
    showIncomeNotice(`Gagal menghapus pemasukan dari Supabase: ${errorMessage(error)}`, true);
    console.error("Gagal menghapus pemasukan Supabase:", error);
  } finally {
    button.disabled = false;
  }
});

initializeSupabase();
