<script setup lang="ts">
import {computed} from 'vue';
import { useSpotlight } from '../stores/spotlight';
const store = useSpotlight();
import PlayerCard from '../components/PlayerCard.vue';

const featuredPlayers = computed(() => store.players.slice(0, 3));
const totalPlayers = computed(() => store.players.length);
const totalTeams = computed(() => new Set(store.players.map(p => p.team)).size);
const topPasser = computed(() =>
  [...store.players].filter(p => p.passingYards !== null).sort((a, b) => (b.passingYards ?? 0) - (a.passingYards ?? 0))[0]
);

const topRusher = computed(() =>
  [...store.players].filter(p => p.rushingYards !== null).sort((a, b) => (b.rushingYards ?? 0) - (a.rushingYards ?? 0))[0]
);
</script>

<template>
  <main class="home-page">
    <section class="hero">
      <div class="hero-content">
        <span class="eyebrow">DIVISION II FOOTBALL</span>

        <h1>
          THE NEXT LEVEL OF
          <span>DIVISION II FOOTBALL.</span>
        </h1>

        <p>
          Discover standout athletes, explore player statistics,
          and recognize the talent across Division II football.
        </p>

        <div class="hero-buttons">
          <RouterLink to="/players" class="btn btn-primary">
            Explore Players
          </RouterLink>

          <RouterLink to="/compare" class="btn btn-outline">
            Compare Players
          </RouterLink>
        </div>
      </div>
    </section>

    <section class="overview-section">
      <div class="section-heading">
        <div>
          <span class="eyebrow">THE NUMBERS</span>
          <h2>Division II Overview</h2>
        </div>
      </div>

      <div class="overview-grid">
        <div class="overview-card">
          <span>Players Listed</span>
          <strong>{{totalPlayers}}</strong>
        </div>

        <div class="overview-card">
          <span>Teams Represented</span>
          <strong>{{totalTeams}}</strong>
        </div>

        <div class="overview-card">
          <span>Featured Passer</span>
          <strong>{{topPasser?.passingYards?.toLocaleString() ?? '—'}}</strong>
          <small>{{topPasser?.name}}</small>
        </div>

        <div class="overview-card">
          <span>Featured Rusher</span>
          <strong>{{topRusher?.rushingYards?.toLocaleString() ?? '—'}}</strong>
          <small>{{topRusher?.name}}</small>
        </div>
      </div>
    </section>

    <section class="featured-section">
      <div class="section-heading">
        <div>
          <span class="eyebrow">ATHLETES TO WATCH</span>
          <h2>Featured Players</h2>
        </div>

        <RouterLink to="/players" class="view-all">
          View All Players ->
        </RouterLink>
      </div>

      <div class="player-grid">
        <PlayerCard
          v-for="player in featuredPlayers"
          :key="player.id"
          :player="player"
        />
      </div>
    </section>

    <section class="spotlight-banner">
      <div>
        <span class="eyebrow">PLAYER ANALYSIS</span>
        <h2>Who's Better?</h2>
        <p>
          Compare Division II athletes using their individual
          season statistics.
        </p>
      </div>

      <RouterLink to="/compare" class="btn btn-primary">
        Start Comparing ->
      </RouterLink>
    </section>
  </main>
</template>
