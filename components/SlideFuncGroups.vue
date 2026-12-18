<script setup lang="ts">
import { computed } from 'vue'
import { useRosterData } from '../composables/useRosterData'

const { rosterData } = useRosterData()

const groupItems = computed(() => {
  const s = rosterData.value.summary
  const fg = rosterData.value.functionalGroups
  const get = (name: string) => fg.find(x => x.group === name)?.formal ?? 0

  return [
    { label: '未分組待分配', value: s.unassignedVolunteersCount, color: '#dc5353' },
    { label: '行政總務組', value: get('行政總務組'), color: '#e5a93b' },
    { label: '道務組', value: get('道務組'), color: '#10b981' },
    { label: '成全組', value: get('成全組'), color: '#3b82f6' },
    { label: '影音紀錄組', value: get('影音紀錄組'), color: '#8b5cf6' },
  ]
})

const rateText = computed(() => `${(rosterData.value.summary.groupingRate * 100).toFixed(1)}%`)
const descText = computed(() => {
  const s = rosterData.value.summary
  return `已分組 ${s.assignedVolunteersCount} 位（道務組、行政總務組）；社會界尚有 ${s.unassignedVolunteersCount} 位未分組待分配，成全組與影音紀錄組目前待補強。`
})
</script>

<template>
  <SlideShell
    kicker="05 · 功能組別"
    title="志工分組配置現況"
    :right-note="`母數為社會界與學界志工 ${rosterData.summary.formalVolunteersCount} 位`"
    footer-note="青少年學員 1 位為培育對象，免列功能組"
  >
    <InteractiveBarSlide
      :items="groupItems"
      :max-value="Math.max(rosterData.summary.formalVolunteersCount, 1)"
      :fixed-right-hero="rateText"
      fixed-right-title="分組配置達成率"
      :fixed-right-desc="descText"
    />
  </SlideShell>
</template>
