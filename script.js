"use strict";

const STORAGE_KEY = "catatan-pengeluaran-v1";
const expenseForm = document.querySelector("#expense-form");
const nameInput = document.querySelector("#name");
const amountInput = document.querySelector("#amount");
const dateInput = document.querySelector("#date");
const categoryInput = document.querySelector("#category");
const expenseList = document.querySelector("#expense-list");
const totalElement = document.querySelector("#total");
const countElement = document.querySelector("#expense-count");
const emptyState = document.querySelector("#empty-state");
const notice = document.querySelector("#notice");
const monthLabel = document.querySelector("#month-label");
const categoryTotals = document.querySelector("#category-totals");
const exportButton = document.querySelector("#export-button");
const importButton = document.querySelector("#import-button");
const importFileInput = document.querySelector("#import-file");
const categories = ["Makan", "Transport", "Belanja", "Tagihan", "Lainnya"];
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
let persistenceAvailable = true;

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
    && (value.category === undefined || categories.includes(value.category));
}

function showNotice(message, isError) {
  notice.textContent = message;
  notice.classList.toggle("notice-success", !isError);
}

function isImportDocument(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  const allowedDocumentKeys = ["format", "version", "expenses"];
  const allowedExpenseKeys = ["id", "name", "amount", "date", "category"];
  return value.format === EXPORT_FORMAT
    && value.version === EXPORT_VERSION
    && Array.isArray(value.expenses)
    && Object.keys(value).every((key) => allowedDocumentKeys.includes(key))
    && value.expenses.every((expense) => isExpense(expense)
      && Object.keys(expense).every((key) => allowedExpenseKeys.includes(key)));
}

function loadExpenses() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) {
      return [];
    }

    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed) || !parsed.every(isExpense)
      || !Number.isSafeInteger(parsed.reduce((sum, expense) => sum + expense.amount, 0))) {
      throw new Error("Format data tidak sesuai.");
    }
    return parsed;
  } catch (error) {
    persistenceAvailable = false;
    showNotice("Data tersimpan tidak dapat dibaca. Catatan baru belum akan menggantikan data tersebut.", true);
    console.error("Gagal membaca catatan pengeluaran:", error);
    return [];
  }
}

let expenses = loadExpenses();

function saveExpenses(nextExpenses) {
  if (!persistenceAvailable) {
    showNotice("Penyimpanan tidak tersedia atau data lama bermasalah. Data lama tidak diubah.", true);
    return false;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextExpenses));
    expenses = nextExpenses;
    showNotice("", false);
    return true;
  } catch (error) {
    showNotice("Catatan gagal disimpan. Periksa ruang penyimpanan browser dan coba lagi.", true);
    console.error("Gagal menyimpan catatan pengeluaran:", error);
    return false;
  }
}

function renderExpenses() {
  expenseList.replaceChildren();
  renderCategoryTotals();
  const sortedExpenses = [...expenses].sort((a, b) => {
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
    date.textContent = `${dateFormatter.format(new Date(`${expense.date}T00:00:00`))} · ${expense.category || "Lainnya"}`;

    const amount = document.createElement("p");
    amount.className = "expense-amount";
    amount.textContent = rupiahFormatter.format(expense.amount);

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.dataset.id = expense.id;
    deleteButton.setAttribute("aria-label", `Hapus ${expense.name}`);
    deleteButton.title = `Hapus ${expense.name}`;
    deleteButton.textContent = "×";

    details.append(name, date);
    item.append(icon, details, amount, deleteButton);
    expenseList.append(item);
  }

  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  totalElement.textContent = rupiahFormatter.format(total);
  countElement.textContent = `${expenses.length} catatan`;
  emptyState.hidden = expenses.length > 0;
  expenseList.hidden = expenses.length === 0;
}

function renderCategoryTotals() {
  const currentMonth = getToday().slice(0, 7);
  const totals = new Map(categories.map((category) => [category, 0]));

  for (const expense of expenses) {
    if (expense.date.slice(0, 7) === currentMonth) {
      const category = expense.category || "Lainnya";
      totals.set(category, totals.get(category) + expense.amount);
    }
  }

  monthLabel.textContent = new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
  }).format(new Date());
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

dateInput.value = getToday();
renderExpenses();

expenseForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = nameInput.value.trim();
  const amount = Number(amountInput.value);
  const date = dateInput.value;
  const category = categoryInput.value;

  const currentTotal = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  if (!name || !Number.isSafeInteger(amount) || amount <= 0
    || !Number.isSafeInteger(currentTotal + amount) || !date || !categories.includes(category)) {
    showNotice("Isi nama, jumlah Rupiah berupa bilangan bulat positif, tanggal, dan kategori dengan benar.", true);
    return;
  }

  const newExpense = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    name,
    amount,
    date,
    category,
  };

  if (saveExpenses([...expenses, newExpense])) {
    expenseForm.reset();
    dateInput.value = getToday();
    renderExpenses();
    nameInput.focus();
  }
});

exportButton.addEventListener("click", () => {
  try {
    const exportData = {
      format: EXPORT_FORMAT,
      version: EXPORT_VERSION,
      expenses,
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
    showNotice("File JSON berhasil diekspor.", false);
  } catch (error) {
    showNotice("File JSON gagal dibuat. Coba lagi.", true);
    console.error("Gagal mengekspor catatan pengeluaran:", error);
  }
});

importButton.addEventListener("click", () => importFileInput.click());

importFileInput.addEventListener("change", async () => {
  const file = importFileInput.files[0];
  if (!file) {
    return;
  }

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

    const mergedExpenses = [...expenses];
    const knownIds = new Set(expenses.map((expense) => expense.id));
    let addedCount = 0;
    let duplicateCount = 0;

    for (const expense of importedData.expenses) {
      if (knownIds.has(expense.id)) {
        duplicateCount += 1;
      } else {
        knownIds.add(expense.id);
        mergedExpenses.push(expense);
        addedCount += 1;
      }
    }

    if (addedCount === 0) {
      showNotice(`Tidak ada catatan baru. ${duplicateCount} duplikat dilewati.`, false);
      return;
    }

    const mergedTotal = mergedExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    if (!Number.isSafeInteger(mergedTotal)) {
      showNotice("Impor dibatalkan karena total gabungan terlalu besar untuk disimpan dengan aman.", true);
      return;
    }

    if (saveExpenses(mergedExpenses)) {
      renderExpenses();
      showNotice(`${addedCount} catatan ditambahkan; ${duplicateCount} duplikat dilewati.`, false);
    }
  } catch (error) {
    showNotice(error.message || "Impor gagal. Periksa file lalu coba lagi.", true);
    console.error("Gagal mengimpor catatan pengeluaran:", error);
  } finally {
    importFileInput.value = "";
  }
});

expenseList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-id]");
  if (!button) {
    return;
  }

  const remainingExpenses = expenses.filter((expense) => expense.id !== button.dataset.id);
  if (remainingExpenses.length !== expenses.length && saveExpenses(remainingExpenses)) {
    renderExpenses();
  }
});
