import { cache, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import BlogCard from "@/components/blog/BlogCard";
import type { BlogPost } from "@/types/blog";
import {
  FaCheckCircle,
  FaShieldAlt,
  FaMoneyCheckAlt,
  FaChevronRight,
  FaStar,
} from "react-icons/fa";
import { slugify } from "@/utils/slug";
import styles from "./StoreLocator.module.css";

const store = {
  address:
    "Ground Floor, Gagananchal Apartment, Dr Abani Dutta Rd, Babudanga, Pilkhana, Salkia, Howrah, West Bengal 711106",
  phone: "+91 7044410051",
  phoneHref: "tel:+917044410051",
  whatsapp:
    "https://wa.me/917044410051?text=Hi%20Refone%2C%20I%20want%20to%20check%20stock%20at%20your%20Howrah%20store.",
  hours: "Everyday: 10:00 AM – 10:00 PM",
  nearby:
    "Salkia, Pilkhana, Babudanga, Howrah AC Market, Dobson Road, GT Road, Howrah Maidan",
};

const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(
  store.address
)}&z=16&output=embed`;

const directionsHref = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  store.address
)}`;


const  directionswebsiteHref = "https://share.google/tnmeSNZa8CY9Mmxdj"
const relatedGuideSlugs = [
  "best-refurbished-iphone-in-howrah",
  "check-refurbished-iphone-before-buying-howrah",
  "exchange-old-iphone-in-howrah-refone",
];

const BLOG_BASE_URL =
  process.env.NEXT_BLOG_BASE_URL ||
  "https://refones.com/blogs/wp-json/wp/v2/posts";

const getRelatedGuides = cache(async (): Promise<BlogPost[]> => {
  const separator = BLOG_BASE_URL.includes("?") ? "&" : "?";

  const results = await Promise.all(
    relatedGuideSlugs.map(async (slug) => {
      try {
        const response = await fetch(
          `${BLOG_BASE_URL}${separator}slug=${slug}&_embed`,
          {
            next: { revalidate: 300 },
            signal: AbortSignal.timeout(8000),
          }
        );

        if (!response.ok) return null;

        const data = await response.json();
        const post = Array.isArray(data) ? data[0] : data?.data?.[0] || data;
        return (post as BlogPost) || null;
      } catch (error) {
        console.error(`Error fetching related guide ${slug}:`, error);
        return null;
      }
    })
  );

  return results.filter((post): post is BlogPost => Boolean(post));
});

const badges = [
  "52+ Quality Checks",
  "12-Month Warranty*",
  "7 Days Replacement",
  "EMI Available",
];

const passes = [
  "IMEI & Activation Lock Check",
  "Battery Health 90%+ Verified",
  "Face ID & Camera Testing",
  "Display & True Tone Check",
  "Original Parts Verification",
  "GST Invoice, Every Time",
];

const storyParagraphs: ReactNode[] = [
  (
    <>
      If you are searching for a <strong>refurbished iPhone store in Howrah</strong>,
      Refone offers certified, warranty-backed devices that are thoroughly tested
      before sale. Unlike unverified sellers or grey-market stalls, every iPhone
      at Refone goes through a full inspection — IMEI verification, battery
      health testing, display and True Tone checks, Face ID and camera
      calibration, and a physical hardware check — before it&apos;s ever offered
      for sale.
    </>
  ),
  "This means you get an iPhone that performs like new, at a fraction of the price of buying brand new, without taking a chance on an unverified seller.",
  (
    <>
      Customers from{" "}
      <strong>
        Salkia, Pilkhana, Babudanga, Howrah AC Market, Dobson Road, GT Road,
        and Howrah Maidan
      </strong>{" "}
      visit our store for reliable, certified refurbished iPhones at honest
      prices. Conveniently located in Salkia, you can walk in, test the device
      yourself, and buy on the spot.
    </>
  ),
];

const highlights = [
  {
    icon: FaCheckCircle,
    title: "Certified Inspection",
    description:
      "Every device is tested before it's ever listed — not graded on a guess.",
    points: [
      "Battery health 90%+ verified",
      "Face ID & Touch ID tested",
      "Camera & display calibration check",
      "Network, WiFi & Bluetooth verified",
      "Water-damage & parts inspection",
    ],
  },
  {
    icon: FaShieldAlt,
    title: "Written Warranty",
    description:
      "Proper documentation and warranty coverage, not a verbal promise.",
    points: [
      "Up to 12 months coverage*",
      "Manufacturing defects covered",
      "Simple, in-store claim process",
      "GST invoice provided on every sale",
    ],
  },
  {
    icon: FaMoneyCheckAlt,
    title: "Flexible Payments",
    description: "Multiple ways to pay, built around your budget.",
    points: [
      "EMI options available",
      "UPI & card payments accepted",
      "Exchange your old phone",
      "Pay-at-store option",
    ],
  },
];

// Model cards use the SEO product URL shape, e.g. /products/refurbished-iphone-15.
// `fetchProductBySlugServer` strips the `refurbished-` prefix when matching.
const modelHref = (model: string) => `/products/refurbished-${slugify(model)}`;

const models = [
  "iPhone 14",
  "iPhone 14 Pro",
  "iPhone 15",
  "iPhone 15 Pro",
  "iPhone 13",
  "iPhone 12",
  "iPhone 13 Pro",
];

const comparison = [
  ["Warranty Coverage", "Up to 12 Months*", "Usually None"],
  ["Pre-Sale Testing", "52+ Quality Checks", "Rarely Disclosed"],
  ["Battery Health", "90%+ Verified & Disclosed", "Usually Unknown"],
  ["GST Invoice", "Provided Every Time", "Often Cash-Only"],
  ["IMEI & Activation Lock Check", "Verified Before Sale", "Not Guaranteed"],
];

const reviews = [
  {
    name: "Shruti Singh Rai",
    text: "I purchased a refurbished I phone from Refone and the condition was excellent. Totally worth the price.",
    time: "7 months ago",
    avatar: "/images/useIcon.png",
  },
  {
    name: "Uttam Kumar",
    text: "i experience good quality phones from this website and Im fully satisfied with their services.",
    time: "2 months ago",
    avatar: "/images/useIcon.png",
  },
  {
    name: "Sonali Vishwakarma",
    text: "I bought a refurbished phone from Refone and the quality is outstanding. It looks and works like a brand-new device. Great pricing and reliable service—definitely recommend!",
    time: "3 months ago",
    avatar: "/images/useIcon.png",
  },
];

const fiveStars = Array.from({ length: 5 }, (_, index) => index);

const faqs = [
  {
    question: "Is it safe to buy a refurbished iPhone in Howrah?",
    answer:
      "Yes, when you buy from a seller that properly tests every device. At Refone, each iPhone goes through IMEI verification, battery health testing and a full hardware inspection before it is listed for sale.",
  },
  {
    question: "Does Refone provide a warranty on refurbished iPhones?",
    answer:
      "Yes, every refurbished iPhone at Refone comes with up to 12 months warranty* covering manufacturing defects, along with a proper GST invoice.",
  },
  {
    question: "Can I check the iPhone before buying at the Howrah store?",
    answer:
      "Absolutely. Visit our Salkia, Howrah store and test the device yourself — battery health, camera, Face ID, display and overall performance — before you decide to buy.",
  },
  {
    question: "What is the difference between used and refurbished iPhones?",
    answer:
      "A used iPhone is typically sold as-is, with little to no testing. A certified refurbished iPhone, like the ones at Refone, is professionally tested, repaired where needed and graded before it is sold — with the condition disclosed upfront.",
  },
  {
    question: "Do you offer EMI or payment options?",
    answer:
      "Yes. We offer EMI options, UPI and card payments, and a pay-at-store option for your convenience.",
  },
  {
    question: "Where is the Refone store located in Howrah?",
    answer:
      "Our store is at Ground Floor, Gagananchal Apartment, Dr Abani Dutta Rd, Babudanga, Pilkhana, Salkia, Howrah, West Bengal 711106 — easily reachable from Howrah AC Market, Dobson Road and GT Road.",
  },
  {
    question: "Can I exchange my old phone?",
    answer:
      "Yes, you can exchange your old smartphone for additional value while purchasing a refurbished iPhone from our Howrah store.",
  },
];

const emiMarqueeText = "BAJAJ FINSERV EMI AVAILABLE HERE ON STORE";
const emiMarqueeItems = Array.from({ length: 6 }, (_, index) => index);

export default async function StoreLocatorPage() {
  const relatedGuides = await getRelatedGuides();

  return (
    <main className={styles.page}>
      <div className={styles.marquee} role="marquee" aria-label={emiMarqueeText}>
        <div className={styles.marqueeTrack}>
          {[0, 1].map((group) => (
            <div
              key={group}
              className={styles.marqueeGroup}
              aria-hidden={group === 1}
            >
              {emiMarqueeItems.map((index) => (
                <span key={index} className={styles.marqueeItem}>
                  <Image
                    src="/images/store/bajaj-finserv.png"
                    alt="Bajaj Finserv"
                    width={3000}
                    height={3000}
                    className={styles.marqueeLogo}
                  />
                  {emiMarqueeText}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <span className={styles.pill}>Refurbished iPhone Store in Howrah</span>
          <h1>Buy Certified Refurbished iPhones in Howrah at Refone</h1>
          <p className={styles.subtitle}>
            IMEI-verified, battery-tested iPhones with a written 12-month
            warranty* — now available for pickup at our Salkia, Howrah store. No
            guesswork, no grey-market risk.
          </p>

          <ul className={styles.badgeRow}>
            {badges.map((badge) => (
              <li key={badge}>{badge}</li>
            ))}
          </ul>

          <div className={styles.addressCard}>
            <span className={styles.infoLabel}>Store Address</span>
            <p>{store.address}</p>
            <p className={styles.callLine}>
              Call Now:{" "}
              <a href={store.phoneHref} className={styles.callLink}>
                {store.phone}
              </a>
            </p>
          </div>

          <div className={styles.ctaRow}>
            <a
              href={directionswebsiteHref}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.primaryBtn}
            >
              Visit Store
            </a>
            <a
              href={store.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.secondaryBtn}
            >
              WhatsApp Chat
            </a>
          </div>
        </div>

        <aside className={styles.passesCard}>
          <span className={styles.passesTitle}>Every iPhone Passes</span>
          <ul>
            {passes.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </aside>
      </section>

      <section className={styles.story}>
        <h2>Buy Refurbished iPhones in Salkia, Howrah from a Trusted Store</h2>

        <div className={styles.storyGrid}>
          <div className={styles.storyCopy}>
            {storyParagraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <figure className={styles.storyPhoto}>
            <Image
              src="/images/store/refone-howrah-store.webp"
              alt="Inside the Refone refurbished iPhone store in Salkia, Howrah"
              width={1400}
              height={1050}
              sizes="(max-width: 950px) 100vw, 45vw"
            />
          </figure>
        </div>
      </section>

      <section>
        <div className={styles.sectionHead}>
          <span className={styles.eyebrow}>Why Refone Is Different</span>
          <h2>Why Choose Refone for a Refurbished iPhone in Howrah?</h2>
        </div>

        <div className={styles.highlightGrid}>
          {highlights.map(({ icon: Icon, title, description, points }) => (
            <div key={title} className={styles.highlightCard}>
              <div className={styles.highlightIcon}>
                <Icon size={18} />
              </div>
              <h3>{title}</h3>
              <p className={styles.highlightText}>{description}</p>
              <ul className={styles.pointList}>
                {points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className={styles.sectionHead}>
          <span className={styles.eyebrow}>Available In-Store</span>
          <h2>Refurbished iPhone Models Available in Our Howrah Store</h2>
          <p className={styles.sectionText}>
            Certified, tested, and ready for pickup — call or WhatsApp to
            confirm current stock for your preferred model.
          </p>
        </div>

        <div className={styles.modelGrid}>
          {models.map((model) => (
            <Link
              key={model}
              href={modelHref(model)}
              className={styles.modelCard}
            >
              {model}
            </Link>
          ))}
          <Link
            href="/blogs/best-iphone-under-50000-india"
            className={`${styles.modelCard} ${styles.modelCardAccent}`}
          >
            Budget Picks Under ₹50,000
          </Link>
        </div>
      </section>

      <section>
        <div className={styles.sectionHead}>
          <h2>Our Howrah Store</h2>
          <p className={styles.sectionText}>
            Conveniently located in Salkia, serving customers across Howrah
          </p>
        </div>

        <div className={styles.storeGrid}>
          <div className={styles.storeCard}>
            <div className={styles.infoBlock}>
              <span className={styles.infoLabel}>Address</span>
              <p>{store.address}</p>
            </div>
            <div className={styles.infoBlock}>
              <span className={styles.infoLabel}>Working Hours</span>
              <p>{store.hours}</p>
            </div>
            <div className={styles.infoBlock}>
              <span className={styles.infoLabel}>Nearby Areas</span>
              <p>{store.nearby}</p>
            </div>
            <div className={styles.infoBlock}>
              <span className={styles.infoLabel}>Contact</span>
              <p>
                <a href={store.phoneHref} className={styles.callLink}>
                  {store.phone}
                </a>
              </p>
            </div>

            <a
              href={directionsHref}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.primaryBtn}
            >
              Open in Google Maps
            </a>
          </div>

          <div className={styles.mapCard}>
            <iframe
              src={mapSrc}
              title="Refone store location on Google Maps"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </section>

      <section>
        <div className={styles.sectionHead}>
          <span className={styles.eyebrow}>Refone vs Unverified Sellers</span>
          <h2>See Why Smart Buyers Choose Certified Refurbished</h2>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.compareTable}>
            <thead>
              <tr>
                <th scope="col">Factor</th>
                <th scope="col">Refone</th>
                <th scope="col">Unverified Local Seller</th>
              </tr>
            </thead>
            <tbody>
              {comparison.map(([factor, refone, other]) => (
                <tr key={factor}>
                  <th scope="row">{factor}</th>
                  <td>{refone}</td>
                  <td>{other}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={styles.notice}>
          <p>
            Every iPhone we sell passes the same certified inspection process —
            IMEI verified, battery tested, hardware checked — so you know exactly
            what you&apos;re buying, before you buy it. That&apos;s the standard
            we hold ourselves to for every customer in Howrah.
          </p>
        </div>
      </section>

      <section>
        <div className={styles.sectionHead}>
          <span className={styles.eyebrow}>Frequently Asked Questions</span>
          <h2>Refurbished iPhones in Howrah — Your Questions Answered</h2>
        </div>

        <div className={styles.faqList}>
          {faqs.map((faq) => (
            <details key={faq.question} className={styles.faqItem}>
              <summary className={styles.faqQuestion}>
                <span>{faq.question}</span>
                <FaChevronRight size={13} className={styles.faqIcon} />
              </summary>
              <p className={styles.faqAnswer}>{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className={styles.closing}>
        <h2>Ready to Buy a Refurbished iPhone You Don&apos;t Have to Second-Guess?</h2>
        <p>
          Visit our Salkia, Howrah store today, or reach out on WhatsApp to
          check current stock and pricing.
        </p>
        <div className={styles.ctaRow}>
          <a
            href={directionsHref}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.primaryBtn}
          >
            Get Directions
          </a>
          <a
            href={store.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.secondaryBtn}
          >
            WhatsApp Chat
          </a>
        </div>
      </section>

      {relatedGuides.length > 0 && (
        <section>
          <div className={styles.sectionHead}>
            <span className={styles.eyebrow}>From the Blog</span>
            <h2>Refurbished iPhone Guides for Howrah</h2>
          </div>

          <div className={styles.blogGrid}>
            {relatedGuides.map((blog) => (
              <BlogCard key={blog.id} blog={blog} />
            ))}
          </div>
        </section>
      )}

      <section>
        <div className={styles.sectionHead}>
          <span className={styles.eyebrow}>Customer Reviews</span>
          <h2>What Our Customers Say About Refone</h2>
          <p className={styles.sectionText}>
            Real feedback from customers who visited our,Howrah store.
          </p>
          <a
            href="https://www.google.com/search?q=refone&rlz=1C1ONGR_enIN1132IN1132&oq=refone&gs_lcrp=EgZjaHJvbWUyBggAEEUYOTIGCAEQRRg8MgYIAhBFGDwyBggDEEUYPDIGCAQQRRg8MgYIBRBFGDwyBggGEEUYPDIGCAcQRRg80gEIMjcxMGowajeoAgCwAgA&sourceid=chrome&ie=UTF-8#lrd=0x398e2dedd8a7392f:0xf7e3b08e3397e35a,3,,,,"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.leaveReviewButton}
          >
            Leave a review
          </a>
        </div>

        <div className={styles.reviewGrid}>
          {reviews.map((review) => (
            <article key={review.name} className={styles.reviewCard}>
              <Image
                src={review.avatar}
                alt={review.name}
                width={88}
                height={88}
                className={styles.reviewAvatar}
              />
              <div
                className={styles.reviewStars}
                role="img"
                aria-label="Rated 5 out of 5 stars"
              >
                {fiveStars.map((star) => (
                  <FaStar key={star} aria-hidden="true" />
                ))}
              </div>
              <p className={styles.reviewText}>{review.text}</p>
              <span className={styles.reviewDivider} aria-hidden="true" />
              <p className={styles.reviewName}>
                <span>{review.name}</span>
                <FaCheckCircle
                  className={styles.reviewVerified}
                  aria-label="Verified customer"
                />
              </p>
              <p className={styles.reviewTime}>{review.time}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
