<template>
  <div class="stock-prediction-page">
    <h2>Stock Price Prediction</h2>
    
    <p>
      Make informed investment decisions using our machine learning-powered price prediction feature.
      By analyzing historical price data, the model forecasts future stock prices and visualizes trends
      with predicted vs. actual price lines. This allows you to spot potential movements and make timely
      trades based on data-driven insights. Simply select a stock, time range and let the model do the rest.
    </p>

    <h3>
      How it works
      <span @click="toggleReadMore('showPriceExplanation')" class="read-more-toggle">
        {{ showPriceExplanation ? 'Read less' : 'Read more' }}
      </span>
    </h3>
    <div v-if="showPriceExplanation" class="clustering-description">
      <p>
        The prediction system uses historical data and machine learning models — <b>Linear Regression</b>, <b>Random Forest</b>, and <b>XGBoost</b> —
        to forecast stock prices for up to 30 days. Once a stock index and ticker are selected, the model is trained on historical price data between
        your chosen dates. The prediction results are then displayed through interactive line graphs comparing actual and forecasted prices.
        <br><br>
        For non-linear models like Random Forest and XGBoost, the feature also includes a <b>feature importance plot</b> to show which factors most
        influence the predictions. Performance metrics such as <b>MSE</b>, <b>RMSE</b>, and <b>R²</b> are provided to help you evaluate model accuracy
        and reliability.
      </p>
    </div>

    <div class="prediction-controls">
      <div class="form-group">
        <label for="stockIndex">Stock Index:</label>
        <input
          type="text"
          id="stockIndex"
          v-model="stockIndex"
          list="stockIndexList"
          required
          placeholder="Type or select an index"
          autocomplete="off"
        />
        <datalist id="stockIndexList">
          <option v-for="index in stockIndices" :key="index" :value="index" />
        </datalist>
      </div>

      <div class="form-group">
        <label for="ticker">Stock Ticker:</label>
        <input
          type="text"
          id="ticker"
          v-model="ticker"
          :list="stockIndex ? 'tickerList' : null"
          :placeholder="stockIndex ? 'Type or select a stock' : 'Choose index first'"
          :disabled="!stockIndex"
          required
          autocomplete="off"
        />
        <datalist id="tickerList">
          <option v-for="stock in availableStocks" :key="stock.ticker" :value="stock.ticker">
            {{ stock.ticker }}: {{ stock.company }}
          </option>
        </datalist>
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
      filteredStockIndices: ["Dow Jones", "NASDAQ-100", "S&P 100"],
      stockIndices: ["Dow Jones", "NASDAQ-100", "S&P 100"],
      ticker: "",
      startDate: "",
      endDate: "",
      showPriceExplanation: false,
      maxDate: new Date().toISOString().split("T")[0],
      modelType: "linear",
      forecastDays: 7,
      predictions: null,
      isLoading: false,
      errorMessage: "",
      stocksByIndex: {
        "Dow Jones": {
          MMM: "3M",
          AXP: "American Express",
          AMGN: "Amgen",
          AMZN: "Amazon",
          AAPL: "Apple",
          BA: "Boeing",
          CAT: "Caterpillar",
          CVX: "Chevron",
          CSCO: "Cisco",
          KO: "Coca-Cola",
          DIS: "Disney",
          GS: "Goldman Sachs",
          HD: "Home Depot",
          HON: "Honeywell",
          IBM: "IBM",
          JNJ: "Johnson & Johnson",
          JPM: "JPMorgan Chase",
          MCD: "McDonald's",
          MRK: "Merck",
          MSFT: "Microsoft",
          NKE: "Nike",
          NVDA: "Nvidia",
          PG: "Procter & Gamble",
          CRM: "Salesforce",
          SHW: "Sherwin-Williams",
          TRV: "Travelers",
          UNH: "UnitedHealth Group",
          VZ: "Verizon",
          V: "Visa",
          WMT: "Walmart"
        },
        "NASDAQ-100": {
          AAPL: "Apple Inc. Common Stock",
          ABNB: "Airbnb, Inc. Class A Common Stock",
          ADBE: "Adobe Inc. Common Stock",
          ADI: "Analog Devices, Inc. Common Stock",
          ADP: "Automatic Data Processing, Inc. Common Stock",
          ADSK: "Autodesk, Inc. Common Stock",
          AEP: "American Electric Power Company, Inc. Common Stock",
          AMAT: "Applied Materials, Inc. Common Stock",
          AMD: "Advanced Micro Devices, Inc. Common Stock",
          AMGN: "Amgen Inc. Common Stock",
          AMZN: "Amazon.com, Inc. Common Stock",
          ANSS: "ANSYS, Inc. Common Stock",
          APP: "Applovin Corporation Class A Common Stock",
          ARM: "Arm Holdings plc American Depositary Shares",
          ASML: "ASML Holding N.V. New York Registry Shares",
          AVGO: "Broadcom Inc. Common Stock",
          AXON: "Axon Enterprise, Inc. Common Stock",
          AZN: "AstraZeneca PLC American Depositary Shares",
          BIIB: "Biogen Inc. Common Stock",
          BKNG: "Booking Holdings Inc. Common Stock",
          BKR: "Baker Hughes Company Class A Common Stock",
          CCEP: "Coca-Cola Europacific Partners plc Ordinary Shares",
          CDNS: "Cadence Design Systems, Inc. Common Stock",
          CDW: "CDW Corporation Common Stock",
          CEG: "Constellation Energy Corporation Common Stock",
          CHTR: "Charter Communications, Inc. Class A Common Stock New",
          CMCSA: "Comcast Corporation Class A Common Stock",
          COST: "Costco Wholesale Corporation Common Stock",
          CPRT: "Copart, Inc. (DE) Common Stock",
          CRWD: "CrowdStrike Holdings, Inc. Class A Common Stock",
          CSCO: "Cisco Systems, Inc. Common Stock (DE)",
          CSGP: "CoStar Group, Inc. Common Stock",
          CSX: "CSX Corporation Common Stock",
          CTAS: "Cintas Corporation Common Stock",
          CTSH: "Cognizant Technology Solutions Corporation Class A Common Stock",
          DASH: "DoorDash, Inc. Class A Common Stock",
          DDOG: "Datadog, Inc. Class A Common Stock",
          DXCM: "DexCom, Inc. Common Stock",
          EA: "Electronic Arts Inc. Common Stock",
          EXC: "Exelon Corporation Common Stock",
          FANG: "Diamondback Energy, Inc. Common Stock",
          FAST: "Fastenal Company Common Stock",
          FTNT: "Fortinet, Inc. Common Stock",
          GEHC: "GE HealthCare Technologies Inc. Common Stock",
          GFS: "GlobalFoundries Inc. Ordinary Shares",
          GILD: "Gilead Sciences, Inc. Common Stock",
          GOOG: "Alphabet Inc. Class C Capital Stock",
          GOOGL: "Alphabet Inc. Class A Common Stock",
          HON: "Honeywell International Inc. Common Stock",
          IDXX: "IDEXX Laboratories, Inc. Common Stock",
          INTC: "Intel Corporation Common Stock",
          INTU: "Intuit Inc. Common Stock",
          ISRG: "Intuitive Surgical, Inc. Common Stock",
          KDP: "Keurig Dr Pepper Inc. Common Stock",
          KHC: "The Kraft Heinz Company Common Stock",
          KLAC: "KLA Corporation Common Stock",
          LIN: "Linde plc Ordinary Shares",
          LRCX: "Lam Research Corporation Common Stock",
          LULU: "lululemon athletica inc. Common Stock",
          MAR: "Marriott International Class A Common Stock",
          MCHP: "Microchip Technology Incorporated Common Stock",
          MDB: "MongoDB, Inc. Class A Common Stock",
          MDLZ: "Mondelez International, Inc. Class A Common Stock",
          MELI: "MercadoLibre, Inc. Common Stock",
          META: "Meta Platforms, Inc. Class A Common Stock",
          MNST: "Monster Beverage Corporation",
          MRVL: "Marvell Technology, Inc. Common Stock",
          MSFT: "Microsoft Corporation Common Stock",
          MSTR: "MicroStrategy Incorporated Common Stock Class A",
          MU: "Micron Technology, Inc. Common Stock",
          NFLX: "Netflix, Inc. Common Stock",
          NVDA: "NVIDIA Corporation Common Stock",
          NXPI: "NXP Semiconductors N.V. Common Stock",
          ODFL: "Old Dominion Freight Line, Inc. Common Stock",
          ON: "ON Semiconductor Corporation Common Stock",
          ORLY: "O'Reilly Automotive, Inc. Common Stock",
          PANW: "Palo Alto Networks, Inc. Common Stock",
          PAYX: "Paychex, Inc. Common Stock",
          PCAR: "PACCAR Inc. Common Stock",
          PDD: "PDD Holdings Inc. American Depositary Shares",
          PEP: "PepsiCo, Inc. Common Stock",
          PLTR: "Palantir Technologies Inc. Class A Common Stock",
          PYPL: "PayPal Holdings, Inc. Common Stock",
          QCOM: "QUALCOMM Incorporated Common Stock",
          REGN: "Regeneron Pharmaceuticals, Inc. Common Stock",
          ROP: "Roper Technologies, Inc. Common Stock",
          ROST: "Ross Stores, Inc. Common Stock",
          SBUX: "Starbucks Corporation Common Stock",
          SNPS: "Synopsys, Inc. Common Stock",
          TEAM: "Atlassian Corporation Class A Common Stock",
          TMUS: "T-Mobile US, Inc. Common Stock",
          TSLA: "Tesla, Inc. Common Stock",
          TTD: "The Trade Desk, Inc. Class A Common Stock",
          TTWO: "Take-Two Interactive Software, Inc. Common Stock",
          TXN: "Texas Instruments Incorporated Common Stock",
          VRSK: "Verisk Analytics, Inc. Common Stock",
          VRTX: "Vertex Pharmaceuticals Incorporated Common Stock",
          WBD: "Warner Bros. Discovery, Inc. Series A Common Stock",
          WDAY: "Workday, Inc. Class A Common Stock",
          XEL: "Xcel Energy Inc. Common Stock",
          ZS: "Zscaler, Inc. Common Stock"
        },
        "S&P 100": {
          AAPL: "Apple Inc.",
          ABBV: "AbbVie",
          ABT: "Abbott Laboratories",
          ACN: "Accenture",
          ADBE: "Adobe Inc.",
          AIG: "American International Group",
          AMD: "Advanced Micro Devices",
          AMGN: "Amgen",
          AMT: "American Tower",
          AMZN: "Amazon",
          AVGO: "Broadcom",
          AXP: "American Express",
          BA: "Boeing",
          BAC: "Bank of America",
          BK: "BNY Mellon",
          BKNG: "Booking Holdings",
          BLK: "BlackRock",
          BMY: "Bristol Myers Squibb",
          "BRK.B": "Berkshire Hathaway (Class B)",
          C: "Citigroup",
          CAT: "Caterpillar Inc.",
          CHTR: "Charter Communications",
          CL: "Colgate-Palmolive",
          CMCSA: "Comcast",
          COF: "Capital One",
          COP: "ConocoPhillips",
          COST: "Costco",
          CRM: "Salesforce",
          CSCO: "Cisco",
          CVS: "CVS Health",
          CVX: "Chevron Corporation",
          DE: "Deere & Company",
          DHR: "Danaher Corporation",
          DIS: "Walt Disney Company (The)",
          DUK: "Duke Energy",
          EMR: "Emerson Electric",
          FDX: "FedEx",
          GD: "General Dynamics",
          GE: "GE Aerospace",
          GILD: "Gilead Sciences",
          GM: "General Motors",
          GOOG: "Alphabet Inc. (Class C)",
          GOOGL: "Alphabet Inc. (Class A)",
          GS: "Goldman Sachs",
          HD: "Home Depot",
          HON: "Honeywell",
          IBM: "IBM",
          INTC: "Intel",
          INTU: "Intuit",
          ISRG: "Intuitive Surgical",
          JNJ: "Johnson & Johnson",
          JPM: "JPMorgan Chase",
          KO: "Coca-Cola Company (The)",
          LIN: "Linde plc",
          LLY: "Eli Lilly and Company",
          LMT: "Lockheed Martin",
          LOW: "Lowe's",
          MA: "Mastercard",
          MCD: "McDonald's",
          MDLZ: "Mondelēz International",
          MDT: "Medtronic",
          MET: "MetLife",
          META: "Meta Platforms",
          MMM: "3M",
          MO: "Altria",
          MRK: "Merck & Co.",
          MS: "Morgan Stanley",
          MSFT: "Microsoft",
          NEE: "NextEra Energy",
          NFLX: "Netflix, Inc.",
          NKE: "Nike, Inc.",
          NOW: "ServiceNow",
          NVDA: "Nvidia",
          ORCL: "Oracle Corporation",
          PEP: "PepsiCo",
          PFE: "Pfizer",
          PG: "Procter & Gamble",
          PLTR: "Palantir Technologies",
          PM: "Philip Morris International",
          PYPL: "PayPal",
          QCOM: "Qualcomm",
          RTX: "RTX Corporation",
          SBUX: "Starbucks",
          SCHW: "Charles Schwab Corporation",
          SO: "Southern Company",
          SPG: "Simon Property Group",
          T: "AT&T",
          TGT: "Target Corporation",
          TMO: "Thermo Fisher Scientific",
          TMUS: "T-Mobile US",
          TSLA: "Tesla, Inc.",
          TXN: "Texas Instruments",
          UNH: "UnitedHealth Group",
          UNP: "Union Pacific Corporation",
          UPS: "United Parcel Service",
          USB: "U.S. Bancorp",
          V: "Visa Inc.",
          VZ: "Verizon",
          WFC: "Wells Fargo",
          WMT: "Walmart",
          XOM: "ExxonMobil"
        }
      }
    };
  },

  computed: {
    availableStocks() {
    const stockMap = this.stocksByIndex[this.stockIndex];
    if (!stockMap) return [];
    return Object.entries(stockMap).map(([ticker, company]) => ({
      ticker,
      company
    }));
  },
  backendIndex() {
    const map = {
      "S&P 100": "OEX",
      "NASDAQ-100": "NDX",
      "Dow Jones": "DJIA"
    };
    return map[this.stockIndex] || this.stockIndex;
  }
  },
  methods: {
    toggleReadMore(section) {
                this[section] = !this[section]; 
    },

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
          index: this.backendIndex,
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
  background-color: #4CAF50;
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

.read-more-toggle {
  color: #007bff;           
  text-decoration: underline;
  cursor: pointer;
  font-weight: 500;
}

.read-more-toggle:hover {
  color: #0056b3;           
}

@media (max-width: 768px) {
  .prediction-results {
    grid-template-columns: 1fr;
  }
}
</style>