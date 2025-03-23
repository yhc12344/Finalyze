<template>
    <nav class="navbar">
      <!-- Left side text -->
      <div class="navbar-left">
        <img src="@/assets/logo.png" alt="Finalize Logo" class="navbar-logo" />
        <span class="navbar-brand">Finalyze</span>
      </div>
  
      <!-- Centered navigation buttons -->
      <div class="navbar-center">
        <router-link to="/">
          <button class="nav-button">Home</button>
        </router-link>
        <router-link to="/clustering">
          <button class="nav-button">Clustering</button>
        </router-link>
        <router-link to="/stockprediction">
          <button class="nav-button">Stock Price Prediction</button>
        </router-link>
        <router-link to="/pairanalysis">
          <button class="nav-button">Association Pairing</button>
        </router-link>

      </div>

      <div class="navbar-right">
        <router-link to="/MyPage">
          <button class="nav-button">My Page</button>
        </router-link>
        <router-link to="/SigninRegister"> 
          <button class="nav-button">Sign in / Register</button>
        </router-link>
      </div>
    </nav>
  </template>
  
  <script>
  export default {
    name: 'Navbar'
  };
  </script>
  
  <style scoped>
  .navbar {
    position: fixed;
    display: flex;
    justify-content: center; /* Centers the navbar items */
    align-items: center;
    padding: 5px 20px;
    background-color: #343a40;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 1000;
    /* height: 70px; */
  }

  .navbar-logo {
  width: 20px; /* Adjust this value to match your desired size */
  height: auto; /* Maintain aspect ratio */
  margin-right: auto; /* Adds space between the logo and the text */
  }

  .navbar-left {
    font-size: 18px;
    color: black;
    margin-right: auto; /* Keeps "Finalize" aligned to the left */
  }
  
  .navbar-center {
    display: flex;
    gap: 20px;
    justify-content: flex-end; /* Centers the buttons */
    flex-grow: 1; /* Ensures the center section takes up available space */
  }
  
  .navbar-right {
    display: flex;
    gap: 20px;
    justify-content: flex-end; /*right the buttons */
    margin-left: auto;
    flex-grow: 1; /* Ensures the center section takes up available space */
  }
  
  .nav-button {
    /* background-color: #28a745; */
    /* color: white; */
    padding: 8px 8px;
    border: none;
    border-radius: 5px;
    cursor: pointer;
  }
  
  .nav-button:hover {
    background-color: #218838;
  }

  
  </style>
  