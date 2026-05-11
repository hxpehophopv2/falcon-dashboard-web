<script setup>
/**
 * LaneControlView.vue — F.A.L.C.O.N. Core MVP
 *
 * Two-panel layout:
 *   LEFT  — Interactive Schematic Map (M7 & M9, Inbound & Outbound)
 *   RIGHT — Segment Detail & VMS Control Panel
 *
 * VMS Logic:
 *   AUTO   → AI drives VMS: density > 80% = open shoulder lane
 *   MANUAL → Operator overrides; AI is paused for that segment
 *   REVERT → Confirm dialog before reverting Manual → Auto
 */

import { ref, computed, onMounted, onUnmounted } from 'vue'

// ═══════════════════════════════════════════════════════════
// 1. DATA MODEL
// ═══════════════════════════════════════════════════════════

/**
 * Build a segment array for one direction on one highway.
 * Each segment holds its own live state and mode flag.
 */
const makeSegments = (highwayId, directionId, count = 6) =>
  Array.from({ length: count }, (_, i) => {
    const km      = i + 1
    const density = Math.max(15, Math.floor(Math.random() * 95))
    return {
      id:             `${highwayId}-${directionId.slice(0, 2).toUpperCase()}-${km}`,
      highwayId,
      directionId,
      km:             `กม.${km}`,
      density,                       // 0–100 %  (updated by interval)
      speed:          Math.max(20, Math.floor(130 - density * 1.1)),

      // ── VMS Mode & State ────────────────────────────────
      mode:           'auto',        // 'auto' | 'manual'
      manualVmsOpen:  null,          // null = not yet set by operator; boolean once set
    }
  })

const highways = ref([
  {
    id:        'M7',
    name:      'ทล.พ. 7 (กรุงเทพ–ชลบุรี)',
    shortName: 'M7',
    color:     'bg-blue-800',
    directions: [
      { id: 'inbound',  label: 'ขาเข้า',  sublabel: '→ กรุงเทพ', segments: makeSegments('M7', 'inbound') },
      { id: 'outbound', label: 'ขาออก',   sublabel: '← ชลบุรี',  segments: makeSegments('M7', 'outbound') },
    ],
  },
  {
    id:        'M9',
    name:      'ทล.พ. 9 (วงแหวนกาญจนาภิเษก)',
    shortName: 'M9',
    color:     'bg-indigo-800',
    directions: [
      { id: 'inbound',  label: 'ขาเข้า',  sublabel: '→ ทิศเหนือ', segments: makeSegments('M9', 'inbound') },
      { id: 'outbound', label: 'ขาออก',   sublabel: '← ทิศใต้',   segments: makeSegments('M9', 'outbound') },
    ],
  },
])

// ═══════════════════════════════════════════════════════════
// 2. VMS PURE LOGIC (stateless helpers)
// ═══════════════════════════════════════════════════════════

/** AI rule: open shoulder when density exceeds 80% */
const aiWantsVmsOpen = (seg) => seg.density > 80

/**
 * Effective VMS state for rendering.
 *   Auto   → follow AI rule
 *   Manual → follow operator's last explicit setting (or AI state at switch-time)
 */
const getEffectiveVms = (seg) => {
  if (seg.mode === 'auto') return aiWantsVmsOpen(seg)
  return seg.manualVmsOpen !== null
    ? seg.manualVmsOpen
    : aiWantsVmsOpen(seg)
}

// ═══════════════════════════════════════════════════════════
// 3. SELECTION STATE
// ═══════════════════════════════════════════════════════════

const selectedSegment   = ref(null)
const selectedHighway   = ref(null)
const selectedDirection = ref(null)

const selectSegment = (highway, direction, segment) => {
  selectedSegment.value   = segment
  selectedHighway.value   = highway
  selectedDirection.value = direction
}

// ═══════════════════════════════════════════════════════════
// 4. HOVER / TOOLTIP STATE
// ═══════════════════════════════════════════════════════════

const hoveredSegment = ref(null)

// ═══════════════════════════════════════════════════════════
// 5. COMPUTED — CONTROL PANEL
// ═══════════════════════════════════════════════════════════

const isManualMode = computed(() =>
  selectedSegment.value?.mode === 'manual'
)

const currentVmsOpen = computed(() => {
  if (!selectedSegment.value) return false
  return getEffectiveVms(selectedSegment.value)
})

const aiDecision = computed(() => {
  if (!selectedSegment.value) return false
  return aiWantsVmsOpen(selectedSegment.value)
})

const densityStatus = computed(() => {
  if (!selectedSegment.value) return { label: '', color: 'text-gray-500' }
  const d = selectedSegment.value.density
  if (d >= 80) return { label: 'หนาแน่นมาก',        color: 'text-red-600'    }
  if (d >= 60) return { label: 'หนาแน่นปานกลาง',    color: 'text-yellow-600' }
  return              { label: 'การจราจรคล่องตัว', color: 'text-green-600'  }
})

// ═══════════════════════════════════════════════════════════
// 6. VMS CONTROL ACTIONS
// ═══════════════════════════════════════════════════════════

/**
 * Handle mode button click.
 *
 * auto   → already in auto: no-op
 * manual → already in manual: no-op
 * auto   → switching FROM manual: show confirm dialog
 *           confirmed  → reset to auto (manualVmsOpen = null)
 *           cancelled  → stay in manual (no change)
 * manual → switching FROM auto: inherit AI state as starting point
 */
const handleModeChange = (newMode) => {
  if (!selectedSegment.value) return
  const seg = selectedSegment.value

  if (newMode === seg.mode) return // already in requested mode

  if (newMode === 'auto') {
    // ── Revert to Auto — MUST confirm ───────────────────
    const ok = window.confirm(
      'ระบบกำลังกลับสู่โหมด Auto\n' +
      'การตั้งค่า Manual ของคุณจะถูกยกเลิก\n\n' +
      'ต้องการดำเนินการต่อหรือไม่?'
    )
    if (ok) {
      seg.mode          = 'auto'
      seg.manualVmsOpen = null       // wipe operator's override
    }
    // If cancelled → do nothing; segment stays in manual
  } else {
    // ── Switch to Manual ─────────────────────────────────
    // Seed manualVmsOpen from AI's current decision so the
    // status display doesn't jump unexpectedly.
    seg.manualVmsOpen = aiWantsVmsOpen(seg)
    seg.mode          = 'manual'
  }
}

/**
 * Toggle VMS open/closed when in Manual mode.
 * Guard: disabled when mode === 'auto'.
 */
const toggleManualVms = () => {
  if (!selectedSegment.value || !isManualMode.value) return
  const seg   = selectedSegment.value
  const current = getEffectiveVms(seg)
  seg.manualVmsOpen = !current
}

// ═══════════════════════════════════════════════════════════
// 7. LIVE DATA SIMULATION
// ═══════════════════════════════════════════════════════════

let dataInterval = null

onMounted(() => {
  dataInterval = setInterval(() => {
    highways.value.forEach((hw) => {
      hw.directions.forEach((dir) => {
        dir.segments.forEach((seg) => {
          const delta   = Math.floor(Math.random() * 13) - 6        // ±6 per tick
          seg.density   = Math.max(0, Math.min(100, seg.density + delta))
          seg.speed     = Math.max(20, Math.floor(130 - seg.density * 1.1))
          // NOTE: manualVmsOpen is intentionally NOT touched here —
          // only AI VMS (auto mode) follows live density changes.
        })
      })
    })
  }, 3000)
})

onUnmounted(() => clearInterval(dataInterval))

// ═══════════════════════════════════════════════════════════
// 8. VISUAL HELPERS
// ═══════════════════════════════════════════════════════════

const segmentBgClass = (density, selected) => {
  const base =
    density >= 80 ? 'bg-red-500 hover:bg-red-600'
    : density >= 60 ? 'bg-yellow-400 hover:bg-yellow-500'
    : 'bg-green-500 hover:bg-green-600'

  const ring = selected
    ? 'ring-2 ring-blue-600 ring-offset-2 scale-110 shadow-lg border-blue-700'
    : 'border-transparent hover:scale-105'

  return `${base} ${ring}`
}

const densityBarClass = (density) =>
  density >= 80 ? 'bg-red-500'
  : density >= 60 ? 'bg-yellow-400'
  : 'bg-green-500'

const densityTextClass = (density) =>
  density >= 80 ? 'text-red-600'
  : density >= 60 ? 'text-yellow-600'
  : 'text-green-600'
</script>

<template>
  <div class="flex flex-col h-full">

    <!-- ── Page Header ──────────────────────────────────── -->
    <div class="mb-5 flex-shrink-0">
      <h1 class="text-xl font-bold text-gray-900">ควบคุมและจัดการเลน (VMS)</h1>
      <p class="text-sm text-gray-500 mt-1">
        ระบบจัดการไหล่ทางแบบแปรเปลี่ยน —
        <span class="font-medium text-gray-700">คลิกที่ช่วงกิโลเมตร</span> เพื่อดูรายละเอียดและควบคุม
      </p>
    </div>

    <!-- ── Two-Panel Main Layout ────────────────────────── -->
    <div class="flex gap-5 flex-1 min-h-0">

      <!-- ═══════════════════════════════════════════════════
           LEFT — Interactive Schematic Map
      ════════════════════════════════════════════════════ -->
      <div class="flex-1 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col min-w-0 overflow-hidden">

        <!-- Map Header -->
        <div class="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
          <h2 class="font-semibold text-gray-800 text-sm flex items-center gap-2">
            <i class="bx bx-map-alt text-blue-700 text-base"></i>
            แผนผังสภาพจราจรเรียลไทม์
          </h2>
          <!-- Legend -->
          <div class="flex items-center gap-4 text-xs text-gray-500 flex-wrap">
            <span class="flex items-center gap-1.5">
              <span class="w-3 h-3 rounded-sm bg-green-500 inline-block flex-shrink-0"></span>
              คล่องตัว (&lt;60%)
            </span>
            <span class="flex items-center gap-1.5">
              <span class="w-3 h-3 rounded-sm bg-yellow-400 inline-block flex-shrink-0"></span>
              หนาแน่น (60–80%)
            </span>
            <span class="flex items-center gap-1.5">
              <span class="w-3 h-3 rounded-sm bg-red-500 inline-block flex-shrink-0"></span>
              หนาแน่นมาก (&gt;80%)
            </span>
            <span class="flex items-center gap-1.5">
              <i class="bx bx-down-arrow-circle text-green-500 text-sm"></i> ไหล่ทางเปิด
            </span>
            <span class="flex items-center gap-1.5">
              <i class="bx bx-x-circle text-red-400 text-sm"></i> ไหล่ทางปิด
            </span>
          </div>
        </div>

        <!-- Map Scroll Area -->
        <div class="flex-1 overflow-auto p-5 space-y-6">

          <!-- ── Highway Block ─────────────────────────── -->
          <div
            v-for="highway in highways"
            :key="highway.id"
            class="rounded-xl border border-gray-100 p-4 bg-gray-50/70"
          >
            <!-- Highway Badge Row -->
            <div class="flex items-center gap-3 mb-5">
              <span
                :class="[highway.color, 'text-white text-sm font-bold px-3 py-1 rounded-md tracking-wider shadow-sm']"
              >
                {{ highway.shortName }}
              </span>
              <span class="text-sm font-semibold text-gray-700">{{ highway.name }}</span>
            </div>

            <!-- ── Direction Rows ────────────────────── -->
            <div class="space-y-6">
              <div
                v-for="direction in highway.directions"
                :key="direction.id"
              >
                <!-- Direction Label -->
                <div class="flex items-center gap-2 mb-3">
                  <i
                    :class="[
                      direction.id === 'inbound'
                        ? 'bx bx-right-arrow-alt text-blue-500'
                        : 'bx bx-left-arrow-alt text-orange-500',
                      'text-xl flex-shrink-0',
                    ]"
                  ></i>
                  <span class="text-xs font-bold text-gray-700 uppercase tracking-widest">
                    {{ direction.label }}
                  </span>
                  <span class="text-xs text-gray-400">{{ direction.sublabel }}</span>
                </div>

                <!-- ── Segment Strip ─────────────────── -->
                <div class="relative">
                  <!-- Road centre-line background -->
                  <div
                    class="absolute top-[calc(1.75rem+1px)] left-0 right-0 h-1.5 bg-gray-300 rounded-full z-0"
                  ></div>

                  <!-- Segments -->
                  <div class="relative z-10 flex items-end gap-3 flex-wrap">
                    <div
                      v-for="segment in direction.segments"
                      :key="segment.id"
                      class="flex flex-col items-center cursor-pointer select-none group"
                      @mouseenter="hoveredSegment = segment"
                      @mouseleave="hoveredSegment = null"
                      @click="selectSegment(highway, direction, segment)"
                    >
                      <!-- VMS Icon -->
                      <div class="h-6 flex items-center justify-center mb-1 transition-transform group-hover:-translate-y-0.5">
                        <i
                          :class="[
                            getEffectiveVms(segment)
                              ? 'bx bx-down-arrow-circle text-green-500'
                              : 'bx bx-x-circle text-red-400',
                            'text-xl leading-none',
                          ]"
                        ></i>
                      </div>

                      <!-- Segment Block -->
                      <div
                        :class="[
                          'w-[4.25rem] h-10 rounded-lg flex items-center justify-center',
                          'text-white text-xs font-bold border-2 transition-all duration-300',
                          segmentBgClass(segment.density, selectedSegment?.id === segment.id),
                        ]"
                      >
                        {{ segment.km }}
                      </div>

                      <!-- Density Label -->
                      <div class="mt-1.5 text-center">
                        <span :class="['text-xs font-bold', densityTextClass(segment.density)]">
                          {{ segment.density }}%
                        </span>
                      </div>

                      <!-- Mode badge (tiny, only visible when Manual) -->
                      <div
                        v-if="segment.mode === 'manual'"
                        class="mt-0.5 text-[9px] font-semibold text-orange-600 bg-orange-100 px-1.5 py-0.5 rounded-full leading-none"
                      >
                        M
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ═══════════════════════════════════════════════════
           RIGHT — Segment Detail & Control Panel
      ════════════════════════════════════════════════════ -->
      <div class="w-[22rem] flex-shrink-0 flex flex-col gap-4">

        <!-- ── Segment Info Card ─────────────────────── -->
        <div class="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h2 class="font-semibold text-gray-800 text-sm flex items-center gap-2 mb-4">
            <i class="bx bx-info-circle text-blue-700 text-base"></i>
            ข้อมูลช่วงที่เลือก
          </h2>

          <!-- Empty State -->
          <div v-if="!selectedSegment" class="text-center py-7 text-gray-300">
            <i class="bx bx-mouse-alt text-5xl block mb-2"></i>
            <p class="text-sm leading-relaxed">
              คลิกที่ช่วงกิโลเมตรบนแผนผัง<br />เพื่อดูรายละเอียดและควบคุม
            </p>
          </div>

          <!-- Segment Data -->
          <div v-else class="space-y-3">
            <!-- Location Banner -->
            <div class="bg-blue-50 border border-blue-100 rounded-lg p-3">
              <p class="text-xs text-blue-500 font-medium mb-0.5">ตำแหน่งที่เลือก</p>
              <p class="font-bold text-blue-900 text-sm">{{ selectedHighway.name }}</p>
              <p class="text-xs text-blue-600 mt-0.5">
                {{ selectedDirection.label }} ({{ selectedDirection.sublabel }}) —
                {{ selectedSegment.km }}
              </p>
            </div>

            <!-- Stats Grid -->
            <div class="grid grid-cols-2 gap-2">
              <div class="bg-gray-50 border border-gray-100 rounded-lg p-3">
                <p class="text-xs text-gray-500 mb-1">ความหนาแน่น</p>
                <p :class="['font-bold text-2xl leading-none', densityTextClass(selectedSegment.density)]">
                  {{ selectedSegment.density }}%
                </p>
                <p :class="['text-xs mt-1', densityStatus.color]">{{ densityStatus.label }}</p>
              </div>
              <div class="bg-gray-50 border border-gray-100 rounded-lg p-3">
                <p class="text-xs text-gray-500 mb-1">ความเร็วเฉลี่ย</p>
                <p class="font-bold text-2xl text-gray-900 leading-none">{{ selectedSegment.speed }}</p>
                <p class="text-xs text-gray-500 mt-1">กม./ชม.</p>
              </div>
            </div>

            <!-- Density Progress Bar -->
            <div>
              <div class="flex justify-between text-xs text-gray-500 mb-1.5">
                <span>ระดับความหนาแน่น</span>
                <span class="font-semibold">{{ selectedSegment.density }}%</span>
              </div>
              <div class="h-2.5 bg-gray-200 rounded-full overflow-hidden">
                <div
                  :class="['h-full rounded-full transition-all duration-500 ease-out', densityBarClass(selectedSegment.density)]"
                  :style="{ width: selectedSegment.density + '%' }"
                ></div>
              </div>
              <!-- Threshold markers -->
              <div class="relative flex justify-between text-xs text-gray-400 mt-1 px-0.5">
                <span>0%</span>
                <!-- 60% marker -->
                <span
                  class="absolute text-yellow-500 font-semibold"
                  style="left: calc(60% - 0.75rem)"
                >60%</span>
                <!-- 80% marker -->
                <span
                  class="absolute text-red-500 font-semibold"
                  style="left: calc(80% - 0.75rem)"
                >80%</span>
                <span>100%</span>
              </div>
            </div>
          </div>
        </div>

        <!-- ── VMS Control Card ───────────────────────── -->
        <!-- Only shown when a segment is selected -->
        <template v-if="selectedSegment">
          <div class="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex-1 overflow-auto">
            <h2 class="font-semibold text-gray-800 text-sm flex items-center gap-2 mb-5">
              <i class="bx bx-slider-alt text-blue-700 text-base"></i>
              แผงควบคุม VMS ไหล่ทาง
            </h2>

            <!-- ── SECTION 1: Mode Switch ──────────────── -->
            <div class="mb-5">
              <p class="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
                โหมดการทำงาน
              </p>

              <div class="flex rounded-xl overflow-hidden border border-gray-200 shadow-sm">
                <!-- Auto Button -->
                <button
                  :class="[
                    'flex-1 py-2.5 text-sm font-bold flex items-center justify-center gap-1.5 transition-all duration-200',
                    !isManualMode
                      ? 'bg-blue-700 text-white shadow-inner'
                      : 'bg-white text-gray-500 hover:bg-gray-50',
                  ]"
                  @click="handleModeChange('auto')"
                >
                  <i class="bx bx-bot text-lg"></i>
                  Auto (AI)
                </button>

                <!-- Divider -->
                <div class="w-px bg-gray-200 flex-shrink-0"></div>

                <!-- Manual Button -->
                <button
                  :class="[
                    'flex-1 py-2.5 text-sm font-bold flex items-center justify-center gap-1.5 transition-all duration-200',
                    isManualMode
                      ? 'bg-orange-500 text-white shadow-inner'
                      : 'bg-white text-gray-500 hover:bg-gray-50',
                  ]"
                  @click="handleModeChange('manual')"
                >
                  <i class="bx bx-user-check text-lg"></i>
                  Manual
                </button>
              </div>

              <!-- Mode Description -->
              <p
                :class="[
                  'text-xs mt-2 flex items-center gap-1.5 px-1',
                  isManualMode ? 'text-orange-600' : 'text-blue-700',
                ]"
              >
                <i :class="isManualMode ? 'bx bx-shield-quarter' : 'bx bx-bot'"></i>
                {{
                  isManualMode
                    ? 'เจ้าหน้าที่รับผิดชอบการตัดสินใจ — AI หยุดทำงาน'
                    : 'ระบบ AI วิเคราะห์และควบคุมอัตโนมัติ'
                }}
              </p>
            </div>

            <!-- ── SECTION 2: Current VMS Status ─────── -->
            <div class="mb-4">
              <p class="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
                สถานะไหล่ทางปัจจุบัน
              </p>

              <div
                :class="[
                  'rounded-xl p-4 border-2 transition-all duration-400',
                  currentVmsOpen
                    ? 'bg-green-50 border-green-300'
                    : 'bg-red-50 border-red-200',
                ]"
              >
                <div class="flex items-center gap-3">
                  <i
                    :class="[
                      currentVmsOpen
                        ? 'bx bx-down-arrow-circle text-green-500'
                        : 'bx bx-x-circle text-red-400',
                      'text-4xl flex-shrink-0',
                    ]"
                  ></i>
                  <div>
                    <p
                      :class="[
                        'font-bold text-xl leading-none',
                        currentVmsOpen ? 'text-green-700' : 'text-red-600',
                      ]"
                    >
                      {{ currentVmsOpen ? 'เปิดไหล่ทาง' : 'ปิดไหล่ทาง' }}
                    </p>
                    <p class="text-xs text-gray-500 mt-1">
                      {{
                        isManualMode
                          ? 'กำหนดโดย: เจ้าหน้าที่'
                          : `AI ประเมิน: ${aiDecision ? 'ต้องเปิด (ความหนาแน่น > 80%)' : 'ไม่จำเป็นต้องเปิด'}`
                      }}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <!-- ── SECTION 3: AI Info Panel (Auto only) ─ -->
            <div
              v-if="!isManualMode"
              class="mb-4 p-3 bg-blue-50 border border-blue-100 rounded-xl"
            >
              <p class="text-xs text-blue-800 flex items-start gap-2">
                <i class="bx bx-bot text-base flex-shrink-0 mt-0.5 text-blue-600"></i>
                <span>
                  <strong>AI วิเคราะห์:</strong>
                  {{
                    selectedSegment.density > 80
                      ? `ความหนาแน่น ${selectedSegment.density}% เกินเกณฑ์ 80% — ระบบเปิดไหล่ทางอัตโนมัติ`
                      : `ความหนาแน่น ${selectedSegment.density}% อยู่ในเกณฑ์ปกติ — ไม่จำเป็นต้องเปิดไหล่ทาง`
                  }}
                </span>
              </p>
            </div>

            <!-- ── SECTION 4: VMS Toggle Button ─────── -->
            <!--
              Logic 1 (Auto):   button is DISABLED — read-only
              Logic 2 (Manual): button is ENABLED  — operator can toggle
            -->
            <button
              :disabled="!isManualMode"
              :class="[
                'w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2',
                'transition-all duration-200',
                !isManualMode
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                  : currentVmsOpen
                    ? 'bg-red-600 hover:bg-red-700 active:scale-95 text-white shadow-md hover:shadow-lg'
                    : 'bg-green-600 hover:bg-green-700 active:scale-95 text-white shadow-md hover:shadow-lg',
              ]"
              @click="toggleManualVms"
            >
              <i
                :class="[
                  !isManualMode
                    ? 'bx bx-lock-alt'
                    : currentVmsOpen
                      ? 'bx bx-x-circle'
                      : 'bx bx-down-arrow-circle',
                  'text-xl',
                ]"
              ></i>
              {{
                !isManualMode
                  ? 'ล็อก — เปลี่ยนเป็น Manual เพื่อควบคุม'
                  : currentVmsOpen
                    ? 'สั่งปิดไหล่ทาง'
                    : 'สั่งเปิดไหล่ทาง'
              }}
            </button>

            <!-- ── SECTION 5: Manual Override Warning ── -->
            <div
              v-if="isManualMode"
              class="mt-3 p-3 bg-orange-50 border border-orange-200 rounded-xl"
            >
              <p class="text-xs text-orange-800 flex items-start gap-2">
                <i class="bx bx-error text-base flex-shrink-0 mt-0.5 text-orange-500"></i>
                <span>
                  <strong>โหมด Manual :</strong>
                  เจ้าหน้าที่รับผิดชอบการตัดสินใจทั้งหมด
                  ระบบ AI จะไม่สามารถปรับเปลี่ยนสถานะไหล่ทางในช่วงนี้ได้
                </span>
              </p>
            </div>
          </div>
        </template>

        <!-- Empty control card (nothing selected) -->
        <div
          v-else
          class="bg-white rounded-xl border border-gray-200 shadow-sm flex-1 flex items-center justify-center"
        >
          <div class="text-center text-gray-300 p-6">
            <i class="bx bx-traffic-barrier text-5xl block mb-3"></i>
            <p class="text-sm font-medium">รอเลือกช่วงกิโลเมตร</p>
          </div>
        </div>
      </div>
    </div>

    <!-- ═══════════════════════════════════════════════════
         HOVER TOOLTIP (Fixed bottom-center banner)
    ════════════════════════════════════════════════════ -->
    <Transition name="tooltip-fade">
      <div
        v-if="hoveredSegment"
        class="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
      >
        <div
          class="bg-gray-900 text-white rounded-2xl px-6 py-3 shadow-2xl
                 flex items-center gap-4 text-sm whitespace-nowrap"
        >
          <!-- Highway + KM -->
          <div class="flex items-center gap-2">
            <i class="bx bx-map-pin text-blue-400 text-base"></i>
            <span class="font-bold">
              {{ hoveredSegment.highwayId }} — {{ hoveredSegment.km }}
            </span>
          </div>

          <div class="w-px h-5 bg-gray-600"></div>

          <!-- Density -->
          <div class="flex items-center gap-1.5">
            <span class="text-gray-400 text-xs">ความหนาแน่น:</span>
            <span
              :class="[
                'font-bold',
                hoveredSegment.density >= 80 ? 'text-red-400'
                : hoveredSegment.density >= 60 ? 'text-yellow-400'
                : 'text-green-400',
              ]"
            >
              {{ hoveredSegment.density }}%
            </span>
          </div>

          <div class="w-px h-5 bg-gray-600"></div>

          <!-- Speed -->
          <div class="flex items-center gap-1.5">
            <span class="text-gray-400 text-xs">ความเร็ว:</span>
            <span class="font-bold">{{ hoveredSegment.speed }} กม./ชม.</span>
          </div>

          <div class="w-px h-5 bg-gray-600"></div>

          <!-- VMS State -->
          <div class="flex items-center gap-1.5">
            <i
              :class="[
                getEffectiveVms(hoveredSegment)
                  ? 'bx bx-down-arrow-circle text-green-400'
                  : 'bx bx-x-circle text-red-400',
                'text-base',
              ]"
            ></i>
            <span class="font-medium text-xs">
              {{ getEffectiveVms(hoveredSegment) ? 'ไหล่ทางเปิด' : 'ไหล่ทางปิด' }}
            </span>
            <span
              v-if="hoveredSegment.mode === 'manual'"
              class="text-[10px] bg-orange-500 text-white px-1.5 py-0.5 rounded-full font-bold"
            >
              MANUAL
            </span>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
/* Hover tooltip transition */
.tooltip-fade-enter-active,
.tooltip-fade-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}
.tooltip-fade-enter-from,
.tooltip-fade-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(10px);
}
</style>
