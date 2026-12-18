<script setup lang="ts">
import { computed } from 'vue'
import { useRosterData } from '../composables/useRosterData'

const { rosterData } = useRosterData()

const titleColors = ['#3b82f6', '#e5a93b', '#10b981', '#8b5cf6', '#64748b', '#64748b']
const classColors = ['#e5a93b', '#10b981', '#3b82f6', '#3b82f6', '#8b5cf6', '#94a3b8']

const tabs = computed(() => {
  const s = rosterData.value.summary
  const titles = [...rosterData.value.titles].filter(t => t.formal > 0).sort((a, b) => b.formal - a.formal)
  const classes = [...rosterData.value.classes].filter(c => c.formal > 0).sort((a, b) => b.formal - a.formal)

  return [
    {
      id: 'title',
      label: `目前天職 (${s.formalCount} 位)`,
      items: titles.map((t, i) => ({ label: t.name, value: t.formal, color: titleColors[i % titleColors.length] })),
    },
    {
      id: 'class',
      label: `實際適用班程 (${s.formalCount} 位)`,
      items: classes.map((c, i) => ({ label: c.name, value: c.formal, color: classColors[i % classColors.length] })),
    },
  ]
})
</script>

<template>
  <SlideShell
    kicker="08 · 道場資歷"
    title="正式成員天職與班程分佈"
    right-note="切換「天職」或「班程」維度"
    footer-note="講師 2 位、壇主 1 位、講員 1 位，道務骨幹穩定"
  >
    <TabBarChart :tabs="tabs" />
  </SlideShell>
</template>
