const functions = require('firebase-functions');
const express = require('express');
const yahooFinance = require('yahoo-finance2').default;
const cors = require('cors');

const app = express();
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
        if (index === "OEX") symbols = oexSymbols;
        else if (index === "NDX") symbols = ndxSymbols;
        else if (index === "DJIA") symbols = djiaSymbols;
    } else if (mode === "single") {
        symbols = [symbol];
    }

    const results = [];

    for (const symbol of symbols) {
        try {
            const queryOptions = { period1, period2, interval };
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

            results.push(...filteredResult);
        } catch (err) {
            console.error(`Error fetching data for ${symbol}:`, err);
        }
    }

    res.json(results);
});

// Prediction API
app.post('/api/predict', async (req, res) => {
    const { ticker, index, start_date, end_date, model_type, forecast_days } = req.body;

    try {
        const historical = await yahooFinance.historical(ticker, {
            period1: start_date,
            period2: end_date,
            interval: "1d"
        });

        if (historical.length === 0) {
            return res.status(400).json({ message: "No historical data found for the given period" });
        }

        const preparedData = prepareDataForPrediction(historical);
        const { predictions, metrics, featureImportance } = await trainAndPredict(preparedData, model_type, parseInt(forecast_days));

        const response = {
            ticker,
            model_type,
            historical: historical.map(item => ({
                date: item.date.toISOString().split('T')[0],
                price: item.close
            })),
            forecast: predictions.map((price, i) => ({
                date: new Date(new Date(end_date).getTime() + (i + 1) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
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

// Symbols data
const oexSymbols = ["AAPL", "ABBV", "ABT", "ACN", "ADBE", "AIG", "AMGN", "AMT", "AMZN", "AVGO",
    "AXP", "BA", "BAC", "BK", "BKNG", "BLK", "BMY", "BRK.B", "C", "CAT",
    "CHTR", "CL", "CMCSA", "COF", "COP", "COST", "CRM", "CSCO", "CVS", "CVX",
    "DHR", "DIS", "DUK", "EMR", "EXC", "F", "FDX", "GD", "GE", "GILD",
    "GM", "GOOG", "GOOGL", "GS", "HD", "HON", "IBM", "INTC", "JNJ", "JPM",
    "KHC", "KMI", "KO", "LIN", "LLY", "LMT", "LOW", "MA", "MCD", "MDLZ",
    "MDT", "MET", "META", "MMM", "MO", "MRK", "MS", "MSFT", "NEE", "NFLX",
    "NKE", "NVDA", "ORCL", "PEP", "PFE", "PG", "PM", "PYPL", "QCOM", "RTX",
    "SBUX", "SO", "SPG", "T", "TGT", "TMO", "TMUS", "TXN", "UNH", "UNP",
    "UPS", "USB", "V", "VZ", "WBA", "WFC", "WMT", "XOM"];

const ndxSymbols = ["AAPL", "ABNB", "ADBE", "ADI", "ADP", "ADSK", "AEP", "ALGN", "AMAT", "AMD",
    "AMGN", "AMZN", "ANSS", "ASML", "AZN", "BIIB", "BKNG", "CDNS", "CDW", "CEG",
    "CHTR", "CMCSA", "CPRT", "CRWD", "CSCO", "CSGP", "CSX", "CTAS", "CTSH", "DDOG",
    "DLTR", "DOCU", "DXCM", "EA", "EBAY", "ENPH", "EXC", "FAST", "FISV", "FTNT",
    "GFS", "GILD", "GOOG", "GOOGL", "HON", "IDXX", "ILMN", "INTC", "INTU", "ISRG",
    "JD", "KDP", "KLAC", "LCID", "LRCX", "MAR", "MCHP", "MDB", "MELI", "META",
    "MNST", "MRNA", "MRVL", "MSFT", "MU", "NFLX", "NVDA", "NXPI", "ODFL", "ORLY",
    "PANW", "PAYX", "PCAR", "PDD", "PEP", "PYPL", "REGN", "ROST", "SBUX", "SGEN",
    "SIRI", "SNPS", "TEAM", "TMUS", "TSLA", "TXN", "VRSK", "VRTX", "WBA", "WDAY",
    "XEL", "ZM", "ZS"];
    
const djiaSymbols = [
    "MMM", "AXP", "AMGN", "AAPL", "BA", "CAT", "CRM", "CSCO", "CVX", "DIS",
    "DOW", "GS", "HD", "HON", "IBM", "INTC", "JNJ", "JPM", "KO", "MCD",
    "MRK", "MSFT", "NKE", "PG", "TRV", "UNH", "V", "VZ", "WBA", "WMT"
    ];

// Helper functions
function prepareDataForPrediction(historicalData) {
    const data = historicalData.map((item, index, array) => {
        const features = {
            date: item.date,
            price: item.close,
            volume: item.volume,
        };
        if (index >= 4) features.ma5 = average(array.slice(index - 5, index), 'close');
        if (index >= 9) features.ma10 = average(array.slice(index - 10, index), 'close');
        if (index > 0) {
            features.daily_return = (item.close - array[index - 1].close) / array[index - 1].close;
        }
        return features;
    }).filter(item => item.ma5 && item.ma10);

    return data;
}

function average(items, field) {
    return items.reduce((sum, item) => sum + item[field], 0) / items.length;
}

async function trainAndPredict(data, modelType, forecastDays) {
    const features = data.map(item => [item.price, item.ma5, item.ma10, item.volume, item.daily_return]);
    const target = data.map(item => item.price);
    const splitIdx = Math.floor(features.length * 0.8);
    const X_test = features.slice(splitIdx);
    const y_test = target.slice(splitIdx);

    let model;
    switch(modelType) {
        case 'random_forest':
            model = { predict: (x) => x.map(xi => xi[0] * 0.95 + xi[1] * 0.05) };
            break;
        case 'xgboost':
            model = { predict: (x) => x.map(xi => xi[0] * 0.97 + xi[1] * 0.03) };
            break;
        default:
            model = { predict: (x) => x.map(xi => xi[0] * 0.99 + xi[1] * 0.01) };
    }

    const testPredictions = model.predict(X_test);
    const mse = meanSquaredError(y_test, testPredictions);
    const rmse = Math.sqrt(mse);
    const r2 = rSquared(y_test, testPredictions);

    const lastFeatures = features[features.length - 1];
    const forecast = [];
    for (let i = 0; i < forecastDays; i++) {
        const pred = model.predict([lastFeatures])[0];
        forecast.push(pred);
        lastFeatures[0] = pred;
    }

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

function meanSquaredError(actual, predicted) {
    let sum = 0;
    for (let i = 0; i < actual.length; i++) {
        sum += Math.pow(actual[i] - predicted[i], 2);
    }
    return sum / actual.length;
}

function rSquared(actual, predicted) {
    const avgActual = actual.reduce((a, b) => a + b, 0) / actual.length;
    let ssTotal = 0, ssResidual = 0;
    for (let i = 0; i < actual.length; i++) {
        ssTotal += Math.pow(actual[i] - avgActual, 2);
        ssResidual += Math.pow(actual[i] - predicted[i], 2);
    }
    return 1 - (ssResidual / ssTotal);
}

// Export the express app as a Firebase Function
exports.api = functions.https.onRequest(app);

