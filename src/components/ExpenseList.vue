<template>
  <div class="w-full min-w-0 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 md:p-5">
    <!-- Header -->
    <div class="mb-4 flex items-center justify-between">
      <div class="flex items-center gap-2">
        <i class="pi pi-list text-slate-400" />
        <h2 class="text-lg font-bold text-slate-900">Entries</h2>
      </div>

      <span
        class="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200"
      >
        {{ expenses.length }} item{{ expenses.length !== 1 ? "s" : "" }}
      </span>
    </div>

    <!-- Empty state -->
    <div v-if="expenses.length === 0" class="py-10 text-center text-slate-500">
      <i class="pi pi-inbox mb-2 block text-3xl text-slate-300" />
      No entries yet.
    </div>

    <!-- List -->
    <ul v-else class="space-y-2">
      <li
        v-for="e in expenses"
        :key="e.id"
        class="relative flex min-w-0 flex-col gap-3 overflow-hidden rounded-xl bg-slate-50 p-3 pl-5 transition hover:bg-slate-100 sm:flex-row sm:items-center sm:justify-between"
      >
        <!-- Colored left bar -->
        <span
          class="absolute top-0 left-0 h-full w-1.5"
          :style="{ backgroundColor: categoryColor(e.category) }"
        />

        <!-- Left content -->
        <div class="flex min-w-0 flex-1 flex-col gap-2">
          <p class="truncate font-semibold text-slate-900">
            {{ e.title }}
          </p>

          <div class="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <div class="fex-col flex gap-2">
              <!-- Date -->
              <span class="inline-flex items-center gap-1">
                <i class="pi pi-calendar" /> {{ e.date }}
              </span>

              <!-- Category chip -->
              <span
                class="inline-flex items-center gap-1.5 rounded-full bg-white px-2 py-0.5 ring-1 ring-slate-200"
              >
                <i
                  :class="categoryIcon(e.category)"
                  class="text-xs"
                  :style="{ color: categoryColor(e.category) }"
                />
                <span
                  class="h-2 w-2 rounded-full"
                  :style="{ backgroundColor: categoryColor(e.category) }"
                />
                <span class="font-medium text-slate-700">
                  {{ categoryLabel(e.category) }}
                </span>
              </span>
            </div>
          </div>
          <div class="flex flex-row gap-2">
            <!-- Type badge -->
            <span
              class="rounded-full px-2 py-0.5 font-semibold"
              :class="
                e.type === 'income'
                  ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                  : 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
              "
            >
              {{ e.type === "income" ? "Income" : "Expense" }}
            </span>

            <!-- Fixed badge -->
            <span
              v-if="e.type !== 'income'"
              class="rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-700 ring-1 ring-slate-200"
            >
              {{ e.isFixed ? "Fixed" : "Variable" }}
            </span>
          </div>
        </div>

        <!-- Right content -->
        <div class="flex w-full shrink-0 items-center gap-3 sm:w-auto sm:gap-4 sm:pl-3">
          <!-- Amount block -->
          <div class="flex items-center gap-2 whitespace-nowrap">
            <span
              class="rounded-full px-2 py-0.5 text-[11px] font-bold"
              :class="
                e.type === 'income'
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-rose-100 text-rose-800'
              "
            >
              {{ e.type === "income" ? "+" : "-" }}
            </span>

            <span
              class="text-base font-extrabold sm:text-lg"
              :class="e.type === 'income' ? 'text-emerald-700' : 'text-slate-900'"
            >
              ${{ Number(e.amount).toFixed(2) }}
            </span>
          </div>

          <!-- Actions (right aligned on mobile) -->
          <div class="ml-auto flex items-center gap-1 sm:ml-0">
            <Button
              icon="pi pi-pencil"
              text
              aria-label="Edit"
              :pt="ptIconBtn"
              @click="openEdit(e)"
            />
            <Button
              icon="pi pi-trash"
              text
              severity="danger"
              aria-label="Delete"
              :pt="ptIconBtn"
              @click="emit('remove', e.id)"
            />
          </div>
        </div>
      </li>
    </ul>

    <!-- EDIT DIALOG -->
    <Dialog
      v-model:visible="editOpen"
      modal
      header="Edit entry"
      :style="{ width: 'min(560px, 95vw)' }"
      :pt="ptDialog"
    >
      <div class="space-y-4">
        <!-- Type -->
        <div class="flex items-center gap-2">
          <span class="text-sm font-medium text-slate-700">Type</span>
          <SelectButton
            v-model="edit.type"
            :options="typeOptions"
            option-label="label"
            option-value="value"
            :pt="ptType"
          />
        </div>

        <!-- Fields -->
        <div class="grid grid-cols-1 gap-3 md:grid-cols-2">
          <label class="grid gap-1 text-sm font-medium text-slate-700">
            <span>Title</span>
            <InputText v-model.trim="edit.title" class="w-full" :pt="ptInput" />
          </label>

          <label class="grid gap-1 text-sm font-medium text-slate-700">
            <span>Amount (USD)</span>
            <InputNumber
              v-model="edit.amount"
              :min="0"
              :step="0.01"
              mode="currency"
              currency="USD"
              locale="en-US"
              :min-fraction-digits="2"
              :max-fraction-digits="2"
              class="w-full"
              input-class="w-full h-9 text-sm px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400"
            />
          </label>

          <label class="grid gap-1 text-sm font-medium text-slate-700">
            <span>Date</span>
            <DatePicker
              v-model="edit.date"
              date-format="yy-mm-dd"
              show-icon
              class="w-full"
              input-class="w-full h-9 text-sm px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400"
              :pt="ptCalendar"
            />
          </label>

          <label class="grid gap-1 text-sm font-medium text-slate-700">
            <span>Category</span>
            <Select
              v-model="edit.category"
              :options="filteredCategories"
              option-label="label"
              option-value="value"
              placeholder="Select a category"
              class="w-full"
              :pt="ptSelect"
            />
          </label>
        </div>

        <!-- Fixed -->
        <label class="flex items-center gap-2 pt-1">
          <Checkbox v-model="edit.isFixed" binary :disabled="edit.type === 'income'" />
          <span class="text-sm text-slate-700">
            Fixed expense
            <span v-if="edit.type === 'income'" class="text-slate-400">(disabled for income)</span>
          </span>
        </label>

        <!-- Actions -->
        <div class="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button label="Cancel" text class="sm:w-auto" @click="editOpen = false" />
          <Button
            label="Save changes"
            icon="pi pi-check"
            class="sm:w-auto"
            :pt="ptButton"
            @click="saveEdit"
          />
        </div>
      </div>
    </Dialog>
  </div>
</template>

<script setup>
import { reactive, ref, computed, watch } from "vue";
import Button from "primevue/button";
import Dialog from "primevue/dialog";
import InputText from "primevue/inputtext";
import InputNumber from "primevue/inputnumber";
import DatePicker from "primevue/datepicker";
import Select from "primevue/select";
import SelectButton from "primevue/selectbutton";
import Checkbox from "primevue/checkbox";

const props = defineProps({
  expenses: { type: Array, required: true },
  categoryMap: { type: Object, required: true },
  categories: { type: Array, default: () => [] },
});
const emit = defineEmits(["remove", "update"]);

function categoryLabel(key) {
  return props.categoryMap[key]?.label ?? "Other";
}
function categoryColor(key) {
  return props.categoryMap[key]?.color ?? "#64748B";
}
function categoryIcon(key) {
  return props.categoryMap[key]?.icon ?? "pi pi-tag";
}

/* -------- Edit modal state -------- */
const editOpen = ref(false);

const edit = reactive({
  id: "",
  type: "expense",
  title: "",
  amount: 0,
  date: "",
  category: "other",
  isFixed: false,
});

const typeOptions = [
  { label: "Expense", value: "expense" },
  { label: "Income", value: "income" },
];

function openEdit(entry) {
  edit.id = entry.id;
  edit.type = entry.type;
  edit.title = entry.title;
  edit.amount = entry.amount;
  edit.date = entry.date;
  edit.category = entry.category;
  edit.isFixed = entry.isFixed;
  editOpen.value = true;
}

watch(
  () => edit.type,
  (newType) => {
    if (newType === "income") {
      edit.category = "income";
      edit.isFixed = false;
    } else {
      const firstExpenseCat = props.categories.find((c) => c.value !== "income");
      edit.category = firstExpenseCat?.value ?? "other";
    }
  }
);

const filteredCategories = computed(() => {
  if (edit.type === "income") {
    return props.categories.filter((c) => c.value === "income");
  }
  return props.categories.filter((c) => c.value !== "income");
});

function normalizeDate(val) {
  if (val instanceof Date) return val.toISOString().slice(0, 10);
  return val;
}

function saveEdit() {
  if (!edit.title || edit.amount == null || !edit.date) return;

  emit("update", {
    id: edit.id,
    type: edit.type,
    title: edit.title,
    amount: edit.amount,
    date: normalizeDate(edit.date),
    category: edit.category,
    isFixed: edit.type === "income" ? false : edit.isFixed,
  });

  editOpen.value = false;
}

/* -------- PrimeVue Tailwind PT (compact) -------- */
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

/* -------- icon buttons (force squared) -------- */
const ptIconBtn = {
  root: {
    class:
      "h-9 w-9 rounded-lg grid place-items-center " +
      "text-slate-600 hover:bg-white hover:shadow-sm transition",
  },
  icon: { class: "text-sm" },
};

/* Dialog PT */
const ptDialog = {
  root: { class: "rounded-2xl overflow-hidden" },
  header: { class: "bg-white border-b border-slate-200 px-4 py-3" },
  headerTitle: { class: "text-base font-bold text-slate-900" },
  content: { class: "bg-white px-4 py-4" },
  mask: { class: "backdrop-blur-sm" },
};
</script>
