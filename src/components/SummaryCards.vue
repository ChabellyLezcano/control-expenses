<template>
  <div class="grid w-full min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
    <div class="min-w-0 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <p class="text-sm text-slate-500">Income</p>
      <h3 class="mt-1 truncate text-2xl font-extrabold text-emerald-700">
        ${{ safe.income.toFixed(2) }}
      </h3>
    </div>

    <div class="min-w-0 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <p class="text-sm text-slate-500">Expenses</p>
      <h3 class="mt-1 truncate text-2xl font-extrabold text-rose-700">
        ${{ safe.expense.toFixed(2) }}
      </h3>
    </div>

    <div class="min-w-0 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <p class="text-sm text-slate-500">Fixed expenses</p>
      <h3 class="mt-1 truncate text-2xl font-extrabold text-slate-900">
        ${{ safe.fixedExpense.toFixed(2) }}
      </h3>
    </div>

    <div
      class="min-w-0 rounded-2xl bg-linear-to-br from-slate-900 to-slate-700 p-4 text-white shadow-sm"
    >
      <p class="text-sm text-white/70">Net</p>
      <h3 class="mt-1 truncate text-2xl font-extrabold">${{ safe.net.toFixed(2) }}</h3>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  totals: { type: Object, required: true },
});

const safe = computed(() => ({
  income: props.totals?.income ?? 0,
  expense: props.totals?.expense ?? 0,
  fixedExpense: props.totals?.fixedExpense ?? 0,
  variableExpense: props.totals?.variableExpense ?? 0,
  net: props.totals?.net ?? 0,
  total: props.totals?.total ?? 0,
}));
</script>
