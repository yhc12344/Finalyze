import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore, collection, getDocs, deleteDoc, addDoc, doc, updateDoc } from "firebase/firestore";

/* const firebaseConfig = {
    apiKey: "AIzaSyCpWk2x7f9c3o-Rcrv5l4GJuJCC1z15WIc",
    authDomain: "loginsignup-445c2.firebaseapp.com",
    projectId: "loginsignup-445c2",
    storageBucket: "loginsignup-445c2.firebasestorage.app",
    messagingSenderId: "971969041297",
    appId: "1:971969041297:web:6d77ad2fb775dc8efc8030"
  }; */

const firebaseConfig = {
  apiKey: "AIzaSyC6gMJBAwMvoPlDvSGHod0hWKrnh8FiJd4",
  authDomain: "finalyze-g26.firebaseapp.com",
  projectId: "finalyze-g26",
  storageBucket: "finalyze-g26.firebasestorage.app",
  messagingSenderId: "24479503023",
  appId: "1:24479503023:web:cdf74a4028d11fb2b3fa5a",
  measurementId: "G-JKQMWTD6DE"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };

// Save analysis data to Firestore
// In your firebase.js or similar service file
export async function saveAnalysis(userId, analysisData) {
  try {
    const docRef = await addDoc(collection(db, 'users', userId, 'analyses'), {
      ...analysisData,
    });
    return docRef.id;
  } catch (error) {
    console.error("Error saving analysis:", error);
    throw error;
  }
}

// Get all saved analyses for a user
export const getSavedAnalyses = async (userId) => {
  const querySnapshot = await getDocs(collection(db, "users", userId, "analyses"));
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

// Delete a saved analysis
export const deleteAnalysis = async (userId, analysisId) => {
  await deleteDoc(doc(db, "users", userId, "analyses", analysisId));
};

// Rename a saved analysis
export const renameAnalysis = async (userId, analysisId, newName) => {
  const docRef = doc(db, "users", userId, "analyses", analysisId);
  await updateDoc(docRef, { name: newName });
};