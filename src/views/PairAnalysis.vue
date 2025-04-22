<template>
  <div class="pair-analysis">
    <h1>Stock Pair Analysis</h1>
    
    <!--Feature Description-->
    <p>
      Identify strategic trading opportunities with our Stock Pair Analysis tool. This feature compares two stocks
      over a selected time range to assess their statistical relationship. By analyzing correlation, cointegration,
      and spread behavior, it reveals whether the pair moves together and whether one can hedge the other.
      Visual plots like price trends, spread charts, and Z-score graphs help you detect entry/exit points for
      pairs trading or diversification strategies.
    </p>

    <h3>
      How it works
      <span @click="toggleReadMore('showPairExplanation')" class="read-more-toggle">
        {{ showPairExplanation ? 'Read less' : 'Read more' }}
      </span>
    </h3>

    <div v-if="showPairExplanation" class="explanation">
      <div class="plot-explanation">
        <h4>The Three Key Plots:</h4>
        <div class="plot-card">
          <h5>1. Price Trend Plot </h5>
          <p>Shows the historical price movements of two stocks over time.</p>
        </div>

        <div class="plot-card">
          <h5>2. Price Spread Plot </h5>
          <p>Shows the price difference (spread) between the two stocks over time.</p>
        </div>

        <div class="plot-card">
          <h5>3. Z-Score Plot </h5>
          <p>Shows the spread’s deviation from its mean, measured in standard deviations (Z-score).</p>
        </div>
      </div>

      <div class="metrics-grid">
        <h4>Key Metrics Explained:</h4>
        <div class="metric">
          <h5>Correlation <span class="pill">0.0 to 1.0</span></h5>
          <p>Measures how closely two stocks move together. High correlation suggests similar market reactions.</p>
        </div>
        
        <div class="metric">
          <h5>Cointegration <span class="pill">ADF t-statistic</span></h5>
          <p>Whether two stocks’ price spread reverts to a long-term mean. More negative means stronger mean reversion.</p>
        </div>
        
        <div class="metric">
          <h5>Hedge Ratio (β) <span class="pill">Dynamic</span></h5>
          <p>How many shares of Stock B to hedge 1 share of Stock A. (e.g. β=1.2 means short 1.2x B per A)</p>
        </div>
        
        <div class="metric">
          <h5>Half-Life <span class="pill">Days</span></h5>
          <p>How quickly an abnormal gap between stocks tends to close. A half-life of 20 days means 50% of the gap closes in 20 days.</p>
        </div>
      </div>
    </div>

    <!--User Input-->
    <div class="inline-input-group">
      <div class="form-group">
        <label for="stockIndex">Stock Index</label>
        <input
          type="text"
          id="stockIndex"
          v-model="selectedIndex"
          v-on:input="filterStockIndices"
          list="stockIndices"
          required
          class="form-input"
          placeholder="Select or type an index"
        />

        <datalist id="stockIndices">
          <option v-for="index in filteredStockIndices" v-bind:key="index" v-bind:value="index" />
        </datalist>

      </div>

      <div class="form-group">
        <label for="stockA">Stock A</label>
        <input 
          v-model="stockA" 
          type="text" 
          id="stockA" 
          list="stockSymbols" 
          required 
          :placeholder="selectedIndex ? 'Select first stock' : 'Choose stock index first'"
          :disabled="!selectedIndex"
          class="form-input"
        />
      </div>

      <div class="form-group">
        <label for="stockB">Stock B</label>
        <input 
          v-model="stockB" 
          type="text" 
          id="stockB" 
          list="stockSymbols" 
          required 
          :placeholder="selectedIndex ? 'Select second stock' : 'Choose stock index first'"
          :disabled="!selectedIndex"
          class="form-input"
        />
      </div>

      <datalist id="stockSymbols">
        <option 
          v-for="option in symbolOptions" 
          :key="option.value" 
          :value="option.value"
          :label="option.text"
        />
      </datalist>

    </div>

    <div class="date-range-container" style="width: 66%;">      
      <div class="date-input-group">
        <div class="form-group">
          <label for="start-date">Start Date</label>
          <input 
            v-model="startDate" 
            type="date" 
            required 
            :max="endDate || maxDate" 
            id="start-date" 
            class="form-input"
          />
        </div>
      
        <div class="form-group">
          <label for="end-date">End Date</label>
          <input 
            v-model="endDate" 
            type="date" 
            required 
            :max="maxDate" 
            id="end-date" 
            class="form-input"
          />
        </div>
      </div>
    </div>

    <button @click="fetchStockData" class="analyze-button">Analyze Pair</button>
    <div v-if="errorMessage" class="error-message">{{ errorMessage }}</div>

    <!-- Analysis outcome -->
    <div v-if="isSubmitted" class="visualization">
      <!-- First Row -->
      <div class="visualization-row">
        <div class="visualization-item">
          <div id="plot"></div>
        </div>
        <div class="visualization-item">
          <div id="spreadPlot"></div>
        </div>
      </div>
      
      <!-- Second Row -->
      <div class="visualization-row">
        <div class="visualization-item">
          <div id="zScorePlot"></div>
        </div>
        <div class="visualization-item">
          <div class="metrics-table">
            <h2>Pair Analysis Metrics</h2>
            <table>
              <thead>
                <tr>
                  <th>Metric</th>
                  <th>Value</th>
                  <th>Interpretation</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Correlation</td>
                  <td>{{ metrics.correlation.toFixed(3) }}</td>
                  <td>{{ getCorrelationInterpretation(metrics.correlation) }}</td>
                </tr>
                <tr>
                  <td>Cointegration (ADF t-stat)</td>
                  <td>{{ metrics.cointegrationTStat.toFixed(4) }}</td>
                  <td>{{ metrics.cointegrationTStat < -2.9 ? 'Likely cointegrated' : 'Not cointegrated' }}</td>
                </tr>
                <tr>
                  <td>Hedge Ratio (β)</td>
                  <td>{{ metrics.hedgeRatio.toFixed(4) }}</td>
                  <td>Optimal ratio for hedging</td>
                </tr>
                <tr>
                  <td>Spread Mean</td>
                  <td>{{ metrics.spreadMean.toFixed(2) }}</td>
                  <td>Average price difference</td>
                </tr>
                <tr>
                  <td>Spread Std Dev</td>
                  <td>{{ metrics.spreadStdDev.toFixed(2) }}</td>
                  <td>Volatility of spread</td>
                </tr>
                <tr>
                  <td>Half-Life (days)</td>
                  <td>{{ metrics.halfLife.toFixed(1) }}</td>
                  <td>Mean reversion speed</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

  </div>

  <div class="button-container">
      <button v-if="isSubmitted" @click="exportPlotAsImage" class="save-button">Download Plots</button>
      <button v-if="isSubmitted" @click="handleSaveAnalysis" class="save-button">Save Analysis</button>
  </div>
    
</template>

<script>
    import axios from 'axios';
    import Plotly from 'plotly.js-dist';
    import { saveAnalysis } from '@/firebase';
    import { getAuth } from 'firebase/auth';
    import { useNotification } from '@/composables/Notification';
    import { errorMessages } from 'vue/compiler-sfc';

    export default {
      data() {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);

        return {
          startDate: "",
          endDate: "",
          maxDate: yesterday.toISOString().split("T")[0],
          maxStartDate: "",
          stockIndices: ["Dow Jones", "NSADAQ", "S&P 100"],
          filteredStockIndices: ["Dow Jones", "NASDAQ", "S&P 100"],
          selectedIndex: "",
          showPairExplanation: false, 
          stockA: "",
          stockB: "",
          isSubmitted: false,
          notification: useNotification(),
          
          oexSymbols: {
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
          },

          ndxSymbols: {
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
          
          djiaSymbols: {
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

          metrics: {
            correlation: 0,
            cointegrationTStat: 1,
            hedgeRatio: 0,
            spreadMean: 0,
            spreadStdDev: 0,
            halfLife: 0
          },

          errorMessage: "",

        };
      },

      // created() {
      //   this.notification = useNotification();
      // },
      
      computed: {
        currentSymbols() {
          // Return the appropriate symbol list based on selected index
          switch(this.selectedIndex) {
            case "S&P 100": return this.oexSymbols;
            case "NASDAQ": return this.ndxSymbols;
            case "Dow Jones": return this.djiaSymbols;
            default: return {};
          }
        },

        symbolOptions() {
          // Convert the current symbols to an array of {value, text} for datalist
          return Object.entries(this.currentSymbols).map(([symbol, name]) => ({
            value:`${symbol} - ${name}`
          }));
        },

        computedMaxStartDate() {
          if (this.endDate) {
            const endDateObj = new Date(this.endDate);
            endDateObj.setDate(endDateObj.getDate() - 1);
            return endDateObj.toISOString().split("T")[0];
          } else {
            const maxDateObj = new Date(this.maxDate);
            maxDateObj.setDate(maxDateObj.getDate() - 1);
            return maxDateObj.toISOString().split("T")[0];
          }
        }
      },

      watch: {
        // Update maxStartDate whenever endDate or maxDate changes
        endDate() {
          this.updateMaxStartDate();
        },
        maxDate() {
          this.updateMaxStartDate();
        }
      },

      created() {
        this.updateMaxStartDate();
      },

      methods: {
        //filter stock option according to user input
        filterStockIndices() {
            const query = this.stockIndex.toUpperCase();
            this.filteredStockIndices = this.stockIndices.filter((index) =>
                index.toUpperCase().includes(query)
            );
        },

        //expand explanation
        toggleReadMore(section) {
          this[section] = !this[section];
        },

        //sets maximum start date as one day before end date
        updateMaxStartDate() {
          this.maxStartDate = this.computedMaxStartDate;
        },

        //validate user input
        validateStockPair() {
          if (this.stockA == this.stockB) {
            this.errorMessage = "Invalid stock pair entry. Stock A and Stock B can't be the same";
            return false;
          }
          return true;
        },

        validateDates() {
          if (this.endDate > this.yesterday) {
            this.errorMessage = 'Dates cannot be in the future.';
            return false;
          }
          if (this.startDate > this.endDate) {
            this.errorMessage = 'Start date cannot be later than end date.';
            return false;
          }
          return true;
        },

        validateEntry() {
          if (this.endDate == "" || this.startDate == "" || this.stockA == "" || this.stockB == "" || this.selectedIndex == "") {
            this.errorMessage = "Please fill all required fields";
            return false;
          }
          return true;
        },

        //fetch and generate three plots
        async fetchStockData() {
          if (!this.validateEntry() || !this.validateStockPair() || !this.validateDates()) return;

          this.isSubmitted = true;

          try {
            const responseA = await axios.get(`http://localhost:3000/api/stocks`, {
                params: {
                    mode: "single",
                    symbol: this.stockA.split(" - ")[0],
                    period1: this.startDate,
                    period2: this.endDate,
                    interval: "1d"
                }
            });

            const responseB = await axios.get(`http://localhost:3000/api/stocks`, {
                params: {
                    mode: "single",
                    symbol: this.stockB.split(" - ")[0].trim(),
                    period1: this.startDate,
                    period2: this.endDate,
                    interval: "1d"
                }
            });

            const dates = responseA.data.map(stock => stock.date);
            const stockAPrices = responseA.data.map(stock => stock.adjClose);
            const stockBPrices = responseB.data.map(stock => stock.adjClose);

             //Price Series Plot
            const traceA = {
              x: dates,
              y: stockAPrices,
              type: 'line',
              name: this.stockA.split(" - ")[0].trim(),
              line: { color: '#4285F4' }
            };

            const traceB = {
              x: dates,
              y: stockBPrices,
              type: 'line',
              name: this.stockB.split(" - ")[0].trim(),
              line: { color: '#EA4335' }
            };

            Plotly.newPlot('plot', [traceA, traceB], {
              title: {
                text: 'Stock Price Trend',
                x: 0.5,
                xanchor: 'center',
                font: {
                  size: 18
                }
              },
              xaxis: { 
                title: {
                  text: 'Date',
                } 
              },
              yaxis: { 
                title: {
                  text: 'Price (USD)',
                } 
              },
            });

            this.metrics.correlation = this.calculateCorrelation(stockAPrices, stockBPrices);
            this.metrics.hedgeRatio = this.calculateHedgeRatio(stockAPrices, stockBPrices);
            this.metrics.cointegrationTStat = this.calculateCointegration(stockAPrices, stockBPrices);

            const spread = stockAPrices.map((a, i) => a - this.metrics.hedgeRatio * stockBPrices[i]);
            this.metrics.spreadMean = spread.reduce((sum, val) => sum + val, 0) / spread.length;
            this.metrics.spreadStdDev = Math.sqrt(
              spread.reduce((sum, val) => sum + Math.pow(val - this.metrics.spreadMean, 2), 0) / spread.length
            );
            this.metrics.halfLife = this.calculateHalfLife(spread);

            //Spread Plot
            Plotly.newPlot('spreadPlot', [{
              x: dates,
              y: spread,
              type: 'line',
              name: 'Spread (A − B)',
              line: { color: 'orange' }
            }], {
              title: {
                text: 'Price Spread',
                x: 0.5,
                xanchor: 'center',
                font: {
                  size: 18
                }
              },
              xaxis: { 
                title: {
                  text: 'Date',
                } 
              },

              yaxis: { 
                title: {
                  text: 'Price Difference (USD)',
                } 
              },
            });

            //zscore plot
            const zScores = spread.map((val) => (val - this.metrics.spreadMean) / this.metrics.spreadStdDev);
            const zScoreTrace = {
              x: dates,                  
              y: zScores,              
              type: 'line',
              name: 'Z-Score',
              line: { color: 'purple' }
            };

            const upperThreshold = {
              x: dates,
              y: Array(dates.length).fill(2), 
              type: 'line',
              name: '+2σ',
              line: { color: 'red', dash: 'dash' }
            };

            const lowerThreshold = {
              x: dates,
              y: Array(dates.length).fill(-2),
              type: 'line',
              name: '-2σ',
              line: { color: 'blue', dash: 'dash' }
            };

            const meanLine = {
              x: dates,
              y: Array(dates.length).fill(0), 
              type: 'line',
              name: 'Mean',
              line: { color: 'black', dash: 'dot' }
            };

            const data = [zScoreTrace, upperThreshold, lowerThreshold, meanLine];
            const title = `Z-Score of Spread (${this.stockA.split(" - ")[0]} vs. ${this.stockB.split(" - ")[0]})`;

            const layout = {
              title: {
                text: title,
                x: 0.5,
                xanchor: 'center',
                font: {
                  size: 18
                }
              },
              xaxis: { 
                title: {
                  text: 'Date',
                }
              },
              yaxis: { 
                title: {
                  text: 'Z-Score',
                }
              },
              hovermode: 'closest'
            };

            Plotly.newPlot('zScorePlot', data, layout);

          } catch (error) {
            console.error('Error fetching stock data:', error);
          }
        },

        //calculate key metrics
        calculateCorrelation(stockAPrices, stockBPrices) {
          const n = stockAPrices.length;
          let sumA = 0, sumB = 0, sumAB = 0, sumA2 = 0, sumB2 = 0;
          
          for (let i = 0; i < n; i++) {
            sumA += stockAPrices[i];
            sumB += stockBPrices[i];
            sumAB += stockAPrices[i] * stockBPrices[i];
            sumA2 += stockAPrices[i] * stockAPrices[i];
            sumB2 += stockBPrices[i] * stockBPrices[i];
          }
          
          const numerator = sumAB - (sumA * sumB) / n;
          const denominator = Math.sqrt((sumA2 - (sumA ** 2) / n) * (sumB2 - (sumB ** 2) / n));
          
          return numerator / denominator;
        },
  
        calculateCointegration(stockAPrices, stockBPrices) {
          const hedgeRatio = this.calculateHedgeRatio(stockAPrices, stockBPrices);
          const spread = stockAPrices.map((a, i) => a - hedgeRatio * stockBPrices[i]);

          const deltaY = [];
          const laggedY = [];

          for (let i = 1; i < spread.length; i++) {
              deltaY.push(spread[i] - spread[i - 1]);
              laggedY.push(spread[i - 1]);
          }

          const n = deltaY.length;
          const sumY = laggedY.reduce((a, b) => a + b, 0);
          const sumDeltaY = deltaY.reduce((a, b) => a + b, 0);
          const sumYLaggedDeltaY = laggedY.reduce((acc, val, i) => acc + val * deltaY[i], 0);
          const sumYLaggedSq = laggedY.reduce((a, b) => a + b * b, 0);

          const beta = (sumYLaggedDeltaY - (sumY * sumDeltaY) / n) / (sumYLaggedSq - (sumY * sumY) / n);
          const alpha = (sumDeltaY - beta * sumY) / n;

          const residuals = deltaY.map((val, i) => val - (alpha + beta * laggedY[i]));
          const stdError = Math.sqrt(residuals.reduce((a, e) => a + e * e, 0) / (n - 2));
          const seBeta = stdError / Math.sqrt(sumYLaggedSq - (sumY * sumY) / n);
          const tStat = beta / seBeta;

          return tStat;
        },
        
        calculateHedgeRatio(stockAPrices, stockBPrices) {
            const n = stockAPrices.length;
            const sumX = stockBPrices.reduce((a, b) => a + b, 0);
            const sumY = stockAPrices.reduce((a, b) => a + b, 0);
            const sumXY = stockBPrices.reduce((acc, val, i) => acc + val * stockAPrices[i], 0);
            const sumXX = stockBPrices.reduce((acc, val) => acc + val * val, 0);
            return (sumXY - (sumX * sumY) / n) / (sumXX - (sumX * sumX) / n);
        },
  
        calculateHalfLife(spread) {
          const spreadChanges = [];
          const laggedSpread = [];
          
          for (let i = 1; i < spread.length; i++) {
            spreadChanges.push(spread[i] - spread[i-1]);
            laggedSpread.push(spread[i-1]);
          }
          
          const n = spreadChanges.length;
          let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
          
          for (let i = 0; i < n; i++) {
            sumX += laggedSpread[i];
            sumY += spreadChanges[i];
            sumXY += laggedSpread[i] * spreadChanges[i];
            sumX2 += laggedSpread[i] * laggedSpread[i];
          }
          
          const beta = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
          const halfLife = -Math.log(2) / beta;
          
          return halfLife;
        },
  
        getCorrelationInterpretation(value) {
          const absValue = Math.abs(value);
          if (absValue >= 0.8) return 'Very strong relationship';
          if (absValue >= 0.6) return 'Strong relationship';
          if (absValue >= 0.4) return 'Moderate relationship';
          if (absValue >= 0.2) return 'Weak relationship';
          return 'Very weak or no relationship';
        },

        //save analysis to my page
        async handleSaveAnalysis() {
          try {
            const user = getAuth().currentUser;
            if (!user) {
              this.notification.error('Please login to save analysis');
              return;
            }

            const plotImage = await this.generatePlotImage('plot');
            const spreadPlotImage = await this.generatePlotImage('spreadPlot');
            const zScorePlotImage = await this.generatePlotImage('zScorePlot');

            const analysisName = `${this.stockA.split(" - ")[0]} vs ${this.stockB.split(" - ")[0]} (${this.startDate} to ${this.endDate})`

            const analysisData = {
              name: analysisName,
              createdAt: new Date(),
              type: 'pair_analysis',
              stockIndex: this.selectedIndex,
              stockA: this.stockA.split(" - ")[0],
              stockAName: this.stockA.split(" - ")[1] || '',
              stockB: this.stockB.split(" - ")[0],
              stockBName: this.stockB.split(" - ")[1] || '',
              startDate: this.startDate,
              endDate: this.endDate,
              metrics: {
                correlation: this.metrics.correlation,
                cointegrationTStat: this.metrics.cointegrationTStat,
                hedgeRatio: this.metrics.hedgeRatio,
                spreadMean: this.metrics.spreadMean,
                spreadStdDev: this.metrics.spreadStdDev,
                halfLife: this.metrics.halfLife
              },
              plotImage,
              spreadPlotImage,
              zScorePlotImage
            };

            await saveAnalysis(user.uid, analysisData);
            this.notification.info(analysisData.name,`Pair analysis saved`);
          } catch (error) {
            console.error('Error saving analysis:', error);
            this.notification.error('Failed to save analysis. Please try again.');
          }
        },

        async generatePlotImage(elementId) {
          try {
            const plotElement = document.getElementById(elementId);
            if (!plotElement) return null;
            
            return await Plotly.toImage(plotElement, {
              format: 'jpeg',
              width: 800,
              height: 500
            });
          } catch (error) {
            this.notification.error(`Error generating plot image for ${elementId}:`, error);
            return null;
          }
        },

        //download plot
        async exportPlotAsImage() {
          try {
            const plotPromises = [
              this.generatePlotImage('plot'),
              this.generatePlotImage('spreadPlot'),
              this.generatePlotImage('zScorePlot')
            ];
            
            const [pricePlot, spreadPlot, zScorePlot] = await Promise.all(plotPromises);
            
            this.downloadImage(pricePlot, `${this.stockA.split(" - ")[0]}_${this.stockB.split(" - ")[0]}_price_plot.jpg`);
            this.downloadImage(spreadPlot, `${this.stockA.split(" - ")[0]}_${this.stockB.split(" - ")[0]}_spread_plot.jpg`);
            this.downloadImage(zScorePlot, `${this.stockA.split(" - ")[0]}_${this.stockB.split(" - ")[0]}_zscore_plot.jpg`);
            

            this.notification.info('All plots downloaded', 'Plot images downloaded');
          } catch (error) {
            console.error(error,'Error exporting plots');
            this.notification.error('Failed to export plots.');
          }
        },

        downloadImage(imageData, filename) {
          const link = document.createElement('a');
          link.href = imageData;
          link.download = filename;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        },
      },

    };

</script>

<style scoped>

.pair-analysis {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
  font-family: Arial, Helvetica, sans-serif;
}

p {
  color: #4a5568;
  line-height: 1.6;
}

h1 {
  text-align: left;
  font-size: 2rem;
  margin-bottom: 1.5rem;
  border-bottom: 2px solid #eee;
  padding-bottom: 0.5rem;
}

.read-more-toggle {
  font-size: 14px;
  color: #3498db;
  font-weight: normal;
  text-decoration: underline;
  cursor: pointer;
  margin-left: 10px;
}

.read-more-toggle:hover {
  color: #0056b3;
}

.explanation {
  border-radius: 8px;
  padding: 0 1.5rem 0.5rem 1.5rem;
  margin-bottom: 2.75rem;
  transition: all 0.3s ease;
  overflow: hidden;
  color: #4a5568;
}

.plot-card, .metric {
  border-radius: 6px;
  padding: 0.5rem 1rem;
  margin-bottom: 1rem;
  background: white;
}

.metrics-grid {
  display: flex;
  flex-direction: column;
}

.pill {
  font-size: 0.75rem;
  background-color: #e2e8f0;
  color: #475569;
  padding: 0.25rem 0.75rem;
  border-radius: 2rem;
  margin-left: 0.5rem;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
}

.explanation h3 {
  font-size: 1.5rem;
  display: flex;
  align-items: center;
}

.explanation h4 {
  font-size: 1.1rem;
  margin: 2rem 0 1rem 0;
  border-bottom: 1px solid #e2e8f0;
  padding-bottom: 0.5rem;
}

.explanation h5 {
  font-size: 1rem;
  margin: 10px 0;
}

.explanation p {
  line-height: 1.6;
  margin-bottom: 0;
}

.inline-input-group {
  display: flex;
  gap: 1.5rem;
  margin: 30px 0 15px 0;
  flex-wrap: wrap;
  justify-content: space-between;
}

.inline-input-group .form-group {
  flex: 1 1 30%;
  min-width: 180px;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group label {
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.form-input {
  border-radius: 4px;
  border: 1px solid #ddd;
  font-size: 1rem;
  transition: border 0.3s;
  padding: 0.75rem;
}

.form-input:focus {
  outline: none;
  border-color: #3498db;
  box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.2);
}

.date-range-container {
  width: 60%;
  margin: 15px 0;
}

.date-input-group {
  display: flex;
  gap: 1.5rem;
}

.date-input-group .form-group {
  flex: 1;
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

.button-container {
  display: flex;
  gap: 20px;
  margin-bottom: 30px;
  justify-content: center;
}

h3 {
  font-size: 1.4rem;
  margin: 1.5rem 0 0rem;
  display: flex;
  align-items: center;
}

h2 {
  margin-top: 0;
  margin-bottom: 20px;
}

.visualization {
  display: flex;
  flex-direction: column;
  gap: 30px;
  margin-top: 20px;
}

.visualization-row {
  display: flex;
  gap: 30px;
  width: 100%;
}

.visualization-item {
  flex: 1 1 0;
  min-width: 0;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 15px;
  overflow: hidden;
  box-sizing: border-box;
}

#plot, #spreadPlot, #zScorePlot {
  width: 100%;
  height: 400px;
  max-width: 100%; 
  overflow: hidden;
}

.metrics-table {
  width: 100%;
  height: 100%;
  max-width: 100%;
  overflow-x: auto;
}

.metrics-table h2 {
  margin-top: 0;
  color: #2c3e50;
  font-size: 1.2rem;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
  white-space: nowrap; 
}

.metrics-table table {
  width: 100%;
  min-width: 500px;
  border-collapse: collapse;
  font-size: 0.9rem;
  table-layout: fixed; 
}

.metrics-table th {
  background-color: #f8f9fa;
  color: #2c3e50;
  text-align: left;
  padding: 12px 15px;
  font-weight: 600;
  border-bottom: 2px solid #e0e0e0;
}

.metrics-table td {
  padding: 12px 15px;
  border-bottom: 1px solid #e0e0e0;
  color: #4a4a4a;
  word-break: break-word;
}

.metrics-table tr:last-child td {
  border-bottom: none;
}

.metrics-table tr:hover td {
  background-color: #f5f7fa;
}

.error-message {
  color: #e74c3c;
  border-radius: 4px;
  margin: 1rem 0;
}

</style>