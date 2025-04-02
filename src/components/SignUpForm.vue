<template>
  <div class="signup-container">
    <h2>Create Your Account</h2>
    <p>Start tracking and analyzing stocks in minutes.</p>

    <!-- Username -->
    <label for="username">Username</label>
    <input 
      v-model="username" 
      type="text" 
      id="username" 
      placeholder="Enter a unique username" 
      @input="checkUsername" 
      class="input-field"
    />
    <p v-if="usernameError" class="error-message">{{ usernameError }}</p>
    <ul v-if="suggestedUsernames.length" class="suggestions-list">
      <li 
        v-for="suggestion in suggestedUsernames" 
        :key="suggestion" 
        @click="selectSuggestedUsername(suggestion)" 
        :class="{ 'suggestion-item': true, 'disabled': takenUsernames.includes(suggestion) }"
      >
        {{ suggestion }}
      </li>
    </ul>

    <!-- Email -->
    <label for="email">Email</label>
    <input 
      v-model="email" 
      type="email" 
      id="email" 
      placeholder="Enter your email address" 
      @input="checkEmail" 
      class="input-field"
    />
    <p v-if="emailError" class="error-message">{{ emailError }}</p>

    <!-- Password -->
    <label for="password">Password</label>
    <input 
      v-model="password" 
      type="password" 
      id="password" 
      placeholder="Enter a secure password" 
      @input="validatePassword" 
      @focus="showCriteria = true"
      @blur="showCriteria = false"
      class="input-field"
    />
    <div v-if="showCriteria" class="password-criteria">
      <p v-for="(error, index) in passwordError" :key="index" :class="{'valid': error.valid, 'invalid': !error.valid}">
        {{ error.message }}
      </p>
    </div>

    <!-- Confirm Password -->
    <label for="confirmPassword">Confirm Password</label>
    <input 
      v-model="confirmPassword" 
      type="password" 
      id="confirmPassword" 
      placeholder="Re-enter your password" 
      @input="validateConfirmPassword" 
      class="input-field"
    />
    <p v-if="confirmPasswordError" class="error-message">{{ confirmPasswordError }}</p>

    <!-- Sign Up Button -->
    <button @click="register" class="signup-btn">Create Account</button>

    <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>
  </div>
</template>

<script>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { auth, db } from "../firebase";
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
/* Same styles from your Signup.vue */
.signup-container {
  width: 100%;
  max-width: 400px;
  margin: 0 auto;
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 8px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}
h2 {
  font-size: 2rem;
  margin-bottom: 10px;
}

label {
  font-size: 1.1rem;
  margin-bottom: 8px;
  display: block;
  color: #333;
}

.input-field {
  width: 100%;
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 1rem;
  margin-bottom: 10px;
  box-sizing: border-box;
  transition: all 0.3s ease;
}

.input-field:focus {
  border-color: #007bff;
  outline: none;
}

.error-message {
  color: red;
  font-size: 0.9rem;
}

.password-criteria {
  font-size: 0.9rem;
  margin-top: 10px;
}

.password-criteria p {
  margin: 0;
  transition: color 0.3s ease;
}

.password-criteria .valid {
  color: green;
}

.password-criteria .invalid {
  color: red;
}

.suggestions-list {
  list-style-type: none;
  padding: 0;
  margin: 0;
  position: auto;
  width: 100%;
  background-color: #fff;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  border: 1px solid #ddd;
  border-top: none;
  z-index: 10;
  max-height: 180px;
  overflow-y: auto;
  margin-top: 4px;
  border-radius: 4px;
}

.suggestion-item {
  padding: 10px;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.suggestion-item:hover {
  background-color: #f0f0f0;
  color: #007bff;
}

.suggestion-item:active {
  background-color: #007bff;
  color: white;
}

.suggestion-item.disabled {
  color: #bbb;
  cursor: not-allowed;
  background-color: #f9f9f9;
  pointer-events: none;
}

.signup-btn {
  width: 100%;
  padding: 12px;
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 1.1rem;
  cursor: pointer;
  margin-top: 20px;
}

.signup-btn:hover {
  background-color: #0056b3;
}
</style>

