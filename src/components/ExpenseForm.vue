<template>
  <form
    class="w-full min-w-0 space-y-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 md:p-5"
    @submit.prevent="onSubmit"
  >
    <!-- Header -->
    <div class="flex items-center justify-between">
      <h2 class="text-base font-bold text-slate-900 md:text-lg">New entry</h2>
      <i class="pi pi-wallet text-lg text-slate-400" />
    </div>

    <!-- Type selector -->
    <div class="flex items-center gap-2">
      <span class="text-sm font-medium text-slate-700">Type</span>
      <SelectButton
        v-model="form.type"
        :options="typeOptions"
        option-label="label"
        option-value="value"
        :pt="ptType"
      />
    </div>

    <!-- Fields -->
    <div class="grid w-full min-w-0 grid-cols-1 gap-3 md:grid-cols-2">
      <label class="grid min-w-0 gap-1 text-sm font-medium text-slate-700">
        <span>Title</span>
        <InputText
          v-model.trim="form.title"
          placeholder="e.g. Gasoline / Salary"
          class="w-full"
          :pt="ptInput"
          required
        />
      </label>

      <label class="grid min-w-0 gap-1 text-sm font-medium text-slate-700">
        <span>Amount (USD)</span>
        <InputNumber
          v-model="form.amount"
          :min="0"
          :step="0.01"
          mode="currency"
          currency="USD"
          locale="en-US"
          :min-fraction-digits="2"
          :max-fraction-digits="2"
          class="w-full"
          input-class="w-full h-9 text-sm px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400"
          required
        />
      </label>

      <label class="grid min-w-0 gap-1 text-sm font-medium text-slate-700">
        <span>Date</span>
        <DatePicker
          v-model="form.date"
          date-format="yy-mm-dd"
          show-icon
          class="w-full"
          input-class="w-full h-9 text-sm px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400"
          :pt="ptCalendar"
          required
        />
      </label>

      <label class="grid min-w-0 gap-1 text-sm font-medium text-slate-700">
        <span>Category</span>
        <Select
          v-model="form.category"
          :options="filteredCategories"
          option-label="label"
          option-value="value"
          placeholder="Select a category"
          class="w-full"
          :pt="ptSelect"
        />
      </label>
    </div>

    <!-- Footer -->
    <div class="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
      <label class="flex items-center gap-2">
        <Checkbox v-model="form.isFixed" binary :disabled="form.type === 'income'" />
        <span class="text-sm text-slate-700"> Fixed expense </span>
      </label>

      <Button
        type="submit"
        :label="form.type === 'income' ? 'Add income' : 'Add expense'"
        icon="pi pi-plus"
        class="w-full sm:w-auto"
        :pt="ptButton"
      />
    </div>
  </form>
</template>

<script setup>
import { reactive, watch, computed } from "vue";

import InputText from "primevue/inputtext";
import InputNumber from "primevue/inputnumber";
import DatePicker from "primevue/datepicker";
import Select from "primevue/select";
import SelectButton from "primevue/selectbutton";
import Checkbox from "primevue/checkbox";
import Button from "primevue/button";

const props = defineProps({
  categories: { type: Array, required: true },
});
const emit = defineEmits(["add"]);

const todayISO = new Date().toISOString().slice(0, 10);

const typeOptions = [
  { label: "Expense", value: "expense" },
  { label: "Income", value: "income" },
];

const form = reactive({
  type: "expense",
  title: "",
  amount: null,
  date: todayISO,
  category: props.categories.find((c) => c.value !== "income")?.value ?? "other",
  isFixed: false,
});

// Auto switch category when changing type
watch(
  () => form.type,
  (newType) => {
    if (newType === "income") {
      form.category = "income";
      form.isFixed = false;
    } else {
      const firstExpenseCat = props.categories.find((c) => c.value !== "income");
      form.category = firstExpenseCat?.value ?? "other";
    }
  }
);

// Filter categories depending on type
const filteredCategories = computed(() => {
  if (form.type === "income") {
    return props.categories.filter((c) => c.value === "income");
  }
  return props.categories.filter((c) => c.value !== "income");
});

function normalizeDate(val) {
  if (val instanceof Date) return val.toISOString().slice(0, 10);
  return val;
}

function onSubmit() {
  if (!form.title || form.amount == null || !form.date) return;

  emit("add", {
    ...form,
    date: normalizeDate(form.date),
    isFixed: form.type === "income" ? false : form.isFixed,
  });

  form.type = "expense";
  form.title = "";
  form.amount = null;
  form.date = todayISO;
  form.category = props.categories.find((c) => c.value !== "income")?.value ?? "other";
  form.isFixed = false;
}

// PassThrough styling
const baseInput =
  "w-full h-9 text-sm px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl " +
  "focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 transition";

const ptInput = { root: { class: baseInput } };
const ptCalendar = {
  input: { class: baseInput },
  panel: { class: "rounded-xl shadow-lg ring-1 ring-slate-200" },
};
const ptSelect = {
  input: { class: baseInput },
  panel: { class: "rounded-xl shadow-lg ring-1 ring-slate-200" },
};
const ptButton = {
  root: {
    class:
      "h-9 px-4 text-sm font-semibold rounded-xl bg-slate-900 text-white " +
      "hover:bg-slate-800 active:bg-slate-950 transition shadow-sm",
  },
};
const ptType = {
  button: ({ context }) => ({
    class:
      "h-8 px-3 text-sm rounded-lg border transition " +
      (context.active
        ? "bg-slate-900 text-white border-slate-900"
        : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"),
  }),
};
</script>
