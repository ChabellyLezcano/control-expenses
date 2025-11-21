<template>
  <div
    class="flex w-full min-w-0 flex-col gap-2 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:flex-row sm:items-center sm:justify-between md:p-5"
  >
    <div class="flex items-center gap-2">
      <i class="pi pi-calendar text-slate-400" />
      <h2 class="text-base font-bold text-slate-900">Month</h2>
    </div>

    <DatePicker
      v-model="monthDate"
      view="month"
      date-format="yy-mm"
      show-icon
      class="w-full sm:w-44"
      input-class="w-full"
      @update:model-value="onMonthPick"
    />
  </div>
</template>

<script setup>
import { ref, watch } from "vue";
import DatePicker from "primevue/datepicker";

const props = defineProps({
  modelValue: { type: String, required: true }, // "YYYY-MM"
});
const emit = defineEmits(["update:modelValue"]);

const monthDate = ref(stringToMonthDate(props.modelValue));

watch(
  () => props.modelValue,
  (v) => (monthDate.value = stringToMonthDate(v))
);

function onMonthPick(val) {
  const d = val instanceof Date ? val : new Date(val);
  emit("update:modelValue", monthToString(d));
}

function stringToMonthDate(yyyyMm) {
  const [y, m] = yyyyMm.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, 1);
}

function monthToString(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}
</script>
