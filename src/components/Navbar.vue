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
      </div>

      <button v-if="isLoggedIn" class="nav-button" @click="handleLogout">Log out</button>

      <div v-else class="auth-dropdown" @click="toggleDropdown">
        <button class="nav-button">Sign in / Register</button>
        <div v-if="showDropdown" class="dropdown-menu">
          <router-link to="/login">
            <button class="dropdown-item">Login</button>
          </router-link>
          <router-link to="/signup">
            <button class="dropdown-item">Sign Up</button>
          </router-link>
        </div>
        
      </div>

    </nav>
  </template>
  
<script>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { auth } from "../firebase"; // adjust path if needed
import { onAuthStateChanged, signOut } from "firebase/auth";

export default {
  name: "Navbar",
  setup() {
    const isLoggedIn = ref(false);
    const showDropdown = ref(false);
    const router = useRouter();

    const toggleDropdown = () => {
      showDropdown.value = !showDropdown.value;
    };

    const handleLogout = async () => {
      await signOut(auth);
      isLoggedIn.value = false;
      router.push("/"); // redirect after logout
    };

    onMounted(() => {
      onAuthStateChanged(auth, async (user) => {
        if (user) {
          await user.reload(); 
          if (user.emailVerified) {
            isLoggedIn.value = true;
          } else {
            await signOut(auth); // Log them out silently
            isLoggedIn.value = false;
          }
        } else {
          isLoggedIn.value = false;
        }
  });
});

    return {
      isLoggedIn,
      showDropdown,
      toggleDropdown,
      handleLogout,
    };
  },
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

  .auth-dropdown {
    position: relative;
    display: inline-block;
  }
  
  .dropdown-menu {
    position: absolute;
    top: 100%;
    right: 0;
    background-color: white;
    border: 1px solid #ccc;
    border-radius: 6px;
    min-width: 120px;
    box-shadow: 0px 2px 8px rgba(0, 0, 0, 0.15);
    z-index: 99;
  }
  
  .dropdown-item {
    width: 100%;
    background: none;
    border: none;
    padding: 10px;
    text-align: left;
    cursor: pointer;
  }
  
  .dropdown-item:hover {
    background-color: #f0f0f0;
  }
   
  </style>
  