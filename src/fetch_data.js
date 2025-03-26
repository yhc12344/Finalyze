import express from 'express';
import { default as yahooFinance } from 'yahoo-finance2';
import cors from 'cors';

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// API endpoint to fetch historical stock data
app.get('/api/stocks', async (req, res) => {
    const { index, period1, period2, interval } = req.query;

    if (!index || !period1 || !period2 || !interval) {
        return res.status(400).json({ message: "Missing required parameters" });
    }

    let symbols = [];
    const results = []; 

    if (index === "SPY") {
        symbols = spySymbols;
    } else if (index === "NDX") {
        symbols = ndxSymbols;
    } else if (index === "DAX") {
        symbols = daxSymbols;
    }  else if (index === "FTSE") {
        symbols = ftseSymbols;
    }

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


const spySymbols = [
    "AAPL", "NVDA", "MSFT", "AMZN", "META", "GOOGL", "BRK.B", "AVGO", "GOOG", "TSLA",
    "JPM", "LLY", "V", "XOM", "UNH", "MA", "NFLX", "COST", "JNJ", "PG", "WMT", "ABBV",
    "HD", "BAC", "CVX", "CRM", "KO", "ORCL", "WFC", "CSCO", "PM", "MRK", "IBM", "GE",
    "ABT", "MCD", "LIN", "PEP", "TMO", "PLTR", "T", "ACN", "AMD", "VZ", "ISRG", "DIS",
    "GS", "RTX", "QCOM", "NOW", "ADBE", "INTU", "AMGN", "TXN", "CAT", "PGR", "UBER",
    "SPGI", "BKNG", "AXP", "MS", "BSX", "PFE", "NEE", "UNP", "BLK", "C", "CMCSA", "HON",
    "SCHW", "DHR", "BA", "TJX", "GILD", "LOW", "VRTX", "COP", "SYK", "FI", "AMAT", "TMUS",
    "BMY", "PANW", "ADP", "DE", "ETN", "MDT", "MMC", "BX", "SBUX", "CB", "MU", "ADI", 
    "INTC", "PLD", "ICE", "LRCX", "AMT", "ELV", "SO", "KLAC", "MO", "CME", "GEV", "RWD", 
    "DUK", "WELL", "LMT", "ANET", "CI", "AJG", "AON", "CVS", "UPS", "MDLZ", "APH", "MMM", 
    "EQIX", "MCK", "PH", "WM", "KKR", "TT", "NKE", "SHW", "ORLY", "TDG", "WMB", "CL", 
    "CDNS", "ZTS", "MCO", "EOG", "MSI", "CEG", "SNPS", "PYPL", "PNC", "REGN", "COF", "ITW", 
    "USB", "DASH", "GD", "NOC", "CMG", "CTAS", "APO", "BDX", "APD", "EMR", "ECL", "OKE", 
    "FTNT", "ROP", "AZO", "BK", "FCX", "HCA", "TRV", "SLB", "ADSK", "CSX", "ABNB", "HLT", 
    "JCI", "RCL", "MAR", "KMI", "AEP", "TFC", "HWM", "ALL", "CARR", "AFL", "FDX", "NXPI", 
    "WDAY", "NEM", "NSC", "PSX", "PCAR", "GM", "SPG", "AIG", "TGT", "O", "DLR", "AMP", 
    "MET", "CPRT", "RSG", "MPC", "PSA", "PAYX", "FICO", "COR", "VST", "KMB", "D", "CMI", 
    "CCI", "KVUE", "TRGP", "SRE", "TEL", "BKR", "FAST", "MSCI", "GWW", "EXC", "KR", "HES", 
    "YUM", "DFS", "ROST", "CTVA", "URI", "EW", "VLO", "PEG", "AXON", "AME", "PWR", "MNST", 
    "KDP", "VRSK", "OTIS", "PRU", "F", "LHX", "CBRE", "XEL", "FIS", "CTSH", "GLW", "LULU", 
    "PCG", "GEHC", "ED", "DHI", "ETR", "CHTR", "ACGL", "SYY", "TTWO", "HIG", "A", "IDXX", 
    "EA", "CSGP", "VICI", "WTW", "WEC", "IR", "IT", "GRMN", "RMD", "HUM", "OXY", "WAB", 
    "CAH", "EQT", "DD", "GIS", "NDAQ", "ODFL", "EBAY", "VMC", "DAL", "DELL", "IQV", "EXR", 
    "AVB", "EFX", "MTB", "ROK", "FANG", "MPWR", "MLM", "NUE", "VTR", "DXCM", "CNC", "XYL", 
    "MCHP", "BRO", "TSCO", "ANSS", "DTE", "STZ", "IP", "BR", "LEN", "KEYS", "AWK", "HPQ", 
    "FITB", "STT", "AEE", "RJF", "IRM", "UAL", "PPG", "CHD", "FTV", "GDDY", "PPL", "DOV", 
    "DOW", "KHC", "MTD", "TPL", "CPAY", "HSY", "TYL", "DRI", "GPN", "WBD", "EQR", "VLTO", 
    "DVN", "ATO", "TDY", "SBAC", "CNP", "EXE", "CINF", "CDW", "EIX", "ES", "HBAN", "CCL", 
    "SW", "CBOE", "HAL", "K", "WAT", "ZBH", "NVR", "ADM", "STE", "EXPE", "CMS", "SYF", "HPE", 
    "CTRA", "WY", "PHM", "TROW", "SMCI", "WSM", "NRG", "LUV", "BIIB", "RF", "MKC", "VRSN", 
    "FE", "LYV", "NTRS", "IFF", "LH", "ESS", "INVH", "PTC", "NTAP", "WRB", "ON", "PODD", 
    "MAA", "DECK", "LII", "HUBB", "STX", "LYB", "NI", "DGX", "CFG", "DG", "PFG", "STLD", 
    "PKG", "CLX", "LDOS", "SNA", "TRMB", "MOH", "TSN", "BAX", "ULTA", "WST", "GPC", "COO", 
    "EXPD", "KEY", "JBL", "FDS", "LNT", "DPZ", "FFIV", "EL", "TPR", "L", "OMC", "EVRG", "EG", 
    "WDC", "ZBRA", "BLDR", "BALL", "J", "ARE", "GEN", "MAS", "PNR", "TER", "ROL", "APTV", 
    "BBY", "KIM", "DOC", "LVS", "AVY", "DLTR", "IEX", "HOLX", "AMCR", "FSLR", "TXT", "CF", 
    "UDR", "RVTY", "CPT", "SWK", "JKHY", "AKAM", "POOL", "CAG", "JBHT", "SJM", "ALGN", "JNPR", 
    "REG", "CHRW", "FOXA", "MRNA", "KMX", "ALLE", "NDSN", "VTRS", "SWKS", "GL", "AIZ", "UHS", 
    "LKQ", "PNW", "PAYC", "HST", "EMN", "NWSA", "ERIE", "SOLV", "TAP", "TKO", "BXP", "EPAM", 
    "INCY", "BG", "IPG", "TECH", "DAY", "RL", "AES", "ALB", "NCLH", "HSIC", "MOS", "CRL", 
    "HRL", "ENPH", "GNRC", "HII", "HAS", "MKTX", "WBA", "MTCH", "AOS", "APA", "LW", "WYNN", 
    "CPB", "FRT", "MGM", "IVZ", "PARA", "DVA", "FOX", "BEN", "BF.B", "MHK", "CZR", "NWS"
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


const daxSymbols = [
    "ADS", "AIR", "ALV", "BAS", "BAYN", "BMW", "BEI", "BNR", "CON", "1COV",
    "DBK", "DB1", "DHL", "DTE", "DWNI", "EOAN", "FME", "FRE", "HEI", "HFG",
    "HEN", "IFX", "MBG", "MRK", "MTX", "MUV2", "PAH3", "PUM", "QGEN", "RWE",
    "SAP", "SRT3", "SIE", "ENR", "SHL", "SY1", "VOW", "VNA", "ZAL"
];

const ftseSymbols = [
    "AAF", "AAL", "ABF", "ADM", "AHT", "ALW", "ANTO", "AUTO", "AV.", "AZN", 
    "BA.", "BAB", "BARC", "BATS", "BEZ", "BKG", "BNZL", "BP.", "BT.A", "BTRW", 
    "CCEP", "CCH", "CNA", "CPG", "CRDA", "CTEC", "DCC", "DGE", "DPLM", "EDV", 
    "ENT", "EXPN", "EZJ", "FCIT", "FRES", "GAW", "GLEN", "GSK", "HIK", "HLMA", 
    "HLN", "HSBA", "HSX", "HWDN", "IAG", "ICG", "IHG", "III", "IMB", "IMI", 
    "INF", "ITRK", "JD.", "KGF", "LAND", "LGEN", "LLOY", "LMP", "LSEG", "MKS", 
    "MNDI", "MNG", "MRO", "NG.", "NWG", "NXT", "PCT", "PHNX", "PRU", "PSH", 
    "PSN", "PSON", "REL", "RIO", "RKT", "RMV", "RR.", "RTO", "SBRY", "SDR", 
    "SGE", "SGRO", "SHEL", "SMIN", "SMT", "SN.", "SPX", "SSE", "STAN", "STJ", 
    "SVT", "TSCO", "TW.", "ULVR", "UTG", "UU.", "VOD", "WEIR", "WPP", "WTB"
];
  