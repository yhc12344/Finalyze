<template>
    <div class="clustering-container">
        <h1>Stock Clustering Analysis</h1> 

        <p>
            Unlock insights into the stock market by identifying groups of stocks with similar price patterns. 
            With our advanced K-means clustering feature, you can choose between two powerful clustering methods: Seasonal Trends, and Returns and Volatility. 
            These methods will help you visualize and understand how different stocks behave, allowing for more informed investment decisions.
            Explore below to learn more about each method and how it can enhance your analysis.
        </p>

        <h3> Seasonal Trends
            <span @click="toggleReadMore('seasonalTrends')" class="read-more-toggle">
            {{ seasonalTrends ? 'Read less' : 'Read more' }}
            </span>
        </h3>
        <div v-if="seasonalTrends" class="clustering-description">
            <p>
                Discover how stocks perform across different seasons of the year: <b>Spring, Summer, Fall, and Winter.</b> <br>
                A <b> scatter matrix </b> visualizes how different stocks perform in each season, with each point representing a stock. 
                The position of each point is based on the stock's <b>average percentage price change</b> for each season. <br>
                Stocks with similar seasonal trends are grouped into <b>clusters</b>, each assigned a unique color. 
                This makes it easy to identify stocks that exhibit similar behavior across different seasons.
            </p>
        </div>

        <h3> Returns and Volatility
            <span @click="toggleReadMore('returnsVolatility')" class="read-more-toggle">
            {{ returnsVolatility ? 'Read less' : 'Read more' }}
            </span>
        </h3>
        <div v-if="returnsVolatility" class="clustering-description">
            <p>
            This clustering method helps you understand how stocks behave in terms of Returns and Volatility. Stocks 
            are grouped into multiple clusters based on these two metrics. The results will be displayed on a scatter plot, 
            where the x-axis represents Returns and the y-axis represents Volatility. Each stock will be colored according to 
            its cluster, helping you visualize how different stocks compare in terms of risk and return.
            </p>
        </div> <br>
   

        <div class="form-group flex-container">
            <div>
                <form>
                    <label for="clusteringPlot">Type of Clustering Plot</label>
                    <select id="clusteringPlot" v-model="clusteringPlot" required>
                        <option disabled value="">Please select</option>
                        <option value="Seasonal Trends">Seasonal Trends</option>
                        <option value="Returns and Volatility">Returns and Volatility</option>
                    </select>
                </form>
            </div>

            <div>
                <label for="startDate">Start Date of Analysis</label>
                <input
                    type="date"
                    id="startDate"
                    v-model="startDate"
                    required
                    :max="maxDate"
                />
            </div>

            <div>
                <label for="stockIndex">Stock Index</label>
                <input
                    type="text"
                    id="stockIndex"
                    v-model="stockIndex"
                    v-on:input="filterStockIndices"
                    list="stockIndices"
                    required
                />
            </div>

        </div>

        <datalist id="stockIndices">
            <option v-for="index in filteredStockIndices" v-bind:key="index" v-bind:value="index" />
        </datalist>

        <button v-on:click="onSubmit" :disabled="isSubmitting">Generate Plot</button>

        <div v-if="errorMessage" class="error-message">{{ errorMessage }}</div>
        
        <div v-if="isLoading" class="loading-indicator">Loading...</div>
        

        <div class="visualization-grid">
            <div v-if="plotData">
                <h3>Clustering Plot</h3>
                <div id="scatter-matrix"></div>
            </div>

            <div v-if="zoomedData">
                <h3>Zoomed-In Plot</h3>
                <div id="zoomed-plot"></div>
            </div>

            <div v-if="clusterAssignments" class="cluster-table">
                <h3>Cluster Assignments</h3>
                <table>
                    <thead>
                        <tr>
                            <th>Cluster</th>
                            <th>Stocks</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="(stocks, cluster) in sortedClusterAssignments" :key="cluster">
                            <td>{{ cluster }}</td>
                            <td>{{ stocks.join(', ') }}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>

        <button v-on:click="handleSaveAnalysis" v-if="plotData" class="save-button">Save Analysis</button>

    </div>

</template>

<script>
    import axios from 'axios';
    import * as KMeans from 'ml-kmeans';
    import Plotly from 'plotly.js-dist';
    import { saveAnalysis } from '@/firebase';
    import { getAuth } from 'firebase/auth';

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    export default {
        name: "Clustering",
        data() {
            return {
                clusteringPlot: "",
                startDate: "",
                maxDate: yesterday.toISOString().split("T")[0],
                stockIndex: "",
                stockIndices: ["Dow Jones", "NSADAQ-100", "S&P 100"],
                filteredStockIndices: ["Dow Jones", "NASDAQ-100", "S&P 100"],
                errorMessage: "",
                plotData: null,
                zoomedData: null,
                isSubmitting: false,
                seasonalTrends: false,
                returnsVolatility: false,
                isLoading: false,
                clusterAssignments: null,
            }
        },

        computed: {
            sortedClusterAssignments() {
                if (!this.clusterAssignments) return null;
   
                const sortedEntries = Object.entries(this.clusterAssignments)
                    .sort(([a], [b]) => parseInt(a) - parseInt(b));
                
                const result = {};
                sortedEntries.forEach(([clusterNum, stocks]) => {
                    result[`Cluster ${clusterNum}`] = stocks.sort();
                });
                
                return result;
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

            onSubmit() {
                if (this.isFormValid()) {
                    if (this.plotData) {
                        this.plotData = null;
                        Plotly.purge('scatter-matrix');
                        if (this.zoomedData) {
                            Plotly.purge('zoomed-plot');
                            this.zoomedData = null;
                            this.clusterAssignments = null;
                        }
                        this.clusterAssignments = null;
                    }
                    this.fetchAndPlotData();
                }
            },

            isFormValid() {
                if (!this.clusteringPlot || !this.startDate || !this.stockIndex) {
                    this.errorMessage = "Please enter all fields.";
                    return false;
                }

                const startDate = new Date(this.startDate);
                const today = new Date();
                if (startDate > today) {
                    this.errorMessage = "Start date cannot be in the future.";
                    return false;
                }

                this.errorMessage = "";
                return true;
            },

            async fetchStockData(index) {
                var indexParam = ""
                if (index == "S&P 100") {
                    indexParam = "OEX"
                } else if (index == "NASDAQ 100") {
                    indexParam = "NDX"
                } else {
                    indexParam = "DJIA"
                }

                try {
                    const response = await axios.get(`http://localhost:3000/api/stocks`, {
                        params: {
                            mode: "index",
                            index: indexParam,
                            period1: this.startDate,
                            period2: this.maxDate,
                            interval: "1d"
                        }
                    });
                    
                    // Reorganize the data by ticker
                    const tickerData = {};
                    response.data.forEach(entry => {
                        if (!tickerData[entry.symbol]) {
                            tickerData[entry.symbol] = [];
                        }
                        tickerData[entry.symbol].push({
                            date: entry.date,
                            pctChange: entry.pctChange,
                            close: entry.close
                        });
                    });
                    
                    // Convert to array format expected by seasonal analysis
                    const processedData = Object.keys(tickerData).map(ticker => {
                        return {
                            symbol: ticker,
                            data: tickerData[ticker]
                        };
                    });
                    
                    console.log("Processed stock data:", processedData);
                    return processedData;
                    
                } catch (error) {
                    this.errorMessage = "Error fetching stock data";
                    console.error("Fetch error:", error);
                    return null;
                }
            },

            async fetchAndPlotData() {
                this.isSubmitting = true;
                this.isLoading = true;

                const stockData = await this.fetchStockData(this.stockIndex);

                if (stockData) {
                    this.plotData = stockData;
                    await this.processDataAndPlot(stockData);
                }

                this.isSubmitting = false;
                this.isLoading = false;
            },

            async processDataAndPlot(data) {
                if (this.clusteringPlot === "Seasonal Trends") {
                    const seasonalData = this.fetchSeasonalData(data);
                    const preparedData = this.prepareDataForClustering(seasonalData);
                    const optimalClusters = this.findOptimalClusters(preparedData);
                    const clusters = this.clusterData(preparedData, optimalClusters);
                    
                    // Create cluster assignments object
                    this.clusterAssignments = {};
                    seasonalData.forEach((stock, index) => {
                        const clusterNum = clusters[index] + 1;
                        if (!this.clusterAssignments[clusterNum]) {
                            this.clusterAssignments[clusterNum] = [];
                        }
                        this.clusterAssignments[clusterNum].push(stock.ticker);
                    });

                    this.$nextTick(() => {
                        this.plotSeasonalClusters(seasonalData, clusters, optimalClusters);
                    });
                } else if (this.clusteringPlot === "Returns and Volatility") {
                    const returnsVolatilityData = this.calculateReturnsAndVolatility(data);
                    const preparedData = this.prepareReturnsVolatilityData(returnsVolatilityData);
                    const optimalClusters = this.findOptimalClusters(preparedData);
                    const clusters = this.clusterData(preparedData, optimalClusters);
                    
                    // Create cluster assignments object
                    this.clusterAssignments = {};
                    returnsVolatilityData.forEach((stock, index) => {
                        const clusterNum = clusters[index] + 1;
                        if (!this.clusterAssignments[clusterNum]) {
                            this.clusterAssignments[clusterNum] = [];
                        }
                        this.clusterAssignments[clusterNum].push(stock.symbol);
                    });

                    this.$nextTick(() => {
                        this.plotReturnsVolatilityClusters(returnsVolatilityData, clusters, optimalClusters);
                    });
                }
            },

            calculateReturnsAndVolatility(data) {
                return data.map(stock => {
                    // Filter out days with missing data
                    const validData = stock.data.filter(entry => entry.pctChange !== null);
                    
                    if (validData.length < 2) {
                        return {
                            symbol: stock.symbol,
                            return: 0,
                            volatility: 0
                        };
                    }

                    // Calculate daily returns from percentage changes
                    const dailyReturns = validData.map(entry => entry.pctChange / 100);
                    
                    // Calculate total return
                    const totalReturn = dailyReturns.reduce((sum, ret) => sum + ret, 0);
                    
                    // Calculate annualized return (assuming 252 trading days)
                    const annualizedReturn = (1 + totalReturn / dailyReturns.length) ** 252 - 1;
                    
                    // Calculate volatility (standard deviation of daily returns)
                    const meanReturn = totalReturn / dailyReturns.length;
                    const squaredDifferences = dailyReturns.map(ret => Math.pow(ret - meanReturn, 2));
                    const variance = squaredDifferences.reduce((sum, val) => sum + val, 0) / dailyReturns.length;
                    const volatility = Math.sqrt(variance) * Math.sqrt(252); // Annualized volatility

                    return {
                        symbol: stock.symbol,
                        return: annualizedReturn,
                        volatility: volatility
                    };
                });
            },
            
            prepareReturnsVolatilityData(data) {
                return data.map(stock => [stock.return, stock.volatility]);
            },

            getSeason(month) {
                if ([12, 1, 2].includes(month)) return 'Winter';
                if ([3, 4, 5].includes(month)) return 'Spring';
                if ([6, 7, 8].includes(month)) return 'Summer';
                return 'Fall';
            },

            fetchSeasonalData(data) {
                let seasonalData = [];
                
                data.forEach(stock => {
                    stock.data.forEach(entry => {
                        if (entry.pctChange !== null) {
                            let month = new Date(entry.date).getMonth() + 1;
                            let season = this.getSeason(month);
                            seasonalData.push({ 
                                ticker: stock.symbol, 
                                season: season, 
                                pctChange: entry.pctChange 
                            });
                        }
                    });
                });
                
                return this.aggregateSeasonalData(seasonalData);
            },

            aggregateSeasonalData(seasonalData) {
                let aggregated = {};
                
                seasonalData.forEach(({ ticker, season, pctChange }) => {
                    if (!aggregated[ticker]) aggregated[ticker] = {};
                    if (!aggregated[ticker][season]) aggregated[ticker][season] = [];
                    aggregated[ticker][season].push(pctChange);
                });
                
                let result = [];
                for (let ticker in aggregated) {
                    let row = { ticker };
                    for (let season in aggregated[ticker]) {
                        row[season] = aggregated[ticker][season].reduce((a, b) => a + b, 0) / aggregated[ticker][season].length;
                    }
                    result.push(row);
                }
                return result;
            },

            prepareDataForClustering(data) {
                return data.map(({ Winter, Spring, Summer, Fall }) => [
                    Winter || 0, 
                    Spring || 0, 
                    Summer || 0, 
                    Fall || 0
                ]);
            },

            findOptimalClusters(data) {
                let distortions = [];

                for (let k = 1; k <= Math.min(10, data.length); k++) {
                    let clusters = KMeans.kmeans(data, k);
                    let distortion = 0;

                    for (let i = 0; i < data.length; i++) {
                        let clusterIndex = clusters.clusters[i];
                        let centroid = clusters.centroids[clusterIndex];

                        let distance = 0;
                        for (let j = 0; j < data[i].length; j++) {
                            distance += Math.pow(data[i][j] - centroid[j], 2);
                        }
                        distortion += distance;
                    }

                    distortions.push(distortion / data.length);
                }

                console.log("distortions", distortions);
                return this.findElbowPoint(distortions);
            },

            findElbowPoint(distortions) {
                let rates = [];

                for (let i = 1; i < distortions.length; i++) {
                    let rate = (distortions[i - 1] - distortions[i]) / distortions[i - 1];
                    rates.push(rate);
                }

                let maxDropIndex = rates.indexOf(Math.max(...rates));
                return maxDropIndex + 2; 
            },

            clusterData(data, k) {
                return KMeans.kmeans(data, k).clusters;
            },

            plotSeasonalClusters(seasonalData, clusters, clusterCount) {
                const axes = ['Spring', 'Summer', 'Fall', 'Winter'];
                const scatterData = axes.map((axis) => seasonalData.map((item) => item[axis]));
                const hoverLabel = seasonalData.map(item => item.ticker);

                const generateColor = (index, total) => {
                    const hue = (index / total) * 360;
                    return `hsl(${hue}, 70%, 50%)`;
                };

                const clusterColors = Array.from({ length: clusterCount }, (_, index) => generateColor(index, clusterCount));
                const colors = clusters.map(cluster => clusterColors[cluster]);

                const plotData = [];
                const clusterNames = new Set();
                
                for (let i = 0; i < clusterCount; i++) {
                    const clusterIndices = clusters.map((c, idx) => c === i ? idx : null).filter(v => v !== null);
                    
                    plotData.push({
                        type: 'splom',
                        dimensions: axes.map((axis, idx) => ({
                            label: axis,
                            values: clusterIndices.map(ci => seasonalData[ci][axis])
                        })),
                        text: clusterIndices.map(ci => seasonalData[ci].ticker),
                        name: `Cluster ${i + 1}`,
                        marker: {
                            color: clusterColors[i],
                            size: 8
                        },
                        showlegend: true,
                        diagonal: {
                            visible: false  
                        }
                    });
                }

                const layout = {
                    title: {text: 'Seasonal Clusters'},
                    dragmode: 'select',
                    hovermode: 'closest',
                    height: 680,
                    width: 800,  // Increased width to accommodate legend
                    margin: {
                        l: 100,  
                        r: 150,   // Increased right margin for legend
                        b: 100,  
                        t: 30,  
                    },
                    legend: {
                        title: {
                            text: 'Clusters'
                        },
                        x: 1.05,   // Position legend to the right
                        xanchor: 'left',
                        y: 0.5,
                        orientation: 'v'  // Vertical orientation
                    },
                    annotations: [
                        {
                            x: 0.5,  
                            y: -0.18,  // Adjusted y position
                            xref: 'paper',
                            yref: 'paper',
                            text: 'Avg % Price Change',
                            showarrow: false,
                            font: {
                                size: 14,
                                weight: 'bold'
                            },
                            xanchor: 'center'
                        },
                        {
                            x: -0.18,
                            y: 0.5,  
                            xref: 'paper',
                            yref: 'paper',
                            text: 'Avg % Price Change',
                            textangle: -90,  
                            showarrow: false,
                            font: {
                                size: 14,
                                weight: 'bold'
                            },
                            yanchor: 'middle'
                        }
                    ],
                };

                Plotly.newPlot('scatter-matrix', plotData, layout);

                this.setupClickEvent(seasonalData, clusters, clusterCount);
            },

            plotReturnsVolatilityClusters(data, clusters, clusterCount) {
                const generateColor = (index, total) => {
                    const hue = (index / total) * 360;
                    return `hsl(${hue}, 70%, 50%)`;
                };

                const clusterColors = Array.from({ length: clusterCount }, (_, index) => generateColor(index, clusterCount));

                const plotData = [];
                
                for (let i = 0; i < clusterCount; i++) {
                    const clusterIndices = clusters.map((c, idx) => c === i ? idx : null).filter(v => v !== null);
                    
                    plotData.push({
                        x: clusterIndices.map(ci => data[ci].return),
                        y: clusterIndices.map(ci => data[ci].volatility),
                        mode: 'markers',
                        type: 'scatter',
                        text: clusterIndices.map(ci => data[ci].symbol),
                        name: `Cluster ${i + 1}`,
                        marker: {
                            color: clusterColors[i],
                            size: 12
                        }
                    });
                }

                const layout = {
                    title: {
                        text: 'Returns vs Volatility Clustering'
                    },
                    xaxis: {
                        title: {
                            text: 'Annualized Return',
                        },
                        tickformat: '.2%'
                    },
                    yaxis: {
                        title: {
                            text: 'Annualized Volatility',
                            standoff: 20,
                        },
                        tickformat: '.2%'
                    },
                    margin: {
                        l: 80, // Adjust left margin if needed
                        r: 50,
                        b: 80,
                        t: 80,
                    },
                    height: 680,
                    width: 780,
                    legend: {
                        title: {
                            text: 'Clusters'
                        }
                    },
                    hovermode: 'closest',
                };

                Plotly.newPlot('scatter-matrix', plotData, layout);
                this.setupClickEvent(data, clusters, clusterCount); 
            },

            setupClickEvent(data, clusters, clusterCount) {
                const scatterMatrix = document.getElementById('scatter-matrix');
                const generateColor = (index, total) => {
                    const hue = (index / total) * 360;
                    return `hsl(${hue}, 70%, 50%)`;
                };
                const clusterColors = Array.from({ length: clusterCount }, (_, index) => generateColor(index, clusterCount));

                scatterMatrix.on('plotly_click', (eventData) => {
                    if (eventData.points.length > 0) {
                        const point = eventData.points[0];
                        let xAxis, yAxis, xValues, yValues, hoverLabels;

                        if (this.clusteringPlot === "Seasonal Trends") {
                            xAxis = point.xaxis.title.text;
                            yAxis = point.yaxis.title.text;
                            xValues = data.map(item => item[xAxis]);
                            yValues = data.map(item => item[yAxis]);
                            hoverLabels = data.map(item => item.ticker);
                        } else { // Returns and Volatility
                            xAxis = "Return";
                            yAxis = "Volatility";
                            xValues = data.map(item => item.return);
                            yValues = data.map(item => item.volatility);
                            hoverLabels = data.map(item => item.symbol);
                        }

                        // Create a trace for each cluster in the zoomed plot
                        const zoomedTraces = [];
                        for (let i = 0; i < clusterCount; i++) {
                            const clusterIndices = clusters.map((c, idx) => c === i ? idx : null).filter(v => v !== null);
                            
                            zoomedTraces.push({
                                x: clusterIndices.map(ci => xValues[ci]),
                                y: clusterIndices.map(ci => yValues[ci]),
                                mode: 'markers',
                                name: `Cluster ${i + 1}`,
                                marker: { 
                                    color: clusterColors[i],
                                    size: 10 
                                },
                                text: clusterIndices.map(ci => hoverLabels[ci])
                            });
                        }

                        this.zoomedData = zoomedTraces;

                        this.$nextTick(() => {
                            const zoomedPlotElement = document.getElementById('zoomed-plot');
                            if (zoomedPlotElement) {
                                const zoomedLayout = {
                                    title: {
                                        text: `${xAxis} vs ${yAxis} (Zoomed In)`,
                                    },
                                    xaxis: { 
                                        title: { text: `Avg % Price change in ${xAxis}` },
                                        tickformat: this.clusteringPlot === "Returns and Volatility" ? '.2%' : ''
                                    },
                                    yaxis: { 
                                        title: { text: `Avg % Price change in ${yAxis}` },
                                        tickformat: this.clusteringPlot === "Returns and Volatility" ? '.2%' : ''
                                    },
                                    height: 500,
                                    width: 500,
                                    legend: {
                                        title: {
                                            text: 'Clusters'
                                        }
                                    }
                                };

                                Plotly.newPlot('zoomed-plot', this.zoomedData, zoomedLayout);
                            }
                        });
                    }
                });
            },

            async handleSaveAnalysis() {
                try {
                    const user = getAuth().currentUser;
                    if (!user) {
                        alert('Please log in to save analysis');
                        return;
                    }

                    this.isLoading = true;

                    const plotImage = await this.generatePlotImage('scatter-matrix');
                    
                    const analysisName = `${this.stockIndex} ${this.clusteringPlot} Analysis (${this.startDate} to ${this.maxDate})`;
                    
                    const analysisData = {
                        name: analysisName,
                        createdAt: new Date(),
                        type: 'stock_clustering',
                        clusteringType: this.clusteringPlot,
                        stockIndex: this.stockIndex,
                        startDate: this.startDate,
                        endDate: this.maxDate,
                        clusterCount: Object.keys(this.clusterAssignments).length,
                        clusterAssignments: this.clusterAssignments,
                        plotImage,
                        analysisParams: {
                            method: this.clusteringPlot,
                            dateRange: `${this.startDate} to ${this.maxDate}`
                        }
                    };

                    await saveAnalysis(user.uid, analysisData);
                    alert('Analysis saved successfully!');
                    
                } catch (error) {
                    console.error('Error saving analysis:', error);
                    alert('Failed to save analysis. Please try again.');
                } finally {
                    this.isLoading = false;
                }
            },

            async generatePlotImage(elementId) {
                try {
                    const plotElement = document.getElementById(elementId);
                    if (!plotElement) return null;
                    
                    return await Plotly.toImage(plotElement, {
                        format: 'jpeg',
                        width: 800,
                        height: 600
                    });
                } catch (error) {
                    console.error(`Error generating plot image for ${elementId}:`, error);
                    return null;
                }
            },
        }
    }
</script>

<style scoped>

.clustering-container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 2rem;
    font-family: Arial, Helvetica, sans-serif;
}

h1 {
  font-size: 2rem;
  margin-bottom: 1.5rem;
  border-bottom: 2px solid #eee;
  padding-bottom: 0.5rem;
}

p {
    line-height: 1.6;
    margin-bottom: 1rem;
    color: #4a5568;
}

h3 {
  font-size: 1.4rem;
  margin: 1.5rem 0 1rem;
  display: flex;
  align-items: center;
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

.save-button {
    margin-top: 3rem;
    margin-right: 0.5rem;
}

button:hover {
  background-color: #227c72;
}

button:disabled {
    background-color: #ccc;
    cursor: not-allowed;
}

.error-message {
    color: red;
    margin-top: 10px;
}

.loading-indicator {
    margin-top: 20px;
    font-size: 18px;
    color: #333;
}

.flex-container {
    display: flex;
    margin-bottom: 15px;
}

.flex-container div {
    margin-right: 10px;
}

input[type="date"], select, input[type="text"] {
    width: 100%;
    box-sizing: border-box;
    border-radius: 4px;
    border: 1px solid #ddd;
    font-size: 1rem;
    transition: border 0.3s;
    padding: 0.75rem;
}

input:focus, select:focus {
  outline: none;
  border-color: #3498db;
  box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.2);
}

label {
    margin-bottom: 5px; 
    display: inline-flex; 
    font-weight: 600;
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

.cluster-table {
    max-width: 800px;
}

.cluster-table table {
    width: 100%;
    border-collapse: collapse;
}

.cluster-table th, .cluster-table td {
    border: 1px solid #ddd;
    min-width: 100px;
    padding: 8px;
    text-align: left;
}

.cluster-table th {
    background-color: #f2f2f2;
}

.cluster-table tr:nth-child(even) {
    background-color: #f9f9f9;
}

.visualization-grid {
    margin-top: 2rem;
    display: flex;
    flex-direction: column;
    overflow-x: auto; 
}

#scatter-matrix {
    width: 100%;
    min-width: 900px; 
    height: 700px;
    margin-bottom: 1rem;
}

#zoomed-plot {
    width: 100%;
    min-width: 500px; 
    height: 500px;
    margin-bottom: 1rem;
}

</style>
