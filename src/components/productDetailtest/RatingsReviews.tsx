"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import styles from "./RatingsReviews.module.css";
import { FaRegStar, FaStar, FaStarHalfAlt, FaCheckCircle, FaChevronDown } from "react-icons/fa";
import { getProductReviewStats, loadProductReviews } from "./productReviewData";
import WriteReviewModal from "./WriteReviewModal";
import { openLoginModal, setRedirectPath } from "@/redux/features/authSlice";
import { AppDispatch, RootState } from "@/redux/store";

interface RatingsReviewsProps {
    productId: number;
}

type SortKey = "helpful" | "newest" | "highest";

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
    { value: "helpful", label: "Helpful" },
    { value: "newest", label: "Newest" },
    { value: "highest", label: "Highest rating" },
];

const INITIAL_REVIEW_COUNT = 5;

const RatingsReviews: React.FC<RatingsReviewsProps> = ({ productId }) => {
    const dispatch = useDispatch<AppDispatch>();
    const { user } = useSelector((state: RootState) => state.auth);
    const [reviews, setReviews] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [sortBy, setSortBy] = useState<SortKey>("helpful");
    const [sortOpen, setSortOpen] = useState(false);
    const [reviewModalOpen, setReviewModalOpen] = useState(false);
    const [showAllReviews, setShowAllReviews] = useState(false);
    const sortRef = useRef<HTMLDivElement>(null);
    const sectionRef = useRef<HTMLDivElement>(null);
    const reviewListRef = useRef<HTMLDivElement>(null);

    // Clear any old return hash so refreshing cannot reopen the review form.
    useEffect(() => {
        if (typeof window === "undefined") return;
        if (!window.location.hash) return;
        const shouldScrollToReviews = window.location.hash === "#ratings-reviews";
        window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
        if (!shouldScrollToReviews) return;
        let cancelled = false;
        const scrollToSection = () => {
            if (cancelled) return;
            sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        };
        scrollToSection();
        const timer = window.setTimeout(scrollToSection, 350);
        const lateTimer = window.setTimeout(() => {
            scrollToSection();
        }, 900);
        return () => {
            cancelled = true;
            window.clearTimeout(timer);
            window.clearTimeout(lateTimer);
        };
    }, []);

    // The login modal can authenticate without remounting this page. Reopen
    // the review form when auth state updates in that case as well.
    useEffect(() => {
        if (!user || typeof window === "undefined") return;
        if (window.sessionStorage.getItem("openReviewAfterLogin") !== "1") return;
        window.sessionStorage.removeItem("openReviewAfterLogin");
        sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        setReviewModalOpen(true);
    }, [user]);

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
            setReviews(await loadProductReviews(productId));
        } catch (error) {
            console.error("Failed to fetch reviews:", error);
            setReviews([]);
        } finally {
            setLoading(false);
        }
    }, [productId]);

    const handleReviewSubmitted = async () => {
        window.sessionStorage.removeItem("openReviewAfterLogin");
        setSortBy("newest");
        await loadReviews();
        await new Promise<void>((resolve) => window.requestAnimationFrame(() => {
            reviewListRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            resolve();
        }));
    };

    useEffect(() => {
        if (productId) loadReviews();
    }, [productId, loadReviews]);

    const stats = useMemo(() => getProductReviewStats(reviews), [reviews]);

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
        const getRating = (review: any) => Number(review.rating) || 0;
        const getDate = (review: any) => {
            const value = review.created_at ?? review.createdAt ?? review.date;
            const timestamp = value ? new Date(value).getTime() : 0;
            return Number.isNaN(timestamp) ? 0 : timestamp;
        };
        const getHelpful = (review: any) =>
            Number(review.helpful_count ?? review.helpful_votes ?? review.helpful ?? review.likes) || 0;

        list.sort((a, b) => {
            if (sortBy === "newest") return getDate(b) - getDate(a);
            if (sortBy === "highest") {
                return getRating(b) - getRating(a) || getDate(b) - getDate(a);
            }
            return getHelpful(b) - getHelpful(a) || getRating(b) - getRating(a) || getDate(b) - getDate(a);
        });
        return list;
    }, [reviews, sortBy]);

    const visibleReviews = showAllReviews
        ? sortedReviews
        : sortedReviews.slice(0, INITIAL_REVIEW_COUNT);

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

    const handleWriteReview = () => {
        if (!user) {
            window.sessionStorage.setItem("openReviewAfterLogin", "1");
            dispatch(setRedirectPath(`${window.location.pathname}${window.location.search}`));
            dispatch(openLoginModal());
            return;
        }
        setReviewModalOpen(true);
    };

    return (
        <div className={styles.wrapper} id="ratings-reviews" ref={sectionRef}>
            <div className={styles.headingRow}>
                <h2 className={styles.heading}>Ratings &amp; Reviews</h2>
                <button
                    type="button"
                    className={styles.writeReviewBtn}
                    onClick={handleWriteReview}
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

            <div className={styles.reviewList} ref={reviewListRef}>
                {loading ? (
                    <p className={styles.emptyText}>Loading reviews...</p>
                ) : sortedReviews.length === 0 ? (
                    <p className={styles.emptyText}>No reviews yet. Be the first to review this product!</p>
                ) : (
                    visibleReviews.map((review: any) => {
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
            {!loading && sortedReviews.length > INITIAL_REVIEW_COUNT && !showAllReviews && (
                <div className={styles.viewMoreRow}>
                    <button
                        type="button"
                        className={styles.viewMoreButton}
                        onClick={() => setShowAllReviews(true)}
                    >
                        View more reviews
                    </button>
                </div>
            )}

            <WriteReviewModal
                isOpen={reviewModalOpen}
                onClose={() => setReviewModalOpen(false)}
                productId={productId}
                onReviewSubmitted={handleReviewSubmitted}
            />
        </div>
    );
};

export default RatingsReviews;
