<template>
  <main class="min-h-screen bg-linear-to-b from-slate-50 via-slate-100 to-slate-200">
    <!-- Top app bar -->
    <header class="sticky top-0 z-10 border-b border-slate-200 bg-white/70 backdrop-blur">
      <div class="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <div class="flex items-center gap-3">
          <div class="grid h-9 w-9 place-items-center rounded-xl bg-slate-900 text-white shadow-sm">
            <i class="pi pi-wallet text-lg" />
          </div>
          <div>
            <h1 class="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
              Expense Tracker
            </h1>
          </div>
        </div>
      </div>
    </header>

    <!-- Page content -->
    <div class="mx-auto max-w-5xl px-4 py-6 md:py-10">
      <!-- Big container card -->
      <div
        class="space-y-6 rounded-3xl bg-white/80 p-4 shadow-lg ring-1 ring-slate-200/70 backdrop-blur md:p-6"
      >
        <!-- Month + summary -->
        <section class="grid grid-cols-1 gap-4 md:grid-cols-3">
          <MonthSelector v-model="selectedMonth" class="w-full md:col-span-1" />
          <SummaryCards :totals="totals" class="w-full md:col-span-2" />
        </section>

        <!-- Divider -->
        <div class="h-px bg-linear-to-r from-transparent via-slate-200 to-transparent" />

        <!-- Form + list -->
        <section class="grid grid-cols-1 items-start gap-4 lg:grid-cols-5">
          <ExpenseForm :categories="categories" class="w-full lg:col-span-2" @add="addExpense" />

          <ExpenseList
            :expenses="expensesOfSelectedMonth"
            :category-map="categoryMap"
            :categories="categories"
            class="w-full lg:col-span-3"
            @update="updateExpense"
            @remove="removeExpense"
          />
        </section>
      </div>

      <!-- Footer note -->
      <p class="mt-4 text-center text-xs text-slate-500">
        Data is stored locally and auto-clears after 10 minutes.
      </p>
    </div>
  </main>
</template>

<script setup>
import MonthSelector from "./components/MonthSelector.vue";
import SummaryCards from "./components/SummaryCards.vue";
import ExpenseForm from "./components/ExpenseForm.vue";
import ExpenseList from "./components/ExpenseList.vue";
import { useExpenses } from "./composables/useExpenses";

const {
  selectedMonth,
  expensesOfSelectedMonth,
  totals,
  categories,
  categoryMap,
  addExpense,
  updateExpense, // ✅ faltaba esto
  removeExpense,
} = useExpenses();
</script>
