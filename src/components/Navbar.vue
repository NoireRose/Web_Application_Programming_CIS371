<script setup lang="ts">
import {ref} from 'vue';

import { useSpotlight } from '../stores/spotlight';
import { useRouter } from 'vue-router';
const store = useSpotlight();
const router = useRouter();
const logoutError = ref('');
async function logout() {
  try { await store.logout(); menuOpen.value = false; await router.push('/'); }
  catch (e) { logoutError.value = e instanceof Error ? e.message : 'Sign out failed.'; }
}
const menuOpen = ref(false);
</script>

<template>
  <header class="navbar">
    <div class="navbar-content">
      <RouterLink to="/" class="logo" @click="menuOpen = false">
        <span class="logo-icon">D2</span>
        <span>SPOTLIGHT</span>
      </RouterLink>

      <button
        class="menu-toggle"
        @click="menuOpen = !menuOpen"
        aria-label="Toggle navigation" :aria-expanded="menuOpen"
      >
        <span class="hamburger-icon">☰</span>
      </button>

      <nav :class="{ 'nav-open': menuOpen }">
        <RouterLink to="/" @click="menuOpen = false">
          Home
        </RouterLink>

        <RouterLink to="/compare" @click="menuOpen = false">
          Compare
        </RouterLink>

        <RouterLink to="/players" @click="menuOpen = false">
          Players
        </RouterLink>
        <RouterLink to="/leaders" @click="menuOpen = false">Leaders</RouterLink>
        <RouterLink to="/favorites" @click="menuOpen = false">My Favorites</RouterLink>
        <button v-if="store.user" class="nav-button" @click="logout">Sign out</button>
        <RouterLink v-else to="/login" @click="menuOpen = false">Sign in</RouterLink>
      </nav>
      <p v-if="logoutError" role="alert" class="error">{{ logoutError }}</p>
    </div>
  </header>
</template>
