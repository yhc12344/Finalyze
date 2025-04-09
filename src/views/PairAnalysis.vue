<template>
  <div class="pair-analysis">
    <h1>Stock Pair Analysis</h1>
    
    <div class="form-container">
      <!-- Stock Index Selection -->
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
      </div>

      <datalist id="stockIndices">
          <option v-for="index in filteredStockIndices" v-bind:key="index" v-bind:value="index" />
      </datalist>

      <!-- Stock Pair Input -->
      <div class="stock-pair-container">
        <div class="form-group">
          <label for="stockA">Stock A</label>
          <input 
            v-model="stockA" 
            type="text" 
            id="stockA" 
            list="stockSymbols" 
            required 
            placeholder="Select first stock" 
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
            placeholder="Select second stock" 
            class="form-input"
          />
        </div>
      </div>

      <datalist id="stockSymbols">
        <option 
          v-for="option in symbolOptions" 
          :key="option.value" 
          :value="option.value"
          :label="option.text"
        />
      </datalist>

      <!-- Date Range Input -->
      <div class="date-range-container">
        <label class="date-range-label">Date Range</label>
        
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

      <!-- Submit Button -->
      <div class="form-group button-container">
        <button @click="fetchStockData" class="analyze-button">Analyze Pair</button>
      </div>
        
      <div id="plot" style="width: 100%; height: 500px;"></div>
      <div id="zScorePlot" style="width: 100%; height: 400px;"></div>
      <div id="spreadPlot" style="width: 100%; height: 400px;"></div>

    </div>
    
  </div>

</template>

<script>
    import axios from 'axios';
    import Plotly from 'plotly.js-dist';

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
          stockA: "",
          stockB: "",
          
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
        };
      },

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
            // If endDate is set, maxStartDate is one day before endDate
            const endDateObj = new Date(this.endDate);
            endDateObj.setDate(endDateObj.getDate() - 1);
            return endDateObj.toISOString().split("T")[0];
          } else {
            // If no endDate, maxStartDate is one day before maxDate (yesterday)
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
        // Initialize maxStartDate
        this.updateMaxStartDate();
      },

      methods: {
        filterStockIndices() {
            const query = this.stockIndex.toUpperCase();
            this.filteredStockIndices = this.stockIndices.filter((index) =>
                index.toUpperCase().includes(query)
            );
        },

        updateMaxStartDate() {
          this.maxStartDate = this.computedMaxStartDate;
        },

        // Validate the stock pair
        validateStockPair() {
          if (stockA == stockB) {
            alert("Invalid stock pair entry. Stock A and Stock B can't be the same");
            return false;
          }
          return true;
        },

        // Validate the dates
        validateDates() {
          if (this.endDate > this.yesterday) {
            alert('Dates cannot be in the future.');
            return false;
          }
          if (this.startDate > this.endDate) {
            alert('Start date cannot be later than end date.');
            return false;
          }
          return true;
        },

        async fetchStockData() {
          if (!this.validateStockPair() || !this.validateDates()) return;

          // Fetch stock data and perform analysis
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

            //Price Series Plot
            Plotly.newPlot('plot', [traceA, traceB], {
              title: 'Stock Price Trend',
              xaxis: { title: 'Date' },
              yaxis: { title: 'Price (USD)' }
            });


            const spread = stockAPrices.map((a, i) => a - stockBPrices[i]);
            const mean = spread.reduce((sum, val) => sum + val, 0) / spread.length;
            const stdDev = Math.sqrt(
              spread.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / spread.length
            );

            const zScores = spread.map((val) => (val - mean) / stdDev);

            // Trace for Z-Score Line
            const zScoreTrace = {
              x: dates,                   // Dates on x-axis
              y: zScores,                 // Z-Scores on y-axis
              type: 'line',
              name: 'Z-Score',
              line: { color: 'purple' }
            };

            // Threshold Lines (e.g., ±2 standard deviations)
            const upperThreshold = {
              x: dates,
              y: Array(dates.length).fill(2),  // Horizontal line at +2
              type: 'line',
              name: '+2σ',
              line: { color: 'red', dash: 'dash' }
            };

            const lowerThreshold = {
              x: dates,
              y: Array(dates.length).fill(-2), // Horizontal line at -2
              type: 'line',
              name: '-2σ',
              line: { color: 'green', dash: 'dash' }
            };

            // Mean Line (Zero for standardized z-scores)
            const meanLine = {
              x: dates,
              y: Array(dates.length).fill(0),  // Horizontal line at 0
              type: 'line',
              name: 'Mean',
              line: { color: 'black', dash: 'dot' }
            };

            // Combine traces
            const data = [zScoreTrace, upperThreshold, lowerThreshold, meanLine];

            // Layout
            const layout = {
              title: 'Z-Score of Spread (Stock A vs. Stock B)',
              xaxis: { title: 'Date' },
              yaxis: { title: 'Z-Score' },
              hovermode: 'closest'
            };

            // Render the plot
            Plotly.newPlot('zScorePlot', data, layout);

            Plotly.newPlot('spreadPlot', [{
              x: dates,
              y: spread,
              type: 'line',
              name: 'Spread (A − B)',
              line: { color: 'orange' }
            }], {
              title: 'Price Spread',
              xaxis: { title: 'Date' },
              yaxis: { title: 'Price Difference (USD)' }
            });

          } catch (error) {
            console.error('Error fetching stock data:', error);
          }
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

h1 {
  text-align: center;
  margin-bottom: 2rem;
  font-size: 2.5rem;
}

.form-container {
  background: #ffffff;
  border-radius: 8px;
  padding: 2rem;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
}

.form-group.button-container {
  text-align: center;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #2c3e50;
}

.form-input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
  transition: border-color 0.3s;
}

.form-input:focus {
  outline: none;
  border-color: #3498db;
  box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.2);
}

.stock-pair-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  margin-bottom: 1.5rem;
}

.date-range-container {
  margin-bottom: 2rem;
}

.date-range-label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #2c3e50;
}

.date-input-group {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
}

.analyze-button {
  padding: 0.75rem 1.5rem;
  font-size: 1rem;
  cursor: pointer;
  transition: background-color 0.3s;
  width: 60%;
}

.analyze-button:hover {
  background-color: #2980b9;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .stock-pair-container,
  .date-input-group {
    grid-template-columns: 1fr;
  }
  
  .pair-analysis {
    padding: 1rem;
  }
  
  .form-container {
    padding: 1rem;
  }
}
</style>