<script setup lang="ts">
import Navbar from './components/Navbar.vue';
import Footer from './components/Footer.vue';
</script>

<template>
  <div class="app-layout">
    <Navbar/>

    <RouterView/>

    <Footer/>
  </div>
</template>
