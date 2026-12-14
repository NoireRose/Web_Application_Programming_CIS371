<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useSpotlight } from '../stores/spotlight';
const store = useSpotlight();
const router = useRouter();
const email = ref('');
const password = ref('');
const register = ref(false);
const busy = ref(false);
const error = ref('');
async function submit() {
  busy.value = true; error.value = '';
  try { await store.login(email.value.trim(), password.value, register.value); await router.push('/favorites'); }
  catch (e) { error.value = e instanceof Error ? e.message : 'Unable to sign in.'; }
  finally { busy.value = false; }
}
async function signInWithGoogle() {
  busy.value = true; error.value = '';
  try { await store.loginWithGoogle(); await router.push('/favorites'); }
  catch (e) { error.value = e instanceof Error ? e.message : 'Unable to sign in with Google.'; }
  finally { busy.value = false; }
}
</script>
<template>
  <main class="page-container auth-page">
    <div class="page-heading"><span class="eyebrow">YOUR ACCOUNT</span><h1>{{ register ? 'Create an account' : 'Welcome back' }}</h1><p>Save athletes and build your own watchlist.</p></div>
    <p v-if="!store.configured" class="notice">Firebase is not configured. Sign in will be available after setup.</p>
    <div v-else-if="!store.ready" class="notice">Checking session…</div>
    <div v-else-if="store.user" class="selector-card">Signed in as {{ store.user.email }}. <RouterLink to="/favorites">Open your watchlist</RouterLink></div>
    <form v-else class="selector-card auth-form" @submit.prevent="submit">
      <label for="email">Email</label><input id="email" v-model="email" type="email" autocomplete="email" required />
      <label for="password">Password</label><input id="password" v-model="password" type="password" :autocomplete="register ? 'new-password' : 'current-password'" minlength="6" required />
      <p v-if="error" role="alert" class="error">{{ error }}</p>
      <button class="btn btn-primary" :disabled="busy">{{ busy ? 'Working…' : register ? 'Register' : 'Sign in' }}</button>
      <button type="button" class="btn btn-outline" :disabled="busy" @click="signInWithGoogle">Continue with Google</button>
      <button type="button" class="text-button" :disabled="busy" @click="register = !register; error = ''">{{ register ? 'Already registered? Sign in' : 'New here? Create an account' }}</button>
    </form>
  </main>
</template>
