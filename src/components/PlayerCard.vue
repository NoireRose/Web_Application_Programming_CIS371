<script setup lang="ts">
import type {Player} from '../types/Player';

import { computed, ref } from 'vue';
import { useSpotlight } from '../stores/spotlight';
const store = useSpotlight();
const props = defineProps<{
  player: Player;
}>();
const saved = computed(() => store.favorites.some(f => f.playerId === props.player.id));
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
      <span class="player-number">#{{player.number}}</span>
      <span class="position-tag">{{player.position}}</span>
    </div>

    <h3>{{player.name}}</h3>
    <p class="player-team">{{player.team}}</p>

    <div class="player-stats">
      <div>
        <strong>{{player.touchdowns}}</strong>
        <span>TDs</span>
      </div>

      <div>
        <strong>{{player.position === 'QB' ? player.passingYards : player.position === 'RB' ? player.rushingYards : player.position === 'WR' ? player.receivingYards : player.passingYards + player.rushingYards + player.receivingYards}}</strong>
        <span>
          {{
            player.position === 'QB' ? 'Pass YDS' :
            player.position === 'RB' ? 'Rush YDS' :
            player.position === 'WR' ? 'Rec YDS' :
            'YDS'
          }}
        </span>
      </div>
    </div>

    <RouterLink :to="{ path: '/compare', query: { player: player.id } }" class="card-link">
      Compare Players →
    </RouterLink>
    <button v-if="store.user" class="btn btn-outline favorite-button" :disabled="busy || store.favoritesLoading || !!store.privateError" @click="toggleFavorite">{{ saved ? '✓ Saved · Remove' : '+ Add to favorites' }}</button>
    <RouterLink v-else class="text-button" to="/login">Sign in to save</RouterLink>
    <p v-if="error" role="alert" class="error">{{ error }}</p>
  </div>
</template>
