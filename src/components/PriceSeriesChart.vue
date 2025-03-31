<template>
    <div class="chart">
      <canvas id="priceSeriesChart"></canvas>
    </div>
  </template>
  
  <script>
  import { Chart } from 'chart.js';
  
  export default {
    props: ['data'],
    mounted() {
      const ctx = document.getElementById('priceSeriesChart').getContext('2d');
      new Line(ctx, {
        data: {
          labels: this.data.dates,
          datasets: [
            {
              label: 'Price Series',
              data: this.data.prices,
              borderColor: 'rgb(75, 192, 192)',
              fill: false,
            },
          ],
        },
      });
    },
  };
  </script>
  
