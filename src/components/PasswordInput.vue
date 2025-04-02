<template>
    <div class="password-input">
      <input
        :type="show ? 'text' : 'password'"
        :placeholder="placeholder"
        :value="modelValue"
        @input="$emit('update:modelValue', $event.target.value)"
        @focus="$emit('focus')"
        @blur="$emit('blur')"
        class="input-field"
      />
      <button type="button" class="toggle-btn" @click="show = !show">
        <img :src="show ? eyeClosed : eyeOpen" alt="Toggle password visibility" />
      </button>
    </div>
  </template>
  
<script setup>
import { ref } from 'vue'
import eyeOpen from '@/assets/eye_open.svg'
import eyeClosed from '@/assets/eye_closed.svg'

const props = defineProps({
  modelValue: String,
  placeholder: {
    type: String,
    default: 'Enter password',
  },
})

const emit = defineEmits(['update:modelValue', 'focus', 'blur'])

const show = ref(false)
</script>

<style scoped>
.password-input {
position: relative;
width: 100%;
}

.input-field {
width: 100%;
padding: 10px 40px 10px 10px;
border: 1px solid #ccc;
border-radius: 4px;
font-size: 1rem;
box-sizing: border-box;
}

.toggle-btn {
position: absolute;
top: 50%;
right: 12px;
transform: translateY(-50%);
background: transparent;
border: none;
cursor: pointer;
padding: 0;
width: 24px;
height: 24px;
display: flex;
align-items: center;
justify-content: center;
}

.toggle-btn img {
width: 100%;
height: auto;
}

</style>
