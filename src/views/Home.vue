<template>
  <div class="main-container">

    <div class="heading">
      <h1>Finalyze</h1>
      <p>Your one-stop solution for stock price predictions, clustering analysis, and pair analysis. <br> Explore our features below to start analyzing the market trends!</p>
    </div>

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

    <!-- Top 3 Reviews Section -->
    <div class="top-reviews-section" v-if="topReviews.length">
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
  }
}
</script>

<style scoped>
.main-container {
  padding: 20px;
  font-family: Arial, sans-serif;
  max-width: 1200px;
  margin-left: auto;
  margin-right: auto;
}

.heading {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 1rem;
  text-align: center;
  margin-bottom: 50px;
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

.feature-card:hover .arrow-circle {
  background-color: #227c72;
}

.top-reviews-section {
  margin-top: 100px;
  text-align: center;
  border-top: 2px solid #eee;
  padding: 50px 0;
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
  margin-top: 20px;
  background-color: #299d8f;
  color: white;
  padding: 10px 20px;
  font-size: 1rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.3s ease;
  margin-top: 2rem;
}

.see-more-btn:hover {
  background-color: #227c72;
}

</style>
