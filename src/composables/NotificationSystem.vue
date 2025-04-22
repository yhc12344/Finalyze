<template>
    <div class="notification-container">
      <transition-group name="notification" tag="div">
        <div 
          v-for="notification in notifications" 
          :key="notification.id" 
          class="notification" 
          :class="notification.type"
        >
          <div class="notification-content">
            <div class="notification-title" v-if="notification.title">
              {{ notification.title }}
            </div>
            <div class="notification-message">
              {{ notification.message }}
            </div>
          </div>
          <button class="close-button" @click="removeNotification(notification.id)">
            &times;
          </button>
        </div>
      </transition-group>
    </div>
  </template>

<script setup>
import { ref } from 'vue';
import { registerNotificationSystem } from '@/composables/Notification';

const notifications = ref([]);
let nextId = 0;

function addNotification({ message, title = '', type = 'info', duration = 3000 }) {
  const id = nextId++;
  const notification = { id, message, title, type };
  notifications.value.push(notification);

  if (duration > 0) {
    setTimeout(() => {
      removeNotification(id);
    }, duration);
  }

  return id;
}

function removeNotification(id) {
  const index = notifications.value.findIndex(n => n.id === id);
  if (index !== -1) {
    notifications.value.splice(index, 1);
  }
}

registerNotificationSystem({
  addNotification,
  removeNotification
});
</script>

<style scoped>
.notification-container {
  position: fixed;
  bottom: 20px; 
  right: 20px;
  z-index: 9999;
  width: 320px;
  font-family: Arial, Helvetica, sans-serif; 
}

.notification {
  margin-bottom: 12px;
  padding: 15px; 
  border-radius: 8px; 
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1); 
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  color: white;
  background-color: #333;
  transition: transform 0.3s ease, opacity 0.3s ease;
}

.notification-content {
  flex-grow: 1;
  margin-right: 10px;
}

.notification-title {
  max-width: 280px;
  font-weight: bold;
  margin-bottom: 5px;
}

.notification-message {
  word-wrap: break-word;
}

.close-button {
  background: transparent;
  border: none;
  color: white;
  font-size: 18px;
  cursor: pointer;
  line-height: 1;
}

.info {
  background-color: #3498db;
}
.success {
  background-color: #2ecc71;
}
.warning {
  background-color: #f39c12;
}
.error {
  background-color: #e74c3c;
}

.notification-enter-active,
.notification-leave-active {
  transition: all 0.4s ease;
}
.notification-enter-from {
  opacity: 0;
  transform: translateY(20px);
}
.notification-leave-to {
  opacity: 0;
  transform: translateY(20px);
}
</style>