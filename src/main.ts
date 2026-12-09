import {createApp} from 'vue';
import App from './App.vue';
import router from './router';
import './styles/main.scss';

const app = createApp(App)
app.use(router)

const startApp = () => {
  app.mount('#app');
};

startApp();
