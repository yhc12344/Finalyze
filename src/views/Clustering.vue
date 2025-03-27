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
                The position of each point is based on the stock’s <b>average percentage price change</b> for each season. <br>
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
                    <label for="clusteringPlot">Type of Clustering Plot:</label>
                    <select id="clusteringPlot" v-model="clusteringPlot" required>
                        <option disabled value="">Please select</option>
                        <option value="Seasonal Trends">Seasonal Trends</option>
                        <option value="Returns and Volatility">Returns and Volatility</option>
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

        <div v-if="zoomedData">
            <p>Zoomed-In Plot</p>
            <div id="zoomed-plot"></div>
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
                stockIndices: ["DJIA", "NDX", "OEX"],
                filteredStockIndices: ["DJIA", "NDX", "OEX"],
                errorMessage: "",
                plotData: null,
                zoomedData: null,
                isSubmitting: false,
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
                    if (this.plotData) {
                        Plotly.purge('scatter-matrix');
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
                    console.log(response.data)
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
                if (this.clusteringPlot === "Seasonal Trends") {
                    const seasonalData = this.fetchSeasonalData(data);
                    const preparedData = this.prepareDataForClustering(seasonalData);
                    const optimalClusters = this.findOptimalClusters(preparedData);
                    const clusters = this.clusterData(preparedData, optimalClusters);

                    console.log("K:", optimalClusters)
                    console.log("clusters:", clusters)

                    this.$nextTick(() => {
                        this.plotSeasonalClusters(seasonalData, clusters, optimalClusters);
                    });
                } else {

                }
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

                    for (let i = 0; i < data.length; i++) {
                        let clusterIndex = clusters.clusters[i];
                        let centroid = clusters.centroids[clusterIndex];

                        let distance = 0;
                        for (let j = 0; j < data[i].length; j++) {
                            distance += Math.pow(data[i][j] - centroid[j], 2);
                        }
                        distortion += distance;
                    }

                    // 🔹 Normalize distortion by the number of points
                    distortions.push(distortion / data.length);
                }

                console.log("distortions", distortions);

                // Find the elbow using the rate of change method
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

            // Function to cluster the stock data based on seasonal performance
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
                    text: hoverLabel,
                    marker: {
                        color: colors, 
                        showscale: false 
                    },
                    diagonal: {
                        visible: false  
                    }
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

                this.setupClickEvent(seasonalData, clusters, clusterCount);
            },

            setupClickEvent(seasonalData, clusters, clusterCount) {
                const scatterMatrix = document.getElementById('scatter-matrix');

                scatterMatrix.on('plotly_click', (eventData) => {
                    if (eventData.points.length > 0) {
                        const point = eventData.points[0];
                        const xAxis = point.xaxis.title.text;
                        const yAxis = point.yaxis.title.text;

                        console.log(`Clicked on: ${xAxis} vs ${yAxis}`);

                        const xValues = seasonalData.map(item => item[xAxis]);
                        const yValues = seasonalData.map(item => item[yAxis]);
                        const hoverLabels = seasonalData.map(item => item.ticker);

                        const generateColor = (index, total) => {
                            const hue = (index / total) * 360;
                            return `hsl(${hue}, 70%, 50%)`;
                        };

                        const clusterColors = Array.from({ length: clusterCount }, (_, index) => generateColor(index, clusterCount));
                        const colors = clusters.map(cluster => clusterColors[cluster - 1] || 'gray');

                        this.zoomedData = [{
                            x: xValues,
                            y: yValues,
                            mode: 'markers',
                            marker: { color: colors }, 
                            text: hoverLabels, 
                        }];

                        this.$nextTick(() => {
                            const zoomedPlotElement = document.getElementById('zoomed-plot');
                            if (zoomedPlotElement) {
                                const zoomedLayout = {
                                    title: `${xAxis} vs ${yAxis} (Zoomed In)`,
                                    xaxis: { title: { text: xAxis } },
                                    yaxis: { title: { text: yAxis } },
                                    height: 500,
                                    width: 500
                                };

                                Plotly.newPlot('zoomed-plot', this.zoomedData, zoomedLayout);
                            }
                        });

                    }
                });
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
