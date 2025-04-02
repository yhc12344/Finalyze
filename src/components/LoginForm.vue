<template>
  <div class="login-box">
    <h2>Sign in</h2>
    <input v-model="email" type="email" placeholder="Email" />
    <div class="passwd-wrap">
      <input 
        :type="showPassword ? 'text' : 'password'"
        placeholder="Password"
        v-model="password"
      />
      <button type="button" @click="togglePassword" id="show-passwd">
        <img :src="showPassword ? eyeClosed : eyeOpen" alt="Toggle Password" />
      </button>
    </div>

    <button @click="login">Login</button>
    <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>
    <p><a @click="forgotPassword" href="#">Forgot Password?</a></p>

    <div v-if="showResetModal" class="modal">
      <h3>Reset Password</h3>
      <input v-model="resetEmail" type="email" placeholder="Enter your email" @input="updateResetButton" />
      <button :class="{ 'active-button': resetEmail.length > 0 }" @click="sendResetEmail">Send Reset Email</button>
      <button @click="showResetModal = false">Cancel</button>
      <p v-if="resetMessage" class="reset-message">{{ resetMessage }}</p>
    </div>
  </div>
</template>

<script>
import { ref } from "vue";
import { auth } from "../firebase";
import { signInWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { useRouter } from "vue-router";
import eyeOpen from '@/assets/eye_open.svg'
import eyeClosed from '@/assets/eye_closed.svg'

export default {
  setup() {
    const email = ref("");
    const password = ref("");
    const showPassword = ref(false)
    const errorMessage = ref("");
    const resetEmail = ref("");
    const resetMessage = ref("");
    const showResetModal = ref(false);
    const router = useRouter();


    const togglePassword = () => {
      showPassword.value = !showPassword.value
    }

    const firebaseErrorMessages = {
      "auth/invalid-email": "The email address is not valid.",
      "auth/user-disabled": "This account has been disabled.",
      "auth/user-not-found": "No account found with this email.",
      "auth/wrong-password": "Incorrect password. Please try again.",
      "auth/too-many-requests": "Too many failed login attempts. Try again later.",
      "auth/network-request-failed": "Network error. Check your connection.",
    };

    const getErrorMessage = (error) => {
      console.log("Firebase Error Code:", error.code);
      return firebaseErrorMessages[error.code] || "Invalid email or password. Please try again.";
    };

    const login = async () => {
      errorMessage.value = "";
      if (!email.value || !password.value) {
        errorMessage.value = "Email and password are required.";
        return;
      }

      try {
        const userCredential = await signInWithEmailAndPassword(auth, email.value, password.value);
        const user = userCredential.user;

        if (!user.emailVerified) {
          errorMessage.value = "Please verify your email before logging in.";
          return;
        }
        
        router.push("/mypage");
        } catch (error) {
          console.error("Login error:", error); 
          errorMessage.value = getErrorMessage(error);
        }
    };

    const forgotPassword = () => {
      showResetModal.value = true;
    };

    const updateResetButton = () => {
      return resetEmail.value.length > 0;
    };

    const sendResetEmail = async () => {
      try {
        if (!resetEmail.value.includes("@")) {
          throw new Error("Please enter a valid email address.");
        }

        await sendPasswordResetEmail(auth, resetEmail.value);
        resetMessage.value = "Password reset email sent! Check your inbox.";
        
        setTimeout(() => {
          showResetModal.value = false;
          resetMessage.value = "";
          resetEmail.value = "";
        }, 4000);
      } catch (error) {
        resetMessage.value = getErrorMessage(error);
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
    };
  },
};
</script>

<style scoped>
.login-box {
  width: 350px;
  background: #fff;
  padding: 20px;
  text-align: center;
  border-radius: 10px;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
  margin-top: 50px;
}

input {
  width: 90%;
  padding: 10px;
  margin-top: 5px;
  border-radius: 5px;
  border: 1px solid #ccc;
}

button {
  width: 90%;
  padding: 10px;
  margin-top: 10px;
  border: none;
  border-radius: 5px;
  background: #2f80ed;
  color: white;
  font-size: 16px;
  cursor: pointer;
}

button:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.active-button {
  background: #2f80ed !important;
}

.error-message {
  color: red;
  font-size: 14px;
}

.modal {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.3);
  text-align: center;
  width: 350px;
}

.reset-message {
  color: green;
}

.passwd-wrap {
  position: relative;
}

#show-passwd {
  all: unset;
  position: absolute;
  right: 1rem;
  top: 60%;
  transform: translateY(-50%);
  cursor: pointer;
  width: 1.5rem;
  display: flex;
  align-items: center;
}
#show-passwd img {
  width: 100%;
  height: auto;
}
</style>
