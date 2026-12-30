import { feedbackAPI } from "@/services/api";

export async function loadProductReviews(productId: number): Promise<any[]> {
    try {
        const response = await feedbackAPI.getFeedbacks(`product_id=${productId}&per_page=100`);
        const list = response?.data?.data || response?.data || [];
        return Array.isArray(list) ? list : [];
    } catch (error) {
        console.error("Failed to fetch reviews:", error);
        return [];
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
