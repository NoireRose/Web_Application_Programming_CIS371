<script setup lang="ts">
import Navbar from './components/Navbar.vue';
import Footer from './components/Footer.vue';
import { useSpotlight } from './stores/spotlight';
const store = useSpotlight();
</script>

<template>
  <div class="app-layout">
    <Navbar/>

    <div class="data-notice" role="status">
      {{ !store.configured ? 'Local preview · Firebase not configured · Sample statistics' : store.playersLoading ? 'Loading cloud player catalog…' : store.catalogError ? 'Cloud catalog unavailable: ' + store.catalogError : !store.players.length ? 'Cloud catalog is empty. Seed the players collection.' : 'Cloud catalog · Statistics are sample data until verified.' }}
    </div>
    <RouterView/>

    <Footer/>
  </div>
</template>
