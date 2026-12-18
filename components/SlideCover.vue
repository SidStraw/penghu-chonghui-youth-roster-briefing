<script setup lang="ts">
import { computed } from 'vue'
import { useRosterData } from '../composables/useRosterData'

const { rosterData } = useRosterData()
const s = computed(() => rosterData.value.summary)
const inProgress = computed(() => s.value.pendingContactCount + s.value.interviewedCount)
const displayYear = computed(() => {
  const m = String(rosterData.value.meta?.generatedAt || '').match(/^(\d{4})/)
  return m ? m[1] : String(new Date().getFullYear())
})
</script>

<template>
  <SlideShell is-cover footer-note="澎湖崇慧青少年界">
    <div class="cover-wrap">
      <div class="cover-badge">{{ displayYear }} 成員編制與組織章程</div>
      <h1 class="cover-title">
        澎湖崇慧<span class="gold">青少年界</span><br />
        成員編制與現況
      </h1>
      <p class="cover-sub">
        以正式名冊與推薦人才庫為基礎，一次掌握運作架構、組織章程、功能組配置與各公壇分佈。
      </p>

      <div class="kpi-row">
        <div class="kpi-box">
          <div class="kpi-num tabular">{{ s.totalRegistered }}</div>
          <div class="kpi-lbl">公壇推薦總人數</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-num tabular">{{ s.formalCount }}</div>
          <div class="kpi-lbl">已納入正式名冊</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-num tabular" style="color: #60a5fa;">{{ inProgress }}</div>
          <div class="kpi-lbl">聯繫／面談跟進中</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-num tabular" style="color: #34d399;">{{ s.activeTemples }} / {{ s.totalTemples }}</div>
          <div class="kpi-lbl">已參與公壇數</div>
        </div>
      </div>
    </div>
  </SlideShell>
</template>

<style scoped>
.cover-wrap {
  padding-left: 16px;
}
.cover-badge {
  display: inline-block;
  padding: 5px 16px;
  border-radius: 999px;
  border: 1.5px solid var(--nv-gold);
  color: var(--nv-gold);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.05em;
  margin-bottom: 20px;
}
.cover-title {
  margin: 0 0 14px;
  font-size: 54px;
  font-weight: 800;
  line-height: 1.18;
  color: var(--nv-text);
}
.gold {
  color: var(--nv-gold);
}
.cover-sub {
  margin: 0 0 30px;
  font-size: 16px;
  color: var(--nv-muted);
  max-width: 780px;
  line-height: 1.5;
}
.kpi-row {
  display: flex;
  gap: 16px;
}
.kpi-box {
  width: 172px;
  background: var(--nv-card);
  border: 1px solid var(--nv-border);
  border-radius: 12px;
  padding: 16px 18px;
}
.kpi-num {
  font-size: 32px;
  font-weight: 800;
  color: var(--nv-gold);
  line-height: 1.15;
  margin-bottom: 4px;
}
.kpi-lbl {
  font-size: 13px;
  color: var(--nv-muted);
}
</style>
