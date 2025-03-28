<template>
  <div class="pair-analysis">
    <h1>Stock Pair Analysis</h1>
    
    <!-- Stock Pair Input -->
    <div>
      <label for="stock-pair">Stock Pair:</label>
      <input v-model="stockPair" type="text" id="stock-pair" placeholder="Enter stock pair (e.g., AAPL/MSFT)" />
    </div>

    <!-- Date Range Input -->
    <div>
      <label for="date-range">Date Range:</label>
      <input v-model="startDate" type="date" id="start-date" />
      <input v-model="endDate" type="date" id="end-date" />
    </div>

    <!-- Stock Index Selection -->
    <div>
      <label for="stock-index">Stock Index:</label>
      <select v-model="stockIndex" id="stock-index">
        <option value="S&P500">S&P 500</option>
        <option value="NASDAQ">NASDAQ</option>
        <option value="DowJones">Dow Jones</option>
      </select>
    </div>

    <!-- Submit Button -->
    <button @click="fetchStockData">Analyze</button>

    <!-- Display Analysis Results -->
    <div v-if="analysisResults">
      <h3>Analysis Results:</h3>
      <ul>
        <li>Correlation: {{ analysisResults.correlation }}</li>
        <li>Cointegration: {{ analysisResults.cointegration }}</li>
        <li>Spread: {{ analysisResults.spread }}</li>
        <li>Z-Score: {{ analysisResults.zScore }}</li>
      </ul>
    </div>
    
    <!-- Visualization -->
    <div v-if="visualizationData">
      <!-- Visualization Components (charts, graphs) go here -->
      <price-series-chart :data="visualizationData.priceSeries"></price-series-chart>
      <z-score-chart :data="visualizationData.zScore"></z-score-chart>
      <spread-chart :data="visualizationData.spread"></spread-chart>
    </div>
  </div>
</template>

<script>
import PriceSeriesChart from '@/components/PriceSeriesChart.vue';
import ZScoreChart from '@/components/ZScoreChart.vue';
import SpreadChart from '@/components/SpreadChart.vue';
export default {
  components: {
    PriceSeriesChart,
    ZScoreChart,
    SpreadChart,
  },
  data() {
    return {
      stockPair: '',
      startDate: '',
      endDate: '',
      stockIndex: 'S&P500',
      analysisResults: null,
      visualizationData: null,
    };
  },
  methods: {
    // Validate the stock pair
    validateStockPair() {
      if (this.stockPair.split('/').length !== 2) {
        alert('Invalid stock pair format. Please use the format "STOCK1/STOCK2".');
        return false;
      }
      return true;
    },

    // Validate the dates
    validateDates() {
      const today = new Date().toISOString().split('T')[0];
      if (this.startDate > today || this.endDate > today) {
        alert('Dates cannot be in the future.');
        return false;
      }
      if (this.startDate > this.endDate) {
        alert('Start date cannot be later than end date.');
        return false;
      }
      return true;
    },

    // Main function to trigger the analysis
    async fetchStockData() {
      if (!this.validateStockPair() || !this.validateDates()) return;

      // Fetch stock data and perform analysis
      try {
        const response = await fetch(`api/stock-pair-analysis`, {
          method: 'POST',
          body: JSON.stringify({
            stockPair: this.stockPair,
            startDate: this.startDate,
            endDate: this.endDate,
            stockIndex: this.stockIndex,
          }),
          headers: {
            'Content-Type': 'application/json',
          },
        });

        const data = await response.json();
        this.analysisResults = data.analysisResults;
        this.visualizationData = data.visualizationData;
      } catch (error) {
        console.error('Error fetching stock data:', error);
      }
    },
  },
};
</script>

  
  <style scoped>
  .pair-analysis-page {
    text-align: center;
    padding: 20px;
  }
  
  h2 {
    margin-bottom: 20px;
  }
  </style>
  