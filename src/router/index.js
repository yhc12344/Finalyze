import { createRouter, createWebHistory } from 'vue-router';
import Home from '../views/Home.vue';  
import Clustering from '../views/Clustering.vue';  
import StockPrediction from "../views/StockPrediction.vue";
import PairAnalysis from "../views/PairAnalysis.vue";
import SigninRegister from "../views/SigninRegister.vue";
import MyPage from "../views/MyPage.vue";

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home  
  },
  {
    path: '/clustering',
    name: 'Clustering',
    component: Clustering
  },
  {
    path: '/stockprediction',
    name: 'StockPrediction',
    component: StockPrediction
  },
  {
    path: '/pairanalysis',
    name: 'PairAnalysis',
    component: PairAnalysis
  },
  {
    path: '/signinregister',
    name: 'SigninRegister',
    component: SigninRegister
  },
  {
    path: '/mypage',
    name: 'MyPage',
    component: MyPage
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

export default router;
