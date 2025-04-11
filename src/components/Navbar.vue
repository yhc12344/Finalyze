<template>
  <nav class="navbar">
    <!-- Left side with logo and brand -->
    <div class="navbar-left">
      <img src="@/assets/logo.png" alt="Finalyze Logo" class="navbar-logo" />
      <span class="navbar-brand">Finalyze</span>
    </div>

    <!-- Centered navigation buttons -->
    <div class="navbar-center">
      <router-link to="/" class="nav-link" active-class="active">
        <button class="nav-button">Home</button>
      </router-link>
      
      <router-link to="/stockprediction" class="nav-link" active-class="active">
        <button class="nav-button">Stock Prediction</button>
      </router-link>

      <router-link to="/clustering" class="nav-link" active-class="active">
        <button class="nav-button">Clustering Analysis</button>
      </router-link>

      <router-link to="/pairanalysis" class="nav-link" active-class="active">
        <button class="nav-button">Stock Pair Analysis</button>
      </router-link>

      <router-link to="/review" class="nav-link" active-class="active">
        <button class="nav-button">Reviews</button>
      </router-link>

    </div>

    <!-- Right side with user controls -->
    <div class="navbar-right">
      <router-link v-if="isLoggedIn" to="/MyPage" class="nav-link" active-class="active">
        <button class="nav-button user-button">
          <span class="material-icons-outlined">account_circle</span>
          <span>My Page</span>
        </button>
      </router-link>
      
      <button v-if="isLoggedIn" class="nav-button logout-button" @click="handleLogout">
        <span class="material-icons-outlined">logout</span>
        <span>Log out</span>
      </button>

      <div v-else class="auth-dropdown" @click.stop="toggleDropdown">
        <button class="nav-button auth-button">
          <span class="material-icons-outlined">account_circle</span>
          <span>Sign in</span>
          <span class="material-icons-outlined dropdown-icon">expand_more</span>
        </button>
        <div v-if="showDropdown" class="dropdown-menu">
          <router-link to="/login" class="dropdown-link">
            <button class="dropdown-item">
              <span class="material-icons-outlined">login</span>
              <span>Login</span>
            </button>
          </router-link>
          <router-link to="/signup" class="dropdown-link">
            <button class="dropdown-item">
              <span class="material-icons-outlined">person_add</span>
              <span>Sign Up</span>
            </button>
          </router-link>
        </div>
      </div>
    </div>
  </nav>
</template>

<script>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { auth } from "../firebase";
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
      router.push("/");
    };

    const handleClickOutside = (event) => {
      if (!event.target.closest('.auth-dropdown')) {
        showDropdown.value = false;
      }
    };
    

    onMounted(() => {
      document.addEventListener('click', handleClickOutside);
      
      onAuthStateChanged(auth, async (user) => {
        if (user) {
          await user.reload(); 
          if (user.emailVerified) {
            isLoggedIn.value = true;
          } else {
            await signOut(auth);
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
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');
@import url('https://fonts.googleapis.com/css2?family=Material+Icons+Outlined&display=swap');

.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 2rem;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  font-family: 'Inter', sans-serif;
  height: 64px;
}

.navbar-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.navbar-logo {
  width: 32px;
  height: 32px;
  object-fit: contain;
  transform: scale(1.8);
  transform-origin: center;
}

.navbar-brand {
  font-size: 1.25rem;
  font-weight: 600;
  white-space: nowrap;
}

.navbar-center {
  display: flex;
  gap: 8px;
  margin: 0 auto;
}

.navbar-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.nav-link {
  text-decoration: none;
  color: inherit;
}

.nav-button {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0.5rem 1rem;
  border: none;
  background-color: transparent;
  font-weight: 500;
  font-size: 1rem;
  border-radius: 10px;
  cursor: pointer;
}

.nav-button:hover {
  background-color: #a9d8d9;
}

.nav-button .material-icons-outlined {
  font-size: 1.25rem;
}

.active .nav-button {
  background-color: #a9d8d9;
}

.auth-button {
  padding: 0.5rem 0.75rem;
}

.user-button, .logout-button {
  padding: 0.5rem 0.75rem;
}

.dropdown-icon {
  font-size: 1rem;
  transition: transform 0.2s ease;
}

.auth-dropdown {
  position: relative;
}

.auth-dropdown:hover .dropdown-icon {
  transform: rotate(180deg);
}

.dropdown-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  background-color: var(--bg-color);
  border-radius: var(--border-radius);
  box-shadow: var(--shadow);
  min-width: 180px;
  overflow: hidden;
  z-index: 100;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 4px;
}

.dropdown-link {
  text-decoration: none;
  color: inherit;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 0.625rem 1rem;
  border: none;
  background: transparent;
  text-align: left;
  color: var(--text-light);
  font-weight: 500;
  font-size: 0.875rem;
  cursor: pointer;
  transition: var(--transition);
  border-radius: 10px;
}

.dropdown-item:hover {
  background-color: #a9d8d9;
}

.dropdown-item .material-icons-outlined {
  font-size: 1.125rem;
}

@media (max-width: 1024px) {
  .navbar {
    padding: 0.75rem 1rem;
  }
  
  .navbar-brand {
    display: none;
  }
  
  .nav-button span:not(.material-icons-outlined) {
    display: none;
  }
  
  .nav-button {
    padding: 0.5rem;
    justify-content: center;
  }
}
</style>