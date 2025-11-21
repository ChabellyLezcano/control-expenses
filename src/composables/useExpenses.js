import { ref, computed, watch } from "vue";

const STORAGE_KEY = "expenses_v4";
const TTL_MS = 10 * 60 * 1000;

export function useExpenses() {
  const expenses = ref(loadFromStorage());
  const selectedMonth = ref(currentMonth());

  const categories = [
    { label: "Income", value: "income", color: "#22C55E", icon: "pi pi-dollar" },
    { label: "Home", value: "home", color: "#EEEB4DFF", icon: "pi pi-home" },
    { label: "Transport", value: "transport", color: "#3B82F6", icon: "pi pi-car" },
    { label: "Leisure", value: "leisure", color: "#8B5CF6", icon: "pi pi-ticket" },
    { label: "Food", value: "food", color: "#F59E0B", icon: "pi pi-shopping-bag" },
    { label: "Health", value: "health", color: "#EF4444", icon: "pi pi-heart" },
    { label: "Education", value: "education", color: "#06B6D4", icon: "pi pi-book" },
    { label: "Other", value: "other", color: "#64748B", icon: "pi pi-ellipsis-h" },
  ];

  const categoryMap = computed(() => Object.fromEntries(categories.map((c) => [c.value, c])));

  function addExpense(item) {
    expenses.value.unshift({
      id: crypto.randomUUID(),
      type: item.type ?? "expense", // income | expense
      ...item,
    });
  }

  function removeExpense(id) {
    expenses.value = expenses.value.filter((e) => e.id !== id);
  }

  function updateExpense(updatedItem) {
    const idx = expenses.value.findIndex((e) => e.id === updatedItem.id);
    if (idx === -1) return;

    expenses.value[idx] = {
      ...expenses.value[idx],
      ...updatedItem,
    };
  }

  const expensesOfSelectedMonth = computed(() =>
    expenses.value.filter((e) => e.date.startsWith(selectedMonth.value))
  );

  const totals = computed(() => {
    const list = expensesOfSelectedMonth.value;

    const income = sum(list.filter((e) => e.type === "income"));
    const expense = sum(list.filter((e) => e.type !== "income"));

    const fixedExpense = sum(list.filter((e) => e.type !== "income" && e.isFixed));
    const variableExpense = expense - fixedExpense;

    const net = income - expense;
    const total = net;

    return { income, expense, fixedExpense, variableExpense, net, total };
  });

  watch(expenses, (val) => saveToStorage(val), { deep: true });

  return {
    expenses,
    selectedMonth,
    expensesOfSelectedMonth,
    totals,
    categories,
    categoryMap,
    addExpense,
    removeExpense,
    updateExpense,
  };
}

// helpers
function sum(list) {
  return list.reduce((acc, e) => acc + Number(e.amount), 0);
}

function currentMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/**
 * Storage with TTL (10 minutes)
 */
function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);

    // Backward compatibility if old array stored
    if (Array.isArray(parsed)) return parsed;

    const { data, expiresAt } = parsed || {};
    if (!expiresAt || Date.now() > expiresAt) {
      localStorage.removeItem(STORAGE_KEY);
      return [];
    }

    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveToStorage(expenses) {
  const payload = {
    data: expenses,
    expiresAt: Date.now() + TTL_MS,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}
