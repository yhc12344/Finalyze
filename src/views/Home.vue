<template>
  <div class="main-container">

    <div class="heading">
      <h1>Finalyze</h1>
      <p>Your one-stop solution for stock price predictions, clustering analysis, and pair analysis. <br> Explore our features below to start analyzing the market trends!</p>

      <div class="cards-container">
        <!-- Stock Prediction Card -->
        <router-link to="/stockprediction" class="card-link">
          <div class="feature-card">
            <h2>Stock Price Prediction</h2>
            <p>Predict future stock prices using advanced machine learning models and historical data analysis.</p>
            <div class="card-icon">
              <span class="arrow-circle">
                <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </span>
            </div>
          </div>
        </router-link>

        <!-- Clustering Card -->
        <router-link to="/clustering" class="card-link">
          <div class="feature-card">
            <h2>Clustering Analysis</h2>
            <p>Group similar stocks together based on various metrics to identify market patterns and relationships.</p>
            <div class="card-icon">
              <span class="arrow-circle">
                <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </span>
            </div>
          </div>
        </router-link>

        <!-- Pair Analysis Card -->
        <router-link to="/pairanalysis" class="card-link">
          <div class="feature-card">
            <h2>Stock Pair Analysis</h2>
            <p>Analyze pairs of stocks for statistical relationships and potential trading opportunities.</p>
            <div class="card-icon">
              <span class="arrow-circle">
                <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </span>
            </div>
          </div>
        </router-link>
      </div>
    </div>
    
    <!-- Top 3 Reviews Section -->
    <div class="top-reviews-section" v-if="topReviews.length" id="reviews">
      <h2>What Users Are Saying</h2>
      <div class="top-review-cards">
        <div class="top-review-card" v-for="review in topReviews" :key="review.id">
          <h3>{{ review.username }}</h3>
          <div class="stars">
            <span v-for="n in 5" :key="n" class="star" :class="{ filled: n <= review.rating }">★</span>
            <span class="score">({{ review.rating }}/5)</span>
          </div>
          <p class="text">{{ review.text }}</p>
        </div>
      </div>
      <router-link to="/Review">
        <button class="see-more-btn" @click="$router.push('/Review')">See More Reviews</button>
      </router-link>
    </div>

  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { collection, getDocs } from 'firebase/firestore'
import { db } from '@/firebase'

export default {
  name: "MainPage",
  setup() {
    const topReviews = ref([])

    //display user reviews
    const fetchTopReviews = async () => {
      const snapshot = await getDocs(collection(db, 'reviews'))
      const allReviews = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      topReviews.value = allReviews.sort((a, b) => b.rating - a.rating).slice(0, 3)
    }

    onMounted(() => {
      fetchTopReviews()
    })

    return {
      topReviews
    }
  },

}
</script>

<style scoped>
.main-container {
  font-family: Arial, sans-serif;
  margin-left: auto;
  margin-right: auto;
}

.heading {
  width: 100%;
  display: flex;
  flex-direction: column;
  padding: 5rem 0 7rem;
  align-items: center;
  text-align: center;
  background: 
    linear-gradient(rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.1)),
    url("@/assets/background.png"),
    linear-gradient(to bottom, transparent 70%, white 100%);
  background-size: cover;
  background-blend-mode: overlay, normal;
  position: relative;
  margin-bottom: -2rem;
}

.heading::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 100px;
  background: linear-gradient(to bottom, rgba(255,255,255,0), white);
  z-index: 1;
}

.top-reviews-section {
  position: relative;
  z-index: 2;
  margin-top: 0;
  padding: 80px 0 50px;
  background: white;
  text-align: center;
}

h1 {
  font-size: 80px;
  color: #299d8f;
  margin-bottom: 20px;
}

p {
  font-size: 16px;
  color: #555;
}

.cards-container {
  margin-top: 40px;
  text-align: center;
  display: flex;
  justify-content: center;
  gap: 30px;
  flex-wrap: wrap;
}

.card-link {
  text-decoration: none;
  color: inherit;
  flex: 1;
  min-width: 280px;
  max-width: 350px;
}

.feature-card {
  background-color: white;
  border-radius: 10px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  padding: 25px;
  height: 170px;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.feature-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
}

.feature-card h2 {
  font-size: 22px;
  color: #299d8f;
  margin-bottom: 15px;
}

.feature-card p {
  font-size: 15px;
  color: #666;
  margin-bottom: 0;
}

.card-icon {
  margin-top: auto;
  display: flex;
  justify-content: flex-end;
}

.arrow-circle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background-color: #299d8f;
  color: white;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  font-size: 18px;
  font-weight: bold;
  transition: background-color 0.3s ease;
}

.arrow-circle svg {
  transition: transform 0.3s;
}

.feature-card:hover .arrow-circle {
  background-color: #227c72;
}

.feature-card:hover .arrow-circle svg {
  transform: translateX(3px);
}

.top-reviews-section {
  text-align: center;
  margin: 100px 0 60px 0; 
  padding: 30px 0 50px;
}

.top-reviews-section h2 {
  font-size: 1.8rem;
  color: #299d8f;
  margin-bottom: 40px;
}

.top-review-cards {
  display: flex;
  gap: 24px;
  flex-wrap: wrap;
  justify-content: center;
}

.top-review-card {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  max-width: 300px;
  min-height: 200px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.08);
  text-align: left;
  transition: transform 0.3s ease;
}

.top-review-card:hover {
  transform: translateY(-4px);
}

.top-review-card h3 {
  margin-bottom: 10px;
  color: #1d9c91;
  font-size: 1.1rem;
}

.stars {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

.star {
  color: #ccc;
  font-size: 1.2rem;
}

.star.filled {
  color: #f4b400;
}

.score {
  margin-left: 8px;
  font-size: 0.9rem;
  color: #777;
}

.text {
  font-size: 0.95rem;
  color: #333;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-box-orient: vertical;
}

.see-more-btn {
  padding: 0.75rem 1.5rem;
  font-size: 1.1rem;
  background-color: #299d8f;
  cursor: pointer;
  color: white;
  border: none;
  border-radius: 30px;
  transition: background-color 0.3s;
  margin-top: 3rem;
  margin-right: 0.5rem;
}

.see-more-btn:hover {
  background-color: #227c72;
}

</style>
