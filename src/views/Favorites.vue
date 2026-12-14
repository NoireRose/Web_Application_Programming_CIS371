<script setup lang="ts">
import { ref, watch } from 'vue';
import { useSpotlight } from '../stores/spotlight';
const store = useSpotlight();
const drafts = ref<Record<string, string>>({});
const busy = ref<string | null>(null);
const message = ref('');
const error = ref('');
watch(() => store.user?.uid, () => { drafts.value = {}; message.value = ''; error.value = ''; });
function player(id: string) { return store.players.find(p => p.id === id); }
async function change(id: string, remove = false) {
  busy.value = id; message.value = ''; error.value = '';
  try {
    if (remove) await store.removeFavorite(id);
    else await store.editFavorite(id, drafts.value[id] ?? store.favorites.find(f => f.playerId === id)?.notes ?? '');
    delete drafts.value[id];
    message.value = remove ? 'Player removed.' : 'Notes saved.';
  } catch (e) { error.value = e instanceof Error ? e.message : 'Unable to update watchlist.'; }
  finally { busy.value = null; }
}
</script>
<template>
  <main class="page-container">
    <div class="page-heading"><span class="eyebrow">PERSONAL WATCHLIST</span><h1>My Favorites</h1><p>Follow athletes and keep private scouting notes.</p></div>
    <p v-if="!store.ready" class="notice">Checking session…</p>
    <div v-else-if="!store.user" class="empty-results"><h2>Sign in to start your watchlist</h2><RouterLink class="btn btn-primary" to="/login">Sign in / Register</RouterLink></div>
    <template v-else>
      <p v-if="store.privateError || error" class="error" role="alert">{{ store.privateError || error }}</p>
      <p v-if="message" role="status">{{ message }}</p>
      <p v-if="store.favoritesLoading" class="notice">Loading your favorites…</p>
      <div v-else-if="!store.favorites.length && !store.privateError" class="empty-results"><h2>No favorites yet</h2><p>Add players from the directory.</p><RouterLink class="btn btn-primary" to="/players">Explore Players</RouterLink></div>
      <section v-else class="player-grid">
        <article v-for="favorite in store.favorites" :key="favorite.id" class="player-card">
          <span class="position-tag">{{ player(favorite.playerId)?.position ?? 'PLAYER' }}</span>
          <h3>{{ player(favorite.playerId)?.name ?? `Player #${favorite.playerId}` }}</h3><p>{{ player(favorite.playerId)?.team }}</p>
          <label :for="`notes-${favorite.id}`">Private notes</label>
          <textarea :id="`notes-${favorite.id}`" :value="drafts[favorite.playerId] ?? favorite.notes" @input="drafts[favorite.playerId] = ($event.target as HTMLTextAreaElement).value" maxlength="1000" rows="4" />
          <div class="actions"><button class="btn btn-primary" :disabled="busy !== null" @click="change(favorite.playerId)">Save notes</button><button class="btn btn-outline" :disabled="busy !== null" @click="change(favorite.playerId, true)">Remove</button></div>
        </article>
      </section>
    </template>
  </main>
</template>
