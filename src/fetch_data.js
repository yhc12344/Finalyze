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
