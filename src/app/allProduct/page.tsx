'use client';

import React, { useEffect } from 'react';
import styles from './allProduct.module.css';
import Sidebar from './components/Sidebar';
import ProductCard from './components/ProductCard';
import Link from 'next/link';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '@/redux/store';
import { fetchFilters } from '@/redux/features/productSlice';
import { useProductFilters } from '@/hooks/useProductFilters';

const allProductFaqs = [
    {
        question: "Are refurbished iPhones from Refone genuine?",
        answer: "Refone sells pre-owned Apple iPhones that are inspected before sale. Its 52-point check covers the display, cameras, Face ID, sensors, battery and IMEI status. A genuine iPhone can still have a replaced part, so check these on delivery: Settings > General > About: match the serial number and IMEI with your invoice, and look for Parts and Service History. This section appears when there is a repair to report. Apple's Check Coverage page: enter the serial number to confirm Apple recognises the device. This does not prove every part is original.",
    },
    {
        question: "What warranty do refurbished iPhones come with?",
        answer: "Every Refone Premium Renewed iPhone comes with a 12-month warranty, supported across India.",
    },
    {
        question: "What battery health will my refurbished iPhone have?",
        answer: "Every Refone iPhone has at least 90% battery health. Check it in Settings > Battery > Battery Health.",
    },
    {
        question: "Which is the best refurbished iPhone to buy in 2027?",
        answer: "For many buyers, the iPhone 13 is a strong value choice, with an A15 Bionic chip, 5G, a capable dual camera and support for iOS 27. If you want Apple Intelligence, choose the iPhone 15 Pro, iPhone 16e, iPhone 16 or a newer compatible model. Compare current prices, battery health and warranty before you decide.",
    },
    {
        question: "Can I buy a refurbished iPhone on EMI?",
        answer: "Yes, EMI is available through Bajaj Finserv on eligible models.",
    },
    {
        question: "Where can I buy a refurbished iPhone in India?",
        answer: "You can order online from https://refone.co.in or visit Refone's Howrah store. Refone delivers all over India.",
    },
];

const allProductFaqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: allProductFaqs.map(({ question, answer }) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: {
            "@type": "Answer",
            text: answer,
        },
    })),
};

export default function AllProductPage() {
    const dispatch = useDispatch<AppDispatch>();
    const { products, filters: availableFilters, isProductsLoading, pagination, error } = useSelector(
        (state: RootState) => state.product,
    );
    const [showMobileFilters, setShowMobileFilters] = React.useState(false);
    const [openFaqIndex, setOpenFaqIndex] = React.useState<number | null>(null);

    const { filters, handleFilterChange, handlePageChange, clearAllFilters } = useProductFilters();


    useEffect(() => {
        if (!availableFilters) {
            dispatch(fetchFilters());
        }
    }, [availableFilters, dispatch]);

    // const renderSkeletons = () => (
    //     Array.from({ length: 8 }).map((_, i) => (
    //         <div key={i} className={`${styles.productCard} ${styles.skeleton}`} style={{ height: '350px' }}>
    //             <div className={styles.productImageWrapper} style={{ height: '220px', backgroundColor: '#eee' }}></div>
    //             <div style={{ height: '20px', backgroundColor: '#eee', marginBottom: '10px', width: '80%' }}></div>
    //             <div style={{ height: '15px', backgroundColor: '#eee', marginBottom: '10px', width: '60%' }}></div>
    //             <div style={{ height: '25px', backgroundColor: '#eee', marginTop: 'auto', width: '40%' }}></div>
    //         </div>
    //     ))
    // );

    const renderSidebarSkeleton = () => (
        <div className={styles.sidebar}>
            {[1, 2, 3, 4].map((section) => (
                <div key={section} style={{ marginBottom: "20px" }}>
                    <div className={styles.skeletonBox} style={{ height: 20, width: "60%", marginBottom: 10 }} />

                    {[1, 2, 3].map((item) => (
                        <div key={item} style={{ display: "flex", gap: 10, marginBottom: 8 }}>
                            <div className={styles.skeletonBox} style={{ height: 16, width: 16 }} />
                            <div className={styles.skeletonBox} style={{ height: 16, width: "70%" }} />
                        </div>
                    ))}
                </div>
            ))}
        </div>
    );

    const renderHeaderSkeleton = () => (
        <div className={styles.contentHeader}>
            <div className={styles.titleArea}>
                <div className={styles.skeletonBox} style={{ height: 24, width: "150px", marginBottom: 8 }} />
                <div className={styles.skeletonBox} style={{ height: 16, width: "120px" }} />
            </div>

            <div className={styles.contentActions}>
                <div className={styles.skeletonBox} style={{ height: 36, width: "150px" }} />
            </div>
        </div>
    );

    const renderSkeletons = () => (
        Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className={`${styles.productCard} ${styles.skeleton}`}>

                <div className={styles.productImageWrapper}>
                    <div className={styles.skeletonBox} style={{ height: "100%", width: "100%" }} />
                </div>

                <div className={styles.productDetails}>
                    <div className={styles.skeletonBox} style={{ height: '20px', width: '80%' }} />
                    <div className={styles.skeletonBox} style={{ height: '15px', width: '60%' }} />
                    <div className={styles.skeletonBox} style={{ height: '25px', width: '40%', marginTop: 'auto' }} />
                </div>

            </div>
        ))
    );
    const sortedProducts = React.useMemo(() => {
        return [...products].sort((a, b) => {
            const stockA = a.variants?.[0]?.inventory?.available_stock || 0;
            const stockB = b.variants?.[0]?.inventory?.available_stock || 0;


            if (stockA > 0 && stockB === 0) return -1;
            if (stockA === 0 && stockB > 0) return 1;

            return 0;
        });
    }, [products]);

    return (
        <div className={styles.pageContainer}>
            {/* Breadcrumbs */}
            <div className={styles.breadcrumbs}>
                <Link href="/">Home</Link>
                <span>&gt;</span>
                <span style={{ color: '#333' }}>Smartphones</span>
            </div>

            <div className={styles.mainLayout}>
                {/* Sidebar */}
                {isProductsLoading ? (
                    renderSidebarSkeleton()
                ) : (
                    availableFilters && Object.keys(availableFilters).length > 0 ? (
                        <Sidebar
                            availableFilters={availableFilters}
                            selectedFilters={filters}
                            onFilterChange={handleFilterChange}
                            onClearAll={clearAllFilters}
                        />
                    ) : (
                        <div style={{ padding: 20 }}>
                            Loading filters...
                        </div>
                    )
                )}
                {/* <Sidebar
                    availableFilters={availableFilters}
                    selectedFilters={filters}
                    onFilterChange={handleFilterChange}
                    onClearAll={clearAllFilters}
                /> */}

                {/* Main Content Area */}
                <div className={styles.contentArea}>
                    {/* Header Area */}
                    <div className={styles.contentHeader}>
                        <div className={styles.titleArea}>
                            <h1 className={styles.contentTitle}>Refurbished iPhones</h1>
                            <p className={styles.introDescription}>
                                Buy certified refurbished iPhones in India from Refone. Every phone is SUPER Grade: zero visible scratches, 90%+ battery health, a clean IMEI, an unlocked iCloud and a 52-point inspection before it ships. Each iPhone comes with a 12-month warranty, a 7-day replacement policy, free delivery across India and an unboxing video as proof. Pick a model above or shop by budget.
                            </p>
                            <p className={styles.contentSubtitle}>
                                {pagination?.total ?? 0} products found
                            </p>
                        </div>

                        {/* <div className={styles.contentActions}>
                            <div className={styles.sortBy}>
                                <span>Sort by:</span>
                                <select 
                                    className={styles.sortBySelect} 
                                    value={filters.sort || 'popularity'}
                                    onChange={(e) => handleFilterChange('sort', e.target.value)}
                                >
                                    <option value="popularity">Popularity</option>
                                    <option value="price-low">Price: Low to High</option>
                                    <option value="price-high">Price: High to Low</option>
                                    <option value="newest">Newest Arrivals</option>
                                </select>
                            </div>
                        </div> */}
                    </div>

                    {/* Product Grid */}
                    <div className={styles.productGrid}>
                        {isProductsLoading ? (
                            renderSkeletons()
                        ) : products.length > 0 ? (
                            sortedProducts.map((product: any) => (
                                <ProductCard key={product.id} product={product} />
                            ))
                        ) : (
                            <div className={styles.noProducts}>
                                <div className={styles.noProductsIcon}>🔍</div>
                                <h2>No products found</h2>
                                <p>We couldn't find any products matching your current filters.</p>
                                <button onClick={clearAllFilters} className={styles.addToCartBtn} style={{ width: 'auto', padding: '12px 30px' }}>
                                    Clear All Filters
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Pagination */}
                    {pagination && pagination.last_page > 1 && (
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '40px' }}>
                            {Array.from({ length: pagination.last_page }).map((_, i) => (
                                <button
                                    key={i + 1}
                                    onClick={() => handlePageChange(i + 1)}
                                    className={`${styles.viewToggleBtn} ${pagination.current_page === i + 1 ? styles.active : ''}`}
                                    style={{ width: '40px' }}
                                >
                                    {i + 1}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
            <section className={styles.seoContent}>
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(allProductFaqSchema) }}
                />

                <div className={styles.seoInner}>
                <section className={styles.seoBlock}>
                    <h2>SUPER Grade refurbished iPhones</h2>
                    <p className={styles.seoLead}>
                        SUPER Grade is the only grade Refone sells. The phone looks and works like new, with 90%+ battery health, a fully working display and no major cosmetic marks. We do not list lower grades.
                    </p>
                    <h3 className={styles.seoSubheading}>Every phone is checked on:</h3>
                    <ul className={`${styles.seoList} ${styles.seoCheckList}`}>
                        <li>Display, touch response and True Tone</li>
                        <li>Front and rear cameras, flash and autofocus</li>
                        <li>Face ID or Touch ID</li>
                        <li>Speakers, microphones, buttons and vibration</li>
                        <li>Sensors, Wi-Fi, Bluetooth, mobile network and charging port</li>
                        <li>Battery health and charging behaviour</li>
                        <li>IMEI status and iCloud lock</li>
                    </ul>
                </section>

                <section className={styles.seoBlock}>
                    <h2>Delivery, warranty and replacement</h2>
                    <ul className={`${styles.seoList} ${styles.seoDeliveryList}`}>
                        <li>Delivery is free across India to 25,000+ PIN codes. Orders arrive in 7 to 10 business days with tracking.</li>
                        <li>Record an unboxing video when you open the parcel. You need it for any replacement claim.</li>
                        <li>The 12-month warranty covers eligible internal hardware, display responsiveness, cameras, charging port and sensors.</li>
                        <li>Raise a replacement request within 7 days with your order details and the unboxing video.</li>
                        <li>Pay in advance using UPI, cards or net banking.</li>
                    </ul>
                </section>

                <section className={styles.seoBlock}>
                    <h2>Frequently asked questions</h2>
                    <div className={styles.seoFaqList}>
                    {allProductFaqs.map(({ question, answer }, index) => {
                        const isOpen = openFaqIndex === index;
                        const answerId = `all-product-faq-answer-${index}`;
                        return (
                        <article className={styles.seoFaq} key={question}>
                            <h3 className={styles.seoFaqHeading}>
                                <button
                                    type="button"
                                    className={styles.seoFaqTrigger}
                                    aria-expanded={isOpen}
                                    aria-controls={answerId}
                                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                                >
                                    <span>{question}</span>
                                    <svg
                                        className={`${styles.seoFaqChevron} ${isOpen ? styles.seoFaqChevronOpen : ""}`}
                                        width="18"
                                        height="18"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        aria-hidden="true"
                                    >
                                        <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </button>
                            </h3>
                            {isOpen && (
                                <div className={styles.seoFaqAnswer} id={answerId}>
                                    <p>{answer}</p>
                                </div>
                            )}
                        </article>
                        );
                    })}
                    </div>
                </section>
                </div>
            </section>
            {/* Sticky Bottom Bar for Mobile */}
            <div className={styles.stickyBottomBar}>
                <button className={styles.stickyBarBtn} onClick={() => setShowMobileFilters(true)}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="4" y1="21" x2="4" y2="14"></line>
                        <line x1="4" y1="10" x2="4" y2="3"></line>
                        <line x1="12" y1="21" x2="12" y2="12"></line>
                        <line x1="12" y1="8" x2="12" y2="3"></line>
                        <line x1="20" y1="21" x2="20" y2="16"></line>
                        <line x1="20" y1="12" x2="20" y2="3"></line>
                        <line x1="1" y1="14" x2="7" y2="14"></line>
                        <line x1="9" y1="8" x2="15" y2="8"></line>
                        <line x1="17" y1="16" x2="23" y2="16"></line>
                    </svg>
                    Filters
                </button>
            </div>

            {showMobileFilters && (
                <div
                    className={styles.mobileFilterOverlay}
                    onClick={() => setShowMobileFilters(false)}
                >
                    <div
                        className={styles.mobileFilterDrawer}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className={styles.mobileFilterHeader}>
                            <h3 style={{ fontSize: '18px', fontWeight: 600 }}>Filters</h3>
                            <button
                                onClick={() => setShowMobileFilters(false)}
                                style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}
                            >
                                ✕
                            </button>
                        </div>

                        <Sidebar
                            availableFilters={availableFilters}
                            selectedFilters={filters}
                            onFilterChange={handleFilterChange}
                            onClearAll={clearAllFilters}
                            onClose={() => setShowMobileFilters(false)}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
