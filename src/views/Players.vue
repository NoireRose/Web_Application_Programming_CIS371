<script setup lang="ts">
import {computed, ref} from 'vue';
import {players} from '../data/players';
import PlayerCard from '../components/PlayerCard.vue';

const searchQuery = ref('');
const selectedPosition = ref('All');

const positions = ['All', 'QB', 'RB', 'WR', 'LB'];

const filteredPlayers = computed(() => {
  return players.filter(player => {
    const matchesSearch =
      player.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      player.team.toLowerCase().includes(searchQuery.value.toLowerCase());

    const matchesPosition =
      selectedPosition.value === 'All' ||
      player.position === selectedPosition.value;

    return matchesSearch && matchesPosition;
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
    </section>

    <div class="results-heading">
      <h2>Player Directory</h2>
      <span>{{filteredPlayers.length}} players found</span>
    </div>

    <section v-if="filteredPlayers.length" class="player-grid">
      <PlayerCard
        v-for="player in filteredPlayers"
        :key="player.id"
        :player="player"
      />
    </section>

    <div v-else class="empty-results">
      <h3>No players found!</h3>
      <p>Change your search filter.</p>
    </div>
  </main>
</template>
