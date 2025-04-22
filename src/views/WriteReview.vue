<template>
    <div class="write-review-page">
      <h2 class="page-title">{{ isEditing ? 'Edit Your Review' : 'Write a Review' }}</h2>
      <p class="subtitle">We'd love to hear your thoughts!</p>
  
      <div class="form-container">
        <form class="review-form" @submit.prevent="submitReview">
          <!-- Username -->
          <div class="form-group">
            <label for="username">Username</label>
            <input id="username" type="text" :value="username" readonly />
          </div>
  
          <!-- Star Rating -->
          <div class="form-group">
            <label>Rating</label>
            <div class="star-rating">
              <span
                v-for="n in 5"
                :key="n"
                class="star"
                :class="{ filled: n <= (hoverRating || rating) }"
                @mouseover="hoverRating = n"
                @mouseleave="hoverRating = 0"
                @click="rating = n"
              >
                ★
              </span>
              <span class="rating-value" v-if="rating">({{ rating }}/5)</span>
            </div>
          </div>
  
          <!-- Review Text -->
          <div class="form-group">
            <label for="reviewText">Your Review</label>
            <textarea
              id="reviewText"
              v-model="reviewText"
              placeholder="e.g. I found the stock prediction feature super helpful! The UI is clean and easy to use..."
              rows="5"
              required
            ></textarea>
          </div>
  
          <!-- Buttons -->
          <div class="form-actions">
            <button type="button" class="cancel-btn" @click="cancelReview">Cancel</button>
            <button type="submit" class="submit-btn">{{ isEditing ? 'Update Review' : 'Submit Review' }}</button>
          </div>
        </form>
      </div>
    </div>
  </template>
  
  <script>
  import { ref, onMounted } from "vue";
  import { useRoute, useRouter } from "vue-router";
  import { getAuth } from "firebase/auth";
  import { db } from "@/firebase";
  import { doc, setDoc, getDoc } from "firebase/firestore";
  import { useNotification } from '@/composables/Notification';
  
  export default {
    name: "WriteReview",
    setup() {
      const route = useRoute();
      const router = useRouter();
      const isEditing = ref(false);
      const username = ref("");
      const rating = ref(0);
      const hoverRating = ref(0);
      const reviewText = ref("");
      const notification = useNotification();
  
      onMounted(async () => {
        const auth = getAuth();
        const user = auth.currentUser;
  
        if (!user || !user.emailVerified) {
          router.push("/login");
          return;
        }
  
        try {
          // Load username from users collection
          const userDocRef = doc(db, "users", user.uid);
          const userSnap = await getDoc(userDocRef);
          if (userSnap.exists()) {
            username.value = userSnap.data().username;
          } else {
            username.value = user.email;
          }
  
          // Load existing review if in edit mode
          if (route.query.edit === user.uid) {
            isEditing.value = true;
            const reviewRef = doc(db, "reviews", user.uid);
            const reviewSnap = await getDoc(reviewRef);
            if (reviewSnap.exists()) {
              const data = reviewSnap.data();
              rating.value = data.rating;
              reviewText.value = data.text;
            }
          }
        } catch (error) {
          console.error("Error loading user or review data:", error);
          username.value = user.email;
        }
      });
  
      const submitReview = async () => {
        const auth = getAuth();
        const user = auth.currentUser;
  
        if (!rating.value || !reviewText.value) {
          notification.warning("Please provide a rating and a review.", "Incomplete Submission");
          return;
        }
  
        const review = {
          username: username.value,
          email: user.email,
          rating: parseInt(rating.value),
          text: reviewText.value,
          createdAt: new Date()
        };
  
        try {
          const docRef = doc(db, "reviews", user.uid);
          await setDoc(docRef, review, { merge: true });
          notification.info(  
          isEditing.value
            ? "Your review has been successfully updated. Thank you for keeping it current!"
            : "Review submitted! Your feedback helps shape our future features.",
          isEditing.value ? "Review Updated" : "Review Submitted"
          );
          router.push("/review");
        } catch (error) {
          console.error("Error submitting review:", error);
          notification.error("Something went wrong while submitting. Please try again.", "Submission Failed");
        }
      };
  
      const cancelReview = () => {
        router.push("/review");
      };
  
      return {
        username,
        rating,
        hoverRating,
        reviewText,
        submitReview,
        cancelReview,
        isEditing
      };
    }
  };
  </script>
  
  <style scoped>
  .write-review-page {
    font-family: Arial, Helvetica, sans-serif;
    padding: 40px 20px;
    max-width: 700px;
    margin: 0 auto;
    text-align: center;
  }
  
  .page-title {
    font-size: 32px;
    color: #299d8f;
    font-weight: 700;
  }
  
  .subtitle {
    color: #444;
    margin-bottom: 30px;
    font-size: 16px;
  }
  
  .form-container {
    background: #f9f9f9;
    padding: 50px;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  }
  
  .review-form {
    display: flex;
    flex-direction: column;
    gap: 20px;
    text-align: left;
  }
  
  .form-group {
  width: 100%; /* Ensure form group takes full width */
}

  .form-group label {
    display: block;
    font-weight: 600;
    margin-bottom: 8px;
    color: #333;
    font-family: Arial, Helvetica, sans-serif;
  }
  
  input,
  textarea {
    width: 100%;
    padding: 12px;
    font-size: 1rem;
    border-radius: 8px;
    border: 1px solid #ccc;
    transition: border 0.2s ease;
    box-sizing: border-box;
  }
  
  input:focus,
  textarea:focus {
    border-color: #299d8f;
    outline: none;
  }
  
  textarea {
    resize: vertical;
  }

  #username {
    color: #666;
  }

  #reviewText {
    font-family: Arial, Helvetica, sans-serif;
  }
  
  /* Star Rating */
  .star-rating {
    display: flex;
    align-items: center;
    font-size: 2rem;
    gap: 6px;
  }
  
  .star {
    cursor: pointer;
    color: #ccc;
    transition: color 0.3s ease;
  }

  .star:hover {
    transform: scale(1.2); /* Grow on hover */
  }

  .star.filled {
    color: #f4b400;
  }
  
  .rating-value {
    font-size: 1rem;
    color: #444;
    margin-left: 8px;
    font-family: Arial, Helvetica, sans-serif;
  }
  
  /* Buttons */
  .form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 16px;
    margin-top: 20px;
  }
  
  .submit-btn,
  .cancel-btn {
    padding: 10px 20px;
    font-size: 1rem;
    border-radius: 8px;
    border: none;
    cursor: pointer;
    transition: background-color 0.3s ease;
  }
  
  .submit-btn {
    background-color: #299d8f;
    color: white;
  }
  
  .submit-btn:hover {
    background-color: #227c72;
  }
  
  .cancel-btn {
    background-color: #ddd;
    color: #333;
  }
  
  .cancel-btn:hover {
    background-color: #bbb;
  }


  </style>
  