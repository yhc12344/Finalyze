<template>
    <div class="chart">
      <canvas id="spreadChart"></canvas>
    </div>
  </template>
  
  <script>
  import { Chart } from 'chart.js';
  
  export default {
    props: ['data'],
    mounted() {
      const ctx = document.getElementById('spreadChart').getContext('2d');
      new Line(ctx, {
        data: {
          labels: this.data.dates,
          datasets: [
            {
              label: 'Spread',
              data: this.data.spread,
              borderColor: 'rgb(255, 159, 64)',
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
  
