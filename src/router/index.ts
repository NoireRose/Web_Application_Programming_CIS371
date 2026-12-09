import {createRouter, createWebHistory} from 'vue-router';

import Home from '../views/Home.vue';
import Compare from '../views/Compare.vue';
import Players from '../views/Players.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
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
