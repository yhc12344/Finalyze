<template>
    <div class="container">
      <SignupForm />
    </div>
  </template>
  
  <script>
  import SignupForm from "@/components/SignUpForm.vue";
  
  export default {
    components: {
      SignupForm,
    },
  };
  </script>
  
  <style scoped>
  .container {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
  }
  </style>