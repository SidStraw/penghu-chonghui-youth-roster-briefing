<script setup lang="ts">
import { computed } from 'vue'
import { useRosterData } from '../composables/useRosterData'

const { rosterData } = useRosterData()

const stuFormal = computed(() => rosterData.value.sectors.find(x => x.key === '學界')?.formal ?? 0)
const emptyGroups = computed(() =>
  rosterData.value.functionalGroups.filter(g => g.formal === 0).map(g => g.group)
)
const inactiveTemples = computed(() =>
  rosterData.value.temples.filter(t => t.total === 0).map(t => t.temple)
)
</script>

<template>
  <SlideShell
    kicker="11 · 懇請前賢協助"
    title="我們正在找這些人，懇請各壇前賢共同舉薦"
    right-note="每一份推薦都是道場的希望"
    footer-note="澎湖崇慧青少年界｜感謝各位前賢慈悲護持"
  >
    <div class="guide-wrap">
      <div class="target-grid">
        <div class="t-card" style="border-top-color: #10b981;">
          <div class="t-badge" style="color: #34d399; background: rgba(16,185,129,0.14);">道苗培育</div>
          <div class="t-title">國中小孩子</div>
          <div class="t-age">國小 1～6 年級・國中生</div>
          <div class="t-desc">
            進入小小天使班、小天使班或青少年班，由學長姐陪伴品格學習與志工體驗，免負擔組務壓力。
          </div>
        </div>

        <div class="t-card" style="border-top-color: #3b82f6;">
          <div class="t-badge" style="color: #60a5fa; background: rgba(59,130,246,0.16);">
            {{ stuFormal === 0 ? '目前最缺・0 位' : `目前 ${stuFormal} 位` }}
          </div>
          <div class="t-title">高中・大專青年</div>
          <div class="t-age">學界承上啟下梯隊</div>
          <div class="t-desc">
            最能陪伴國中小學員的大哥哥、大姊姊，參與活動執行支援，讓團隊年齡層自然銜接不斷層。
          </div>
        </div>

        <div class="t-card" style="border-top-color: #f0b449;">
          <div class="t-badge" style="color: #f0b449; background: rgba(240,180,73,0.16);">志工骨幹</div>
          <div class="t-title">熱心社會青年</div>
          <div class="t-age">
            {{ emptyGroups.length > 0 ? `急需：${emptyGroups.join('、')}` : '各功能組皆歡迎加入' }}
          </div>
          <div class="t-desc">
            特別歡迎喜歡關懷家庭、聯繫家長，或擅長活動拍照錄影與行政協助的青年道親一起分擔隊務。
          </div>
        </div>
      </div>

      <div class="how-banner">
        <div class="how-left">
          <div class="how-title">怎麼推薦最方便？</div>
          <div class="how-desc">
            直接告知<strong>各公壇壇主</strong>或<strong>志工隊聯絡窗口</strong>即可，後續將由維護幹部統一聯繫關懷與安排面談。
            <template v-if="inactiveTemples.length > 0">
              誠摯邀請 <strong>{{ inactiveTemples.join('、') }}</strong> 共同舉薦！
            </template>
          </div>
        </div>
        <div class="how-pill">
          <div class="hp-top">請前賢放心</div>
          <div class="hp-sub">講師壇主帶領・雙人備位・分齡陪伴</div>
        </div>
      </div>
    </div>
  </SlideShell>
</template>

<style scoped>
.guide-wrap {
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: 382px;
}
.target-grid {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}
.t-card {
  background: var(--nv-card);
  border: 1px solid var(--nv-border);
  border-top: 4px solid var(--nv-gold);
  border-radius: 14px;
  padding: 20px 20px;
  display: flex;
  flex-direction: column;
}
.t-badge {
  align-self: flex-start;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  margin-bottom: 10px;
}
.t-title {
  font-size: 22px;
  font-weight: 800;
  color: var(--nv-text);
  margin-bottom: 4px;
}
.t-age {
  font-size: 13px;
  font-weight: 700;
  color: var(--nv-gold);
  margin-bottom: 12px;
}
.t-desc {
  font-size: 13.5px;
  color: var(--nv-muted);
  line-height: 1.6;
}

.how-banner {
  background: rgba(240, 180, 73, 0.09);
  border: 1.5px solid rgba(240, 180, 73, 0.45);
  border-radius: 14px;
  padding: 16px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}
.how-title {
  font-size: 16px;
  font-weight: 800;
  color: var(--nv-gold);
  margin-bottom: 4px;
}
.how-desc {
  font-size: 13.5px;
  color: var(--nv-text);
  line-height: 1.55;
}
.how-desc strong {
  color: var(--nv-gold);
  font-weight: 700;
}
.how-pill {
  flex-shrink: 0;
  background: var(--nv-card);
  border: 1px solid var(--nv-border);
  border-radius: 10px;
  padding: 10px 16px;
  text-align: center;
}
.hp-top {
  font-size: 13px;
  font-weight: 800;
  color: #34d399;
  margin-bottom: 2px;
}
.hp-sub {
  font-size: 11.5px;
  color: var(--nv-muted);
  white-space: nowrap;
}
</style>
