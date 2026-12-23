"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import styles from "./RatingsReviews.module.css";
import { FaRegStar, FaStar, FaStarHalfAlt, FaCheckCircle, FaChevronDown } from "react-icons/fa";
import { feedbackAPI } from "@/services/api";
import WriteReviewModal from "./WriteReviewModal";

interface RatingsReviewsProps {
    productId: number;
}

type SortKey = "helpful" | "newest" | "highest";

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
    { value: "helpful", label: "Helpful" },
    { value: "newest", label: "Newest" },
    { value: "highest", label: "Highest rating" },
];

// Reviews from the Howrah store page (/refurbished-iphone-store-howrah).
// Used when a product has no reviews in the API yet.
const FALLBACK_REVIEWS = [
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

const RatingsReviews: React.FC<RatingsReviewsProps> = ({ productId }) => {
    const [reviews, setReviews] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [sortBy, setSortBy] = useState<SortKey>("helpful");
    const [sortOpen, setSortOpen] = useState(false);
    const [reviewModalOpen, setReviewModalOpen] = useState(false);
    const sortRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (sortRef.current && !sortRef.current.contains(event.target as Node)) {
                setSortOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const loadReviews = useCallback(async () => {
        try {
            setLoading(true);
            const response = await feedbackAPI.getFeedbacks(`product_id=${productId}&per_page=100`);
            const list = response?.data?.data || response?.data || [];
            const items = Array.isArray(list) ? list : [];
            setReviews(items.length > 0 ? items : FALLBACK_REVIEWS);
        } catch (error) {
            console.error("Failed to fetch reviews:", error);
            setReviews(FALLBACK_REVIEWS);
        } finally {
            setLoading(false);
        }
    }, [productId]);

    useEffect(() => {
        if (productId) loadReviews();
    }, [productId, loadReviews]);

    const stats = useMemo(() => {
        const distribution: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        let total = 0;
        reviews.forEach((r) => {
            const rating = Number(r.rating) || 0;
            if (rating >= 1 && rating <= 5) {
                distribution[rating] += 1;
                total += rating;
            }
        });
        const count = reviews.length;
        const average = count > 0 ? total / count : 0;
        return {
            average: Math.round(average * 10) / 10,
            count,
            distribution,
        };
    }, [reviews]);

    const sentiments = useMemo(() => {
        const count = stats.count;
        if (!count) return { positive: 0, neutral: 0, negative: 0 };
        let positive = 0;
        let neutral = 0;
        let negative = 0;
        reviews.forEach((r) => {
            const rating = Number(r.rating) || 0;
            if (rating >= 4) positive += 1;
            else if (rating === 3) neutral += 1;
            else negative += 1;
        });
        return {
            positive: Math.round((positive / count) * 100),
            neutral: Math.round((neutral / count) * 100),
            negative: Math.round((negative / count) * 100),
        };
    }, [reviews, stats.count]);

    const sortedReviews = useMemo(() => {
        const list = [...reviews];
        if (sortBy === "newest") {
            list.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
        } else if (sortBy === "highest") {
            list.sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));
        } else {
            list.sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));
        }
        return list;
    }, [reviews, sortBy]);

    const formatDate = (value?: string) => {
        if (!value) return "";
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return "";
        return date.toLocaleDateString("en-GB");
    };

    const renderStars = (rating: number) => {
        const rounded = Math.round(rating * 2) / 2;
        return [1, 2, 3, 4, 5].map((star) => {
            if (rounded >= star) return <FaStar key={star} color="#f5b301" />;
            if (rounded >= star - 0.5) return <FaStarHalfAlt key={star} color="#f5b301" />;
            return <FaRegStar key={star} color="#c9ced6" />;
        });
    };

    return (
        <div className={styles.wrapper}>
            <div className={styles.headingRow}>
                <h2 className={styles.heading}>Ratings &amp; Reviews</h2>
                <button
                    type="button"
                    className={styles.writeReviewBtn}
                    onClick={() => setReviewModalOpen(true)}
                >
                    Write a Review
                </button>
            </div>

            <div className={styles.topRow}>
                <div className={styles.scoreBlock}>
                    <div className={styles.scoreBox}>{stats.average.toFixed(1)}</div>
                    <div className={styles.scoreStars}>{renderStars(stats.average)}</div>
                    <div className={styles.scoreCount}>
                        {stats.count} Reviews &amp; {stats.count} Ratings &rsaquo;
                    </div>
                </div>

                <div className={styles.barsBlock}>
                    {[5, 4, 3, 2, 1].map((star) => {
                        const count = stats.distribution[star] || 0;
                        const percent = stats.count > 0 ? (count / stats.count) * 100 : 0;
                        return (
                            <div key={star} className={styles.barRow}>
                                <span className={styles.barStar}>
                                    {star} <FaStar />
                                </span>
                                <div className={styles.barTrack}>
                                    <div className={styles.barFill} style={{ width: `${percent}%` }} />
                                </div>
                                <span className={styles.barCount}>({count})</span>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className={styles.usersSay}>
                <h3 className={styles.usersSayTitle}>What users say</h3>
                <div className={styles.usersSayGrid}>
                    <div className={styles.sentimentBlock}>
                        <span className={styles.smallLabel}>Sentiments</span>
                        {[
                            { label: "Positive", key: "positive", value: sentiments.positive },
                            { label: "Neutral", key: "neutral", value: sentiments.neutral },
                            { label: "Negative", key: "negative", value: sentiments.negative },
                        ].map((row) => (
                            <div key={row.key} className={styles.sentimentRow}>
                                <span className={styles.sentimentLabel}>{row.label}</span>
                                <div className={styles.sentimentTrack}>
                                    <div
                                        className={row.key === "positive" ? styles.sentimentFillPositive : styles.sentimentFill}
                                        style={{ width: `${row.value}%` }}
                                    />
                                </div>
                                <span className={styles.sentimentValue}>{row.value}%</span>
                            </div>
                        ))}
                    </div>

                    <div className={styles.prosBlock}>
                        <span className={styles.smallLabel}>Pros</span>
                        <span className={styles.prosTag}>Would recommend ({reviews.length > 0 ? Math.round((sentiments.positive / 100) * reviews.length) : 0})</span>
                    </div>
                </div>
            </div>

            <div className={styles.sortRow}>
                <div className={styles.sortBox} ref={sortRef}>
                    <button
                        type="button"
                        className={styles.sortTrigger}
                        onClick={() => setSortOpen((prev) => !prev)}
                        aria-haspopup="listbox"
                        aria-expanded={sortOpen}
                    >
                        <span className={styles.sortLabel}>Sort by:</span>
                        <span className={styles.sortValue}>
                            {SORT_OPTIONS.find((opt) => opt.value === sortBy)?.label || "Helpful"}
                        </span>
                        <FaChevronDown className={`${styles.sortChevron} ${sortOpen ? styles.sortChevronOpen : ""}`} />
                    </button>
                    {sortOpen && (
                        <ul className={styles.sortMenu} role="listbox">
                            {SORT_OPTIONS.map((opt) => (
                                <li key={opt.value}>
                                    <button
                                        type="button"
                                        role="option"
                                        aria-selected={sortBy === opt.value}
                                        className={`${styles.sortOption} ${sortBy === opt.value ? styles.sortOptionActive : ""}`}
                                        onClick={() => {
                                            setSortBy(opt.value);
                                            setSortOpen(false);
                                        }}
                                    >
                                        {opt.label}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>

            <div className={styles.reviewList}>
                {loading ? (
                    <p className={styles.emptyText}>Loading reviews...</p>
                ) : sortedReviews.length === 0 ? (
                    <p className={styles.emptyText}>No reviews yet. Be the first to review this product!</p>
                ) : (
                    sortedReviews.map((review: any) => {
                        const rating = Number(review.rating) || 0;
                        return (
                            <div key={review.id} className={styles.reviewItem}>
                                <div className={styles.reviewTop}>
                                    <div className={styles.reviewStars}>{renderStars(rating)}</div>
                                    <span className={styles.reviewDate}>{formatDate(review.created_at)}</span>
                                </div>
                                <h4 className={styles.reviewTitle}>{review.title || review.message || "Review"}</h4>
                                {review.title && review.message && (
                                    <p className={styles.reviewBody}>{review.message}</p>
                                )}
                                <div className={styles.reviewAuthor}>
                                    <span className={styles.reviewName}>{review.name || "Customer"}</span>
                                    <FaCheckCircle className={styles.verifiedIcon} />
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            <WriteReviewModal
                isOpen={reviewModalOpen}
                onClose={() => setReviewModalOpen(false)}
                productId={productId}
                onReviewSubmitted={loadReviews}
            />
        </div>
    );
};

export default RatingsReviews;
