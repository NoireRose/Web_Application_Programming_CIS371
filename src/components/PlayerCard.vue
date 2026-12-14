<script setup lang="ts">
import type {Player} from '../types/Player';

import { computed, ref } from 'vue';
import { useSpotlight } from '../stores/spotlight';
import { availableStatistics } from '../data/playerStatistics';
const store = useSpotlight();
const props = defineProps<{
  player: Player;
}>();
const saved = computed(() => store.favorites.some(f => f.playerId === props.player.id));
const statistics = computed(() => availableStatistics(props.player));
const busy = ref(false);
const error = ref('');
async function toggleFavorite() {
  busy.value = true; error.value = '';
  try { if (saved.value) await store.removeFavorite(props.player.id); else await store.addFavorite(props.player.id); }
  catch (e) { error.value = e instanceof Error ? e.message : 'Unable to save player.'; }
  finally { busy.value = false; }
}
</script>

<template>
  <div class="player-card">
    <div class="player-card-top">
      <div class="player-card-info">
        <span v-if="player.number !== null" class="player-number">#{{player.number}}</span>
        <span class="position-tag">{{player.position}}</span>
      </div>
      <button v-if="store.user" type="button" class="favorite-star" :class="{ 'is-saved': saved }"
        :aria-label="`Favorite ${player.name}`" :title="saved ? 'Remove from favorites' : 'Add to favorites'"
        :aria-pressed="saved" :disabled="busy || store.favoritesLoading || !!store.privateError" @click="toggleFavorite">
        <span aria-hidden="true">★</span>
      </button>
      <RouterLink v-else class="favorite-star" to="/login" :aria-label="`Sign in to add ${player.name} to favorites`">
        <span aria-hidden="true">★</span>
      </RouterLink>
    </div>

    <h3>{{player.name}}</h3>
    <p class="player-team">{{player.team}}</p>

    <div v-if="statistics.length" class="player-stats">
      <div v-for="stat in statistics" :key="stat.key">
        <strong>{{player[stat.key]?.toLocaleString()}}</strong>
        <span>{{stat.label}}</span>
      </div>
    </div>
    <p v-else>No statistics available.</p>

    <RouterLink :to="{ path: '/compare', query: { player: player.id } }" class="card-link">
      Compare Players →
    </RouterLink>
    <p v-if="error" role="alert" class="error">{{ error }}</p>
  </div>
</template>
