<script setup lang="ts">
import { useRosterData } from '../composables/useRosterData'

const { rosterData } = useRosterData()
</script>

<template>
  <SlideShell
    kicker="09 · 報表與維護運作"
    title="這份名冊在做什麼？維護者平常在忙什麼？"
    right-note="一表驅動全隊運作"
    footer-note="只需維護唯一的《總名冊》，其餘分頁與統計皆自動同步"
  >
    <div class="sys-grid">
      <!-- Left: Pure HTML/CSS Flowchart (Zero SVG text scaling issues) -->
      <div class="sys-panel">
        <div class="panel-label">報表運作方式</div>
        <div class="flow-stack">
          <div class="node node-muted">
            <div class="n-title">各公壇提報推薦人選</div>
            <div class="n-sub">涵蓋 {{ rosterData.summary.totalTemples }} 個公壇人才來源</div>
          </div>

          <div class="arrow-down">↓</div>

          <div class="node node-gold">
            <div class="n-title gold">總名冊（唯一維護主表）</div>
            <div class="n-sub">待聯繫 → 已面談 → 已納入正式名冊</div>
          </div>

          <div class="branch-arrows">
            <span>↓</span>
            <span>↓</span>
            <span>↓</span>
          </div>

          <div class="branch-row">
            <div class="mini-node" style="border-color: rgba(240,180,73,0.55); background: rgba(240,180,73,0.08);">
              <div class="m-title" style="color: #f0b449;">社會界名冊</div>
              <div class="m-sub">社會青年</div>
            </div>
            <div class="mini-node" style="border-color: rgba(96,165,250,0.55); background: rgba(59,130,246,0.1);">
              <div class="m-title" style="color: #60a5fa;">學界名冊</div>
              <div class="m-sub">大專／高中</div>
            </div>
            <div class="mini-node" style="border-color: rgba(52,211,153,0.55); background: rgba(16,185,129,0.1);">
              <div class="m-title" style="color: #34d399;">青少年名冊</div>
              <div class="m-sub">國中／國小</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Right: Maintainer 3 Tasks -->
      <div class="tasks-col">
        <div class="task-card">
          <div class="t-num">01</div>
          <div>
            <div class="t-title">追蹤每位推薦人選</div>
            <div class="t-desc">統一登錄各公壇名單，掌握聯繫、面談與納入進度。</div>
          </div>
        </div>
        <div class="task-card">
          <div class="t-num">02</div>
          <div>
            <div class="t-title">維護每年 9/1 自動升級</div>
            <div class="t-desc">新學年度自動換算國中小年級與對應班程，免重複修改。</div>
          </div>
        </div>
        <div class="task-card">
          <div class="t-num">03</div>
          <div>
            <div class="t-title">盤點組別缺口與幹部傳承</div>
            <div class="t-desc">即時呈現功能組人力、天職班程與雙人備位梯隊現況。</div>
          </div>
        </div>
      </div>
    </div>
  </SlideShell>
</template>

<style scoped>
.sys-grid {
  display: grid;
  grid-template-columns: 1.15fr 1fr;
  gap: 18px;
  height: 382px;
}
.sys-panel {
  background: var(--nv-card);
  border: 1px solid var(--nv-border);
  border-radius: 14px;
  padding: 18px 22px;
  display: flex;
  flex-direction: column;
}
.panel-label {
  font-size: 13px;
  font-weight: 700;
  color: var(--nv-gold);
  margin-bottom: 12px;
}
.flow-stack {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}
.node {
  width: 86%;
  border-radius: 10px;
  padding: 11px 16px;
  text-align: center;
}
.node-muted {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.2);
}
.node-gold {
  width: 94%;
  background: rgba(240, 180, 73, 0.12);
  border: 1.5px solid var(--nv-gold);
}
.n-title {
  font-size: 15px;
  font-weight: 800;
  color: var(--nv-text);
  margin-bottom: 3px;
}
.n-title.gold {
  color: var(--nv-gold);
  font-size: 16px;
}
.n-sub {
  font-size: 12px;
  color: var(--nv-muted);
}
.arrow-down {
  font-size: 18px;
  color: var(--nv-gold);
  line-height: 1.3;
  margin: 4px 0;
  font-weight: 700;
}
.branch-arrows {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  text-align: center;
  color: var(--nv-gold);
  font-size: 17px;
  font-weight: 700;
  margin: 4px 0;
}
.branch-row {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}
.mini-node {
  border: 1px solid var(--nv-border);
  border-radius: 9px;
  padding: 10px 8px;
  text-align: center;
}
.m-title {
  font-size: 13.5px;
  font-weight: 800;
  margin-bottom: 2px;
}
.m-sub {
  font-size: 11.5px;
  color: var(--nv-muted);
}

.tasks-col {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 12px;
}
.task-card {
  flex: 1;
  background: var(--nv-card);
  border: 1px solid var(--nv-border);
  border-left: 3px solid var(--nv-gold);
  border-radius: 12px;
  padding: 16px 18px;
  display: flex;
  align-items: center;
  gap: 16px;
}
.t-num {
  font-size: 24px;
  font-weight: 800;
  color: var(--nv-gold);
  line-height: 1;
  flex-shrink: 0;
}
.t-title {
  font-size: 16px;
  font-weight: 700;
  color: var(--nv-text);
  margin-bottom: 4px;
}
.t-desc {
  font-size: 13px;
  color: var(--nv-muted);
  line-height: 1.5;
}
</style>
