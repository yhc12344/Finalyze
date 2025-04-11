import { createRouter, createWebHistory } from 'vue-router';
import Home from '../views/Home.vue';  
import Clustering from '../views/Clustering.vue';  
import StockPrediction from "../views/StockPrediction.vue";
import PairAnalysis from "../views/PairAnalysis.vue";
import SigninRegister from "../views/SigninRegister.vue";
import MyPage from "../views/MyPage.vue";
import SignUp from "../views/Signup.vue";  
import Login from "../views/Login.vue";     
import ReviewPage from "../views/Review.vue";
import WriteReview from "../views/WriteReview.vue";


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
    path: '/login',
    name: 'Login',
    component: Login
  },
  {
    path: '/Signup',
    name: 'Signup',
    component: SignUp
  },
  {
    path: '/mypage',
    name: 'MyPage',
    component: MyPage
  },
  {
    path: '/review',
    name: 'Review',
    component: ReviewPage
  },
  {
    path: "/write-review",
    name: "WriteReview",
    component: WriteReview
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

export default router;
