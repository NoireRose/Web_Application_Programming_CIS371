<script setup lang="ts">
import {computed, ref, watch} from 'vue';
import { useSpotlight } from '../stores/spotlight';
import { useRoute } from 'vue-router';
import { availableStatistics, isBetterStatistic } from '../data/playerStatistics';
const store = useSpotlight();
const route = useRoute();

const selectedPlayerOne = ref('');
const selectedPlayerTwo = ref('');
watch([() => store.players, () => route.query.player], ([players, requested]) => {
  const first = players.find(p => String(p.id) === requested);
  if (first) selectedPlayerOne.value = String(first.id);
  else if (!players.some(p => String(p.id) === selectedPlayerOne.value)) selectedPlayerOne.value = String(players[0]?.id ?? '');
  if (!players.some(p => String(p.id) === selectedPlayerTwo.value) || selectedPlayerTwo.value === selectedPlayerOne.value) selectedPlayerTwo.value = String(players.find(p => String(p.id) !== selectedPlayerOne.value)?.id ?? '');
}, { immediate: true });

const playerOne = computed(() =>
  store.players.find(p => p.id === selectedPlayerOne.value)
);

const playerTwo = computed(() =>
  store.players.find(p => p.id === selectedPlayerTwo.value)
);

const statistics = computed(() =>
  playerOne.value && playerTwo.value ? availableStatistics(playerOne.value, playerTwo.value) : []
);
</script>

<template>
  <main class="page-container compare-page">
    <div class="page-heading">
      <span class="eyebrow">PLAYER ANALYSIS</span>
      <h1>Player Comparison</h1>
      <p>Put two athletes head-to-head and compare their performances.</p>
    </div>

    <section class="comparison-selectors">
      <div class="selector-card">
        <label for="player-one">First Player</label>

        <select id="player-one" v-model="selectedPlayerOne">
          <option
            v-for="player in store.players"
            :key="player.id"
            :value="String(player.id)"
          >
            {{player.name}} - {{player.team}}
          </option>
        </select>

        <div v-if="playerOne" class="selected-player">
          <span class="position-tag">{{playerOne.position}}</span>
          <h2>{{playerOne.name}}</h2>
          <p>{{playerOne.team}}</p>
          <strong v-if="playerOne.number !== null">#{{playerOne.number}}</strong>
        </div>
      </div>

      <div class="versus">VS</div>

      <div class="selector-card">
        <label for="player-two">Second Player</label>

        <select id="player-two" v-model="selectedPlayerTwo">
          <option
            v-for="player in store.players"
            :key="player.id"
            :value="String(player.id)"
          >
            {{player.name}} - {{player.team}}
          </option>
        </select>

        <div v-if="playerTwo" class="selected-player">
          <span class="position-tag">{{playerTwo.position}}</span>
          <h2>{{playerTwo.name}}</h2>
          <p>{{playerTwo.team}}</p>
          <strong v-if="playerTwo.number !== null">#{{playerTwo.number}}</strong>
        </div>
      </div>
    </section>

    <section v-if="playerOne && playerTwo" class="comparison-results">
      <h2>Statistical Comparison</h2>

      <div class="comparison-table">
        <div class="comparison-row table-heading">
          <span>{{playerOne.name}}</span>
          <span>Statistic</span>
          <span>{{playerTwo.name}}</span>
        </div>

        <div
          v-for="stat in statistics"
          :key="stat.key"
          class="comparison-row"
        >
          <strong :class="{ winner: isBetterStatistic(playerOne[stat.key], playerTwo[stat.key], stat.direction) }">{{playerOne[stat.key]?.toLocaleString() ?? '—'}}</strong>
          <span>{{stat.label}}</span>
          <strong :class="{ winner: isBetterStatistic(playerTwo[stat.key], playerOne[stat.key], stat.direction) }">{{playerTwo[stat.key]?.toLocaleString() ?? '—'}}</strong>
        </div>
        <p v-if="!statistics.length">No statistics available for these players.</p>
      </div>

      <p v-if="playerOne.id === playerTwo.id" class="comparison-note">
        Select two different players to compare their performances.
      </p>
    </section>
  </main>
</template>
