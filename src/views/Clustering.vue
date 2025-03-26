<template>
    <div class="clustering-container">
        <h1>Stock Clustering Analysis</h1> 

        <p>
            Unlock insights into the stock market by identifying groups of stocks with similar price patterns. 
            With our advanced K-means clustering feature, you can choose from three powerful clustering methods: Market Trends, Seasonal Trends, and Returns and Volatility. 
            These methods will help you visualize and understand how different stocks behave, allowing for more informed investment decisions.
            Explore below to learn more about each method and how it can enhance your analysis.
        </p>

        <h3>1. Market Trends
            <span @click="toggleReadMore('marketTrends')" class="read-more-toggle">
            {{ marketTrends ? 'Read less' : 'Read more' }}
            </span>
        </h3>
        <div v-show="marketTrends" class="clustering-description">
            <p>
            Identify stocks that exhibit similar growth patterns, helping you understand their market behavior.
            Stocks will be grouped into three categories: Growth, Safe, and Bounce Back. 
            These groups will be visualized on a scatter plot, where the x-axis represents Returns 
            and the y-axis represents Volatility. Each stock will be colored based on its market trend, 
            providing a clear visual representation of their growth characteristics.
            </p>
        </div>

        <h3>2. Seasonal Trends
            <span @click="toggleReadMore('seasonalTrends')" class="read-more-toggle">
            {{ seasonalTrends ? 'Read less' : 'Read more' }}
            </span>
        </h3>
        <div v-if="seasonalTrends" class="clustering-description">
            <p>
            Discover how stocks perform across different seasons of the year (Winter, Spring, Summer, Fall). 
            This clustering method groups stocks based on their historical seasonal performance. Each stock will be displayed 
            in a scatter matrix, with each axis representing a different season. The stocks will be colored according to 
            their seasonal trend, allowing you to easily identify which stocks thrive in which season.
            </p>
        </div>

        <h3>3. Returns and Volatility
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
                    <label for="clusteringPlot">Type of Clustering Plot:</label>
                    <select id="clusteringPlot" v-model="clusteringPlot" required>
                        <option disabled value="">Please select</option>
                        <option value="Seasonal Trends">Seasonal Trends</option>
                        <option value="Returns and Volatility">Returns and Volatility</option>
                        <option value="Market Trends">Market Trends</option>
                    </select>
                </form>
            </div>

            <div>
                <label for="startDate">Start Date of Prediction:</label>
                <input
                    type="date"
                    id="startDate"
                    v-model="startDate"
                    required
                    :max="maxDate"
                />
            </div>

            <div>
                <label for="stockIndex">Stock Index:</label>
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

        <div>
            <button v-on:click="onSubmit" :disabled="isSubmitting">Generate Plot</button>
        </div>

        <div v-if="errorMessage" class="error-message">{{ errorMessage }}</div>
        
        <div v-if="isLoading" class="loading-indicator">Loading...</div>

        <div v-if="plotData">
            <p>Clustering Plot</p>
            <div id="scatter-matrix"></div>
        </div>

    </div>

</template>

<script>
    import axios from 'axios';
    import * as KMeans from 'ml-kmeans';
    import Plotly from 'plotly.js-dist';

    export default {
        name:"Clustering",
        data() {
            return {
                clusteringPlot: "",
                startDate: "",
                maxDate: new Date().toISOString().split("T")[0],
                stockIndex: "",
                stockIndices: ["SPY", "NDX", "DAX", "FTSE"],
                filteredStockIndices: ["SPY", "NDX", "DAX", "FTSE"],
                errorMessage: "",
                plotData: null,
                isSubmitting: false,
                marketTrends: false,
                seasonalTrends: false,
                returnsVolatility: false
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

                this.errorMessage = ""; // Clear any previous error messages
                return true;
            },

            async fetchStockData(index) {
                try {
                    const response = await axios.get(`http://localhost:3000/api/stocks`, {
                        params: {
                            index: index,
                            period1: this.startDate,  // Pass start date
                            period2: this.maxDate,  // Pass end date
                            interval: "1d" // Pass the interval
                        }
                    });
                    return response.data;
                    
                } catch (error) {
                    this.errorMessage = "Error fetching stock data";
                    console.error(error);
                }
            },

            async fetchAndPlotData() {
                this.isSubmitting = true;
                this.isLoading = true;

                const stockData = await this.fetchStockData(this.stockIndex);

                if (stockData) {
                    this.plotData = stockData;
                    this.processDataAndPlot(stockData);
                }

                this.isSubmitting = false;
                this.isLoading = false;
            },

            processDataAndPlot(data) {
                const seasonalData = this.fetchSeasonalData(data);
                console.log("seasonal data:", seasonalData)

                const preparedData = this.prepareDataForClustering(seasonalData);
                const optimalClusters = this.findOptimalClusters(preparedData);
                const clusters = this.clusterData(preparedData, optimalClusters);

                console.log("K:", optimalClusters)
                console.log("clusters:", clusters)

                this.$nextTick(() => {
                    this.plotSeasonalClusters(seasonalData, clusters, optimalClusters);
                });
            },

            // Function to determine the season based on the month
            getSeason(month) {
                if ([12, 1, 2].includes(month)) return 'Winter';
                if ([3, 4, 5].includes(month)) return 'Spring';
                if ([6, 7, 8].includes(month)) return 'Summer';
                return 'Fall';
            },

            // Function to process and extract seasonal data from stock performance
            fetchSeasonalData(data) {
                let seasonalData = [];
                
                data.forEach(entry => {
                    let month = new Date(entry.date).getMonth() + 1;
                    let season = this.getSeason(month);
                    seasonalData.push({ ticker: entry.symbol, season: season, pctChange: entry.pctChange });
                });
                return this.aggregateSeasonalData(seasonalData);
            },

            // Function to aggregate seasonal data for each ticker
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

            // Function to prepare data for clustering algorithm
            prepareDataForClustering(data) {
                return data.map(({ Winter, Spring, Summer, Fall }) => [Winter || 0, Spring || 0, Summer || 0, Fall || 0]);
            },

            // Function to determine the optimal number of clusters using distortion scores
            findOptimalClusters(data) {
                let distortions = [];

                for (let k = 1; k <= Math.min(20, data.length); k++) {
                    let clusters = KMeans.kmeans(data, k);
                    let distortion = 0;

                    // Iterate over each data point to calculate the squared distance from the centroid
                    for (let i = 0; i < data.length; i++) {
                        let clusterIndex = clusters.clusters[i];  // Get the cluster index for this data point
                        let centroid = clusters.centroids[clusterIndex];  // Get the centroid for this cluster
                        
                        // Calculate squared Euclidean distance
                        let distance = 0;
                        for (let j = 0; j < data[i].length; j++) {
                            distance += Math.pow(data[i][j] - centroid[j], 2);  // Squared difference
                        }
                        distortion += distance;  // Add this to the total distortion
                    }
                    distortions.push(distortion);
                }
                console.log("distortions", distortions)
                return distortions.indexOf(Math.min(...distortions)) + 1;
            },

            // Function to cluster the stock data based on seasonal performance
            clusterData(data, k) {
                return KMeans.kmeans(data, k).clusters;
            },

            plotSeasonalClusters(seasonalData, clusters, clusterCount) {
                const axes = ['Spring', 'Summer', 'Fall', 'Winter'];

                const scatterData = axes.map((axis) => seasonalData.map((item) => item[axis]));
                console.log("scatterData", scatterData);

                const generateColor = (index, total) => {
                    const hue = (index / total) * 360;
                    return `hsl(${hue}, 70%, 50%)`;
                };

                const clusterColors = Array.from({ length: clusterCount }, (_, index) => generateColor(index, clusterCount));
                const colors = clusters.map(cluster => clusterColors[cluster - 1] || 'gray');

                const clusterLabels = Array.from({ length: clusterCount }, (_, index) => ({
                    label: `Cluster ${index + 1}`,
                    color: clusterColors[index]
                }));

                console.log("Cluster Labels:", clusterLabels);

                const plotData = [{
                    type: 'splom',
                    dimensions: axes.map((axis, idx) => ({
                        label: axis,
                        values: scatterData[idx]
                    })),
                    marker: {
                        color: colors, 
                        showscale: false 
                    },
                }];

                const layout = {
                    title: 'Seasonal Clusters',
                    dragmode: 'select',
                    hovermode: 'closest',
                    height: 600,
                    width: 600,
                    showlegend: true, 
                };

                Plotly.newPlot('scatter-matrix', plotData, layout);
            },
        }
    }

</script>

<style scoped>

button {
    padding: 10px 20px;
    font-size: 16px;
    cursor: pointer;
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
    width: atuo;
    margin-right: 10px;
}


input[type="date"], select, input[type="text"] {
    width: 100%;
    padding: 10px;
    font-size: 16px;
    border: 1px solid #ccc;
    box-sizing: border-box;
}

label {
    margin-bottom: 5px; 
    display: inline-flex; 
}

.clustering-container {
    font-family: Arial, Helvetica, sans-serif;
    padding: 10px 20px;
}

.read-more-toggle {
    font-size: 14px; 
    color: #007bff; 
    text-decoration: underline; 
    cursor: pointer; 
}

.read-more-toggle:hover {
    color: #0056b3;
}

</style>
