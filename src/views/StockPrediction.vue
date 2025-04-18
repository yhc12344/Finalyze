<template>
  <div class="stock-prediction-page">
    <h2>Stock Price Prediction</h2>

    <!--Feature Description-->
    <p>
       Make informed investment decisions using our machine learning-powered price prediction feature.
       By analyzing historical price data, the model forecasts future stock prices and visualizes trends
       with predicted vs. actual price lines. This allows you to spot potential movements and make timely
       trades based on data-driven insights. Simply select a stock, time range and let the model do the rest.
    </p>
 
    <h3> How it works
      <span @click="showPriceExplanation = !showPriceExplanation" class="read-more-toggle">
        {{ showPriceExplanation ? 'Read less' : 'Read more' }}
      </span>
    </h3>
    
    <div v-if="showPriceExplanation" class="clustering-description">
      <p>
        The prediction system uses historical data and machine learning models — <b>Linear Regression</b>, <b>Random Forest</b>, and <b>XGBoost</b> —
        to forecast stock prices for up to 30 days. Once a stock index and ticker are selected, the model is trained on historical price data between
        your chosen dates. The prediction results are then displayed through interactive line graphs comparing actual and forecasted prices.
        <br><br>
        For non-linear models, Random Forest and XGBoost, the feature also includes a <b>feature importance plot</b> to show which factors most
        influence the predictions. Performance metrics such as <b>MSE</b> (Mean Squared Error), <b>RMSE</b> (Root Mean Squared Error), 
        and <b>R²</b> (R-squared) are provided to help you evaluate model accuracy
        and reliability.

        <h3>Understanding Accuracy Metrics</h3>
        <table class="metrics-table">
          <tr>
            <th>Metric</th>
            <th>What It Means</th>
            <th>Good Range</th>
            <th>Example</th>
          </tr>
          <tr>
            <td>MSE</td>
            <td>Average squared prediction error</td>
            <td>Lower is better</td>
            <td>MSE 16 → $4 average error</td>
          </tr>
          <tr>
            <td>RMSE</td>
            <td>Actual average error amount</td>
            <td>Lower is better</td>
            <td>RMSE 5 → ±$5 typical error</td>
          </tr>
          <tr>
            <td>R²</td>
            <td>Shows how much of the variation in price is explained by the model</td>
            <td>Closer to 1 is better</td>
            <td>0.8 = 80% of moves predicted</td>
          </tr>
        </table>

      </p>
     </div>
    
    <!--User Input-->
    <div class="prediction-controls">
      <div class="form-group">
        <label for="stockIndex">Stock Index</label>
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
        <label for="ticker">Stock Ticker</label>
        <input
          type="text"
          id="ticker"
          v-model="ticker"
          :list="stockIndex ? 'tickerList' : null"
          :placeholder="stockIndex ? 'Type or select a stock' : 'Choose stock index first'"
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
        <label for="startDate">Start Date</label>
        <input
          type="date"
          id="startDate"
          v-model="startDate"
          required
          :max="maxDate"
        />
      </div>

      <div class="form-group">
        <label for="endDate">End Date</label>
        <input
          type="date"
          id="endDate"
          v-model="endDate"
          required
          :max="maxDate"
        />
      </div>

      <div class="form-group">
        <label for="modelType">Prediction Model</label>
        <select id="modelType" v-model="modelType" required>
          <option value="linear">Linear Regression</option>
          <option value="random_forest">Random Forest</option>
          <option value="xgboost">XGBoost</option>
        </select>
      </div>

      <div class="form-group">
        <label for="forecastDays">Forecast Days</label>
        <input
          type="number"
          id="forecastDays"
          v-model="forecastDays"
          min="1"
          max="30"
          required
        />
      </div>
    </div>

    <!--Submit Input-->
    <button @click="fetchPredictions" :disabled="isLoading">
        {{ isLoading ? 'Predicting...' : 'Predict Stock Price' }}
    </button>
    
    <div v-if="errorMessage" class="error-message">{{ errorMessage }}</div>

    <div v-if="isLoading" class="loading-indicator">
      <p>Loading predictions...</p>
    </div>

     <!--Prediction Results-->
    <div v-if="predictions" class="prediction-results">
      <div class="prediction-chart">
        <h3>Price Prediction</h3>
        <div id="prediction-plot"></div>
      </div>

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

      <div class="feature-importance" v-if="modelType !== 'linear'">
        <h3>Feature Importance</h3>
        <div id="importance-plot"></div>
      </div>
    </div>

    <!-- Download Prediction Button, Save Anlysis Button -->
    <div class="download-section" v-if="predictions">
      <button @click="downloadCSV"> Download Predictions (CSV) </button>
      <button @click="exportPlotAsImage"> Download Plot (JPG) </button>
      <button @click="handleSaveAnalysis" v-if="predictions" class="save-button">Save Analysis</button>

      <p v-if="downloadStatus" :class="downloadStatus.type">
        {{ downloadStatus.message }}
      </p>
    </div>

  </div>
</template>

<script>
import axios from 'axios';
import * as Plotly from 'plotly.js-dist';
import { saveAs } from 'file-saver';
import { saveAnalysis } from '@/firebase';
import { getAuth } from 'firebase/auth';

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
      downloadStatus: null,
      isDownloading: false,
      downloadMessage: null,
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
      if (!this.stockIndex || !this.stocksByIndex[this.stockIndex]) return [];
      const stockMap = this.stocksByIndex[this.stockIndex];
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
    filterStockIndices() {
      const query = this.stockIndex.toUpperCase();
      this.filteredStockIndices = this.stockIndices.filter((index) =>
        index.toUpperCase().includes(query)
      );
    },

    toggleReadMore(section) {
      if (this.hasOwnProperty(section)) {
        this[section] = !this[section];
      }
    },

    async fetchPredictions() {
      if (!this.validateForm()) return;

      this.isLoading = true;
      this.errorMessage = "";
      this.predictions = null;

      //fetching historical price data and prediction result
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

    //validate user input
    validateForm() {
      if (!this.stockIndex || !this.ticker || !this.startDate || !this.endDate) {
        this.errorMessage = "Please fill all required fields";
        return false;
      }

      const startDate = new Date(this.startDate);
      const endDate = new Date(this.endDate);
      const today = new Date();

      if (startDate > endDate) {
        this.errorMessage = "Start date must be before end date";
        return false;
      }

      if (startDate > today) {
        this.errorMessage = "Start date cannot be in the future";
        return false;
      }

      if (endDate > today) {
        this.errorMessage = "End date cannot be in the future";
        return false;
      }

      const timeDifference = endDate.getTime() - startDate.getTime();
      const dayDifference = timeDifference / (1000 * 3600 * 24);

      if (dayDifference < 30) {
        this.errorMessage = "Start and end dates must be at least 30 days apart";
        return false;
      }

      if (this.forecastDays < 1 || this.forecastDays > 30) {
        this.errorMessage = "Forecast days must be between 1 and 30";
        return false;
      }

      this.errorMessage = "";
      return true;
    },

    //visualzing prediction result
    plotPredictions() {
      const lastHistoricalPoint = this.predictions.historical[this.predictions.historical.length - 1];
      
      const historicalData = this.predictions.historical.map(item => ({
        date: new Date(item.date),
        price: item.price,
        type: 'Historical'
      }));

      const predictedData = [
        {
          date: new Date(lastHistoricalPoint.date),
          price: lastHistoricalPoint.price,
          type: 'Predicted'
        },
        ...this.predictions.forecast.map(item => ({
            date: new Date(item.date),
            price: item.price,
            type: 'Predicted'
        }))
      ];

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
        title: {
          text: `${this.ticker} Price Prediction (${this.modelType.replace('_', ' ')})`
        },
        xaxis: { 
          title: {
            text: 'Date'
          } 
        },
        yaxis: { 
          title: {
            text:'Price ($)' 
          }
        },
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
        orientation: 'h',
      };

      const layout = {
        title: 'Feature Importance',
        xaxis: { title: 'Importance Score' },
        margin: { 
          l: 180,  
          r: 30,
          b: 50,
          t: 50,
          pad: 10
        },
      };

      Plotly.newPlot('importance-plot', [trace], layout);
    },

    //enable download of results in csv form
    generateCSVContent() {
      const headers = [
        'Date', 'Stock', 'Predicted Price', 
        'MSE', 'RMSE', 'R-squared', 'Model'
      ];

      const rows = this.predictions.forecast.map(item => [
        item.date,
        this.predictions.ticker,
        item.price.toFixed(2),
        this.predictions.metrics.mse.toFixed(4),
        this.predictions.metrics.rmse.toFixed(4),
        this.predictions.metrics.r2.toFixed(4),
        this.predictions.model_type.replace('_', ' ')
      ]);

      return [headers, ...rows]
        .map(row => row.join(','))
        .join('\n');
    },
    
    downloadCSV() {
      try {
        if (!this.predictions) {
          throw new Error("No prediction data available");
        }

        const csvContent = this.generateCSVContent();

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const filename = `${this.ticker}_predictions_${this.modelType}_${new Date().toISOString().split('T')[0]}.csv`;
        saveAs(blob, filename);
        
        this.downloadStatus = { 
          type: 'success', 
          message: 'Download Successful!' 
        };

        setTimeout(() => {
          this.downloadStatus = null;
        }, 3000);
      } catch (error) {
        console.error("Download error:", error);
        this.downloadStatus = { 
          type: 'error', 
          message: 'Failed to download predictions. Please try again.' 
        };
      }
    },

    async generatePlotImage() {
      const plotElement = document.getElementById('prediction-plot');
      return await Plotly.toImage(plotElement, {
        format: 'jpeg',
        width: 800,
        height: 600
      });
    },

    async exportPlotAsImage() {
      try {
        if (!this.predictions) {
          throw new Error("No prediction data available");
        }
        
        const imageData = await this.generatePlotImage();
        
        const blob = await fetch(imageData).then(res => res.blob());
        
        const filename = `${this.ticker}_prediction_plot_${new Date().toISOString().split('T')[0]}.jpg`;
        saveAs(blob, filename);
        
        this.downloadStatus = { 
          type: 'success', 
          message: 'Plot image downloaded successfully!' 
        };
        
        setTimeout(() => {
          this.downloadStatus = null;
        }, 3000);
      } catch (error) {
        console.error("Image export error:", error);
        this.downloadStatus = { 
          type: 'error', 
          message: 'Failed to export plot image. Please try again.' 
        };
      }
    },

    //save analysis result to my page
    async handleSaveAnalysis() {
      const user = getAuth().currentUser;
      if (!user) {
        this.errorMessage = 'Please log in to save analysis';
        return;
      }

      if (!this.predictions) {
        this.errorMessage = 'No prediction data to save';
        return;
      }

      try {
        const csvContent = this.generateCSVContent();
        const plotImage = await this.generatePlotImage();
        
        const analysisData = {
          name: `${this.ticker} Prediction - ${new Date().toLocaleString()}`,
          createdAt: new Date(),
          type: 'stock_prediction',
          stockIndex: this.stockIndex,
          ticker: this.ticker,
          startDate: this.startDate,
          endDate: this.endDate,
          modelType: this.modelType,
          forecastDays: this.forecastDays,
          metrics: this.predictions.metrics,
          lastPredictedPrice: this.predictions.forecast.slice(-1)[0].price,
          predictionDateRange: {
            start: this.predictions.forecast[0].date,
            end: this.predictions.forecast.slice(-1)[0].date
          },
          csvData: csvContent,  
          plotImage: plotImage 
        };

        await saveAnalysis(user.uid, analysisData);
        this.errorMessage = ''; 
        alert('Analysis saved successfully!');
      } catch (error) {
        console.error('Error saving analysis:', error);
        this.errorMessage = 'Failed to save analysis: ' + error.message;
      }
    }
  }
}
</script>

<style scoped>

.stock-prediction-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
  font-family: Arial, Helvetica, sans-serif;
}

h2 {
  font-size: 2rem;
  margin-bottom: 1.5rem;
  border-bottom: 2px solid #eee;
  padding-bottom: 0.5rem;
}

h3 {
  font-size: 1.4rem;
  margin: 1.5rem 0 1rem;
  display: flex;
  align-items: center;
}

p {
  font-size: 1rem;
  line-height: 1.6;
  margin-bottom: 1rem;
  color: #4a5568;
}

.read-more-toggle {
  color: #3498db;
  cursor: pointer;
  font-size: 0.9rem;
  margin-left: 0.5rem;
  font-weight: normal;
  text-decoration: underline;
}

.read-more-toggle:hover {
  color: #2980b9;
}

.metrics-table {
  width: 100%;
  border-collapse: collapse;
  margin: 20px 0 70px 0;
  color: #4a5568;
  font: 1rem;
}

.metrics-table th, .metrics-table td {
  padding: 10px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.metrics-table tr:hover {
  background-color: #f5f5f5;
}

.prediction-controls {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin: 30px 0 15px 0;
}

.form-group {
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  margin-right: 0.5rem;
}

label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
}

input, select {
  min-width: 250px;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
  transition: border-color 0.3s;
}

input:focus, select:focus {
  outline: none;
  border-color: #3498db;
  box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.2);
}

button {
    padding: 0.75rem 1.5rem;
    font-size: 1rem;
    background-color: #299d8f;
    cursor: pointer;
    color: white;
    border: none;
    border-radius: 4px;
    transition: background-color 0.3s;
    margin-top: 1.5rem;
    margin-right: 0.5rem;
}

button:hover {
  background-color: #227c72;
}

button:disabled {
  background-color: #bdc3c7;
  cursor: not-allowed;
}

.prediction-results {
  margin-top: 2rem;
  border-top: 1px solid #eee;
  padding-top: 2rem;
}

.performance-metrics {
  padding: 1.5rem;
  border-radius: 8px;
  margin-bottom: 2rem;
}

table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 1rem;
}

th, td {
  padding: 0.75rem;
  text-align: left;
  border-bottom: 1px solid #ddd;
}

th {
  background-color: #f1f5f9;
  font-weight: 600;
}

.prediction-chart, .feature-importance {
  margin: 2rem 0;
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.prediction-chart h3 {
  margin: 10px;
}

#prediction-plot, #importance-plot {
  width: auto;
  height: 400px;
  margin-top: 1rem;
}

.download-section {
  margin-top: 2rem;
  text-align: center;
}

.error-message {
  color: #e74c3c;
  background-color: #fdeded;
  padding: 1rem;
  border-radius: 4px;
  margin: 1rem 0;
}

.loading-indicator {
  text-align: center;
  padding: 2rem;
  color: #7f8c8d;
}

.download-status.success {
  color: #27ae60;
  margin-top: 0.5rem;
}

.download-status.error {
  color: #e74c3c;
  margin-top: 0.5rem;
}


</style>