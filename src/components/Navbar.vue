<script setup lang="ts">
import {ref} from 'vue';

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
        aria-label="Toggle navigation"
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
      </nav>
    </div>
  </header>
</template>
