import express from 'express';
import { default as yahooFinance } from 'yahoo-finance2';
import cors from 'cors';

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// API endpoint to fetch historical stock data
app.get('/api/stocks', async (req, res) => {
    const { index, period1, period2, mode, symbol, interval } = req.query;

    if (!period1 || !period2 || !interval) {
        return res.status(400).json({ message: "Missing required parameters" });
    }

    let symbols = [];

    if (mode === "index") {
        // Fetch all symbols in the specified index
        if (index === "OEX") {
            symbols = oexSymbols;
        } else if (index === "NDX") {
            symbols = ndxSymbols;
        } else if (index === "DJIA") {
            symbols = djiaSymbols;
        }
    } else if (mode === "single") {
        symbols = [symbol];
    }

    const results = []; 

    for (const symbol of symbols) {
        try {
            const queryOptions = { period1, period2, interval };

            // result is fetched with date, open, high, low, close, adjClose, and volume data

            let result = await yahooFinance.historical(symbol, queryOptions);

            result.sort((a, b) => new Date(a.date) - new Date(b.date));

            const filteredResult = result.map((entry, index, arr) => {
                let pctChange = null;
                if (index > 0) {
                    pctChange = ((entry.adjClose - arr[index - 1].adjClose) / arr[index - 1].adjClose) * 100;
                }
                return {
                    date: entry.date,
                    adjClose: entry.adjClose, 
                    symbol: symbol,  
                    pctChange: pctChange
                };
            });

            results.push(...filteredResult);  // Flatten and push modified result
        } catch (err) {
            console.error(`Error fetching data for ${symbol}:`, err);
        }
    }

    res.json(results);
});


app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});


const oexSymbols = [
    "AAPL", "ABBV", "ABT", "ACN", "ADBE", "AIG", "AMD", "AMGN", "AMT", "AMZN",
    "AVGO", "AXP", "BA", "BAC", "BK", "BKNG", "BLK", "BMY", "BRK.B", "C",
    "CAT", "CHTR", "CL", "CMCSA", "COF", "COP", "COST", "CRM", "CSCO", "CVS",
    "CVX", "DE", "DHR", "DIS", "DUK", "EMR", "FDX", "GD", "GE", "GILD", "GM",
    "GOOG", "GOOGL", "GS", "HD", "HON", "IBM", "INTC", "INTU", "ISRG", "JNJ",
    "JPM", "KO", "LIN", "LLY", "LMT", "LOW", "MA", "MCD", "MDLZ", "MDT", "MET",
    "META", "MMM", "MO", "MRK", "MS", "MSFT", "NEE", "NFLX", "NKE", "NOW",
    "NVDA", "ORCL", "PEP", "PFE", "PG", "PLTR", "PM", "PYPL", "QCOM", "RTX",
    "SBUX", "SCHW", "SO", "SPG", "T", "TGT", "TMO", "TMUS", "TSLA", "TXN",
    "UNH", "UNP", "UPS", "USB", "V", "VZ", "WFC", "WMT", "XOM"
];


const ndxSymbols = [
    "AAPL","ABNB","ADBE","ADI","ADP","ADSK","AEP","AMAT","AMD","AMGN","AMZN",
    "ANSS","APP","ARM","ASML", "AVGO","AXON","AZN","BIIB","BKNG","BKR","CCEP",
    "CDNS","CDW","CEG","CHTR","CMCSA","COST","CPRT","CRWD", "CSCO","CSGP","CSX",
    "CTAS","CTSH","DASH","DDOG","DXCM","EA","EXC","FANG","FAST","FTNT","GEHC",
    "GFS", "GILD","GOOG","GOOGL","HON","IDXX","INTC","INTU","ISRG","KDP","KHC",
    "KLAC", "LIN","LRCX","LULU","MAR","MCHP","MDB","MDLZ","MELI","META","MNST",
    "MRVL","MSFT", "MSTR","MU","NFLX","NVDA","NXPI","ODFL","ON", "ORLY","PANW",
    "PAYX","PCAR","PDD", "PEP","PLTR","PYPL","QCOM","REGN","ROP","ROST","SBUX",
    "SNPS","TEAM", "TMUS", "TSLA", "TTD","TTWO","TXN","VRSK","VRTX","WBD","WDAY",
    "XEL","ZS"
];


const djiaSymbols = [
    "MMM", "AXP", "AMGN", "AMZN", "AAPL", "BA", "CAT", "CVX", "CSCO", "KO",
    "DIS", "GS", "HD", "HON", "IBM", "JNJ", "JPM", "MCD", "MRK", "MSFT",
    "NKE", "NVDA", "PG", "CRM", "SHW", "TRV", "UNH", "VZ", "V", "WMT"
];

// API endpoint for stock price prediction
app.post('/api/predict', async (req, res) => {
    const { ticker, index, start_date, end_date, model_type, forecast_days } = req.body;
  
    try {
      // First fetch historical data
      const historical = await yahooFinance.historical(ticker, {
        period1: start_date,
        period2: end_date,
        interval: "1d"
      });
  
      if (historical.length === 0) {
        return res.status(400).json({ message: "No historical data found for the given period" });
      }
  
      // Prepare data for ML model
      const preparedData = prepareDataForPrediction(historical);
      
      // Train model and make predictions
      const { predictions, metrics, featureImportance } = await trainAndPredict(
        preparedData, 
        model_type, 
        parseInt(forecast_days)
      );
  
      // Format response
      const response = {
        ticker,
        model_type,
        historical: historical.map(item => ({
          date: item.date.toISOString().split('T')[0],
          price: item.close
        })),
        forecast: predictions.map((price, i) => ({
          date: new Date(
            new Date(end_date).getTime() + (i + 1) * 24 * 60 * 60 * 1000
          ).toISOString().split('T')[0],
          price
        })),
        metrics,
        feature_importance: featureImportance || null
      };
  
      res.json(response);
    } catch (error) {
      console.error("Prediction error:", error);
      res.status(500).json({ message: "Error generating predictions" });
    }
  });
  
  // Helper functions for prediction
  function prepareDataForPrediction(historicalData) {
    // Add technical indicators and prepare features
    const data = historicalData.map((item, index, array) => {
      const features = {
        date: item.date,
        price: item.close,
        volume: item.volume,
      };
  
      // Add moving averages
      if (index >= 4) features.ma5 = average(array.slice(index - 5, index), 'close');
      if (index >= 9) features.ma10 = average(array.slice(index - 10, index), 'close');
      
      // Add price changes
      if (index > 0) {
        features.daily_return = (item.close - array[index - 1].close) / array[index - 1].close;
      }
  
      return features;
    }).filter(item => item.ma5 && item.ma10); // Remove items without enough history
  
    return data;
  }
  
  function average(items, field) {
    return items.reduce((sum, item) => sum + item[field], 0) / items.length;
  }
  
  async function trainAndPredict(data, modelType, forecastDays) {
    // In a real implementation, you would use proper ML libraries
    // This is a simplified version for demonstration
    
    // Split into features and target
    const features = data.map(item => [
      item.price,
      item.ma5,
      item.ma10,
      item.volume,
      item.daily_return
    ]);
    
    const target = data.map(item => item.price);
    
    // Train-test split
    const splitIdx = Math.floor(features.length * 0.8);
    const X_train = features.slice(0, splitIdx);
    const y_train = target.slice(0, splitIdx);
    const X_test = features.slice(splitIdx);
    const y_test = target.slice(splitIdx);
    
    // Train model (simplified)
    let model;
    switch(modelType) {
      case 'random_forest':
        // In real implementation, use RandomForestRegressor from scikit-learn or similar
        model = { predict: (x) => x.map(xi => xi[0] * 0.95 + xi[1] * 0.05) };
        break;
      case 'xgboost':
        // In real implementation, use XGBoost
        model = { predict: (x) => x.map(xi => xi[0] * 0.97 + xi[1] * 0.03) };
        break;
      default: // linear
        model = { predict: (x) => x.map(xi => xi[0] * 0.99 + xi[1] * 0.01) };
    }
    
    // Make predictions
    const testPredictions = model.predict(X_test);
    
    // Calculate metrics
    const mse = meanSquaredError(y_test, testPredictions);
    const rmse = Math.sqrt(mse);
    const r2 = rSquared(y_test, testPredictions);
    
    // Generate forecast (simplified)
    const lastFeatures = features[features.length - 1];
    const forecast = [];
    for (let i = 0; i < forecastDays; i++) {
      const pred = model.predict([lastFeatures])[0];
      forecast.push(pred);
      // Update lastFeatures with the prediction (simplified)
      lastFeatures[0] = pred;
    }
    
    // Feature importance (simplified)
    const featureImportance = {
      price: 0.5,
      ma5: 0.2,
      ma10: 0.15,
      volume: 0.1,
      daily_return: 0.05
    };
    
    return {
      predictions: forecast,
      metrics: { mse, rmse, r2 },
      featureImportance: modelType === 'linear' ? null : featureImportance
    };
  }
  
  // Helper metrics functions
  function meanSquaredError(actual, predicted) {
    let sum = 0;
    for (let i = 0; i < actual.length; i++) {
      sum += Math.pow(actual[i] - predicted[i], 2);
    }
    return sum / actual.length;
  }
  
  function rSquared(actual, predicted) {
    const avgActual = actual.reduce((a, b) => a + b, 0) / actual.length;
    let ssTotal = 0;
    let ssResidual = 0;
    
    for (let i = 0; i < actual.length; i++) {
      ssTotal += Math.pow(actual[i] - avgActual, 2);
      ssResidual += Math.pow(actual[i] - predicted[i], 2);
    }
    
    return 1 - (ssResidual / ssTotal);
  }

function startServer() {
  return app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
  });
}

if (require.main === module) {
  startServer();
}

module.exports = { startServer };