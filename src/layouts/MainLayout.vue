<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'

// ── Live Clock ──────────────────────────────────────────────
const currentTime = ref('')
const currentDate = ref('')
let clockInterval = null

const updateClock = () => {
  const now = new Date()
  currentTime.value = now.toLocaleTimeString('th-TH', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
  currentDate.value = now.toLocaleDateString('th-TH', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

onMounted(() => {
  updateClock()
  clockInterval = setInterval(updateClock, 1000)
})
onUnmounted(() => clearInterval(clockInterval))

// ── Navigation Items ────────────────────────────────────────
const navItems = [
  { path: '/dashboard',    icon: 'bx bx-home-alt',        label: 'ภาพรวมระบบ' },
  { path: '/lane-control', icon: 'bx bx-traffic-barrier', label: 'ควบคุมเลน VMS' },
  { path: '/enforcement',  icon: 'bx bx-camera',          label: 'บังคับใช้กฎหมาย' },
  { path: '/reports',      icon: 'bx bx-bar-chart-alt-2', label: 'รายงานและสถิติ' },
  { path: '/settings',     icon: 'bx bx-cog',             label: 'ตั้งค่าระบบ' },
]

// ── System Status (mock) ────────────────────────────────────
const systemOnline = ref(true)
</script>

<template>
  <div class="flex h-screen bg-gray-50 overflow-hidden font-sans">

    <!-- ═══════════════════════════════════════════════════
         SIDEBAR
    ════════════════════════════════════════════════════ -->
    <aside class="w-60 bg-white border-r border-gray-200 flex flex-col shadow-sm flex-shrink-0 z-20">

      <!-- Logo / Brand -->
      <div class="px-5 py-4 border-b border-gray-100">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-blue-800 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm">
            <i class="bx bx-target-lock text-white text-xl"></i>
          </div>
          <div>
            <p class="font-bold text-blue-900 text-sm leading-tight tracking-wide">F.A.L.C.O.N.</p>
            <p class="text-xs text-gray-400 leading-tight mt-0.5">กรมทางหลวงพิเศษระหว่างเมือง</p>
          </div>
        </div>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 p-3 space-y-0.5 overflow-y-auto">
        <p class="text-xs font-semibold text-gray-400 uppercase tracking-widest px-3 pt-2 pb-1">
          เมนูหลัก
        </p>

        <RouterLink
          v-for="item in navItems"
          :key="item.path"
          :to="item.path"
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600
                 hover:bg-gray-100 hover:text-gray-900 transition-colors duration-150"
          active-class="!bg-blue-50 !text-blue-800 font-semibold"
        >
          <i :class="[item.icon, 'text-lg w-5 text-center flex-shrink-0']"></i>
          <span>{{ item.label }}</span>
        </RouterLink>
      </nav>

      <!-- Sidebar Footer -->
      <div class="p-4 border-t border-gray-100 space-y-2">
        <div class="flex items-center gap-2">
          <span
            :class="[
              'w-2 h-2 rounded-full flex-shrink-0',
              systemOnline ? 'bg-green-500 animate-pulse' : 'bg-red-500',
            ]"
          ></span>
          <span class="text-xs text-gray-500">
            {{ systemOnline ? 'ระบบออนไลน์' : 'ระบบออฟไลน์' }}
          </span>
        </div>
        <p class="text-xs text-gray-300">MVP v1.0.0 — Hackathon Build</p>
      </div>
    </aside>

    <!-- ═══════════════════════════════════════════════════
         MAIN CONTENT AREA
    ════════════════════════════════════════════════════ -->
    <div class="flex-1 flex flex-col min-w-0 overflow-hidden">

      <!-- Top Header -->
      <header class="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6 flex-shrink-0 shadow-sm z-10">
        <!-- Left: Date -->
        <div class="flex items-center gap-2 text-sm text-gray-500">
          <i class="bx bx-calendar text-gray-400"></i>
          <span>{{ currentDate }}</span>
        </div>

        <!-- Right: Clock + User -->
        <div class="flex items-center gap-4">
          <!-- Live Clock -->
          <div class="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200">
            <i class="bx bx-time-five text-blue-600 text-base"></i>
            <span class="font-mono text-sm font-bold text-gray-800 tracking-widest">
              {{ currentTime }}
            </span>
          </div>

          <!-- Alert Bell -->
          <button class="relative w-9 h-9 flex items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 transition-colors">
            <i class="bx bx-bell text-xl"></i>
            <span class="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
          </button>

          <div class="h-6 w-px bg-gray-200"></div>

          <!-- User -->
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
              <i class="bx bx-user text-blue-700 text-base"></i>
            </div>
            <div class="leading-tight">
              <p class="text-xs font-semibold text-gray-800">ผู้ควบคุมระบบ</p>
              <p class="text-xs text-gray-400">ศูนย์บัญชาการ</p>
            </div>
          </div>
        </div>
      </header>

      <!-- Page Content (scrollable) -->
      <main class="flex-1 overflow-auto p-6">
        <RouterView />
      </main>
    </div>
  </div>
</template>
