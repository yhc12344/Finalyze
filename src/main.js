import { createApp } from 'vue'
import App from './App.vue'
import router from './router'  

initServer();

createApp(App)
.use(router)
.mount('#app')