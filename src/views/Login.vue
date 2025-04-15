<template>
  <div class="split-container">
    <div class="left-container">
      <div class="center-content">
        <img src="@/assets/logo.png" alt="Finalyze Logo" class="logo" />
        <h2 class="tagline"> Invest Smarter with AI-driven Insights </h2>
      </div>
      <h2 class="brand-name"> Finalyze </h2>
    </div>

    <div class="right-container">
      <div class="form-wrapper">
        <LoginForm />
      </div>
    </div>

  </div>
</template>

<script>
import LoginForm from "@/components/LoginForm.vue";

export default {
  components: {
    LoginForm,
  },
};
</script>

<style scoped>
.split-container {
  display: flex;
  height: 100vh;
  width: 100vw;
  font-family: Arial, sans-serif;
}

.left-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  position: relative; /* Needed for absolute positioning of brand name */
}

.center-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex-grow: 1; /* Takes up all available space */
  width: 100%;
}

.right-container {
  flex: 1;
  background-color: #f8f9fa;
  display: flex;
  justify-content: center;
  align-items: center;
}

.form-wrapper {
  width: 100%;
  max-width: 600px;
  padding: 20px;
  margin-bottom: 40px;
}

.logo {
  max-width: 50%;
  max-height: 50%;
  object-fit: contain;
}

.tagline {
  color: #2c3e50;
  font-size: 1.5rem;
  text-align: center;
  width: 60%;
}

.brand-name {
  color: #299d8f;
  font-size: 28px;
  padding-bottom: 4rem;
  text-align: center;
  width: 100%;
}
</style>
