<script setup lang="ts">
import {computed, ref} from 'vue';
import { useSpotlight } from '../stores/spotlight';
const store = useSpotlight();
import PlayerCard from '../components/PlayerCard.vue';

const searchQuery = ref('');
const selectedPosition = ref('All');

const positions = computed(() => ['All', ...new Set(store.players.map(p => p.position))]);
const selectedTeam = ref('All');
const teams = computed(() => ['All', ...[...new Set(store.players.map(p => p.team))].sort()]);

const filteredPlayers = computed(() => {
  return store.players.filter(player => {
    const matchesSearch =
      player.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      player.team.toLowerCase().includes(searchQuery.value.toLowerCase());

    const matchesPosition =
      selectedPosition.value === 'All' ||
      player.position === selectedPosition.value;

    return matchesSearch && matchesPosition && (selectedTeam.value === 'All' || player.team === selectedTeam.value);
  });
});
</script>

<template>
  <main class="page-container players-page">
    <div class="page-heading">
      <span class="eyebrow">ATHLETE DIRECTORY</span>
      <h1>Explore Players</h1>
      <p>Discover Division II football players and their statistics.</p>
    </div>

    <section class="player-filters">
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Search players or teams..."
        aria-label="Search players or teams"
      />

      <select v-model="selectedPosition" aria-label="Filter by position">
        <option
          v-for="position in positions"
          :key="position"
          :value="position"
        >
          {{position === 'All' ? 'All Positions' : position}}
        </option>
      </select>
      <select v-model="selectedTeam" aria-label="Filter by team"><option v-for="team in teams" :key="team" :value="team">{{ team === 'All' ? 'All Teams' : team }}</option></select>
    </section>

    <div v-if="!store.playersLoading && !store.catalogError" class="results-heading">
      <h2>Player Directory</h2>
      <span>{{filteredPlayers.length}} players found</span>
    </div>

    <p v-if="store.playersLoading" class="notice">Loading players…</p>
    <p v-else-if="store.catalogError" class="error" role="alert">Unable to load players: {{ store.catalogError }}</p>
    <section v-else-if="filteredPlayers.length" class="player-grid">
      <PlayerCard
        v-for="player in filteredPlayers"
        :key="player.id"
        :player="player"
      />
    </section>

    <div v-else-if="store.players.length" class="empty-results">
      <h3>No players found!</h3>
      <p>Change your search filter.</p>
    </div>
    <div v-else class="empty-results">
      <h3>No players available</h3>
      <p>The player catalog is empty.</p>
    </div>
  </main>
</template>
