<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import StatCard from '../components/StatCard.vue'

// ── Mock Live KPI Data ──────────────────────────────────────
const kpi = ref({
  totalVehicles:  14320,
  avgSpeed:       102,
  openLanes:      14,
  incidents:      2,
  cctvOnline:     97,
  congestion:     24,
})

// ── Recent Alerts ───────────────────────────────────────────
const alerts = ref([
  { id: 1, time: '08:47', hw: 'M7', km: 'กม.23', type: 'AI เปิดไหล่ทาง — ความหนาแน่นสูง',    severity: 'info' },
  { id: 2, time: '08:32', hw: 'M7', km: 'กม.8',  type: 'กล้อง CCTV ขัดข้อง',                 severity: 'critical' },
  { id: 3, time: '08:15', hw: 'M9', km: 'กม.11', type: 'Manual Override — เจ้าหน้าที่เปลี่ยน', severity: 'warning' },
  { id: 4, time: '07:58', hw: 'M9', km: 'กม.5',  type: 'การจราจรกลับสู่ภาวะปกติ',             severity: 'success' },
  { id: 5, time: '07:40', hw: 'M7', km: 'กม.15', type: 'ปิดไหล่ทาง — ความหนาแน่นลดลง',       severity: 'info' },
])

// ── Highway Quick Summary ───────────────────────────────────
const hwStatus = ref([
  {
    id: 'M7',
    name: 'ทล.พ. 7 (กรุงเทพ–ชลบุรี)',
    badge: 'M7',
    inbound:  { label: 'ขาเข้า',  density: 68, status: 'warning' },
    outbound: { label: 'ขาออก',   density: 41, status: 'normal' },
    vmsActive: 3,
  },
  {
    id: 'M9',
    name: 'ทล.พ. 9 (วงแหวนกาญจนาภิเษก)',
    badge: 'M9',
    inbound:  { label: 'ขาเข้า',  density: 35, status: 'normal' },
    outbound: { label: 'ขาออก',   density: 82, status: 'critical' },
    vmsActive: 1,
  },
])

// ── Simulated Live Data Updates ─────────────────────────────
let dataInterval = null

onMounted(() => {
  dataInterval = setInterval(() => {
    kpi.value.totalVehicles += Math.floor(Math.random() * 15 - 5)
    kpi.value.avgSpeed       = 90 + Math.floor(Math.random() * 25)
    kpi.value.congestion     = 18 + Math.floor(Math.random() * 15)

    hwStatus.value.forEach((hw) => {
      hw.inbound.density  = Math.max(10, Math.min(95, hw.inbound.density  + Math.floor(Math.random() * 9 - 4)))
      hw.outbound.density = Math.max(10, Math.min(95, hw.outbound.density + Math.floor(Math.random() * 9 - 4)))

      const classify = (d) => d >= 80 ? 'critical' : d >= 60 ? 'warning' : 'normal'
      hw.inbound.status  = classify(hw.inbound.density)
      hw.outbound.status = classify(hw.outbound.density)
    })
  }, 3500)
})

onUnmounted(() => clearInterval(dataInterval))

// ── Helpers ─────────────────────────────────────────────────
const severityDot = (s) => ({
  critical: 'bg-red-500',
  warning:  'bg-yellow-400',
  success:  'bg-green-500',
  info:     'bg-blue-500',
})[s] ?? 'bg-gray-400'

const directionBadge = (status) => ({
  normal:   'bg-green-100 text-green-700',
  warning:  'bg-yellow-100 text-yellow-700',
  critical: 'bg-red-100 text-red-700',
})[status] ?? 'bg-gray-100 text-gray-600'

const directionLabel = (dir, status) => {
  const labels = { normal: 'คล่องตัว', warning: 'หนาแน่น', critical: 'หนาแน่นมาก' }
  return `${dir.label}: ${labels[status] ?? '-'} (${dir.density}%)`
}
</script>

<template>
  <div class="space-y-6">

    <!-- ── Page Header ──────────────────────────────────── -->
    <div class="flex items-start justify-between">
      <div>
        <h1 class="text-xl font-bold text-gray-900">ภาพรวมระบบ F.A.L.C.O.N.</h1>
        <p class="text-sm text-gray-500 mt-1">
          ศูนย์บริหารจัดการทางหลวงพิเศษ — ข้อมูลแสดงผลแบบเรียลไทม์
        </p>
      </div>
      <span class="flex items-center gap-1.5 text-xs font-medium text-green-700 bg-green-50 border border-green-200 px-3 py-1.5 rounded-full">
        <span class="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
        ระบบทำงานปกติ
      </span>
    </div>

    <!-- ── KPI Stat Cards ───────────────────────────────── -->
    <div class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
      <StatCard
        title="ยานพาหนะบนทาง"
        :value="kpi.totalVehicles.toLocaleString('th-TH')"
        unit="คัน"
        icon="bx bx-car"
        icon-bg="bg-blue-50"
        icon-color="text-blue-600"
        trend="up"
        trend-value="เพิ่มขึ้นจากชั่วโมงที่แล้ว"
        status="normal"
      />
      <StatCard
        title="ความเร็วเฉลี่ย"
        :value="kpi.avgSpeed"
        unit="กม./ชม."
        icon="bx bx-tachometer"
        icon-bg="bg-emerald-50"
        icon-color="text-emerald-600"
        status="normal"
      />
      <StatCard
        title="เลนไหล่ทางเปิด"
        :value="kpi.openLanes"
        unit="เลน"
        icon="bx bx-traffic-barrier"
        icon-bg="bg-indigo-50"
        icon-color="text-indigo-600"
        trend="up"
        trend-value="AI เปิดอัตโนมัติ 4 เลน"
        status="normal"
      />
      <StatCard
        title="อุบัติเหตุ / เหตุการณ์"
        :value="kpi.incidents"
        unit="จุด"
        icon="bx bx-error-circle"
        icon-bg="bg-red-50"
        icon-color="text-red-500"
        trend="neutral"
        trend-value="คงที่จากชั่วโมงที่แล้ว"
        status="warning"
      />
      <StatCard
        title="กล้อง CCTV ออนไลน์"
        :value="kpi.cctvOnline"
        unit="%"
        icon="bx bx-cctv"
        icon-bg="bg-purple-50"
        icon-color="text-purple-600"
        status="normal"
      />
      <StatCard
        title="ระดับความหนาแน่น"
        :value="kpi.congestion"
        unit="%"
        icon="bx bx-bar-chart-alt-2"
        icon-bg="bg-yellow-50"
        icon-color="text-yellow-600"
        status="normal"
      />
    </div>

    <!-- ── Bottom Two-Column Grid ───────────────────────── -->
    <div class="grid grid-cols-1 lg:grid-cols-5 gap-5">

      <!-- Recent Alerts (3/5) -->
      <div class="lg:col-span-3 bg-white rounded-xl border border-gray-200 shadow-sm">
        <div class="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
          <h2 class="font-semibold text-gray-800 text-sm flex items-center gap-2">
            <i class="bx bx-bell text-orange-500 text-base"></i>
            บันทึกเหตุการณ์ล่าสุด
          </h2>
          <span class="text-xs bg-orange-100 text-orange-700 px-2.5 py-0.5 rounded-full font-semibold">
            {{ alerts.length }} รายการ
          </span>
        </div>
        <ul class="divide-y divide-gray-50">
          <li
            v-for="alert in alerts"
            :key="alert.id"
            class="px-5 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors"
          >
            <span :class="['w-2 h-2 rounded-full flex-shrink-0', severityDot(alert.severity)]"></span>
            <span class="flex-shrink-0 text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
              {{ alert.hw }}
            </span>
            <span class="flex-shrink-0 text-xs text-gray-500">{{ alert.km }}</span>
            <span class="flex-1 text-sm text-gray-700 truncate">{{ alert.type }}</span>
            <span class="text-xs text-gray-400 flex-shrink-0 font-mono">{{ alert.time }}</span>
          </li>
        </ul>
      </div>

      <!-- Highway Status Summary (2/5) -->
      <div class="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm">
        <div class="px-5 py-3.5 border-b border-gray-100">
          <h2 class="font-semibold text-gray-800 text-sm flex items-center gap-2">
            <i class="bx bx-map-alt text-blue-600 text-base"></i>
            สรุปสถานะทางหลวง
          </h2>
        </div>
        <div class="p-4 space-y-4">
          <div
            v-for="hw in hwStatus"
            :key="hw.id"
            class="p-4 bg-gray-50 rounded-xl border border-gray-100"
          >
            <!-- Header -->
            <div class="flex items-center justify-between mb-3">
              <div class="flex items-center gap-2">
                <span class="bg-blue-800 text-white text-xs font-bold px-2.5 py-0.5 rounded-md">
                  {{ hw.badge }}
                </span>
                <span class="text-xs font-medium text-gray-600 truncate">{{ hw.name }}</span>
              </div>
            </div>

            <!-- Direction Badges -->
            <div class="flex flex-wrap gap-2 mb-3">
              <span
                :class="['text-xs px-2.5 py-1 rounded-full font-semibold', directionBadge(hw.inbound.status)]"
              >
                {{ directionLabel(hw.inbound, hw.inbound.status) }}
              </span>
              <span
                :class="['text-xs px-2.5 py-1 rounded-full font-semibold', directionBadge(hw.outbound.status)]"
              >
                {{ directionLabel(hw.outbound, hw.outbound.status) }}
              </span>
            </div>

            <!-- VMS Active count -->
            <div class="flex items-center gap-1.5 text-xs text-gray-500">
              <i class="bx bx-down-arrow-circle text-green-500 text-sm"></i>
              <span>ไหล่ทางเปิดอยู่ <strong class="text-gray-800">{{ hw.vmsActive }}</strong> ช่วง</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
