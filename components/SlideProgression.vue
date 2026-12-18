<script setup lang="ts">
import { computed } from 'vue'
import { useRosterData } from '../composables/useRosterData'

const { rosterData } = useRosterData()

function classStat(name: string) {
  const c = rosterData.value.classes.find(x => x.name === name)
  return { formal: c?.formal ?? 0, pending: Math.max((c?.total ?? 0) - (c?.formal ?? 0), 0) }
}

function sectorStat(key: string) {
  const s = rosterData.value.sectors.find(x => x.key === key)
  return { formal: s?.formal ?? 0, pending: (s?.pendingContact ?? 0) + (s?.interviewed ?? 0) }
}

const littleAngel = computed(() => classStat('小小天使班'))
const angel = computed(() => classStat('小天使班'))
const youth = computed(() => classStat('青少年班'))
const student = computed(() => sectorStat('學界'))
const society = computed(() => sectorStat('社會界'))

function badgeText(stat: { formal: number; pending: number }) {
  if (stat.formal === 0 && stat.pending === 0) return '目前 0 位'
  if (stat.pending > 0) return `正式 ${stat.formal}・跟進 ${stat.pending}`
  return `正式 ${stat.formal} 位`
}
</script>

<template>
  <SlideShell
    kicker="04 · 組織章程（二）"
    title="學齡自動升級與目前各階段人數"
    right-note="每年 9 月 1 日自動換算學齡"
    footer-note="階梯底部同步顯示目前各階段正式與跟進人數，一眼看出缺口"
  >
    <div class="prog-panel">
      <div class="ladder">
        <div class="step" style="height: 128px; border-color: rgba(148,163,184,0.45); background: rgba(148,163,184,0.08);">
          <div class="s-age" style="color: #94a3b8;">未滿 6 歲</div>
          <div class="s-name">學齡前</div>
          <div class="s-desc">隨壇照顧</div>
          <div class="s-pill muted">免列名冊</div>
        </div>

        <div class="step" style="height: 162px; border-color: rgba(52,211,153,0.5); background: rgba(16,185,129,0.08);">
          <div class="s-age" style="color: #34d399;">國小 1–3 年級</div>
          <div class="s-name">小小天使班</div>
          <div class="s-desc">孝悌與啟蒙</div>
          <div class="s-pill tabular" :class="{ zero: littleAngel.formal + littleAngel.pending === 0 }">
            {{ badgeText(littleAngel) }}
          </div>
        </div>

        <div class="step" style="height: 196px; border-color: rgba(52,211,153,0.65); background: rgba(16,185,129,0.12);">
          <div class="s-age" style="color: #34d399;">國小 4–6 年級</div>
          <div class="s-name">小天使班</div>
          <div class="s-desc">禮儀與經典</div>
          <div class="s-pill tabular" :class="{ zero: angel.formal + angel.pending === 0 }">
            {{ badgeText(angel) }}
          </div>
        </div>

        <div class="step" style="height: 232px; border-color: #34d399; background: rgba(16,185,129,0.16);">
          <div class="s-age" style="color: #34d399;">國中 1–3 年級</div>
          <div class="s-name">青少年班</div>
          <div class="s-desc">志工體驗・品格</div>
          <div class="s-pill tabular" :class="{ zero: youth.formal + youth.pending === 0 }">
            {{ badgeText(youth) }}
          </div>
        </div>

        <div class="step" style="height: 270px; border-color: #60a5fa; background: rgba(59,130,246,0.13);">
          <div class="s-age" style="color: #60a5fa;">高中 ／ 大專</div>
          <div class="s-name">轉入學界</div>
          <div class="s-desc">新民 ／ 至善班</div>
          <div class="s-pill tabular" :class="{ zero: student.formal === 0 }">
            {{ badgeText(student) }}
          </div>
        </div>

        <div class="step" style="height: 312px; border-color: #f0b449; background: rgba(240,180,73,0.13);">
          <div class="s-age" style="color: #f0b449;">18 歲以上</div>
          <div class="s-name">社會界</div>
          <div class="s-desc">五年研究班<br />講培・考核・講師班</div>
          <div class="s-pill tabular gold-pill">
            {{ badgeText(society) }}
          </div>
        </div>
      </div>
    </div>
  </SlideShell>
</template>

<style scoped>
.prog-panel {
  background: var(--nv-card);
  border: 1px solid var(--nv-border);
  border-radius: 14px;
  padding: 24px 22px 20px;
  height: 382px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}
.ladder {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 11px;
  align-items: end;
  border-bottom: 1.5px solid rgba(255, 255, 255, 0.14);
  padding-bottom: 12px;
}
.step {
  border: 1.5px solid var(--nv-border);
  border-radius: 10px;
  padding: 12px 8px;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  text-align: center;
}
.s-age {
  font-size: 11.5px;
  font-weight: 700;
  margin-bottom: 6px;
}
.s-name {
  font-size: 15.5px;
  font-weight: 800;
  color: var(--nv-text);
  margin-bottom: 6px;
  line-height: 1.25;
}
.s-desc {
  font-size: 11.5px;
  color: var(--nv-muted);
  line-height: 1.4;
}
.s-pill {
  margin-top: auto;
  padding: 3px 6px;
  border-radius: 999px;
  background: rgba(16, 185, 129, 0.22);
  color: #34d399;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
}
.s-pill.gold-pill {
  background: rgba(240, 180, 73, 0.22);
  color: #f0b449;
}
.s-pill.zero {
  background: rgba(220, 83, 83, 0.18);
  color: #f87171;
}
.s-pill.muted {
  background: rgba(148, 163, 184, 0.16);
  color: #94a3b8;
}
</style>
