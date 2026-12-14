import { defineStore } from 'pinia';
import { ref, shallowRef } from 'vue';
import { onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { collection, doc, onSnapshot, query, where, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import type { Unsubscribe } from 'firebase/firestore';
import { auth, db, configured } from '../../firebase';
import { players as samplePlayers } from '../data/players';
import { firestorePlayer } from '../data/firestorePlayer';
import type { Player } from '../types/Player';

export interface Favorite { id: string; uid: string; playerId: string; notes: string }
export const useSpotlight = defineStore('spotlight', () => {
  const players = ref<Player[]>(configured ? [] : samplePlayers);
  const favorites = ref<Favorite[]>([]);
  const user = shallowRef<User | null>(null);
  const ready = ref(!configured);
  const playersLoading = ref(configured);
  const favoritesLoading = ref(false);
  const catalogError = ref('');
  const catalogWarning = ref('');
  const privateError = ref('');
  let started = false;
  let stopFavorites: Unsubscribe | undefined;

  function start() {
    if (started || !auth || !db) return;
    started = true;
    const database = db;
    onSnapshot(collection(database, 'players'), snapshot => {
      const parsed = snapshot.docs.map(d => firestorePlayer(d.id, d.data()));
      players.value = parsed.filter((player): player is Player => player !== null);
      const invalid = parsed.length - players.value.length;
      catalogWarning.value = invalid ? `${invalid} player document(s) could not be displayed because their fields are invalid.` : '';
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
        let invalid = 0;
        favorites.value = snapshot.docs.flatMap(d => {
          const data = d.data();
          if (typeof data.uid !== 'string' || typeof data.notes !== 'string' ||
              (typeof data.playerId !== 'string' && !Number.isSafeInteger(data.playerId))) {
            invalid++;
            return [];
          }
          return [{ id: d.id, uid: data.uid, playerId: String(data.playerId), notes: data.notes }];
        });
        favoritesLoading.value = false;
        privateError.value = invalid ? `${invalid} favorite document(s) have invalid fields.` : '';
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
  async function loginWithGoogle() {
    if (!auth) throw new Error('Firebase is not configured.');
    await signInWithPopup(auth, new GoogleAuthProvider());
  }
  async function logout() { if (auth) await signOut(auth); }
  function favoriteRef(playerId: string) {
    if (!db || !user.value) throw new Error('Sign in first.');
    return doc(db, 'favorites', `${user.value.uid}_${playerId}`);
  }
  async function addFavorite(playerId: string) {
    const target = favoriteRef(playerId);
    if (favorites.value.some(f => f.playerId === playerId)) return;
    await setDoc(target, { uid: user.value!.uid, playerId, notes: '' });
  }
  async function editFavorite(playerId: string, notes: string) {
    await updateDoc(favoriteRef(playerId), { notes: notes.trim() });
  }
  async function removeFavorite(playerId: string) { await deleteDoc(favoriteRef(playerId)); }
  return { players, favorites, user, ready, configured, playersLoading, favoritesLoading, catalogError, catalogWarning, privateError, start, login, loginWithGoogle, logout, addFavorite, editFavorite, removeFavorite };
});
