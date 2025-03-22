<template>
    <div class="clustering-container">
        <h1>Stock Clustering Analysis</h1> <br>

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
            <!-- Insert chart here -->
            <p>Clustering Plot</p>
            <canvas ref="plotCanvas"></canvas>
        </div>

    </div>

</template>

<script>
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
            }
        },

        methods: {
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

            fetchAndPlotData() {
                this.isSubmitting = true;
                this.isLoading = true;
            }
    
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

.clustering-container {
    padding: 20px;
}

</style>