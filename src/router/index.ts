import {createRouter, createWebHashHistory} from 'vue-router';

import Home from '../views/Home.vue';
import Compare from '../views/Compare.vue';
import Players from '../views/Players.vue';

import Login from '../views/Login.vue';
import Favorites from '../views/Favorites.vue';
import Leaders from '../views/Leaders.vue';

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/login', component: Login },
    { path: '/favorites', component: Favorites },
    { path: '/leaders', component: Leaders },
    {
      path: '/',
      name: 'home',
      component: Home
    },
    {
      path: '/compare',
      name: 'compare',
      component: Compare
    },
    {
      path: '/players',
      name: 'players',
      component: Players
    }
  ],
});

export default router;
