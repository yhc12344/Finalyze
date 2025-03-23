<template>
  <div id="app">
    <Navbar />
    <router-view></router-view>  <!-- This will render the routed components -->
  </div>
</template>

<script>
//import Clustering from './views/Clustering.vue'
import Navbar from './components/Navbar.vue'; 



export default {
  name: 'App',
  components: {
    Navbar,
  }
}

</script>
