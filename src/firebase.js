import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyCpWk2x7f9c3o-Rcrv5l4GJuJCC1z15WIc",
    authDomain: "loginsignup-445c2.firebaseapp.com",
    projectId: "loginsignup-445c2",
    storageBucket: "loginsignup-445c2.firebasestorage.app",
    messagingSenderId: "971969041297",
    appId: "1:971969041297:web:6d77ad2fb775dc8efc8030"
  };

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };