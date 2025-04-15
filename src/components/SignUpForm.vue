<template>
  <div class="signup-container">
    <div class="signup-header">
      <h2>Create Your Account</h2>
      <p class="subtitle">Start tracking and analyzing stocks in minutes.</p>
    </div>

    <div class="form-group">
      <!-- Username -->
      <div class="input-group">
        <label for="username">Username</label>
        <div class="input-wrapper">
          <input 
            v-model="username" 
            type="text" 
            id="username" 
            placeholder="Enter a unique username" 
            @input="checkUsername" 
            class="input-field"
            :class="{ 'error': usernameError }"
          />

        </div>
        <p v-if="usernameError" class="error-message">{{ usernameError }}</p>
        <ul v-if="suggestedUsernames.length" class="suggestions-list">
          <li 
            v-for="suggestion in suggestedUsernames" 
            :key="suggestion" 
            @click="selectSuggestedUsername(suggestion)" 
            :class="{ 'suggestion-item': true, 'disabled': takenUsernames.includes(suggestion) }"
          >
            {{ suggestion }}
            <span v-if="takenUsernames.includes(suggestion)" class="taken-badge">Taken</span>
          </li>
        </ul>
      </div>

      <!-- Email -->
      <div class="input-group">
        <label for="email">Email</label>
        <div class="input-wrapper">
          <input 
            v-model="email" 
            type="email" 
            id="email" 
            placeholder="Enter your email address" 
            @input="checkEmail" 
            class="input-field"
            :class="{ 'error': emailError }"
          />
        </div>
        <p v-if="emailError" class="error-message">{{ emailError }}</p>
      </div>

      <!-- Password -->
      <div class="input-group">
        <label for="password">Password</label>
        <PasswordInput
          v-model="password"
          placeholder="Enter a secure password"
          @input="validatePassword"
          @focus="showCriteria = true"
          @blur="showCriteria = false"
          :class="{ 'error': passwordError.some(e => !e.valid) && password }"
        />

        <div v-if="showCriteria" class="password-criteria">
          <p v-for="(error, index) in passwordError" :key="index" :class="{'valid': error.valid, 'invalid': !error.valid}">
            <span class="criteria-icon">
              <template v-if="error.valid">✓</template>
              <template v-else>•</template>
            </span>
            {{ error.message }}
          </p>
        </div>
      </div>

      <!-- Confirm Password -->
      <div class="input-group">
        <label for="confirmPassword">Confirm Password</label>
        <PasswordInput
          v-model="confirmPassword"
          placeholder="Re-enter your password"
          @input="validateConfirmPassword"
          :class="{ 'error': confirmPasswordError }"
        />
        <p v-if="confirmPasswordError" class="error-message">{{ confirmPasswordError }}</p>
      </div>
    </div>

    <!-- Sign Up Button -->
    <button @click="register" class="signup-btn" :disabled="isFormInvalid">
      <span>Create Account</span>
    </button>

    <p v-if="errorMessage" class="error-message server-error">
      {{ errorMessage }}
    </p>
  </div>
</template>

<script>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { auth, db } from "../firebase";
import PasswordInput from '@/components/PasswordInput.vue';

import {
  createUserWithEmailAndPassword,
  sendEmailVerification
} from "firebase/auth";
import {
  doc,
  setDoc,
  getDocs,
  updateDoc,
  collection,
  query,
  where
} from "firebase/firestore";

export default {
  components: {
    PasswordInput
  },
  setup() {
    const router = useRouter();

    const username = ref("");
    const email = ref("");
    const password = ref("");
    const confirmPassword = ref("");
    const errorMessage = ref("");
    const usernameError = ref("");
    const emailError = ref("");
    const passwordError = ref([
      { message: "Password must be at least 12 characters long.", valid: false },
      { message: "Password must contain at least one uppercase letter.", valid: false },
      { message: "Password must contain at least one lowercase letter.", valid: false },
      { message: "Password must contain at least one number.", valid: false },
      { message: "Password must contain at least one special character.", valid: false },
    ]);
    const confirmPasswordError = ref("");
    const suggestedUsernames = ref([]);
    const takenUsernames = ref([]);
    const showCriteria = ref(false);

    const checkUsername = async () => {
      if (!username.value.trim()) {
        usernameError.value = "Please enter a username.";
        return;
      }
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("username", "==", username.value));
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        usernameError.value = "Username is already taken.";
        generateUsernameSuggestions();
        takenUsernames.value = querySnapshot.docs.map(doc => doc.data().username);
      } else {
        usernameError.value = "";
        suggestedUsernames.value = [];
      }
    };

    const generateUsernameSuggestions = () => {
      const randomNum = () => Math.floor(Math.random() * 1000);
      suggestedUsernames.value = [
        `${username.value}${randomNum()}`,
        `${username.value}_${randomNum()}`,
        `${username.value}.${randomNum()}`
      ];
    };

    const selectSuggestedUsername = (suggestion) => {
      username.value = suggestion;
      usernameError.value = "";
      suggestedUsernames.value = [];
    };

    const checkEmail = async () => {
      if (!email.value.trim()) {
        emailError.value = "Email address is required.";
        return;
      }
      if (!email.value.includes("@")) {
        emailError.value = "Invalid email format.";
        return;
      }
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("email", "==", email.value));
      const querySnapshot = await getDocs(q);
      emailError.value = querySnapshot.empty ? "" : "Email is already registered.";
    };

    const validatePassword = () => {
      passwordError.value[0].valid = password.value.length >= 12;
      passwordError.value[1].valid = /[A-Z]/.test(password.value);
      passwordError.value[2].valid = /[a-z]/.test(password.value);
      passwordError.value[3].valid = /\d/.test(password.value);
      passwordError.value[4].valid = /[!@#$%^&*(),.?":{}|<>]/.test(password.value);

      validateConfirmPassword();
    };

    const validateConfirmPassword = () => {
      confirmPasswordError.value = confirmPassword.value !== password.value ? "Passwords do not match." : "";
    };

    const register = async () => {
      try {
        if (
          usernameError.value ||
          emailError.value ||
          passwordError.value.some(error => !error.valid) ||
          confirmPasswordError.value
        ) {
          throw new Error("Please fix all errors before signing up.");
        }

        const userCredential = await createUserWithEmailAndPassword(auth, email.value, password.value);
        const user = userCredential.user;

        await sendEmailVerification(user);
        alert(`A verification email has been sent to ${email.value}. Please verify your email before logging in. If you don't see it in your inbox, be sure to check your spam or junk folder.`);

        const userRef = doc(db, "users", user.uid);
        await setDoc(userRef, {
          username: username.value,
          email: user.email,
          verified: false,
          createdAt: new Date(),
        });

        checkEmailVerification(user); 
      } catch (error) {
        errorMessage.value = error.message;
      }
    };

    const checkEmailVerification = async (user) => {
      const interval = setInterval(async () => {
        await user.reload();
        if (user.emailVerified) {
          clearInterval(interval);

          const userRef = doc(db, "users", user.uid);
          await updateDoc(userRef, { verified: true });

          alert("Your email has been verified. Please log in.");
          router.push({ path: '/login', query: { type: 'login' } });
        }
      }, 5000);
    };

    return {
      username,
      email,
      password,
      confirmPassword,
      errorMessage,
      usernameError,
      emailError,
      passwordError,
      confirmPasswordError,
      suggestedUsernames,
      takenUsernames,
      showCriteria,
      register,
      checkUsername,
      checkEmail,
      validatePassword,
      validateConfirmPassword,
      selectSuggestedUsername,
    };
  }
};
</script>

<style scoped>
.signup-container {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  width: 70%;
  max-width: 440px;
  margin: 1.3rem auto;
  padding: 2rem;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.08);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.signup-header {
  margin-bottom: 1.5rem;
  text-align: center;
}

h2 {
  font-size: 24px;
  font-weight: 600;
  color: #2c3e50;
  margin: 0 auto;
  letter-spacing: -0.02em;
}

.subtitle {
  color: #666;
  margin: 5px auto;
  font-size: 14px;
  line-height: 1.5;
}

.form-group {
  margin-bottom: 1.5rem;
}

.input-group {
  margin-bottom: 1rem;
  position: relative;
}

label {
  font-size: 14px;
  margin-bottom: 0.5rem;
  display: block;
  color: #333;
  font-weight: 500;
}

.input-wrapper {
  position: relative;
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

.input-field.error {
  border-color: #e74c3c;
}

.input-field.error:focus {
  box-shadow: 0 0 0 2px rgba(231, 76, 60, 0.2);
}

.input-field::placeholder {
  color: #999;
}

.error-message {
  color: #e74c3c;
  font-size: 12px;
  margin: 0.25rem 0 0 0;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 4px;
}

.server-error {
  margin-top: 1rem;
  padding: 10px 12px;
  background-color: #fef2f2;
  border-radius: 8px;
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.password-criteria {
  font-size: 12px;
  margin: 0.5rem 0 0 0;
  padding: 0.75rem;
  background-color: #f8f9fa;
  border-radius: 6px;
  border-left: 3px solid #299d8f;
}

.password-criteria p {
  margin: 0.25rem 0;
  color: #34495e;
  display: flex;
  align-items: center;
  gap: 6px;
}

.criteria-icon {
  display: inline-block;
  width: 16px;
  text-align: center;
}

.password-criteria .valid {
  color: #27ae60;
}

.password-criteria .invalid {
  color: #95a5a6;
}

.suggestions-list {
  list-style-type: none;
  padding: 0;
  margin: 0.25rem 0 0 0;
  width: 100%;
  background-color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  max-height: 200px;
  overflow-y: auto;
  animation: fadeIn 0.2s ease-out;
}

.suggestion-item {
  padding: 10px 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 14px;
  color: #34495e;
  border-bottom: 1px solid #f1f1f1;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.suggestion-item:last-child {
  border-bottom: none;
}

.suggestion-item:hover {
  background-color: #f8f9fa;
  color: #299d8f;
}

.suggestion-item:active {
  background-color: #e8f4f3;
}

.suggestion-item.disabled {
  color: #bdc3c7;
  cursor: not-allowed;
  background-color: #f9f9f9;
}

.taken-badge {
  font-size: 10px;
  padding: 2px 6px;
  background-color: #f0f0f0;
  border-radius: 4px;
  color: #999;
}

.signup-btn {
  width: 100%;
  padding: 14px;
  background-color: #299d8f;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  cursor: pointer;
  margin-top: 1.2rem;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.signup-btn:hover {
  background-color: #248277;
  box-shadow: 0 4px 12px rgba(41, 157, 143, 0.3);
}

.signup-btn:active {
  transform: scale(0.98);
}

.signup-btn:disabled {
  background-color: #bdc3c7;
  cursor: not-allowed;
  box-shadow: none;
  transform: none;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-5px); }
  to { opacity: 1; transform: translateY(0); }
}


</style>
