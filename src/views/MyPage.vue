<template>
    <div class="stock-prediction-page">
      <h2>My page</h2>
      <p>This page will display records results and related visualizations.</p>
      <p>Currently, this is a placeholder for the records feature.</p>
    </div>
    
    <div v-for="analysis in savedAnalyses" :key="analysis.id" class="border p-4 rounded shadow mb-2">
      <div class="flex justify-between items-center">
        <input v-model="analysis.name" class="text-lg font-bold border-b" />
        <div class="space-x-2">
          <button @click="handleRename(analysis.id, analysis.name)" class="bg-blue-500 text-white px-2 py-1 rounded">Rename</button>
          <button @click="handleDelete(analysis.id)" class="bg-red-500 text-white px-2 py-1 rounded">Delete</button>
        </div>
      </div>
      <div class="mt-2 text-sm text-gray-700">
        {{ analysis.stock1 }} & {{ analysis.stock2 }} ({{ new Date(analysis.createdAt.seconds * 1000).toLocaleString() }})
      </div>
    </div>
</template>
  
  <script>
  export default {
    name: "MyPage",
  };
import { getSavedAnalyses, deleteAnalysis, renameAnalysis } from '@/firebase';
import { getAuth } from 'firebase/auth';
import { ref, onMounted } from 'vue';

const savedAnalyses = ref([]);
const user = getAuth().currentUser;

const fetchAnalyses = async () => {
  if (user) {
    savedAnalyses.value = await getSavedAnalyses(user.uid);
  }
};

const handleDelete = async (id) => {
  await deleteAnalysis(user.uid, id);
  await fetchAnalyses(); // Refresh after delete
};

const handleRename = async (id, newName) => {
  await renameAnalysis(user.uid, id, newName);
  await fetchAnalyses(); // Refresh after rename
};

onMounted(fetchAnalyses);

  </script>
  
  <style scoped>
  .stock-prediction-page {
    text-align: center;
    padding: 20px;
  }
  
  h2 {
    margin-bottom: 20px;
  }
  </style>
  