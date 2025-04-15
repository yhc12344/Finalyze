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
  padding: 12px 16px;
  padding-right: 40px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  margin-bottom: 0.25rem;
  box-sizing: border-box;
  transition: all 0.2s ease;
  color: #333;
}

.input-field:focus {
  border-color: #299d8f;
  outline: none;
  box-shadow: 0 0 0 2px rgba(41, 157, 143, 0.2);
  background-color: #fff;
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
  width: 20px;
  height: 20px;
}

label {
  font-size: 14px;
  margin-bottom: 0.5rem;
  display: block;
  color: #333;
  font-weight: 500;
}

.input-field::placeholder {
  color: #999;
}

</style>
