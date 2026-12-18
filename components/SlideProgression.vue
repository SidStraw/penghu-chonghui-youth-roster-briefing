<template>
  <SlideShell
    kicker="03 · 組織章程（二）"
    title="學齡自動升級與道場班程銜接"
    right-note="每年 9 月 1 日自動換算學齡"
    footer-note="從國小啟蒙一路銜接至學界與社會界五年研究班"
  >
    <div class="prog-panel">
      <div class="ladder">
        <div class="step" style="height: 108px; border-color: rgba(148,163,184,0.45); background: rgba(148,163,184,0.08);">
          <div class="s-age" style="color: #94a3b8;">未滿 6 歲</div>
          <div class="s-name">學齡前</div>
          <div class="s-desc">隨壇照顧</div>
        </div>

        <div class="step" style="height: 146px; border-color: rgba(52,211,153,0.5); background: rgba(16,185,129,0.08);">
          <div class="s-age" style="color: #34d399;">國小 1–3 年級</div>
          <div class="s-name">小小天使班</div>
          <div class="s-desc">孝悌與啟蒙</div>
        </div>

        <div class="step" style="height: 184px; border-color: rgba(52,211,153,0.65); background: rgba(16,185,129,0.12);">
          <div class="s-age" style="color: #34d399;">國小 4–6 年級</div>
          <div class="s-name">小天使班</div>
          <div class="s-desc">禮儀與經典</div>
        </div>

        <div class="step" style="height: 222px; border-color: #34d399; background: rgba(16,185,129,0.16);">
          <div class="s-age" style="color: #34d399;">國中 1–3 年級</div>
          <div class="s-name">青少年班</div>
          <div class="s-desc">志工體驗・品格</div>
        </div>

        <div class="step" style="height: 262px; border-color: #60a5fa; background: rgba(59,130,246,0.13);">
          <div class="s-age" style="color: #60a5fa;">高中 1–3 年級</div>
          <div class="s-name">轉入學界</div>
          <div class="s-desc">新民 ／ 至善班</div>
        </div>

        <div class="step" style="height: 304px; border-color: #f0b449; background: rgba(240,180,73,0.13);">
          <div class="s-age" style="color: #f0b449;">18 歲以上</div>
          <div class="s-name">大專／社會界</div>
          <div class="s-desc">五年研究班<br/>講培・考核・講師班</div>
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
  padding: 26px 24px 22px;
  height: 382px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}
.ladder {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 12px;
  align-items: end;
  border-bottom: 1.5px solid rgba(255, 255, 255, 0.14);
  padding-bottom: 12px;
}
.step {
  border: 1.5px solid var(--nv-border);
  border-radius: 10px;
  padding: 14px 10px;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  text-align: center;
}
.s-age {
  font-size: 11.5px;
  font-weight: 700;
  margin-bottom: 8px;
}
.s-name {
  font-size: 16px;
  font-weight: 800;
  color: var(--nv-text);
  margin-bottom: 8px;
  line-height: 1.25;
}
.s-desc {
  font-size: 11.5px;
  color: var(--nv-muted);
  line-height: 1.45;
}
</style>
