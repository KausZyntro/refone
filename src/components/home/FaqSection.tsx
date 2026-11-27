"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { faqs } from "@/data/faqs";
import "@/styles/FAQSection.css";

const FAQSection = () => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [limit, setLimit] = useState(6); // Default for mobile to avoid hydration mismatch

  useEffect(() => {
    // matchMedia only fires when the breakpoint actually changes, instead of on
    // every resize event (which caused repeated state updates).
    const media = window.matchMedia("(min-width: 1024px)");
    const handleChange = () => setLimit(media.matches ? 8 : 6);

    handleChange();
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, []);

  const toggleFAQ = (index: number) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  const visibleFaqs = showAll ? faqs : faqs.slice(0, limit);

  return (
    <section className="faq-section">
      <div className="faq-container">
        <div className="faq-header">
          <div className="faq-title-wrapper">
            {/* <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="faq-badge-icon">
              <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="#333" strokeWidth="2"/>
              <path d="M15 9L11 14L9 12" stroke="#333" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg> */}
            <h2 className="faq-title">Frequently Asked Questions</h2>
          </div>
          <Link href="/faq" className="faq-see-all">
            All Questions
          </Link>
        </div>

        <div className="faq-content-wrapper">
          <div className="faq-list-grid">
            {visibleFaqs.map((faq, index) => (
              <div
                key={index}
                className={`faq-item ${activeIndex === index ? "active" : ""}`}
              >
                <h3
                  className="faq-question"
                  onClick={() => toggleFAQ(index)}
                >
                  {faq.question}
                  <span className="faq-icon">
                    {activeIndex === index ? (
                      <svg width="14" height="8" viewBox="0 0 14 8" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 7L7 1L13 7" stroke="#333" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    ) : (
                      <svg width="14" height="8" viewBox="0 0 14 8" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 1L7 7L13 1" stroke="#333" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    )}
                  </span>
                </h3>
                <div className="faq-answer">
                  {faq.answer}
                </div>
              </div>
            ))}
          </div>

          <div className="faq-image-container">
            <Image
              src="/faq_hero.webp"
              alt="Inspected refurbished iPhone shown next to the Refone FAQ list"
              width={900}
              height={806}
              sizes="(max-width: 1023px) 1px, (max-width: 1200px) 320px, 400px"
              quality={70}
            />
          </div>
        </div>

        {faqs.length > limit && (
          <div className="faq-view-more">
            <button onClick={() => setShowAll(!showAll)}>
              {showAll ? "View Less" : "View More FAQs"}
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default FAQSection;