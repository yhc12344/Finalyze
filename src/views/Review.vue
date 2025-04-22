<template>
    <div class="review-page">
      <h2>Reviews</h2>
      <p>
        Curious what others think? Check out reviews from fellow users or drop your own thoughts about our stock analysis 
        features. <br> We're always listening — and always improving!
      </p>
  
      <!-- Average Rating Summary -->
      <div class="avg-rating-summary" v-if="reviewCount > 0">
        <span class="avg-score">{{ averageRating }}</span>
        <div class="stars-inline">
          <span
            v-for="n in 5"
            :key="n"
            class="star"
            :class="{ filled: n <= Math.round(averageRating) }"
          >★</span>
        </div>
        <span class="review-count">based on {{ reviewCount }} review{{ reviewCount > 1 ? 's' : '' }}</span>
      </div>
  
      <button class="write-review-btn" @click="goToWriteReview">Write a Review</button>
  
      <div class="reviews-container" v-if="reviews.length">
        <div class="review-card" v-for="review in reviews" :key="review.id">
          <h3 :class="{ 'user-review': review.id === currentUserId }">
            {{ review.username }}
            <span v-if="review.id === currentUserId" class="your-review-label">Your Review</span>
          </h3>
  
          <div class="rating">
            <span v-for="n in 5" :key="n" class="star" :class="{ filled: n <= review.rating }">★</span>
            <span class="score">({{ review.rating }}/5)</span>
            
            <span class="report-inline" @click="reportReview(review.id)" title="Report review">⚑</span>
          </div>
  
          <p class="review-text">{{ review.text }}</p>
          <p class="timestamp">{{ formatDate(review.createdAt) }}</p>

          <div class="review-actions" v-if="review.id === currentUserId">
            <button class="edit-btn" @click="editReview(review.id)">Edit</button>
            <button class="delete-btn" @click="deleteReview(review.id)">Delete</button>
          </div>
        </div>
      </div>
  
      <p v-else class="no-reviews">No reviews yet. Be the first to write one!</p>
    </div>
  </template>
  
  <script>
  import { ref, onMounted } from 'vue'
  import { useRouter } from 'vue-router'
  import { getAuth } from 'firebase/auth'
  import { db } from '@/firebase'
  import { collection, getDocs, deleteDoc, doc, addDoc, serverTimestamp} from 'firebase/firestore'
  import { useNotification } from '@/composables/Notification';
  
  export default {
    name: 'ReviewPage',
    setup() {
      const reviews = ref([])
      const currentUserId = ref(null)
      const averageRating = ref(0)
      const reviewCount = ref(0)
      const router = useRouter()
      const notification = useNotification();
  
      const fetchReviews = async () => {
        try {
          const snapshot = await getDocs(collection(db, "reviews"))
          const allReviews = snapshot.docs.map(docSnap => ({
            id: docSnap.id,
            ...docSnap.data()
          }))
  
          let total = 0
          let count = allReviews.length
  
          allReviews.forEach(r => {
            total += r.rating
          })
  
          averageRating.value = count > 0 ? (total / count).toFixed(1) : 0
          reviewCount.value = count
  
          if (currentUserId.value) {
            const userReview = allReviews.find(r => r.id === currentUserId.value)
            const otherReviews = allReviews.filter(r => r.id !== currentUserId.value)
            reviews.value = userReview ? [userReview, ...otherReviews] : otherReviews
          } else {
            reviews.value = allReviews
          }
        } catch (error) {
          console.error("Error fetching reviews:", error)
        }
      }
  
      const deleteReview = async (reviewId) => {
        if (confirm("Are you sure you want to delete this review?")) {
          try {
            await deleteDoc(doc(db, "reviews", reviewId))
            await fetchReviews()
            notification.info("Review deleted successfully.", "Deleted");
          } catch (error) {
            console.error("Error deleting review:", error)
            notification.error("Failed to delete the review. Please try again.", "Error");
          }
        }
      }
  
      const editReview = (reviewId) => {
        router.push({ path: "/write-review", query: { edit: reviewId } })
      }
  
      const goToWriteReview = () => {
        const auth = getAuth()
        const user = auth.currentUser
        if (user && user.emailVerified) {
          router.push("/write-review")
        } else {
          router.push("/login")
        }
      }
  
      const formatDate = (timestamp) => {
        if (!timestamp) return ""
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
        return date.toLocaleString()
      }
  
      const reportReview = async (reviewId) => {
        const auth = getAuth();
        const user = auth.currentUser;

        if (!user) {
          notification.warning("Please log in to report a review!", "Authentication Required");
          return;
        }

        try {
          await addDoc(collection(db, "reports"), {
            reviewId,
            reportedBy: user.uid,
            reportedAt: serverTimestamp()
          });
          notification.info("Review reported. Thank you for your feedback!", "Reported");
        } catch (error) {
          console.error("Error reporting review:", error);
          notification.error("An error occurred while reporting. Please try again.", "Error");
        }
      }

      onMounted(() => {
        const auth = getAuth()
        const user = auth.currentUser
        if (user && user.emailVerified) {
          currentUserId.value = user.uid
        }
        fetchReviews()
      })
  
      return {
        reviews,
        currentUserId,
        goToWriteReview,
        formatDate,
        deleteReview,
        editReview,
        averageRating,
        reviewCount,
        reportReview,
        notification
      }
    }
  }
  </script>
  
  <style scoped>
  .review-page {
    padding: 40px 20px;
    max-width: 1200px;
    margin: 0 auto;
    text-align: center;
    font-family: 'Inter', sans-serif;
  }
  
  .review-page h2 {
    font-size: 2rem;
    font-weight: bold;
    margin-bottom: 0.5rem;
  }
  
  .review-page p {
    font-size: 1rem;
    color: #555;
    margin-bottom: 2rem;
  }
  
  .avg-rating-summary {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16px;
    margin-bottom: 30px;
    font-size: 1.1rem;
    color: #444;
    flex-wrap: wrap;
    background: #f8f9fa;
    padding: 20px;
    border-radius: 16px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.05);
    max-width: 500px;
    margin-left: auto;
    margin-right: auto;
    text-align: center;
  }
  
  .avg-score {
    font-size: 2rem;
    font-weight: bold;
    color: #1d9c91;
  }
  
  .stars-inline {
    display: flex;
    font-size: 1.6rem;
  }
  
  .stars-inline .star {
    color: #ccc;
  }
  
  .stars-inline .star.filled {
    color: #f4b400;
  }
  
  .review-count {
    font-size: 0.95rem;
    color: #777;
  }
  
  .write-review-btn {
    background-color: #1d9c91;
    color: white;
    border: none;
    padding: 12px 28px;
    font-size: 1rem;
    border-radius: 50px;
    cursor: pointer;
    margin: 20px auto;
    transition: background-color 0.3s, transform 0.2s;
    display: block;
  }
  
  .write-review-btn:hover {
    background-color: #157d75;
    transform: scale(1.03);
  }
  
  .reviews-container {
    margin-top: 30px;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 24px;
  }
  
  .review-card {
    background: #ffffff;
    border-radius: 16px;
    padding: 24px;
    text-align: left;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.06);
    transition: box-shadow 0.3s ease;
    position: relative;
  }
  
  .review-card:hover {
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.1);
  }
  
  .review-card h3 {
    color: #1d9c91;
    font-size: 1.25rem;
    margin-bottom: 0.4rem;
    display: flex;
    align-items: center;
    gap: 10px;
  }
  
  .your-review-label {
    background-color: #1d9c91;
    color: white;
    padding: 4px 8px;
    font-size: 0.75rem;
    border-radius: 6px;
    font-weight: 500;
    font-size: 11px;
    text-align: center;
    margin-left: 8px;
  }
  
  .rating {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 12px;
  }
  
  .star {
    font-size: 1.5rem;
    color: #ccc;
  }
  
  .star.filled {
    color: #f4b400;
  }
  
  .score {
    font-size: 0.95rem;
    color: #666;
  }
  
  .review-text {
    font-size: 1.05rem;
    color: #444;
    margin-bottom: 14px;
    line-height: 1.5;
  }
  
  .timestamp {
    font-size: 0.85rem;
    color: #999;
    font-style: italic;
  }
  
  .review-actions {
    display: flex;
    gap: 12px;
    margin-top: 10px;
  }
  
  .edit-btn,
  .delete-btn {
    padding: 8px 16px;
    font-size: 0.9rem;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.3s ease;
    font-weight: 500;
  }
  
  .edit-btn {
    background-color: #f4b400;
    color: white;
  }
  
  .edit-btn:hover {
    background-color: #dca800;
  }
  
  .delete-btn {
    background-color: #e74c3c;
    color: white;
  }
  
  .delete-btn:hover {
    background-color: #c0392b;
  }
  
  .no-reviews {
    color: #666;
    margin-top: 30px;
  }

  .report-icon {
    font-size: 1.1rem;
    color: #888;
    cursor: pointer;
    float: right;
    transition: color 0.2s ease;
  }
  
  .report-icon:hover {
    color: #e74c3c;
  }
  .report-inline {
    font-size: 1rem;
    margin-left: 8px;
    color: #999; /* default gray */
    cursor: pointer;
    transition: color 0.2s ease;
    vertical-align: middle;
  }

  .report-inline:hover {
    color: #e74c3c; /* red on hover */
  }
  </style>
  