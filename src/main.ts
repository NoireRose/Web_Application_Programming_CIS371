import {createApp} from 'vue';
import { createPinia } from 'pinia';
import { useSpotlight } from './stores/spotlight';
import App from './App.vue';
import router from './router';
import './styles/main.scss';

const app = createApp(App)
app.use(createPinia());
app.use(router);
useSpotlight().start();

const startApp = () => {
  app.mount('#app');
};

startApp();
