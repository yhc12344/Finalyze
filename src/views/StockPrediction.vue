<template>
  <div class="stock-prediction-page">
    <h2>Stock Price Prediction</h2>
    
    <div class="prediction-controls">
      <div class="form-group">
        <label for="stockIndex">Stock Index:</label>
        <input
          type="text"
          id="stockIndex"
          v-model="stockIndex"
          @input="filterStockIndices"
          list="stockIndices"
          required
        />
        <datalist id="stockIndices">
          <option v-for="index in filteredStockIndices" :key="index" :value="index" />
        </datalist>
      </div>

      <div class="form-group">
        <label for="ticker">Stock Ticker:</label>
        <input type="text" id="ticker" v-model="ticker" required />
      </div>

      <div class="form-group">
        <label for="startDate">Start Date:</label>
        <input
          type="date"
          id="startDate"
          v-model="startDate"
          required
          :max="maxDate"
        />
      </div>

      <div class="form-group">
        <label for="endDate">End Date:</label>
        <input
          type="date"
          id="endDate"
          v-model="endDate"
          required
          :max="maxDate"
        />
      </div>

      <div class="form-group">
        <label for="modelType">Prediction Model:</label>
        <select id="modelType" v-model="modelType" required>
          <option value="linear">Linear Regression</option>
          <option value="random_forest">Random Forest</option>
          <option value="xgboost">XGBoost</option>
        </select>
      </div>

      <div class="form-group">
        <label for="forecastDays">Forecast Days:</label>
        <input
          type="number"
          id="forecastDays"
          v-model="forecastDays"
          min="1"
          max="30"
          required
        />
      </div>

      <button @click="fetchPredictions" :disabled="isLoading">
        {{ isLoading ? 'Predicting...' : 'Predict Stock Price' }}
      </button>
    </div>

    <div v-if="errorMessage" class="error-message">{{ errorMessage }}</div>

    <div v-if="isLoading" class="loading-indicator">
      <p>Loading predictions...</p>
    </div>

    <div v-if="predictions" class="prediction-results">
      <div class="performance-metrics">
        <h3>Model Performance</h3>
        <table>
          <thead>
            <tr>
              <th>Metric</th>
              <th>Value</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Mean Squared Error (MSE)</td>
              <td>{{ predictions.metrics.mse.toFixed(4) }}</td>
            </tr>
            <tr>
              <td>Root Mean Squared Error (RMSE)</td>
              <td>{{ predictions.metrics.rmse.toFixed(4) }}</td>
            </tr>
            <tr>
              <td>R-squared (R²)</td>
              <td>{{ predictions.metrics.r2.toFixed(4) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="prediction-chart">
        <h3>Price Prediction</h3>
        <div id="prediction-plot"></div>
      </div>

      <div class="feature-importance" v-if="modelType !== 'linear'">
        <h3>Feature Importance</h3>
        <div id="importance-plot"></div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios';
import * as Plotly from 'plotly.js-dist';

export default {
  name: "StockPrediction",
  data() {
    return {
      stockIndex: "",
      filteredStockIndices: ["DJIA", "NDX", "OEX"],
      stockIndices: ["DJIA", "NDX", "OEX"],
      ticker: "",
      startDate: "",
      endDate: "",
      maxDate: new Date().toISOString().split("T")[0],
      modelType: "linear",
      forecastDays: 7,
      predictions: null,
      isLoading: false,
      errorMessage: "",
    };
  },
  methods: {
    filterStockIndices() {
      const query = this.stockIndex.toUpperCase();
      this.filteredStockIndices = this.stockIndices.filter((index) =>
        index.toUpperCase().includes(query)
      );
    },

    async fetchPredictions() {
      if (!this.validateForm()) return;

      this.isLoading = true;
      this.errorMessage = "";
      this.predictions = null;

      try {
        const response = await axios.post("http://localhost:3000/api/predict", {
          ticker: this.ticker,
          index: this.stockIndex,
          start_date: this.startDate,
          end_date: this.endDate,
          model_type: this.modelType,
          forecast_days: this.forecastDays,
        });

        this.predictions = response.data;
        this.$nextTick(() => {
          this.plotPredictions();
          if (this.modelType !== "linear") {
            this.plotFeatureImportance();
          }
        });
      } catch (error) {
        console.error("Prediction error:", error);
        this.errorMessage = error.response?.data?.message || "Failed to get predictions";
      } finally {
        this.isLoading = false;
      }
    },

    validateForm() {
      if (!this.stockIndex || !this.ticker || !this.startDate || !this.endDate) {
        this.errorMessage = "Please fill all required fields";
        return false;
      }

      if (new Date(this.startDate) > new Date(this.endDate)) {
        this.errorMessage = "Start date must be before end date";
        return false;
      }

      if (this.forecastDays < 1 || this.forecastDays > 30) {
        this.errorMessage = "Forecast days must be between 1 and 30";
        return false;
      }

      this.errorMessage = "";
      return true;
    },

    plotPredictions() {
      const historicalData = this.predictions.historical.map(item => ({
        date: new Date(item.date),
        price: item.price,
        type: 'Historical'
      }));

      const predictedData = this.predictions.forecast.map(item => ({
        date: new Date(item.date),
        price: item.price,
        type: 'Predicted'
      }));

      const allData = [...historicalData, ...predictedData].sort((a, b) => a.date - b.date);

      const traceHistorical = {
        x: historicalData.map(item => item.date),
        y: historicalData.map(item => item.price),
        mode: 'lines',
        name: 'Historical Prices',
        line: { color: 'blue' }
      };

      const tracePredicted = {
        x: predictedData.map(item => item.date),
        y: predictedData.map(item => item.price),
        mode: 'lines+markers',
        name: 'Predicted Prices',
        line: { color: 'red', dash: 'dot' }
      };

      const layout = {
        title: `${this.ticker} Price Prediction (${this.modelType.replace('_', ' ')})`,
        xaxis: { title: 'Date' },
        yaxis: { title: 'Price ($)' },
        hovermode: 'closest',
        showlegend: true
      };

      Plotly.newPlot('prediction-plot', [traceHistorical, tracePredicted], layout);
    },

    plotFeatureImportance() {
      if (!this.predictions.feature_importance) return;

      const features = Object.keys(this.predictions.feature_importance);
      const importance = features.map(f => this.predictions.feature_importance[f]);

      const trace = {
        x: importance,
        y: features,
        type: 'bar',
        orientation: 'h'
      };

      const layout = {
        title: 'Feature Importance',
        xaxis: { title: 'Importance Score' },
        margin: { l: 150 } // Add margin for feature names
      };

      Plotly.newPlot('importance-plot', [trace], layout);
    }
  }
};
</script>

<style scoped>
.stock-prediction-page {
  font-family: Arial, Helvetica, sans-serif;
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.prediction-controls {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
}

button {
  padding: 10px 15px;
  background-color: #299d8f;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  align-self: flex-end;
  grid-column: 1 / -1;
  max-width: 200px;
}

button:disabled {
  background-color: #cccccc;
  cursor: not-allowed;
}

.error-message {
  color: red;
  margin: 10px 0;
}

.loading-indicator {
  text-align: center;
  margin: 20px 0;
}

.prediction-results {
  margin-top: 30px;
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 30px;
}

.performance-metrics table {
  width: 100%;
  border-collapse: collapse;
}

.performance-metrics th,
.performance-metrics td {
  border: 1px solid #ddd;
  padding: 8px;
  text-align: left;
}

.performance-metrics th {
  background-color: #f2f2f2;
}

#prediction-plot,
#importance-plot {
  width: 100%;
  height: 400px;
}

.feature-importance {
  grid-column: 1 / -1;
}

@media (max-width: 768px) {
  .prediction-results {
    grid-template-columns: 1fr;
  }
}
</style>