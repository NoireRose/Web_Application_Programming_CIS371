<script setup lang="ts">
import { computed, ref } from 'vue';
import { useSpotlight } from '../stores/spotlight';
const store = useSpotlight();
const categories = [{ key: 'passingYards', label: 'Passing yards' }, { key: 'rushingYards', label: 'Rushing yards' }, { key: 'receivingYards', label: 'Receiving yards' }, { key: 'touchdowns', label: 'Touchdowns' }] as const;
const category = ref<typeof categories[number]['key']>('passingYards');
const leaders = computed(() => [...store.players].filter(p => (p[category.value] ?? 0) > 0).sort((a,b) => (b[category.value] ?? 0) - (a[category.value] ?? 0) || a.name.localeCompare(b.name)));
</script>
<template>
  <main class="page-container"><div class="page-heading"><span class="eyebrow">STATISTICAL LEADERS</span><h1>Leaderboards</h1><p>See the leaders in the available player catalog.</p></div>
    <section class="player-filters"><label for="category">Statistic</label><select id="category" v-model="category"><option v-for="item in categories" :key="item.key" :value="item.key">{{ item.label }}</option></select></section>
    <div class="table-scroll"><table class="leader-table"><thead><tr><th scope="col">Rank</th><th scope="col">Player</th><th scope="col">Team</th><th scope="col">Position</th><th scope="col">{{ categories.find(c => c.key === category)?.label }}</th></tr></thead><tbody><tr v-for="(p, i) in leaders" :key="p.id"><td>{{ i + 1 }}</td><td>{{ p.name }}</td><td>{{ p.team }}</td><td>{{ p.position }}</td><td>{{ p[category]?.toLocaleString() }}</td></tr></tbody></table></div>
    <p v-if="!leaders.length && !store.playersLoading">No statistics available for this category.</p>
  </main>
</template>
