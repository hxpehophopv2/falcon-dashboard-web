<script setup>
/**
 * StatCard — Reusable KPI card for the FALCON Dashboard.
 *
 * Props:
 *  title       — Label shown above the value
 *  value       — Main numeric / string value displayed
 *  unit        — Optional unit suffix (e.g. "คัน", "%", "กม./ชม.")
 *  icon        — Boxicons class string (e.g. "bx bx-car")
 *  iconBg      — Tailwind bg class for icon container   (default: bg-blue-50)
 *  iconColor   — Tailwind text class for icon           (default: text-blue-600)
 *  trend       — 'up' | 'down' | 'neutral' | null
 *  trendValue  — Text alongside the trend arrow
 *  status      — 'normal' | 'warning' | 'critical' | null
 *                Shows a colored badge at the bottom of the card
 */
defineProps({
  title:      { type: String,          required: true },
  value:      { type: [String, Number], required: true },
  unit:       { type: String,          default: null },
  icon:       { type: String,          required: true },
  iconBg:     { type: String,          default: 'bg-blue-50' },
  iconColor:  { type: String,          default: 'text-blue-600' },
  trend:      { type: String,          default: null },   // 'up' | 'down' | 'neutral'
  trendValue: { type: String,          default: '' },
  status:     { type: String,          default: null },   // 'normal' | 'warning' | 'critical'
})
</script>

<template>
  <div
    class="bg-white rounded-xl border border-gray-200 p-5 shadow-sm
           hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-default"
  >
    <!-- Top Row: Text + Icon -->
    <div class="flex items-start justify-between gap-2">
      <div class="min-w-0">
        <p class="text-xs font-semibold text-gray-500 uppercase tracking-wide truncate">
          {{ title }}
        </p>

        <!-- Value + Unit -->
        <div class="flex items-baseline gap-1 mt-1.5">
          <span class="text-2xl font-bold text-gray-900 leading-none">{{ value }}</span>
          <span v-if="unit" class="text-sm text-gray-500 font-medium">{{ unit }}</span>
        </div>

        <!-- Trend -->
        <div v-if="trend" class="flex items-center gap-1 mt-2">
          <i
            :class="[
              trend === 'up'   ? 'bx bx-up-arrow-alt text-green-500' :
              trend === 'down' ? 'bx bx-down-arrow-alt text-red-500' :
                                 'bx bx-minus text-gray-400',
              'text-base leading-none',
            ]"
          ></i>
          <span class="text-xs text-gray-400">{{ trendValue }}</span>
        </div>
      </div>

      <!-- Icon -->
      <div
        :class="[
          'w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0',
          iconBg,
        ]"
      >
        <i :class="[icon, iconColor, 'text-2xl']"></i>
      </div>
    </div>

    <!-- Status Badge -->
    <div v-if="status" class="mt-3.5 pt-3 border-t border-gray-100">
      <span
        :class="[
          'inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full',
          status === 'normal'   ? 'bg-green-100 text-green-700' :
          status === 'warning'  ? 'bg-yellow-100 text-yellow-700' :
                                  'bg-red-100 text-red-700',
        ]"
      >
        <span
          :class="[
            'w-1.5 h-1.5 rounded-full',
            status === 'normal'  ? 'bg-green-500' :
            status === 'warning' ? 'bg-yellow-500' : 'bg-red-500',
          ]"
        ></span>
        {{ status === 'normal' ? 'ปกติ' : status === 'warning' ? 'เฝ้าระวัง' : 'วิกฤต' }}
      </span>
    </div>
  </div>
</template>
