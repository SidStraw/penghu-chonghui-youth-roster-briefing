<script setup lang="ts">
import { computed } from 'vue'
import { useRosterData } from '../composables/useRosterData'

const { rosterData } = useRosterData()

const s = computed(() => rosterData.value.summary)
const inProgressCount = computed(() => s.value.pendingContactCount + s.value.interviewedCount)
const activeTempleNames = computed(() =>
  rosterData.value.temples.filter(t => t.total > 0).map(t => t.temple)
)
const inactiveTemplesCount = computed(() => Math.max(s.value.totalTemples - s.value.activeTemples, 0))
const stuFormal = computed(() => rosterData.value.sectors.find(x => x.key === '學界')?.formal ?? 0)
const emptyGroups = computed(() =>
  rosterData.value.functionalGroups.filter(g => g.formal === 0).map(g => g.group)
)
const coreGap = computed(() => Math.max(s.value.coreTargetMin - s.value.coreCount, 0))
</script>

<template>
  <SlideShell
    kicker="01 · 現況總覽"
    title="一頁看懂目前團隊現況"
    right-note="四個重點掌握全貌"
    footer-note="所有數字皆由名冊即時統計，無個人隱私資料"
  >
    <div class="exec-grid">
      <div class="exec-card" style="border-top-color: #f0b449;">
        <div class="e-kicker" style="color: #f0b449;">團隊人數</div>
        <div class="e-hero tabular">
          <span style="color: #f0b449;">{{ s.formalCount }}</span>
          <span class="e-unit">位正式成員</span>
        </div>
        <div class="e-desc">
          公壇共推薦 <strong>{{ s.totalRegistered }} 位</strong>，其中
          <strong>{{ inProgressCount }} 位</strong>正聯繫與面談跟進中。
        </div>
      </div>

      <div class="exec-card" style="border-top-color: #3b82f6;">
        <div class="e-kicker" style="color: #60a5fa;">公壇響應</div>
        <div class="e-hero tabular">
          <span style="color: #60a5fa;">{{ s.activeTemples }} / {{ s.totalTemples }}</span>
          <span class="e-unit">個公壇已推薦</span>
        </div>
        <div class="e-desc">
          目前已響應：<strong>{{ activeTempleNames.join('、') || '尚無' }}</strong>；
          <template v-if="inactiveTemplesCount > 0">
            尚有 <strong>{{ inactiveTemplesCount }} 個公壇</strong>等候舉薦。
          </template>
          <template v-else>
            全數公壇皆已共同響應。
          </template>
        </div>
      </div>

      <div class="exec-card" style="border-top-color: #dc5353;">
        <div class="e-kicker" style="color: #f87171;">當前最大缺口</div>
        <div class="e-hero tabular">
          <span style="color: #f87171;">{{ stuFormal }}</span>
          <span class="e-unit">位學界正式成員</span>
        </div>
        <div class="e-desc">
          <template v-if="stuFormal === 0">
            高中與大專學界尚無正式成員；
          </template>
          <template v-else>
            學界已有 {{ stuFormal }} 位正式成員；
          </template>
          <template v-if="emptyGroups.length > 0">
            <strong>{{ emptyGroups.join('、') }}</strong>目前尚無專責人力。
          </template>
          <template v-else>
            四大功能組皆已有志工進駐。
          </template>
        </div>
      </div>

      <div class="exec-card" style="border-top-color: #10b981;">
        <div class="e-kicker" style="color: #34d399;">幹部傳承梯隊</div>
        <div class="e-hero tabular">
          <span style="color: #34d399;">{{ s.coreCount }} / {{ s.coreTargetMin }}</span>
          <span class="e-unit">位核心策劃</span>
        </div>
        <div class="e-desc">
          核心目標 {{ s.coreTargetMin }}～{{ s.coreTargetMax }} 位
          <template v-if="coreGap > 0">（尚需培育 {{ coreGap }} 位）</template>
          ，目前已有 <strong>{{ s.reserveCount }} 位儲備核心</strong>搭檔學習。
        </div>
      </div>
    </div>
  </SlideShell>
</template>

<style scoped>
.exec-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  height: 382px;
}
.exec-card {
  background: var(--nv-card);
  border: 1px solid var(--nv-border);
  border-top: 4px solid var(--nv-gold);
  border-radius: 14px;
  padding: 22px 26px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.e-kicker {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.04em;
  margin-bottom: 8px;
}
.e-hero {
  display: flex;
  align-items: baseline;
  gap: 10px;
  font-size: 42px;
  font-weight: 800;
  line-height: 1.05;
  margin-bottom: 12px;
}
.e-unit {
  font-size: 16px;
  font-weight: 700;
  color: var(--nv-text);
  opacity: 0.9;
}
.e-desc {
  font-size: 14.5px;
  color: var(--nv-muted);
  line-height: 1.6;
}
.e-desc strong {
  color: var(--nv-text);
  font-weight: 700;
}
</style>
