"use client"
import React, { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import Image from "next/image";
import { productAPI } from "@/services/api";
import { slugify } from "@/utils/slug";
import { getProductReviewStats, loadProductReviews } from "@/components/productDetailtest/productReviewData";
import "@/styles/PhoneDetail.css";

const FALLBACK_IMG = "/placeholder.png";
const CATEGORY_LIMIT = 8;

type Category = {
  id: number | string;
  name: string;
  slug: string;
  variant: number | string;
  img: string;
  price: number;
  mrp: number;
  rating: number | null;
  seoTitle: string;
};

const PhoneDetail = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;

    const loadCategories = async () => {
      try {
        const response = await productAPI.getProducts(`limit=${CATEGORY_LIMIT}`);
        // The API structure is { status, code, data: { data: [...] } }
        const items = response?.data?.data ?? response?.data ?? [];

        if (!isActive) return;
        const baseList: Category[] = (
          (Array.isArray(items) ? items : []).map((product: any) => {
            const variants = product.variants ?? [];
            const variant =
              variants.find((v: any) => (v.inventory?.available_stock ?? 0) > 0) ||
              variants[0];

            const price = Number(variant?.pricing?.selling_price ?? 0);
            const mrp = Number(variant?.pricing?.mrp ?? 0);
            return {
              id: product.id,
              name: product.name,
              slug: slugify(product.seo_meta?.slug || product.name || ""),
              variant: variant?.id || "",
              img: variant?.images?.[0]?.image_url || FALLBACK_IMG,
              price: Number.isFinite(price) ? price : 0,
              mrp: Number.isFinite(mrp) ? mrp : 0,
              rating: null,
              seoTitle: product.seo_meta?.meta_title || "",
            };
          })
        );

        const withRatings = await Promise.all(
          baseList.map(async (item) => {
            const reviews = await loadProductReviews(Number(item.id));
            return { ...item, rating: getProductReviewStats(reviews).average };
          }),
        );

        // The list API does not include seo_meta, so load it per product.
        const withSeo = await Promise.all(
          withRatings.map(async (item) => {
            if (item.seoTitle) return item;
            try {
              const res = await productAPI.getProductById(item.id);
              const detail = res?.data ?? res;
              return {
                ...item,
                seoTitle: detail?.seo_meta?.meta_title || "",
              };
            } catch {
              return item;
            }
          }),
        );

        if (!isActive) return;
        setCategories(withSeo);
      } catch (error) {
        console.warn("Error fetching category products:", error);
        if (isActive) setCategories([]);
      } finally {
        if (isActive) setIsLoading(false);
      }
    };

    loadCategories();

    return () => {
      isActive = false;
    };
  }, []);

  if (!isLoading && categories.length === 0) {
    return null;
  }

  return (
    <section className="category-section">
      <div className="category-header">
        <div className="category-header-text">
          <h2>Buy Refurbished Devices</h2>
          <p className="category-description">
            Certified refurbished phones. Every device is tested, graded and comes with a 12-month warranty.
          </p>
        </div>
        <a href="/allProduct" className="view-all-link">
          View All&nbsp;›
        </a>
      </div>

      <div className="category-slider-container">
        {isLoading ? (
          <div className="category-swiper-placeholder">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="category-item-placeholder">
                <div
                  className="category-icon-wrapper"
                  style={{ background: "#f3f4f6", width: "100%" }}
                />
                <div
                  className="category-name"
                  style={{ background: "#f3f4f6", borderRadius: 6, height: 14 }}
                />
              </div>
            ))}
          </div>
        ) : (
          <>
            <Swiper
              modules={[Navigation, Autoplay]}
              navigation={{
                nextEl: ".category-swiper-button-next",
                prevEl: ".category-swiper-button-prev",
              }}
              autoplay={{
                delay: 4000,
                disableOnInteraction: true,
                pauseOnMouseEnter: true,
              }}
              spaceBetween={24}
              slidesPerView={5}
              breakpoints={{
                320: {
                  slidesPerView: 1.5,
                  spaceBetween: 12,
                },
                480: {
                  slidesPerView: 2.2,
                  spaceBetween: 16,
                },
                768: {
                  slidesPerView: 3,
                  spaceBetween: 20,
                },
                1024: {
                  slidesPerView: 4,
                  spaceBetween: 20,
                },
                1200: {
                  slidesPerView: 5,
                  spaceBetween: 20,
                },
              }}
              className="category-swiper"
            >


              {categories.map((cat, index) => {
                const off = cat.mrp > cat.price ? cat.mrp - cat.price : 0;
                const discount = cat.mrp > 0 && off > 0
                  ? Math.round((off / cat.mrp) * 100)
                  : 0;
                const saleTag = ["Buy & Win", "Christmas Sale", "Christmas Sale", "Buy & Win", "Buy & Win"][index % 5];

                return (
                  <SwiperSlide key={index}>
                    <a
                      href={`/products/${cat?.slug}?variant=${cat?.variant}`}
                      className="category-item"
                    >
                      <span className="category-cert-badge">
                        <Image
                          src="/images/store/refone_assured.png"
                          alt="Refone Assured"
                          width={80}
                          height={20}
                          className="category-cert-img"
                        />
                      </span>

                      <div className="category-icon-wrapper">
                        <Image
                          src={cat.img}
                          alt={cat.name}
                          width={220}
                          height={220}
                          sizes="(max-width: 480px) 160px, (max-width: 768px) 220px, 240px"
                          className="category-img"
                          unoptimized={cat.img.includes(".r2.dev/")}
                        />
                      </div>

                      {off > 0 && (
                        <span className="category-off-badge">
                          ₹{off.toLocaleString("en-IN")} OFF
                        </span>
                      )}
                      <p className="category-name">{cat.name}</p>
                      {cat.seoTitle && (
                        <p className="category-seo-title">{cat.seoTitle}</p>
                      )}

                      <div className="category-tag-row">
                        <span className="category-sale-tag">{saleTag}</span>
                        {cat.rating !== null && (
                          <span className="category-rating">
                            {cat.rating.toFixed(1)}
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="#f59e0b" stroke="#f59e0b" strokeWidth="2" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                          </span>
                        )}
                      </div>

                      {cat.price > 0 && (
                        <div className="category-price-row">
                          {discount > 0 && (
                            <span className="category-discount">-{discount}%</span>
                          )}
                          <span className="category-price">
                            ₹{cat.price.toLocaleString("en-IN")}
                          </span>
                          {cat.mrp > cat.price && (
                            <span className="category-mrp">
                              ₹{cat.mrp.toLocaleString("en-IN")}
                            </span>
                          )}
                        </div>
                      )}


                    </a>
                  </SwiperSlide>
                );
              })}
            </Swiper>

            {/* Custom Navigation Arrows */}
            <button className="category-swiper-button-prev" aria-label="Previous slide">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6"></polyline>
              </svg>
            </button>
            <button className="category-swiper-button-next" aria-label="Next slide">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </button>
          </>
        )}
      </div>
    </section>
  );
};

export default PhoneDetail;
