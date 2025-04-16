<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <h1>Welcome Back</h1>
        <p class="subtitle">Sign in to your account</p>
      </div>

      <form @submit.prevent="login" class="login-form">
        <div class="form-group">
          <label for="email">Email</label>
          <input
            id="email"
            v-model="email"
            type="email"
            placeholder="Enter your email"
            required
            autocomplete="username"
            aria-describedby="email-help"
          />
        </div>

        <div class="form-group">
          <div class="password-header">
            <label for="password">Password</label>
            <a @click.prevent="forgotPassword" class="forgot-password">Forgot password?</a>
          </div>
          <div class="password-input">
            <input
              id="password"
              :type="showPassword ? 'text' : 'password'"
              v-model="password"
              placeholder="Enter your password"
              required
              autocomplete="current-password"
            />
            <button
              type="button"
              @click="togglePassword"
              class="password-toggle"
              :aria-label="showPassword ? 'Hide password' : 'Show password'"
            >
              <img :src="showPassword ? eyeClosed : eyeOpen" :alt="showPassword ? 'Hide password' : 'Show password'" />
            </button>
          </div>
        </div>

        <button type="submit" class="login-button" :disabled="isLoggingIn">
          <span v-if="!isLoggingIn">Sign In</span>
          <span v-else class="loading-spinner"></span>
        </button>

        <div v-if="errorMessage" class="error-message" role="alert">
          {{ errorMessage }}
        </div>
      </form>
    </div>

    <div v-if="showResetModal" class="modal-overlay" @click.self="showResetModal = false">
      <div class="modal-content">
        <button class="modal-close" @click="showResetModal = false" aria-label="Close">
          &times;
        </button>
        <h2>Reset your password</h2>
        <p>Enter your email and we'll send you a link to reset your password.</p>
        
        <form @submit.prevent="sendResetEmail" class="reset-form">
          <div class="form-group">
            <input
              id="reset-email"
              v-model="resetEmail"
              type="email"
              placeholder="Enter your email"
              required
              @input="updateResetButton"
            />
          </div>
          
          <div class="modal-actions">
            <button
              type="submit"
              class="reset-button"
              :class="{ 'active': resetEmail.length > 0 }"
              :disabled="!resetEmail.length > 0 || isSendingReset"
            >
              <span v-if="!isSendingReset">Send Reset Link</span>
              <span v-else class="loading-spinner"></span>
            </button>
            <button type="button" class="cancel-button" @click="showResetModal = false">
              Cancel
            </button>
          </div>
        </form>

        <div v-if="resetMessage" class="reset-message" :class="{ 'success': !resetMessage.includes('valid') }">
          {{ resetMessage }}
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from "vue";
import { auth } from "../firebase";
import { signInWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { useRouter } from "vue-router";
import { useNotification } from '@/composables/Notification';
import eyeOpen from '@/assets/eye_open.svg';
import eyeClosed from '@/assets/eye_closed.svg';

export default {
  setup() {
    const email = ref("");
    const password = ref("");
    const showPassword = ref(false);
    const errorMessage = ref("");
    const resetEmail = ref("");
    const resetMessage = ref("");
    const showResetModal = ref(false);
    const isLoggingIn = ref(false);
    const isSendingReset = ref(false);
    const router = useRouter();
    const notification = useNotification();

    const togglePassword = () => {
      showPassword.value = !showPassword.value;
    };

    const firebaseErrorMessages = {
      "auth/invalid-email": "Please enter a valid email address.",
      "auth/user-disabled": "This account has been disabled.",
      "auth/user-not-found": "No account found with this email.",
      "auth/wrong-password": "Incorrect password. Please try again.",
      "auth/too-many-requests": "Too many failed attempts. Please try again later.",
      "auth/network-request-failed": "Network error. Please check your connection.",
    };

    const getErrorMessage = (error) => {
      return firebaseErrorMessages[error.code] || error.message || "An error occurred. Please try again.";
    };

    const login = async () => {
      errorMessage.value = "";
      if (!email.value || !password.value) {
        errorMessage.value = "Please enter both email and password.";
        return;
      }

      isLoggingIn.value = true;
      
      try {
        const userCredential = await signInWithEmailAndPassword(auth, email.value, password.value);
        const user = userCredential.user;

        if (!user.emailVerified) {
          errorMessage.value = "Please verify your email before logging in.";
          notification.error("Email not verified", "Please check your inbox for the verification email."); //redundant?  
          return;
        }
        
        notification.success('You are now logged in!', 'Welcome Back');
        router.push("/mypage");
      } catch (error) {
        console.error("Login error:", error);
        errorMessage.value = getErrorMessage(error);
      } finally {
        isLoggingIn.value = false;
      }
    };

    const forgotPassword = () => {
      resetEmail.value = email.value;
      showResetModal.value = true;
      resetMessage.value = "";
    };

    const updateResetButton = () => {
      return resetEmail.value.length > 0;
    };

    const sendResetEmail = async () => {
      if (!resetEmail.value.includes("@")) {
        resetMessage.value = "Please enter a valid email address.";
        return;
      }

      isSendingReset.value = true;
      
      try {
        await sendPasswordResetEmail(auth, resetEmail.value);
        resetMessage.value = "Password reset email sent! Please check your inbox.";
        
        setTimeout(() => {
          showResetModal.value = false;
          resetMessage.value = "";
          resetEmail.value = "";
        }, 3000);
      } catch (error) {
        resetMessage.value = getErrorMessage(error);
      } finally {
        isSendingReset.value = false;
      }
    };

    return {
      email,
      password,
      showPassword,
      togglePassword,
      eyeOpen,
      eyeClosed,
      errorMessage,
      login,
      forgotPassword,
      resetEmail,
      sendResetEmail,
      resetMessage,
      showResetModal,
      updateResetButton,
      isLoggingIn,
      isSendingReset,
    };
  },
};
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 20px;
}

.login-card {
  width: 70%;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  padding: 32px;
}

.login-header {
  margin-bottom: 32px;
  text-align: center;
}

.login-header h1 {
  font-size: 24px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 8px;
}

.subtitle {
  color: #64748b;
  font-size: 14px;
  margin: 0;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

label {
  font-size: 14px;
  font-weight: 500;
  color: #2c3e50;
}

input {
  width: 90%;
  padding: 12px 16px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 14px;
  transition: border-color 0.2s;
}

input:focus {
  outline: none;
  border-color: #299d8f;
  box-shadow: 0 0 0 2px rgba(41, 157, 143, 0.1);
}

.password-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.forgot-password {
  font-size: 13px;
  color: #299d8f;
  text-decoration: none;
  cursor: pointer;
}

.forgot-password:hover {
  text-decoration: underline;
}

.password-input {
  position: relative;
}

.password-toggle {
  position: absolute;
  right: 20px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
}

.password-toggle img {
  width: 20px;
  height: 20px;
}

.login-button {
  width: 100%;
  padding: 12px;
  background-color: #299d8f;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.login-button:hover {
  background-color: #227c72;
}

.login-button:disabled {
  background-color: #cbd5e1;
  cursor: not-allowed;
}

.error-message {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  background-color: #fee2e2;
  color: #b91c1c;
  border-radius: 8px;
  font-size: 14px;
  margin-top: 8px;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 12px;
  padding: 24px;
  width: 100%;
  max-width: 400px;
  position: relative;
}

.modal-close {
  position: absolute;
  top: 16px;
  right: 16px;
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #64748b;
}

.modal-content h2 {
  font-size: 20px;
  margin-bottom: 8px;
  text-align: center;
}

.modal-content p {
  color: #64748b;
  font-size: 13px;
  margin-bottom: 24px;
  text-align: center;
}

.reset-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.modal-actions {
  display: flex;
  gap: 12px;
  margin-top: 16px;
}

.reset-button {
  flex: 1;
  padding: 12px;
  background-color: #e2e8f0;
  color: #64748b;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.reset-button.active {
  background-color: #299d8f;
  color: white;
}

.reset-button:hover:not(:disabled) {
  background-color: #227c72;
  color: white;
}

.reset-button:disabled {
  cursor: not-allowed;
}

.cancel-button {
  flex: 1;
  padding: 12px;
  background: none;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.cancel-button:hover {
  background-color: #f8fafc;
}

.reset-message {
  margin-top: 16px;
  padding: 12px;
  border-radius: 8px;
  font-size: 14px;
}

.reset-message.success {
  background-color: #dcfce7;
  color: #166534;
}

.loading-spinner {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: spin 1s ease-in-out infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>