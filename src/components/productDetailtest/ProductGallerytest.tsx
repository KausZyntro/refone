"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import styles from "./ProductGallerytest.module.css";
import { ProductTest, VariantTest } from "@/types/producttest";
import { FiHeart, FiChevronLeft, FiChevronRight, FiCheckCircle, FiX } from "react-icons/fi";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Navigation, Thumbs, FreeMode, Mousewheel } from "swiper/modules";

// Import Swiper styles
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import "swiper/css/thumbs";
import "swiper/css/free-mode";
import { IoIosRefresh } from "react-icons/io";
import { LuRefreshCcw } from "react-icons/lu";
import { FaTruckFast } from "react-icons/fa6";
import { FaCreditCard } from "react-icons/fa";

interface ProductGalleryTestProps {
    product: ProductTest;
    selectedVariant: VariantTest | null;
    // Fair and Good condition cards are marked "Out of Stock" on the page, so
    // the gallery must show the same state when one of them is selected.
    conditionOutOfStock?: boolean;
}

const ProductGallerytest: React.FC<ProductGalleryTestProps> = ({ product, selectedVariant, conditionOutOfStock = false }) => {
    const [thumbsSwiper, setThumbsSwiper] = useState<any>(null);
    const [activeIndex, setActiveIndex] = useState(0);
    const [galleryOpen, setGalleryOpen] = useState(false);
    const [galleryIndex, setGalleryIndex] = useState(0);

    const images = selectedVariant?.images ?? [];
    const useOriginalImage = (src?: string) => Boolean(src?.includes(".r2.dev/"));

    // Must match the stock check in ProductDetailTestPage so the banner agrees
    // with the price block and the sidebar stock badge.
    const isVariantInStock = (v: VariantTest | null | undefined) => {
        if (!v) return false;
        const stock = v?.inventory?.total_stock ?? 0;
        const inboundStock = v?.inventory?.inbound_stock ?? 0;
        const isActive = v?.inventory?.is_active === 1;
        return stock > 0 || inboundStock > 0 || isActive;
    };

    const isOutOfStock = conditionOutOfStock || !isVariantInStock(selectedVariant);

    // Keep the active index valid when the variant (and its images) changes.
    useEffect(() => {
        setActiveIndex(0);
    }, [selectedVariant?.id]);

    const openGallery = (index: number) => {
        if (images.length === 0) return;
        setGalleryIndex(Math.min(Math.max(index, 0), images.length - 1));
        setGalleryOpen(true);
    };

    useEffect(() => {
        if (!galleryOpen) return;

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") setGalleryOpen(false);
            if (e.key === "ArrowRight") setGalleryIndex((i) => Math.min(i + 1, images.length - 1));
            if (e.key === "ArrowLeft") setGalleryIndex((i) => Math.max(i - 1, 0));
        };

        document.addEventListener("keydown", onKeyDown);
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = prevOverflow;
        };
    }, [galleryOpen, images.length]);



    return (
        <div className={styles.galleryRoot}>
            <div className={styles.galleryContainer}>
                {/* Main Slider */}
                <div className={styles.mainSliderArea}>
                    <button className={styles.wishlistBtn} aria-label="Add to wishlist">
                        <FiHeart size={18} />
                    </button>
                    
                    <Swiper
                        modules={[Pagination, Navigation, Thumbs]}
                        pagination={{ clickable: true, bulletClass: styles.bullet, bulletActiveClass: styles.bulletActive }}
                        navigation={{
                            prevEl: `.${styles.navBtnPrev}`,
                            nextEl: `.${styles.navBtnNext}`,
                        }}
                        thumbs={{ swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null }}
                        className={styles.mainSwiper}
                        spaceBetween={10}
                        onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
                    >
                        {images.length > 0 ? (
                            images.map((img, i) => (
                                <SwiperSlide key={img.id} className={styles.slide}>
                                    <div
                                        className={styles.imageWrap}
                                        onClick={() => openGallery(i)}
                                        role="button"
                                        aria-label="Open product gallery"
                                    >
                                        <Image
                                            src={img.image_url || "/placeholder.png"}
                                            alt={`${product?.name || "Product"} view ${i + 1}`}
                                            width={500}
                                            height={500}
                                            sizes="(max-width: 1024px) 92vw, 480px"
                                            className={styles.mainImg}
                                            unoptimized={useOriginalImage(img.image_url)}
                                            /* The first slide is the LCP element: preload it and never lazy-load it. */
                                            priority={i === 0}
                                        />
                                    </div>
                                </SwiperSlide>
                            ))
                        ) : (
                            <SwiperSlide className={styles.slide}>
                                <div className={styles.imageWrap}>
                                    <Image
                                        src="/placeholder.png"
                                        alt="Product fallback"
                                        width={500}
                                        height={500}
                                        sizes="(max-width: 1024px) 92vw, 480px"
                                        className={styles.mainImg}
                                        priority
                                    />
                                </div>
                            </SwiperSlide>
                        )}

                        {/* Navigation Arrows (Optional, usually better for desktop) */}
                        <div className={`${styles.navBtn} ${styles.navBtnPrev}`}><FiChevronLeft /></div>
                        <div className={`${styles.navBtn} ${styles.navBtnNext}`}><FiChevronRight /></div>
                    </Swiper>
                </div>

                {/* Thumbnails Slider */}
                <div className={styles.thumbsArea}>
                    <Swiper
                        onSwiper={setThumbsSwiper}
                        spaceBetween={8}
                        slidesPerView={5}
                        freeMode={true}
                        watchSlidesProgress={true}
                        mousewheel={{
                            forceToAxis: true,
                            releaseOnEdges: true,
                            sensitivity: 1,
                        }}
                        modules={[FreeMode, Navigation, Thumbs, Mousewheel]}
                        className={styles.thumbSwiper}
                        direction="vertical"
                        breakpoints={{
                            0: { direction: 'horizontal', slidesPerView: 4, mousewheel: { enabled: false } },
                            769: { direction: 'vertical', slidesPerView: 5, mousewheel: { forceToAxis: true, releaseOnEdges: true, sensitivity: 1 } }
                        }}
                    >
                        {images.map((img) => (
                            <SwiperSlide key={img.id} className={styles.thumbSlide}>
                                <div className={styles.thumbWrap}>
                                    <Image
                                        src={img.image_url || "/placeholder.png"}
                                        alt="thumbnail"
                                        width={70}
                                        height={70}
                                        sizes="(max-width: 768px) 22vw, 80px"
                                        className={styles.thumbImg}
                                        unoptimized={useOriginalImage(img.image_url)}
                                    />
                                </div>
                            </SwiperSlide>
                        ))}
                    </Swiper>
                </div>

                {isOutOfStock && (
                    <div className={styles.outOfStockBanner} role="status">
                        Out of Stock
                    </div>
                )}
            </div>

            {/* Full-screen product gallery popup */}
            {galleryOpen && images.length > 0 && (
                <div
                    className={styles.lightboxOverlay}
                    onClick={() => setGalleryOpen(false)}
                >
                    <div
                        className={styles.lightbox}
                        onClick={(e) => e.stopPropagation()}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Product Gallery"
                    >
                        <button
                            type="button"
                            className={styles.lightboxClose}
                            onClick={() => setGalleryOpen(false)}
                            aria-label="Close gallery"
                        >
                            <FiX size={24} />
                        </button>

                        <div className={styles.lightboxMain}>
                            <Image
                                src={images[galleryIndex]?.image_url || "/placeholder.png"}
                                alt={`${product?.name || "Product"} view ${galleryIndex + 1}`}
                                width={800}
                                height={800}
                                sizes="(max-width: 768px) 92vw, 60vw"
                                className={styles.lightboxImg}
                                unoptimized={useOriginalImage(images[galleryIndex]?.image_url)}
                            />
                        </div>

                        <div className={styles.lightboxSide}>
                            <h3 className={styles.lightboxTitle}>Product Gallery</h3>
                            <div className={styles.lightboxGrid}>
                                {images.map((img, idx) => (
                                    <button
                                        type="button"
                                        key={img.id}
                                        className={`${styles.lightboxThumb} ${idx === galleryIndex ? styles.lightboxThumbActive : ""}`}
                                        onClick={() => setGalleryIndex(idx)}
                                        aria-label={`Show image ${idx + 1}`}
                                    >
                                        <Image
                                            src={img.image_url || "/placeholder.png"}
                                            alt={`${product?.name || "Product"} thumbnail ${idx + 1}`}
                                            width={160}
                                            height={160}
                                            sizes="120px"
                                            className={styles.lightboxThumbImg}
                                            unoptimized={useOriginalImage(img.image_url)}
                                        />
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Trust strip (Visible only on Desktop in this component) */}
            {/* <div className={styles.trustStrip}>
                <div className={styles.trustItem}>
                    <span className={styles.trustIcon}><LuRefreshCcw/></span>
                    <div>
                        <span className={styles.trustTitle}>7 Days Replacement</span>
                        <span className={styles.trustDesc}>Not satisfied? Replace it easily</span>
                    </div>
                </div>
                <div className={styles.trustDivider} />
                <div className={styles.trustItem}>
                    <span className={styles.trustIcon}><FaTruckFast /></span>
                    <div>
                        <span className={styles.trustTitle}>Fast Delivery</span>
                        <span className={styles.trustDesc}>Fast & secure delivery</span>
                    </div>
                </div>
                <div className={styles.trustDivider} />
                <div className={styles.trustItem}>
                    <span className={styles.trustIcon}><FaCreditCard /></span>
                    <div>
                        <span className={styles.trustTitle}>Pay on Delivery</span>
                        <span className={styles.trustDesc}>coming soon</span>
                    </div>
                </div>
            </div> */}
        </div>
    );
};

export default ProductGallerytest;
