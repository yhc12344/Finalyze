<template>
  <div class="saved-analyses-container">
    <h2>My Saved Analyses</h2>
    <p>View your saved stock analyses and visualizations.</p>
    
    <!--Categorize records by each feature-->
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

    <!-- Price Predictions -->
    <div v-if="activeTab === 'predictions'">
      <div v-if="savedPredictions.length > 0">
        <div v-for="analysis in savedPredictions" :key="analysis.id" class="analysis-card prediction-card">
          <div class="card-header" @click="toggleExpand(analysis.id)">
            <div class="header-content">
              <input v-model="analysis.name" class="analysis-name" @click.stop />
              <div class="header-meta">
                <span class="stock-info">{{ analysis.ticker }} ({{ analysis.stockIndex }})</span>
                <span class="date-info">{{ formatDate(analysis.createdAt) }}</span>
                <span class="model-info">{{ formatModelType(analysis.modelType) }}</span>
              </div>
            </div>
            <div class="header-actions">
              <button @click.stop="handleRename(analysis.id, analysis.name)" class="btn-rename">Rename</button>
              <button @click.stop="handleDelete(analysis.id, analysis.name)" class="btn-delete">Delete</button>
              <button @click.stop="downloadAnalysis(analysis)" class="btn-download">Download</button>
              <span class="expand-icon">
                {{ expandedCards[analysis.id] ? '▼' : '►' }}
              </span>
            </div>
          </div>
          
          <div v-if="expandedCards[analysis.id]" class="card-content">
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
      </div>
      <div v-else class="empty-state">
        <p>No saved price predictions yet.</p>
      </div>
    </div>

    <!-- Pair Analysis -->
    <div v-if="activeTab === 'pair-analysis'">
      <div v-if="savedPairAnalyses.length > 0">
        <div v-for="analysis in savedPairAnalyses" :key="analysis.id" class="analysis-card pair-card">
          <div class="card-header" @click="toggleExpand(analysis.id)">
            <div class="header-content">
              <input v-model="analysis.name" class="analysis-name" @click.stop />
              <div class="header-meta">
                <span class="pair-info">{{ analysis.stockA }} vs {{ analysis.stockB }} ({{ analysis.stockIndex }})</span>
                <span class="date-info">{{ formatDate(analysis.createdAt) }}</span>
              </div>
            </div>
            <div class="header-actions">
              <button @click.stop="handleRename(analysis.id, analysis.name)" class="btn-rename">Rename</button>
              <button @click.stop="handleDelete(analysis.id, analysis.name)" class="btn-delete">Delete</button>
              <button @click.stop="downloadPairAnalysis(analysis)" class="btn-download">Download</button>
              <span class="expand-icon">
                {{ expandedCards[analysis.id] ? '▼' : '►' }}
              </span>
            </div>
          </div>
          
          <div v-if="expandedCards[analysis.id]" class="card-content">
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
      </div>
      <div v-else class="empty-state">
        <p>No saved pair analyses yet.</p>
      </div>
    </div>

    <!-- Clustering Analysis -->
    <div v-if="activeTab === 'clustering-analysis'">
      <div v-if="savedClustering.length > 0">
        <div v-for="analysis in savedClustering" :key="analysis.id" class="analysis-card clustering-card">
          <div class="card-header" @click="toggleExpand(analysis.id)">
            <div class="header-content">
              <input v-model="analysis.name" class="analysis-name" @click.stop />
              <div class="header-meta">
                <span class="index-info">{{ analysis.stockIndex }}</span>
                <span class="date-info">{{ formatDate(analysis.createdAt) }}</span>
                <span class="type-info">{{ analysis.clusteringType }}</span>
              </div>
            </div>
            <div class="header-actions">
              <button @click.stop="handleRename(analysis.id, analysis.name)" class="btn-rename">Rename</button>
              <button @click.stop="handleDelete(analysis.id, analysis.name)" class="btn-delete">Delete</button>
              <button @click.stop="downloadAnalysis(analysis)" class="btn-download">Download</button>
              <span class="expand-icon">
                {{ expandedCards[analysis.id] ? '▼' : '►' }}
              </span>
            </div>
          </div>
          
          <div v-if="expandedCards[analysis.id]" class="card-content">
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
      </div>
      <div v-else class="empty-state">
        <p>No saved clustering analyses yet.</p>
      </div>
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
const expandedCards = ref({});

const savedPredictions = computed(() => 
  savedAnalyses.value.filter(a => a.type === 'stock_prediction')
);

const savedPairAnalyses = computed(() => 
  savedAnalyses.value.filter(a => a.type === 'pair_analysis')
);

const savedClustering = computed(() => 
  savedAnalyses.value.filter(a => a.type === 'stock_clustering')
);

const toggleExpand = (id) => {
  expandedCards.value = {
    ...expandedCards.value,
    [id]: !expandedCards.value[id]
  };
};

const fetchAnalyses = async () => {
  if (user.value) {
    const analyses = await getSavedAnalyses(user.value.uid);
    savedAnalyses.value = analyses.sort((a, b) => 
      b.createdAt.seconds - a.createdAt.seconds
    );
    
    // Initialize all cards as collapsed
    expandedCards.value = analyses.reduce((acc, analysis) => {
      acc[analysis.id] = false;
      return acc;
    }, {});
  }
};

const handleDelete = async (id, name) => {
  if (!confirm('Are you sure you want to delete this analysis?')) return;
  await deleteAnalysis(user.value.uid, id);
  notification.info(`${name} deleted!`, 'Analysis Deleted');
  await fetchAnalyses();
};

const handleRename = async (id, newName) => {
  if (!newName.trim()) return;
  await renameAnalysis(user.value.uid, id, newName);
  notification.info(`Renamed to ${newName}!`, 'Analysis Renamed');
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
    notification.info(`${analysis.name} downloaded!`, 'CSV Downloaded');
  }
  
  if (analysis.plotImage) {
    fetch(analysis.plotImage)
      .then(res => res.blob())
      .then(blob => saveAs(blob, `${analysis.name}.jpg`));
    notification.info(`${analysis.name} downloaded!`,'Plot Image Downloaded');
  }
};

const downloadPairAnalysis = (analysis) => {
  if (analysis.plotImage) {
    fetch(analysis.plotImage)
      .then(res => res.blob())
      .then(blob => saveAs(blob, `${analysis.name}_price_trend.jpg`));
    notification.info(`${analysis.name} downloaded!`,`Pair Analysis Downloaded`);
  }
  
  if (analysis.spreadPlotImage) {
    fetch(analysis.spreadPlotImage)
      .then(res => res.blob())
      .then(blob => saveAs(blob, `${analysis.name}_spread.jpg`));
    notification.info(`${analysis.name} downloaded!`,'Spread Plot Downloaded');
  }
  
  if (analysis.zScorePlotImage) {
    fetch(analysis.zScorePlotImage)
      .then(res => res.blob())
      .then(blob => saveAs(blob, `${analysis.name}_zscore.jpg`));
    notification.info(`${analysis.name} downloaded!`,'Z-Score Plot Downloaded');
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
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
  color: #2d3748;
}

h2 {
  font-size: 1.75rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  color: #1a202c;
}

p {
  color: #4a5568;
  margin-bottom: 2rem;
}

.analysis-tabs {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 2rem;
  border-bottom: 1px solid #e2e8f0;
  padding-bottom: 0.5rem;
}

.analysis-tabs button {
  padding: 0.75rem 1.5rem;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 0.95rem;
  font-weight: 500;
  color: #718096;
  border-radius: 6px;
  transition: all 0.2s ease;
  position: relative;
}

.analysis-tabs button:hover {
  background-color: #f7fafc;
  color: #4a5568;
}

.analysis-tabs button.active {
  color: #4299e1;
  background-color: #ebf8ff;
}

.analysis-tabs button.active::after {
  content: '';
  position: absolute;
  bottom: -0.5rem;
  left: 0;
  right: 0;
  height: 2px;
  background-color: #4299e1;
}

.analysis-card {
  background: white;
  border-radius: 10px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.1);
  margin-bottom: 1.5rem;
  overflow: hidden;
  transition: box-shadow 0.2s ease;
}

.analysis-card:hover {
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.25rem;
  cursor: pointer;
  background-color: white;
  transition: background-color 0.2s ease;
  border: 1px solid #eee;
  border-bottom: 0px;
  border-radius: 0.5rem 0.5rem 0 0;
}

.card-header:hover {
  background-color: #f1f5f9;
}

.header-content {
  flex-grow: 1;
  min-width: 0;
}

.analysis-name {
  font-weight: 600;
  font-size: 1.1rem;
  border: 1px solid transparent;
  background: transparent;
  padding: 0.25rem 0;
  border-radius: 4px;
  width: 100%;
  color: black;
  margin: 0 0 0.5rem 0;
}

.analysis-name:focus {
  outline: none;
  border-color: #bee3f8;
  background: white;
  box-shadow: 0 0 0 3px rgba(66, 153, 225, 0.1);
}

.header-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  font-size: 0.85rem;
  color: #718096;
}

.header-meta span {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-shrink: 0;
  margin-left: 1rem;
}

.header-actions button {
  padding: 0.5rem 0.75rem;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 500;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.btn-rename {
  background-color: #f0fff4;
  color: #38a169;
}

.btn-rename:hover {
  background-color: #c6f6d5;
}

.btn-delete {
  background-color: #fff5f5;
  color: #e53e3e;
}

.btn-delete:hover {
  background-color: #fed7d7;
}

.btn-download {
  background-color: #ebf8ff;
  color: #3182ce;
}

.btn-download:hover {
  background-color: #bee3f8;
}

.expand-icon {
  margin-left: 0.5rem;
  font-size: 1rem;
  color: #767676;
  transition: transform 0.2s ease;
}

.card-content {
  padding: 1.5rem;
  border-top: 1px solid #edf2f7;
}

.analysis-content {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 2rem;
}

.metrics-section h3,
.visualization-section h3,
.pair-metrics h3,
.cluster-assignments h3 {
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: 1rem;
  color: #2d3748;
}

.metrics-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
}

.metrics-table td {
  padding: 0.75rem 0;
  border-bottom: 1px solid #e2e8f0;
  color: #4a5568;
}

.metrics-table tr:last-child td {
  border-bottom: none;
}

.metrics-table td:first-child {
  font-weight: 500;
  color: #2d3748;
}

.plot-image {
  width: 100%;
  height: auto;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.plot-placeholder {
  width: 100%;
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8fafc;
  border: 2px dashed #cbd5e0;
  border-radius: 8px;
  color: #a0aec0;
  font-size: 0.9rem;
}

.prediction-range {
  margin-top: 1.5rem;
  font-size: 0.9rem;
  color: #718096;
  text-align: right;
  padding-top: 1rem;
  border-top: 1px solid #e2e8f0;
}

.pair-content {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.pair-visualizations {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-top: 1rem;
}

.pair-visualizations .visualization {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.03);
}

.pair-visualizations h4 {
  margin: 0 0 0.75rem 0;
  font-size: 0.95rem;
  font-weight: 500;
  color: #2d3748;
}

.empty-state {
  text-align: center;
  padding: 3rem;
  color: #718096;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px dashed #cbd5e0;
  margin: 2rem 0;
}

.clustering-content {
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: 2rem;
}

.cluster-table-container {
  max-height: 400px;
  overflow-y: auto;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.cluster-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
}

.cluster-table th,
.cluster-table td {
  padding: 0.75rem 1rem;
  border-bottom: 1px solid #e2e8f0;
  text-align: left;
}

.cluster-table th {
  background-color: #f7fafc;
  position: sticky;
  top: 0;
  font-weight: 600;
  color: #2d3748;
  font-size: 0.9rem;
}

.cluster-table td {
  font-size: 0.85rem;
  color: #4a5568;
}

.cluster-table tr:last-child td {
  border-bottom: none;
}

.stock-list {
  display: inline;
  font-size: 0.85rem;
  line-height: 1.5;
}

.card-content {
  transition: all 0.3s ease;
}

.expand-icon {
  transition: transform 0.2s ease;
}

.expand-icon.expanded {
  transform: rotate(90deg);
}
</style>