import { feedbackAPI } from "@/services/api";

// Shared fallback for products that do not yet have submitted reviews.
export const FALLBACK_REVIEWS = [
    {
        id: "fallback-1",
        name: "Shruti Singh Rai",
        title: "Condition was excellent",
        message: "I purchased a refurbished I phone from Refone and the condition was excellent. Totally worth the price.",
        rating: 5,
    },
    {
        id: "fallback-2",
        name: "Uttam Kumar",
        title: "Good quality phone",
        message: "i experience good quality phones from this website and Im fully satisfied with their services.",
        rating: 5,
    },
    {
        id: "fallback-3",
        name: "Sonali Vishwakarma",
        title: "Works like a brand-new device",
        message: "I bought a refurbished phone from Refone and the quality is outstanding. It looks and works like a brand-new device. Great pricing and reliable service—definitely recommend!",
        rating: 5,
    },
];

export async function loadProductReviews(productId: number): Promise<any[]> {
    try {
        const response = await feedbackAPI.getFeedbacks(`product_id=${productId}&per_page=100`);
        const list = response?.data?.data || response?.data || [];
        const items = Array.isArray(list) ? list : [];
        return items.length > 0 ? items : FALLBACK_REVIEWS;
    } catch (error) {
        console.error("Failed to fetch reviews:", error);
        return FALLBACK_REVIEWS;
    }
}

export function getProductReviewStats(reviews: any[]) {
    const distribution: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let total = 0;
    reviews.forEach((review) => {
        const rating = Number(review.rating) || 0;
        if (rating >= 1 && rating <= 5) {
            distribution[rating] += 1;
            total += rating;
        }
    });
    return {
        average: reviews.length ? Math.round((total / reviews.length) * 10) / 10 : 0,
        count: reviews.length,
        distribution,
    };
}
