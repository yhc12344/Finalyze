<template>
    <div class="container">
      <LoginForm />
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
  .container {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    flex-direction: column;
  }
  </style>
  