<template>
  <div class="main-container">
    <!-- Main heading with intro text -->
    <h1>Welcome to the Stock Analysis Platform</h1>
    <p>Your one-stop solution for stock price predictions, clustering analysis, and pair analysis. Navigate through the features below to start analyzing the market trends!</p>
    
    <!-- A container div for the navigation buttons -->
    <div class="feature-buttons">
      
      <!-- Button for Stock Price Prediction feature -->
      <router-link to="/stockprediction">
        <button class="feature-button">Stock Price Prediction</button>
      </router-link>

      <!-- Button for Clustering Analysis feature -->
      <router-link to="/clustering">
        <button class="feature-button">Clustering Analysis</button>
      </router-link>
      
      <!-- Button for Stock Pair Analysis feature -->
      <router-link to="/pairanalysis">
        <button class="feature-button">Stock Pair Analysis</button>
      </router-link>
    </div>
  </div>
</template>

<script>
// Main page script for routing and other possible logic
export default {
  name: "MainPage",
};
</script>

<style scoped>
/* Scoped styles for this component only */

/* Center the content in the main-container */
.main-container {
  text-align: center;
  margin-top: 50px;
  padding: 20px;
  font-family: Arial, sans-serif;
}

/* Style for the heading */
h1 {
  font-size: 36px;
  color: #333;
  margin-bottom: 20px;
}

/* Additional text under the heading */
p {
  font-size: 16px;
  color: #555;
  margin-bottom: 30px;
}

/* Style for the buttons container */
.feature-buttons {
  display: flex;
  justify-content: center;
  gap: 20px; /* Add spacing between buttons */
  flex-wrap: wrap;
}

/* Style for each feature button */
.feature-button {
  padding: 12px 20px;
  font-size: 18px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.feature-button:hover {
  background-color: #45a049;
}

/* Add responsive design for mobile screens */
@media (max-width: 600px) {
  .feature-buttons {
    flex-direction: column;
    gap: 15px;
  }

  .feature-button {
    width: 80%; /* Make buttons smaller on mobile screens */
    padding: 15px;
  }
}
</style>
