<template>
  <div class="saved-analyses-container">
    <h2>My Saved Analyses</h2>
    <p>View your saved stock analyses and visualizations.</p>
    
    <div class="analysis-tabs">
      <button 
        @click="activeTab = 'predictions'" 
        :class="{ active: activeTab === 'predictions' }"
      >
        Price Predictions
      </button>

      <button 
        @click="activeTab = 'pair-analysis'" 
        :class="{ active: activeTab === 'pair-analysis' }"
      >
        Pair Analysis
      </button>

      <button 
        @click="activeTab = 'clustering-analysis'" 
        :class="{ active: activeTab === 'clustering-analysis' }"
      >
        Clustering Analysis
      </button>
    </div>

    <div v-if="activeTab === 'predictions' && savedPredictions.length > 0">
      <div v-for="analysis in savedPredictions" :key="analysis.id" class="analysis-card prediction-card">
        <div class="analysis-header">
          <input v-model="analysis.name" class="analysis-name" />
          <div class="analysis-actions">
            <button @click="handleRename(analysis.id, analysis.name)" class="btn-rename">Rename</button>
            <button @click="handleDelete(analysis.id, analysis.name)" class="btn-delete">Delete</button>
            <button @click="downloadAnalysis(analysis)" class="btn-download">Download</button>
          </div>
        </div>
        
        <div class="analysis-meta">
          <span class="stock-info">{{ analysis.ticker }} ({{ analysis.stockIndex }})</span>
          <span class="date-info">{{ formatDate(analysis.createdAt) }}</span>
          <span class="model-info">{{ formatModelType(analysis.modelType) }}</span>
        </div>
        
        <div class="analysis-content">
          <div class="metrics-section">
            <h3>Performance Metrics</h3>
            <table class="metrics-table">
              <tr>
                <td>MSE:</td>
                <td>{{ analysis.metrics.mse.toFixed(4) }}</td>
              </tr>
              <tr>
                <td>RMSE:</td>
                <td>{{ analysis.metrics.rmse.toFixed(4) }}</td>
              </tr>
              <tr>
                <td>R²:</td>
                <td>{{ analysis.metrics.r2.toFixed(4) }}</td>
              </tr>
            </table>
          </div>
          
          <div class="visualization-section">
            <h3>Price Prediction</h3>
            <img v-if="analysis.plotImage" :src="analysis.plotImage" alt="Prediction plot" class="plot-image" />
            <div v-else class="plot-placeholder">No visualization available</div>
          </div>
        </div>
        
        <div class="prediction-range">
          Forecast period: {{ analysis.predictionDateRange.start }} to {{ analysis.predictionDateRange.end }}
          ({{ analysis.forecastDays }} days)
        </div>
      </div>
    </div>

    <div v-if="activeTab === 'pair-analysis' && savedPairAnalyses.length > 0">
      <div v-for="analysis in savedPairAnalyses" :key="analysis.id" class="analysis-card pair-card">
        <div class="analysis-header">
          <input v-model="analysis.name" class="analysis-name" />
          <div class="analysis-actions">
            <button @click="handleRename(analysis.id, analysis.name)" class="btn-rename">Rename</button>
            <button @click="handleDelete(analysis.id, analysis.name)" class="btn-delete">Delete</button>
            <button @click="downloadPairAnalysis(analysis)" class="btn-download">Download</button>
          </div>
        </div>
        
        <div class="analysis-meta">
          <span class="pair-info">{{ analysis.stockA }} vs {{ analysis.stockB }} ({{ analysis.stockIndex }})</span>
          <span class="date-info">{{ formatDate(analysis.createdAt) }}</span>
          <span class="date-range">{{ analysis.startDate }} to {{ analysis.endDate }}</span>
        </div>
        
        <div class="pair-content">
          <div class="pair-metrics">
            <h3>Pair Metrics</h3>
            <table class="metrics-table">
              <tr>
                <td>Correlation:</td>
                <td>{{ analysis.metrics.correlation.toFixed(3) }}</td>
                <td>{{ getCorrelationInterpretation(analysis.metrics.correlation) }}</td>
              </tr>
              <tr>
                <td>Cointegration:</td>
                <td>{{ analysis.metrics.cointegrationTStat.toFixed(3) }}</td>
                <td>{{ analysis.metrics.cointegrationTStat < -2.9 ? 'Likely cointegrated' : 'Not cointegrated' }}</td>
              </tr>
              <tr>
                <td>Hedge Ratio:</td>
                <td>{{ analysis.metrics.hedgeRatio.toFixed(3) }}</td>
                <td></td>
              </tr>
              <tr>
                <td>Half-Life:</td>
                <td>{{ analysis.metrics.halfLife.toFixed(1) }} days</td>
                <td></td>
              </tr>
            </table>
          </div>
          
          <div class="pair-visualizations">
            <div class="visualization">
              <h4>Price Trend</h4>
              <img v-if="analysis.plotImage" :src="analysis.plotImage" alt="Price trend plot" class="plot-image" />
            </div>
            <div class="visualization">
              <h4>Spread</h4>
              <img v-if="analysis.spreadPlotImage" :src="analysis.spreadPlotImage" alt="Spread plot" class="plot-image" />
            </div>
            <div class="visualization">
              <h4>Z-Score</h4>
              <img v-if="analysis.zScorePlotImage" :src="analysis.zScorePlotImage" alt="Z-score plot" class="plot-image" />
            </div>
          </div>
        </div>
      </div>
    </div>


    <div v-if="activeTab === 'clustering-analysis' && savedPredictions.length > 0">
      <div v-for="analysis in savedClustering" :key="analysis.id" class="analysis-card clustering-card">
        <div class="analysis-header">
          <input v-model="analysis.name" class="analysis-name" />
          <div class="analysis-actions">
            <button @click="handleRename(analysis.id, analysis.name)" class="btn-rename">Rename</button>
            <button @click="handleDelete(analysis.id, analysis.name)" class="btn-delete">Delete</button>
            <button @click="downloadAnalysis(analysis)" class="btn-download">Download</button>
          </div>
        </div>
        
        <div class="analysis-meta">
          <span class="index-info">{{ analysis.stockIndex }}</span>
          <span class="date-info">{{ formatDate(analysis.createdAt) }}</span>
          <span class="type-info">{{ analysis.clusteringType }}</span>
          <span class="date-range">{{ analysis.startDate }} to {{ analysis.endDate }}</span>
        </div>
        
        <div class="clustering-content">          
          <div class="visualization-section">
            <h3>Clustering</h3>
            <img v-if="analysis.plotImage" :src="analysis.plotImage" alt="Clustering plot" class="plot-image" />
            <div v-else class="plot-placeholder">No visualization available</div>
          </div>

          <div class="cluster-assignments">
            <h3>Cluster Assignments</h3>
            <div class="cluster-table-container">
              <table class="cluster-table">

                <thead>
                  <tr>
                    <th>Cluster</th>
                    <th>Stocks</th>
                  </tr>
                </thead>

                <tbody>
                  <tr v-for="(stocks, cluster) in getSortedClusterAssignments(analysis.clusterAssignments)" :key="cluster">
                    <td>{{ cluster }}</td>
                    <td>
                      <div class="stock-list">
                        <span v-for="(stock, index) in stocks" :key="stock">
                          {{ stock }}<span v-if="index < stocks.length - 1">, </span>
                        </span>
                      </div>
                    </td>
                  </tr>
                </tbody>

              </table>
            </div>
          </div>
        </div>
      </div>
    </div>


    <div v-if="activeTab === 'predictions' && savedPredictions.length === 0" class="empty-state">
      <p>No saved price predictions yet.</p>
    </div>

    <div v-if="activeTab === 'pair-analysis' && savedPairAnalyses.length === 0" class="empty-state">
      <p>No saved pair analyses yet.</p>
    </div>

    <div v-if="activeTab === 'clustering-analysis' && savedClustering.length === 0" class="empty-state">
      <p>No saved clustering analyses yet.</p>
    </div>

  </div>
</template>

<script setup>
import { getSavedAnalyses, deleteAnalysis, renameAnalysis } from '@/firebase';
import { getAuth } from 'firebase/auth';
import { ref, onMounted, computed } from 'vue';
import { onAuthStateChanged } from 'firebase/auth';
import { saveAs } from 'file-saver';
import { useNotification } from '@/composables/Notification'; 

const savedAnalyses = ref([]);
const user = ref(null);
const notification = useNotification();
const activeTab = ref('predictions');

const savedPredictions = computed(() => 
  savedAnalyses.value.filter(a => a.type === 'stock_prediction')
);

const savedPairAnalyses = computed(() => 
  savedAnalyses.value.filter(a => a.type === 'pair_analysis')
);

const savedClustering = computed(() => 
  savedAnalyses.value.filter(a => a.type === 'stock_clustering')
);

const fetchAnalyses = async () => {
  if (user.value) {
    const analyses = await getSavedAnalyses(user.value.uid);
    savedAnalyses.value = analyses.sort((a, b) => 
      b.createdAt.seconds - a.createdAt.seconds
    );
  }
};

const handleDelete = async (id, name) => {
  if (!confirm('Are you sure you want to delete this analysis?')) return;
  await deleteAnalysis(user.value.uid, id);
  //notification.info('Analysis deleted');
  notification.info(`"${name}" deleted`);
  await fetchAnalyses();
};

const handleRename = async (id, newName) => {
  if (!newName.trim()) return;
  await renameAnalysis(user.value.uid, id, newName);
  notification.info(`Renamed to "${newName}"`, 'Analysis Updated');
  await fetchAnalyses();
};

const formatDate = (timestamp) => {
  return new Date(timestamp.seconds * 1000).toLocaleString();
};

const formatModelType = (modelType) => {
  const map = {
    'linear': 'Linear Regression',
    'random_forest': 'Random Forest',
    'xgboost': 'XGBoost'
  };
  return map[modelType] || modelType;
};

const getCorrelationInterpretation = (value) => {
  const absValue = Math.abs(value);
  if (absValue >= 0.8) return 'Very strong';
  if (absValue >= 0.6) return 'Strong';
  if (absValue >= 0.4) return 'Moderate';
  if (absValue >= 0.2) return 'Weak';
  return 'Very weak';
};

const downloadAnalysis = (analysis) => {
  if (analysis.csvData) {
    const csvBlob = new Blob([analysis.csvData], { type: 'text/csv' });
    saveAs(csvBlob, `${analysis.name}.csv`);
  notification.info('CSV downloaded');
  }
  
  if (analysis.plotImage) {
    fetch(analysis.plotImage)
      .then(res => res.blob())
      .then(blob => saveAs(blob, `${analysis.name}.jpg`));
    notification.info('Plot image downloaded');
  }
};

const downloadPairAnalysis = (analysis) => {
  if (analysis.plotImage) {
    fetch(analysis.plotImage)
      .then(res => res.blob())
      .then(blob => saveAs(blob, `${analysis.name}_price_trend.jpg`));
    notification.info('Plot image downloaded');

  }
  
  if (analysis.spreadPlotImage) {
    fetch(analysis.spreadPlotImage)
      .then(res => res.blob())
      .then(blob => saveAs(blob, `${analysis.name}_spread.jpg`));
    notification.info('Plot image downloaded');
  }
  
  if (analysis.zScorePlotImage) {
    fetch(analysis.zScorePlotImage)
      .then(res => res.blob())
      .then(blob => saveAs(blob, `${analysis.name}_zscore.jpg`));
    notification.info('Plot image downloaded');
  }
};

const getSortedClusterAssignments = (clusterAssignments) => {
  if (!clusterAssignments) return {};
  
  // Convert to array of entries and sort by cluster number
  const sortedEntries = Object.entries(clusterAssignments)
    .sort(([a], [b]) => {
      const numA = parseInt(a.replace('Cluster ', ''));
      const numB = parseInt(b.replace('Cluster ', ''));
      return numA - numB;
    });
  
  // Convert back to object
  const result = {};
  sortedEntries.forEach(([cluster, stocks]) => {
    result[cluster] = stocks.sort();
  });
  
  return result;
};

onMounted(() => {
  onAuthStateChanged(getAuth(), (authUser) => {
    user.value = authUser;
    if (authUser) {
      fetchAnalyses();
    }
  });
});
</script>


<style scoped>

.saved-analyses-container {
  font-family: Arial, Helvetica, sans-serif;
  margin: 0 auto;
  padding: 20px;
}

.analysis-tabs {
  display: flex;
  margin-bottom: 20px;
  border-bottom: 1px solid #eee;
}

.analysis-tabs button {
  padding: 10px 20px;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 16px;
  color: #666;
  border-bottom: 3px solid transparent;
}

.analysis-tabs button.active {
  color: #2c3e50;
  border-bottom: 3px solid #42b983;
  font-weight: bold;
}

.analysis-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 20px;
  margin-bottom: 20px;
}

.analysis-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.analysis-name {
  font-size: 18px;
  font-weight: bold;
  border: 1px solid #ddd;
  padding: 5px 10px;
  border-radius: 4px;
  flex-grow: 1;
  margin-right: 10px;
}

.analysis-actions button {
  margin-left: 8px;
  padding: 5px 10px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.btn-rename {
  background-color: #f0f0f0;
  color: #333;
}

.btn-delete {
  background-color: #ffebee;
  color: #c62828;
}

.btn-download {
  background-color: #e3f2fd;
  color: #1565c0;
}

.analysis-meta {
  display: flex;
  justify-content: space-between;
  color: #666;
  font-size: 14px;
  margin-bottom: 15px;
}

.analysis-content {
  display: flex;
  gap: 20px;
}

.metrics-section {
  flex: 1;
}

.visualization-section {
  flex: 2;
}

.metrics-table {
  width: 100%;
  border-collapse: collapse;
}

.metrics-table td {
  padding: 8px 0;
  border-bottom: 1px solid #eee;
}

.metrics-table tr:last-child td {
  border-bottom: none;
}

.plot-image {
  width: 100%;
  object-fit: contain;
  border: 1px solid #eee;
  border-radius: 4px;
}

.plot-placeholder {
  width: 100%;
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f9f9f9;
  border: 1px dashed #ddd;
  color: #999;
}

.prediction-range {
  margin-top: 15px;
  font-size: 14px;
  color: #666;
  text-align: right;
}

.pair-card .analysis-content {
  flex-direction: column;
}

.pair-visualizations {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 15px;
  margin-top: 20px;
}

.pair-visualizations .visualization {
  background: #f9f9f9;
  padding: 10px;
  border-radius: 4px;
}

.pair-visualizations h4 {
  margin: 0 0 10px 0;
  font-size: 14px;
  color: #333;
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: #666;
  background: #f9f9f9;
  border-radius: 8px;
}

.clustering-content {
  display: flex;
  gap: 20px;
  margin-top: 15px;
}

.visualization-section {
  flex: 2;
}

.cluster-assignments {
  flex: 1;
  min-width: 300px;
}

.cluster-table-container {
  max-height: 400px;
  overflow-y: auto;
  border: 1px solid #eee;
  border-radius: 4px;
}

.cluster-table {
  width: 100%;
  border-collapse: collapse;
}

.cluster-table th, .cluster-table td {
  padding: 10px;
  border-bottom: 1px solid #eee;
  text-align: left;
}

.cluster-table th {
  background-color: #f5f5f5;
  position: sticky;
  top: 0;
}

.stock-list {
  display: inline;
}
</style>