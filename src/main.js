import { createApp } from 'vue'
import App from './App.vue'
import router from './router'  

createApp(App)
.use(router)
.mount('#app')

const { exec } = require('child_process');

function runFetchData() {
  exec('node src/fetch_data.js', (error, stdout, stderr) => {
    if (error) {
      console.error(`exec error: ${error}`);
      return;
    }
    if (stderr) {
      console.error(`stderr: ${stderr}`);
      return;
    }
    console.log(`stdout: ${stdout}`);
  });
}

runFetchData();

const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});