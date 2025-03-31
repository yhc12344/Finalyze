<template>
    <div class="chart">
      <canvas id="zScoreChart"></canvas>
    </div>
  </template>
  
  <script>
  import { Chart } from 'chart.js';
  
  export default {
    props: ['data'],
    mounted() {
      const ctx = document.getElementById('zScoreChart').getContext('2d');
      new Line(ctx, {
        data: {
          labels: this.data.dates,
          datasets: [
            {
              label: 'Z-Score',
              data: this.data.zScores,
              borderColor: 'rgb(54, 162, 235)',
              fill: false,
            },
          ],
        },
      });
    },
  };
  </script>
  
  <style scoped>
  .chart {
    max-width: 600px;
    margin: auto;
  }
  </style>
  
