import { defineStore } from 'pinia';
import { ref, shallowRef } from 'vue';
import { onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { collection, doc, onSnapshot, query, where, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import type { Unsubscribe } from 'firebase/firestore';
import { auth, db, configured } from '../../firebase';
import { players as samplePlayers } from '../data/players';
import type { Player } from '../types/Player';

export interface Favorite { id: string; uid: string; playerId: number; notes: string }
export const useSpotlight = defineStore('spotlight', () => {
  const players = ref<Player[]>(configured ? [] : samplePlayers);
  const favorites = ref<Favorite[]>([]);
  const user = shallowRef<User | null>(null);
  const ready = ref(!configured);
  const playersLoading = ref(configured);
  const favoritesLoading = ref(false);
  const catalogError = ref('');
  const privateError = ref('');
  let started = false;
  let stopFavorites: Unsubscribe | undefined;

  function start() {
    if (started || !auth || !db) return;
    started = true;
    const database = db;
    onSnapshot(collection(database, 'players'), snapshot => {
      players.value = snapshot.docs.map(d => d.data() as Player).sort((a, b) => a.id - b.id);
      playersLoading.value = false;
      catalogError.value = '';
    }, error => { playersLoading.value = false; catalogError.value = error.message; });
    onAuthStateChanged(auth, current => {
      stopFavorites?.();
      favorites.value = [];
      privateError.value = '';
      user.value = current;
      ready.value = true;
      favoritesLoading.value = !!current;
      if (!current) return;
      const uid = current.uid;
      stopFavorites = onSnapshot(query(collection(database, 'favorites'), where('uid', '==', uid)), snapshot => {
        if (user.value?.uid !== uid) return;
        favorites.value = snapshot.docs.map(d => ({ ...d.data(), id: d.id }) as Favorite);
        favoritesLoading.value = false;
        privateError.value = '';
      }, error => {
        if (user.value?.uid !== uid) return;
        favoritesLoading.value = false;
        privateError.value = error.message;
      });
    }, error => { ready.value = true; privateError.value = error.message; });
  }
  async function login(email: string, password: string, register = false) {
    if (!auth) throw new Error('Firebase is not configured.');
    if (register) await createUserWithEmailAndPassword(auth, email, password);
    else await signInWithEmailAndPassword(auth, email, password);
  }
  async function logout() { if (auth) await signOut(auth); }
  function favoriteRef(playerId: number) {
    if (!db || !user.value) throw new Error('Sign in first.');
    return doc(db, 'favorites', `${user.value.uid}_${playerId}`);
  }
  async function addFavorite(playerId: number) {
    const target = favoriteRef(playerId);
    if (favorites.value.some(f => f.playerId === playerId)) return;
    await setDoc(target, { uid: user.value!.uid, playerId, notes: '' });
  }
  async function editFavorite(playerId: number, notes: string) {
    await updateDoc(favoriteRef(playerId), { notes: notes.trim() });
  }
  async function removeFavorite(playerId: number) { await deleteDoc(favoriteRef(playerId)); }
  return { players, favorites, user, ready, configured, playersLoading, favoritesLoading, catalogError, privateError, start, login, logout, addFavorite, editFavorite, removeFavorite };
});
