<template>
  <div class="app-container">
    <Navbar />
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<script>
import Navbar from './components/Navbar.vue'; 

export default {
  name: 'App',
  components: {
    Navbar,
  }
}

</script>

<style>
.app-container {
  display: flex;
  flex-direction: column;
}

.main-content {
  flex: 1;
  padding-top: 70px; /* Navbar height */
}
</style>
