<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRosterData } from '../composables/useRosterData'

const { rosterData } = useRosterData()

const selectedTemple = ref('全部')
const selectedTier = ref('全部')

const formalRows = computed(() =>
  rosterData.value.deidentifiedRows.filter(r => r.status === '已納入正式名冊')
)

const templeOptions = computed(() => {
  const set = new Set(formalRows.value.map(r => r.temple))
  return ['全部', ...Array.from(set)]
})

const tierOptions = computed(() => {
  const base = ['核心策劃', '儲備核心', '執行支援', '學員（青少年界）']
  const extras = Array.from(new Set(formalRows.value.map(r => r.cadreTier))).filter(t => !base.includes(t))
  return ['全部', ...base, ...extras]
})

const filteredRows = computed(() =>
  formalRows.value.filter(r => {
    const okT = selectedTemple.value === '全部' || r.temple === selectedTemple.value
    const okC = selectedTier.value === '全部' || r.cadreTier === selectedTier.value
    return okT && okC
  })
)

function tierChipClass(tier: string) {
  if (tier === '核心策劃') return 'chip-green'
  if (tier === '儲備核心') return 'chip-gold'
  if (tier === '執行支援') return 'chip-blue'
  return 'chip-purple'
}
</script>

<template>
  <div class="filter-wrap">
    <!-- Privacy Note -->
    <div class="privacy-note">
      為保護道親隱私，此表完全不列姓名與聯絡方式，僅供核對各公壇與幹部人力結構。
    </div>
    <!-- Filter Bar -->
    <div class="filter-bar">
      <div class="filter-group">
        <span class="filter-label">公壇：</span>
        <button
          v-for="t in templeOptions"
          :key="t"
          class="f-pill"
          :class="{ active: selectedTemple === t }"
          @click.stop="selectedTemple = t"
        >
          {{ t }}
        </button>
      </div>
      <div class="filter-group">
        <span class="filter-label">定位：</span>
        <button
          v-for="c in tierOptions"
          :key="c"
          class="f-pill"
          :class="{ active: selectedTier === c }"
          @click.stop="selectedTier = c"
        >
          {{ c === '學員（青少年界）' ? '學員' : c }}
        </button>
      </div>
      <div class="count-tag tabular">顯示：{{ filteredRows.length }} 位</div>
    </div>

    <!-- Table Box -->
    <div class="table-box">
      <table>
        <thead>
          <tr>
            <th>身分別</th>
            <th>所屬公壇</th>
            <th>目前班程</th>
            <th>目前天職</th>
            <th>功能組</th>
            <th>幹部定位</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(r, i) in filteredRows" :key="i">
            <td>{{ r.identity }}</td>
            <td>{{ r.temple }}</td>
            <td>{{ r.studyClass }}</td>
            <td>{{ r.title }}</td>
            <td>{{ r.functionalGroup }}</td>
            <td>
              <span class="tier-chip" :class="tierChipClass(r.cadreTier)">
                {{ r.cadreTier === '學員（青少年界）' ? '學員' : r.cadreTier }}
              </span>
            </td>
          </tr>
          <tr v-if="filteredRows.length === 0">
            <td colspan="6" class="empty-cell">無符合條件的正式成員</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.filter-wrap {
  display: flex;
  flex-direction: column;
  height: 392px;
  gap: 10px;
}
.privacy-note {
  font-size: 12.5px;
  color: var(--nv-muted);
  background: rgba(240, 180, 73, 0.07);
  border: 1px solid rgba(240, 180, 73, 0.22);
  border-radius: 9px;
  padding: 6px 14px;
}
.filter-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}
.filter-group {
  display: flex;
  align-items: center;
  gap: 6px;
}
.filter-label {
  font-size: 13px;
  color: var(--nv-muted);
  font-weight: 600;
}
.f-pill {
  padding: 4px 12px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(255, 255, 255, 0.04);
  color: var(--nv-muted);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.15s ease;
}
.f-pill:hover {
  border-color: var(--nv-gold);
  color: var(--nv-text);
}
.f-pill.active {
  background: var(--nv-gold);
  border-color: var(--nv-gold);
  color: #0d1524;
}
.count-tag {
  margin-left: auto;
  font-size: 12px;
  color: var(--nv-muted);
}

.table-box {
  flex: 1;
  min-height: 0;
  background: var(--nv-card);
  border: 1px solid var(--nv-border);
  border-radius: 14px;
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-width: thin;
  scrollbar-color: rgba(240, 180, 73, 0.35) transparent;
}
table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13.5px;
  text-align: left;
}
thead tr {
  background: rgba(240, 180, 73, 0.14);
}
th {
  position: sticky;
  top: 0;
  z-index: 2;
  background: #1d293e;
  padding: 10px 16px;
  font-weight: 700;
  color: var(--nv-gold);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}
td {
  padding: 10px 16px;
  color: var(--nv-text);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}
tbody tr:last-child td {
  border-bottom: none;
}
.empty-cell {
  text-align: center;
  padding: 48px 16px;
  color: var(--nv-muted);
}
.tier-chip {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
}
.chip-green { background: rgba(16, 185, 129, 0.18); color: #34d399; }
.chip-gold  { background: rgba(240, 180, 73, 0.18); color: #f0b449; }
.chip-blue  { background: rgba(59, 130, 246, 0.18); color: #60a5fa; }
.chip-purple { background: rgba(139, 92, 246, 0.2); color: #c4b5fd; }
</style>
